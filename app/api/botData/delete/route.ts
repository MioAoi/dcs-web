import { withStaff } from '@/lib/auth';
import { prisma } from "@/lib/prisma";

export const POST = withStaff(async (request: Request) => {
    const { botKey } = await request.json();
    await prisma.bot.delete({
        where: { key: botKey }
    });
    return Response.json({ success: true });
});
