import { prisma } from "@/lib/prisma"
import { requireStaff, requireAdmin } from "@/lib/auth"
import { messages } from "@/lib/messages"
import argon2 from "argon2"
import { randomBytes } from "crypto"
import { bytesToBase260 } from "@/lib/base260"

export async function POST(request: Request) {
    if (!(await requireStaff()))
        return Response.json({ success: false, error: messages.e403_requireStaff }, { status: 403 });
    const { username } = await request.json()
    const user = await prisma.user.findUnique({ where: { username } })
    if (!user)
        return Response.json({ success: false, error: messages.e404_username }, { status: 404 });
    if (user.role == 'ADMIN' && !(await requireAdmin()))
        return Response.json({ success: false, error: messages.e403_requireAdmin }, { status: 403 });
    const userId = user.id;
    const tempPasswordPlain = bytesToBase260(randomBytes(8));
    const tempPassword = await argon2.hash(tempPasswordPlain);
    await prisma.user.update({
        where: { id: userId },
        data: { password: tempPassword }
    });
    return new Response(JSON.stringify({ success: true, tempPassword: tempPasswordPlain }))
}
