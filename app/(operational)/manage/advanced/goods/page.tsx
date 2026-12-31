import { GoodsCreate, GoodsManage } from '@/components/Goods';
import ManageNavigation from "@/components/ManageNavigation";
import { prisma } from '@/lib/prisma';

export default async function GoodsManagePage() {
    const allgoods = await prisma.goods.findMany();
    return (
        <main>
            <ManageNavigation buttonLogout={false}/>
            <h1>商品管理</h1>
            <GoodsCreate />
            {allgoods.map(goods => (
                <GoodsManage key={goods.id} goods={goods} />
            ))} 
        </main>
    );
}
