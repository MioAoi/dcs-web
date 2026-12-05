import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { messages } from "@/lib/messages";

export async function DELETE(req: Request) {
    if (!(await requireStaff())) {
        return Response.json({ error: messages.e403_requireStaff });
    }
    const body = await req.json();
    const { id } = body;
    if (!id) {
        return Response.json({ error: messages.e400_missing }, { status: 400 });
    }
    const deletedBooking = await prisma.booking.delete({
        where: { id }
    });
    return new Response(JSON.stringify(deletedBooking), { status: 200 });
}
