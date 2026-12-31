import { completePayment } from '@/lib/payment';
import { withStaff } from '@/lib/auth';
import { getHttpErrorResponse } from '@/lib/http-error';

export const POST = withStaff(async (req: Request) => {
    const { orderNo } = await req.json();
    try {
        await completePayment(orderNo);
        return new Response(JSON.stringify({ success: true }));
    } catch (e: any) {
        const { status, message } = getHttpErrorResponse(e);
        return Response.json({ success: false, error: message }, { status });
    }
});
