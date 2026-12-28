import { prisma } from "@/lib/prisma";
import { messages } from "@/lib/messages";
import argon2 from "argon2";
import { verifyCaptcha } from "@/lib/captcha";
import { DomainError } from "@/lib/errors";
import { getHttpErrorResponse } from "@/lib/http-error";

export async function POST(request: Request) {
    const { username, password, nickname, captchaId, captchaAnswer } = await request.json();

    const captchaValid = await verifyCaptcha(captchaId, captchaAnswer);
    if (!captchaValid)
        return Response.json({ success: false, error: messages.e400_captcha }, { status: 400 });

    if (typeof username !== "string" || typeof nickname !== "string" || typeof password !== "string")
        return Response.json({ success: false, error: messages.e400 }, { status: 400 });
    if (username.length > 15 || nickname.length > 63 || password.length > 255)
        return Response.json({ success: false, error: messages.e400_tooLong }, { status: 400 });
    if (!validateUsername(username))
        return Response.json({ success: false, error: messages.e400_regUsername }, { status: 400 });
    if (typeof password !== "string" || password.length < 6)
        return Response.json({ success: false, error: messages.e400_regPassword }, { status: 400 });

    try {
        await prisma.$transaction(async (tx) => {
            const existingUser = await tx.user.findUnique({
                where: {
                    username: username,
                },
            });
            if (existingUser)
                throw new DomainError('username_ae');

            const passwordHash = await argon2.hash(password);
            await tx.user.create({
                data: {
                    username,
                    password: passwordHash,
                    nickname,
                },
            });
        });
    } catch (e: any) {
        const { status, message } = getHttpErrorResponse(e);
        return Response.json({ success: false, error: message }, { status });
    }
    return Response.json({ success: true }, { status: 201 });
}

function validateUsername(username: string): boolean {
    if (typeof username !== "string") {
        return false;
    }
    const usernameRegex = /^[a-zA-Z0-9_]{3,15}$/;
    const qqidRegex = /^[1-9][0-9]{4,9}$/;
    return usernameRegex.test(username) && !qqidRegex.test(username);
}
