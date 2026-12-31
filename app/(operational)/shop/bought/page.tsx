import PlayerNavigation from "@/components/PlayerNavigation"
import { prisma } from "@/lib/prisma";
import { formatFLTToMinutes } from "@/lib/datetime"
import { requireUserOrRedirect } from "@/lib/auth"
import { formatMoneyFen } from "@/lib/money";

export default async function BoughtPage() {
    const user = await requireUserOrRedirect();
    const purchases = await prisma.purchase.findMany({
        where: { 
            userId: user.id,
            goodsId: { not: null }
        },
        orderBy: { createdAt: 'desc' },
        take: 10
    });
    const goods = await prisma.goods.findMany();
    const goodsMap = goods.reduce((acc, g) => {
        acc[g.id] = g;
        return acc;
    }, {} as Record<number, typeof goods[0]>);
    return (
        <main>
            <PlayerNavigation buttonLogout={false} />
            <h1>已购买</h1>
            <div className="master-width windowlike">
                <p>只显示最近10件</p>
            </div>
            {purchases.map(purchase => (<div key={purchase.id} className="master-width glasswindow" style={{ display: 'grid', gap: '0.5rem', gridTemplateColumns: '4rem 9.5rem 4.5rem 4.5rem' }}>
                <img src={`/picture/${goodsMap[purchase.goodsId!].picture}`} alt={goodsMap[purchase.goodsId!].desc} style={{ gridRow: '1 / span 2', gridColumn: '1', width: '100%', height: 'auto', alignSelf: 'center' }} />
                <dl style={{ gridRow: '2', gridColumn: '2' }}>
                    <dt>名称</dt>
                    <dd>{goodsMap[purchase.goodsId!].desc}</dd>
                </dl>
                <dl style={{ gridRow: '2', gridColumn: '3' }}>
                    <dt>价格</dt>
                    <dd>{formatMoneyFen(goodsMap[purchase.goodsId!].price)}</dd>
                </dl>
                <dl style={{ gridRow: '2', gridColumn: '4' }}>
                    <dt>数量</dt>
                    <dd>{purchase.amount}</dd>
                </dl>
                <dl style={{ gridRow: '1', gridColumn: '2 / span 3' }}>
                    <dd>{formatFLTToMinutes(purchase.createdAt.getTime())}</dd>
                </dl>
            </div>))}
        </main>
    );
}
