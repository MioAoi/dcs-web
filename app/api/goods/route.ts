import { withStaff } from '@/lib/auth';
import { getHttpErrorResponse } from '@/lib/http-error';
import { prisma } from '@/lib/prisma';
import { messages } from '@/lib/messages';

export const POST = withStaff(async (req: Request) => {
    try {
        const data = await req.json();
        if (typeof data.desc !== 'string' || typeof data.picture !== 'string' || typeof data.price !== 'number' || typeof data.stock !== 'number')
            return Response.json({ error: messages.e400 }, { status: 400 });
        if (data.desc.length > 255 || data.picture.length > 255)
            return Response.json({ error: messages.e400_tooLong }, { status: 400 });
        await prisma.goods.create({
            data: {
                desc: data.desc,
                picture: data.picture,
                price: data.price,
                stock: data.stock
            }
        });
        return Response.json({ message: '商品创建成功' }, { status: 201 });
    } catch (e: any) {
        const { status, message } = getHttpErrorResponse(e);
        return Response.json({ error: message }, { status });
    }
});
