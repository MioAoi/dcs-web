import { withStaff } from "@/lib/auth";
import { completeVisit } from "@/lib/visits";

export const POST = withStaff(async (request: Request) => {
    const { userId } = await request.json();
    await completeVisit(userId);
    return Response.json({ success: true });
});
