import { withStaff } from "@/lib/auth";
import { completeVisit } from "@/lib/visits";
import { getHttpErrorResponse } from '@/lib/http-error';
import { messages } from "@/lib/messages";

export const POST = withStaff(async (request: Request) => {
    const { userId } = await request.json();
    if (!userId)
        return Response.json({ error: messages.e400 }, { status: 400 });

    try {
        await completeVisit(userId);
        return Response.json({ success: true });
    } catch (e: any) {
        const { message, status } = getHttpErrorResponse(e);
        return Response.json({ error: message }, { status });
    }
});
