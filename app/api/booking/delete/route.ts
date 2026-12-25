import { prisma } from "@/lib/prisma";
import { withStaff } from "@/lib/auth";
import { messages } from "@/lib/messages";

export const DELETE = withStaff(async (req: Request) => {
    const body = await req.json();
    const { id } = body;
    if (!id) {
        return Response.json({ error: messages.e400_missing }, { status: 400 });
    }
    const deletedBooking = await prisma.booking.delete({
        where: { id }
    });
    return new Response(JSON.stringify(deletedBooking), { status: 200 });
});
