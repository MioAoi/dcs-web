import { changeBalance } from "@/lib/balance";
import { withStaff } from "@/lib/auth";
import { messages } from "@/lib/messages";

export const POST = withStaff(async (request: Request) => {
    const { userId, cashDelta, bonusDelta, note } = await request.json();
    if (!Number.isInteger(cashDelta) || !Number.isInteger(bonusDelta))
        return Response.json({ success: false, message: messages.e400_numeric }, { status: 400 });
    if (typeof note !== "string" || note.length > 8410)
        return Response.json({ success: false, message: messages.e400 }, { status: 400 });
    if (note.length > 8410)
        return Response.json({ success: false, message: messages.e400_tooLong }, { status: 400 });
    const response = await changeBalance(userId, cashDelta, bonusDelta, note);
    if (response)
        return response;
    return Response.json({ success: true });
});
