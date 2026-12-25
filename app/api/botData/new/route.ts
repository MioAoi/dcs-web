import { requireStaff } from '@/lib/auth';
import { messages } from '@/lib/messages';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';
import { bytesToBase260 } from '@/lib/base260';

export async function POST(req: Request) {
    if (!await requireStaff())
        return new Response(JSON.stringify({ error: messages.e403_requireStaff }), { status: 403 });
    const { nickname } = await req.json();
    const key = bytesToBase260(crypto.randomBytes(16));
    const bot = await prisma.bot.create({
        data: {
            key,
            nickname,
            permissions: "",
        }
    });
    return Response.json(bot);
}
