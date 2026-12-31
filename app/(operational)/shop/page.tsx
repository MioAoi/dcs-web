'use server';
import PlayerNavigation from "@/components/PlayerNavigation"
import { getBalance } from "@/lib/balance";
import { GoodsInfo } from "@/components/Goods";
import { requireUserOrRedirect } from "@/lib/auth";
import { formatMoneyFen } from "@/lib/money";
import NavigateButton from "@/components/NavigateButton";
import { prisma } from "@/lib/prisma";

export default async function ShopPage() {
    const user = await requireUserOrRedirect();
    const balance = await getBalance(user.id);
    const allGoods = await prisma.goods.findMany({
        where: {
            stock: {
                gt: 0
            }
        }
    });
    return (
        <main>
        <PlayerNavigation buttonLogout={true} />
        <div className="master-width invwindow bipartite">
            <h1>商城</h1>
            <NavigateButton href="/shop/bought" buttonText="查看已购买" buttonColor="action1"/>

        </div>
        
        <div className="master-width windowlike">
            <p>只能使用现金余额购买。当前余额：<span className="info-value">{formatMoneyFen(balance.cash)}</span></p>
        </div>
        <div className="goods-grid">
            {allGoods.map(goods => (
                <GoodsInfo key={goods.id} goods={goods} userCashBalance={balance.cash} />
            ))}
        </div>
        </main>
    );
}
