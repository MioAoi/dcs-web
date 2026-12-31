import { withStaff } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DomainError } from '@/lib/errors';
import { getHttpErrorResponse } from '@/lib/http-error';

export const PATCH = withStaff(async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const data = await request.json();
    try {
        await prisma.$transaction(async (tx) => {
            if (!await tx.goods.findUnique({ where: { id: Number(id) } }))
                throw new DomainError('goods_nf');
            if (typeof data.desc !== 'string' || typeof data.picture !== 'string' || typeof data.price !== 'number' || typeof data.stock !== 'number')
                throw new DomainError('data_ng');
            if (data.desc.length > 255 || data.picture.length > 255)
                throw new DomainError('too_long');
            await tx.goods.update({
                where: { id: Number(id) },
                data: {
                    desc: data.desc,
                    picture: data.picture,
                    price: data.price,
                    stock: data.stock
                }
            });
        })
        return Response.json({ message: '商品更新成功' }, { status: 200 });
    } catch (e: any) {
        const { status, message } = getHttpErrorResponse(e);
        return Response.json({ error: message }, { status });
    }
});

export const DELETE = withStaff(async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    try {
        await prisma.$transaction(async (tx) => {
            if (!await tx.goods.findUnique({ where: { id: Number(id) } }))
                throw new DomainError('goods_nf');
            await tx.goods.delete({ where: { id: Number(id) } });
        });
        return Response.json({ message: '商品删除成功' }, { status: 200 });
    } catch (e: any) {
        const { status, message } = getHttpErrorResponse(e);
        return Response.json({ error: message }, { status });
    }
});
