import { getCurrentUser } from "@/lib/auth";
import { messages } from "@/lib/messages";
import { startVisit } from "@/lib/visits";
import { getHttpErrorResponse } from "@/lib/http-error";

export async function POST(request: Request) {
    const user = await getCurrentUser();
    if (!user) {
        return Response.json({ success: false, error: messages.e401 }, { status: 401 });
    }

    try {
        await startVisit(user.id);
        return Response.json({ success: true });
    } catch (error: any) {
        const { status, message } = getHttpErrorResponse(error);
        return Response.json({ success: false, error: message }, { status });
    }
}
