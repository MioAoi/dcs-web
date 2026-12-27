import { withStaff } from "@/lib/auth";
import { makeSign } from '@/lib/payment';
import { completePayment } from '@/lib/payment';
import { getHttpErrorResponse } from "@/lib/http-error";

export const POST = withStaff(async (request: Request) => {
    const formData = await request.formData();
    const params: Record<string, string> = {};
    for (const [key, value] of formData.entries()) {
        if (typeof value !== "string") {
            return Response.json({ success: false }, { status: 422 });
        }
        params[key] = value;
    }
    const trade_status = formData.get("trade_status");
    const out_trade_no = (formData.get("out_trade_no") as string);
    
    if (trade_status === "TRADE_SUCCESS") {
        const notifySignature = formData.get("sign") as string;
        const expectedSignature = makeSign(params);
        if (notifySignature !== expectedSignature)
            return Response.json({ success: false }, { status: 401 });
        try {
            await completePayment(out_trade_no);
        } catch (error: any) {
            const { status, message } = getHttpErrorResponse(error);
            return Response.json({ success: false, error: message }, { status });
        }
        return Response.json({ success: true });
    }
    return Response.json({ success: false }, { status: 400 });
});
