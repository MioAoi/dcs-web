import { changeBalance } from "@/lib/balance";
import { requireStaff, requireAdmin } from "@/lib/auth";
import { messages } from "@/lib/messages";

export async function POST(request: Request) {
    const staff = await requireStaff();
    if (!staff) {
        return Response.json({ success: false, message: messages.e403_requireStaff }, { status: 403 });
    }
    const { userId, cashDelta, bonusDelta, note } = await request.json();
    if (!Number.isInteger(cashDelta) || !Number.isInteger(bonusDelta))
        return Response.json({ success: false, message: messages.e400_numeric }, { status: 400 });
    if (cashDelta != 0)
        if (!await requireAdmin())
            return Response.json({ success: false, message: messages.e403_requireAdmin }, { status: 403 });
    if (typeof note !== "string" || note.length > 8410)
        return Response.json({ success: false, message: messages.e400 }, { status: 400 });
    if (note.length > 8410)
        return Response.json({ success: false, message: messages.e400_tooLong }, { status: 400 });
    const response = await changeBalance(userId, cashDelta, bonusDelta, note);
    if (response)
        return response;
    return Response.json({ success: true });
}
