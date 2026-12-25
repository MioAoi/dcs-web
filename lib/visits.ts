import { prisma } from '@/lib/prisma';
import { calculateCharge } from '@/lib/pricingv2';
import { LedgerEntryType } from '@/generated/prisma/enums';
import { deductBalance, computeBalance, updateBalanceCache } from '@/lib/balance';
import { loadCurrentPricingv2 } from '@/lib/load';
import { getUserPassMultiplier } from '@/lib/users';
import { messages } from '@/lib/messages';
import { bytesToBase260 } from '@/lib/base260';
import { getInVenueCount } from '@/lib/users'
import crypto from 'crypto';
import { DomainError } from '@/lib/errors';

export async function getCurrentVisit(userId: number) {
    return await prisma.visit.findFirst({
        where: {
            userId: userId,
            leftAt: null,
        },
    });
}

export async function getLastVisitDuration(userId: number) {
    const lastVisit = await prisma.visit.findFirst({
        where: {
            userId: userId,
            leftAt: {not: null,
            },
        },
        orderBy: {
            leftAt: "desc",
        },
    });
    if (!lastVisit || !lastVisit.leftAt) return null;
    return lastVisit.leftAt.getTime() - lastVisit.enteredAt.getTime();
}

export async function startVisit(userId: number): Promise<{ visitId: number}> {
    const { admissionBalance } = await loadCurrentPricingv2();

    return await prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
                nickname: true,
                chargeMultiplier: true,
            },
        });
        if (!user) throw new DomainError('user_nf');

        const balance = await computeBalance(tx, userId);
        if (user.chargeMultiplier !== 0 && balance.total < admissionBalance)
            throw new DomainError('admission_balance');

        const openVisit = await tx.visit.findFirst({
            where: {
                userId: userId,
                leftAt: null,
            },
        });
        if (openVisit) throw new DomainError('already_invenue');

        const now = new Date();
        const visit = await tx.visit.create({
            data: {
                userId: userId,
                enteredAt: now,
                token: bytesToBase260(crypto.randomBytes(16), true),
            },
        });
        
        const inVenueCount = await getInVenueCount(tx);
        await tx.feed.create({
            data: {
                category: "VISIT",
                type: "enter",
                payload: {
                    username: user.username,
                    nickname: user.nickname,
                    time: now,
                    inVenueCount: `${inVenueCount.customers}p+${inVenueCount.staffs}s`
                }
            }
        });

        return { visitId: visit.id };
    });
}

export async function completeVisit(userId: number) {
    const currentPricing = await loadCurrentPricingv2();
    const user = await prisma.user.findUnique({
        where: {
            id: userId
        }
    });
    let charge = 0;
    if (!user) throw new Error(messages.e400_user);
    await prisma.$transaction(async (tx) => {
        const visit = await tx.visit.findFirst({
            where: {
                userId: userId,
                leftAt: null,
            }, orderBy: {
                enteredAt: "desc"
            }, include: {
                user: true
            }
        })
        if (!visit) throw new Error("No open visit found");
        
        const leftAt = new Date();
        const userPassMultiplier = await getUserPassMultiplier(userId);
        charge = calculateCharge(visit.enteredAt, leftAt, currentPricing.rater).total * (Math.abs(visit.user.chargeMultiplier) ?? 1) * userPassMultiplier;

        const ledgerEntryId = await deductBalance(tx, userId, charge, "离店扣费", LedgerEntryType.VISIT_CHARGE);

        await tx.visit.update({
            where: {
                id: visit.id,
            },
            data: {
                leftAt: leftAt,
                charge: charge,
            },
        });
        if (ledgerEntryId) {
            await tx.ledger.update({
                where: {
                    id: ledgerEntryId
                },
                data: {
                    visitId: visit.id
                }
            })
        }
    });
    await updateBalanceCache(userId);
    const inVenueCount = await getInVenueCount();
    await prisma.feed.create({
        data: {
            category: "VISIT",
            type: "leave",
            payload: {
                username: user.username,
                nickname: user.nickname,
                charge: charge,
                time: new Date(),
                inVenueCount: `${inVenueCount.customers}p+${inVenueCount.staffs}s`
            },
        },
    });
}
