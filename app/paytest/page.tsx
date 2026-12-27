import BuyDrinkButton from "@/components/BuyDrinkButton"
import { requireUserOrRedirect } from "@/lib/auth";
import { getUserCoupons } from "@/lib/users";
import { formatMoneyFen } from "@/lib/money";

export default async function Page() {
    const user = await requireUserOrRedirect();
    const coupons = await getUserCoupons(user.id);
    return (
        <main>
            <h1>购买几何特调</h1>
            <BuyDrinkButton user={user} />
            <h1>所持券码</h1>
            {coupons.map((coupon) => (
                <div className="windowlike master-width" key={coupon.id}>
                    <span className="info-value text-token">{coupon.token}</span><br/>
                    {coupon.goodsName}&#x3000;
                    <span className="info-value">{formatMoneyFen(coupon.amount)}</span>
                </div>
            ))}
        </main>
    );
}
