import { getCurrentUser } from "@/lib/auth";
import { loadCurrentPricing } from "@/lib/load";
import { messages } from "@/lib/messages";
import { startVisit } from "@/lib/visits";

export async function POST(request: Request) {
    const user = await getCurrentUser();
    if (!user) {
        return Response.json({ success: false, error: messages.e401 }, { status: 401 });
    }

    const { admissionBalance } = await loadCurrentPricing();
    if (user.balance < admissionBalance && user.chargeMultiplier !== 0) {
        return Response.json({ success: false, error: messages.e402_enter }, { status: 402 });
    }

    try {
        await startVisit(user.id);
    } catch (error: any) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
    return Response.json({ success: true });
}
