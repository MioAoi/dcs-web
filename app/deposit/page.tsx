import { requireUserOrRedirect } from '@/lib/auth';
import fs from 'fs';
import path from 'path';
import { UserDepositPanel } from '@/components/Deposits';
import { getUserAvailDepositDiets } from '@/lib/users';
import PlayerNavigation from '@/components/PlayerNavigation';

export default async function DepositPage() {
    const user = await requireUserOrRedirect();
    const webDepositUsable = (fs.readFileSync(path.join(process.cwd(), "站内充值可用否.txt"), "utf8").charAt(0) === "y");
    if (!webDepositUsable) {
        return (
            <main>
                <PlayerNavigation  buttonLogout={false} />
                <h2>充值</h2>
                <p>站内充值当前不可用。</p>
            </main>
        );
    }

    return (
        <main>
            <PlayerNavigation  buttonLogout={false} />
            <h2>充值</h2>
            <div className="windowlike master-width">
                <p>有时部分套餐的赠点有有效期，过期时自动扣除。</p>
                <p>有限次数的套餐，若超出次数，则只计现金部分，不含赠点。</p>
            </div>
            <UserDepositPanel userId={user.id} diets={await getUserAvailDepositDiets(user.id)} />
        </main>
    );
}
