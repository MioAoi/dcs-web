import { prisma } from "@/lib/prisma";
import fs from 'fs';
import path from "path";
import type { User, Booking, Visit } from "@/generated/prisma/client";
import type { Tx } from "@/lib/prisma";

export async function userQuery(q: string, smart: boolean): Promise<{users: User[], exact: boolean}> {
    // 开启智能查询时，唯一一致和完全一致的情况返回单体
    const users = await prisma.user.findMany({
        where: {
            OR: [
                { username: { contains: q } },
                { nickname: { contains: q } },
                { qqid: { contains: q } },
            ]
        }
    });

    if (smart) {
        if (users.length === 1) {
            return { users, exact: true };
        }

        users.forEach((user) => {
            if (user.username === q || user.qqid === q) {
                return({ users: [user], exact: true });
            }
        });
    }

    return { users, exact: false };
}

export async function getInVenueCount(db: Tx = prisma) {
    const inVenueUsers = await getInVenueList(db);
    let { customers, staffs } = { customers: 0, staffs: 0 };
    inVenueUsers.forEach(inVenueUser => {
        if (inVenueUser.user.role == 'CUSTOMER') {
            customers++;
        } else {
            staffs++;
        }
    });
    return {
        customers,
        staffs,
        total: customers + staffs
    }
}

type InVenueUser = {
    user: {
        id: number;
        username: string;
        nickname: string;
        role: string;
        chargeMultiplier: number;
    };
    visit: Visit | null;
    booking: Booking | null;
}

export async function getInVenueList(db: Tx = prisma): Promise<InVenueUser[]> {
    const currentUnbookedVisits = await db.visit.findMany({
        where: {
            leftAt: null
        },
        include: {
            user: true
        }
    });
    const currentBookings = await db.booking.findMany({
        where: {
            endTime: {
                gt: new Date()
            },
            startTime: {
                lt: new Date()
            }
        },
        include: {
            users: {
                include: {
                    user: true
                }
            }
        }
    });
    let inVenueUsers: InVenueUser[] = [];
    inVenueUsers = inVenueUsers.concat(currentUnbookedVisits.map(visit => ({
        user: {
            id: visit.user.id,
            username: visit.user.username,
            nickname: visit.user.nickname,
            role: visit.user.role,
            chargeMultiplier: visit.user.chargeMultiplier
        },
        visit: visit,
        booking: null
    })));

    currentBookings.forEach(booking => {
        booking.users.forEach(bookingUser => {
            inVenueUsers.push({
                user: {
                    id: bookingUser.user.id,
                    username: bookingUser.user.username,
                    nickname: bookingUser.user.nickname,
                    role: bookingUser.user.role,
                    chargeMultiplier: bookingUser.user.chargeMultiplier
                },
                visit: null,
                booking: booking
            });
        });
    });

    return inVenueUsers;
}

export async function getVenueBooking(db: Tx = prisma) {
    const currentVenueBooking = await db.booking.findFirst({
        where: {
            endTime: {
                gt: new Date()
            },
            startTime: {
                lt: new Date()
            },
            console: "all"
        }
    });
    return currentVenueBooking;
}

export async function getComingBookings(until: Date, db: Tx = prisma) {
    const comingBookings = await db.booking.findMany({
        where: {
            startTime: {
                lt: until
            },
            endTime: {
                gt: new Date()
            }
        },
        include: {
            users: {
                include: {
                    user: true
                }
            }
        }
    });
    return comingBookings;
}

export async function userHasCurrentBooking(userId: number, db: Tx = prisma) {
    const currentBookings = await db.booking.findMany({
        where: {
            endTime: {
                gt: new Date()
            },
            startTime: {
                lt: new Date()
            },
            users: {
                some: {
                    userId
                }
            }
        }
    });
    return currentBookings.length > 0;
}

export async function getUserCoupons(userId: number, db: Tx = prisma) {
    const coupons = await db.coupon.findMany({
        where: {
            userId
        }
    });
    return coupons;
}

export async function getUserAvailDepositDiets(userId: number, db: Tx = prisma) {
    const allDiets = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'profiles', 'deposit_diets.json'), 'utf-8'));
    const now = new Date();
    let availDiets = [];
    for (const diet of allDiets) {
        if (now < new Date(diet.availFrom)) {
            continue;
        }
        if (diet.availTill && now > new Date(diet.availTill)) {
            continue;
        }
        let usedCount = 0;
        if (diet.stock !== null) {
            // 同名充值套餐只在有效日期范围内计使用次数
            usedCount = await db.deposit.count({
                where: {
                    userId,
                    dietName: diet.name,
                    createdAt: {
                        gte: diet.availFrom ? new Date(diet.availFrom) : new Date(0),
                        lte: diet.availTill ? new Date(diet.availTill) : new Date()
                    }
                }
            });
            if (usedCount >= diet.stock) {
                continue;
            }
        }
        availDiets.push({
            ...diet,
            remaining: diet.stock !== null ? diet.stock - usedCount : null
        });
    }

    return availDiets;

}

export async function getUserLatestVisits(userId: number, limit: number = 15, db: Tx = prisma) {
    const visits = await db.visit.findMany({
        where: {
            userId
        },
        orderBy: {
            enteredAt: 'desc'
        },
        take: limit
    });
    return visits;
}

export async function getUserLatestLedgers(userId: number, limit: number = 15, db: Tx = prisma) {
    const ledgers = await db.ledger.findMany({
        where: {
            userId
        },
        orderBy: {
            createdAt: 'desc'
        },
        take: limit
    });
    return ledgers;
}

export async function getUserTotalSpent(userId: number, start: Date, end: Date, db: Tx = prisma) {
    const totalSpent = await db.visit.aggregate({
        where: {
            userId,
            leftAt: {
                gte: start,
                lte: end
            }
        },
        _sum: {
            charge: true
        }
    });
    return totalSpent._sum.charge ?? 0;
}

export async function getTopRecentSpenders(daysLimit = 30, userLimit = 10, db: Tx = prisma): Promise<{ userId: number; _sum: { charge: number | null } }[]> {
    const since = new Date(Date.now() - daysLimit * 24 * 60 * 60 * 1000);
    const topSpenders = await db.visit.groupBy({
        by: ['userId'],
        _sum: {
            charge: true
        },
        where: {
            leftAt: {
                gte: since
            },
            user: {
                role: 'CUSTOMER'
            }
        },
        orderBy: {
            _sum: {
                charge: 'desc'
            }
        },
        take: userLimit,
    });
    return topSpenders;
}

export async function getUserPass(userId: number) {
    const monthTotalSpent = await getUserTotalSpent(userId, new Date(Date.now() - 30 * 86400000), new Date());
    if (monthTotalSpent >= 30000) {
        return 'DCPass Lite';
    }
    return null;
}

export async function getUserPassMultiplier(userId: number) {
    const pass = await getUserPass(userId);
    if (pass === 'DCPass Lite') {
        return 0.97;
    }
    return 1;
}
