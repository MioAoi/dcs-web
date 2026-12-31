import { withStaff } from '@/lib/auth';
import { prisma } from "@/lib/prisma";

export const POST = withStaff(async (request: Request) => {
    const { botKey, permissions } = await request.json();
    await prisma.bot.update({
        where: { key: botKey },
        data: { permissions }
    });
    return Response.json({ success: true });
});
