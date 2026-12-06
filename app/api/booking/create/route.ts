import { prisma } from "@/lib/prisma";
import { requireStaff} from "@/lib/auth";
import { messages } from "@/lib/messages";

async function createBooking({ startTime, endTime, console, usernames }: { startTime: Date, endTime: Date, console: string, usernames: string[] }) {
    const userIds = []
    for (const username of usernames) {
        const user = await prisma.user.findUnique({
            where: { username },
            select: { id: true }
        });
        if (user)
            userIds.push(user.id);
        else
            throw new Error(`未找到用户: ${username}`);
    }

    const booking = await prisma.booking.create({
        data: {
            startTime,
            endTime,
            console,
            users: {
                create: userIds.map(userId => ({
                    user: {
                        connect: { id: userId }
                    }
                }))
            }
        }
    });
    return booking;
}

export async function POST(request: Request) {
    if (!(await requireStaff())) {
        return Response.json({ error: messages.e403_requireStaff });
    }
    const body = await request.json();
    try {
        const booking = await createBooking({
            startTime: new Date(body.startTime),
            endTime: new Date(body.endTime),
            console: body.console,
            usernames: body.usernames
        });
        return new Response(JSON.stringify(booking), { status: 200 });
    } catch (error) {
        if (error instanceof Error && error.message.startsWith("未找到用户:")) {
            return Response.json({ error: error.message }, { status: 404 });
        } else {
            throw error;
        }
    }
}
