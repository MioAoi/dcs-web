import fs from 'fs';
import path from 'path';
import { withStaff } from '@/lib/auth';
import { messages } from '@/lib/messages';

type Goods = {
    name: string;
    dispName: string;
    price: number;
    avail: boolean;
}

export const POST = withStaff(async (request: Request) => {
    const currentGoods: Goods[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'profiles', 'goods.json'), 'utf-8'));
    const { name, dispName, price } = await request.json();
    if (currentGoods.some(good => good.name === name))
        return Response.json({ error: messages.e400_goodsExists }, { status: 400 });
    const newGoods = { name, dispName, price, avail: true };
    currentGoods.push(newGoods);
    fs.writeFileSync(path.join(process.cwd(), 'profiles', 'goods.json'), JSON.stringify(currentGoods), 'utf-8');
    return Response.json({ data: newGoods }, { status: 201 });
});
