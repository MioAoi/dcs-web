import { getCurrentUser } from "@/lib/auth";
import { messages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { LedgerEntryType } from "@/generated/prisma/enums";
import { getBalance, updateBalanceCache } from "@/lib/balance";
import { DomainError } from "@/lib/errors";
import { getHttpErrorResponse } from "@/lib/http-error";

export async function POST(request: Request) {
    const currentUser = await getCurrentUser();
    if (!currentUser)
        return Response.json({ error: messages.e401 }, { status: 401 });
    const userId = currentUser.id;

    const { goodsId, amount } = await request.json();
    if (typeof goodsId !== 'number' || typeof amount !== 'number' || amount <= 0)
        return Response.json({ error: messages.e400 }, { status: 400 });
    
    try {
        await prisma.$transaction(async (tx) => {
            const goods = await tx.goods.findUnique({ where: { id: goodsId } });
            if (!goods)
                throw new DomainError('goods_nf');

            const cashBalance = (await getBalance(userId)).cash;
            const total = goods.price * amount;
            if (cashBalance < total)
                throw new DomainError('purchase_balance');

            await tx.purchase.create({
                data: {
                    userId: userId,
                    goodsId: goodsId,
                    amount: amount,
                    ledgerEntry: {
                        create: {
                            userId: userId,
                            cashChange: -total,
                            note: `购买 ${goods.desc} \u00d7${amount}`,
                            type: LedgerEntryType.SHOP,
                        }
                    }
                }
            });
            await tx.goods.update({
                where: { id: goodsId },
                data: { stock: { decrement: amount } }
            });
            await tx.feed.create({
                data: {
                    category: "SHOP",
                    type: "purchase",
                    payload: {
                        username: currentUser.username,
                        nickname: currentUser.nickname,
                        goodsName: goods.desc,
                        amount: amount,
                        total: total,
                        time: new Date()
                    },
                },
            });
        });
        await updateBalanceCache(currentUser.id);
        return Response.json({ success: true });
    } catch (e: any) {
        const { status, message } = getHttpErrorResponse(e as DomainError);
        return Response.json({ error: message }, { status });
    }
}
