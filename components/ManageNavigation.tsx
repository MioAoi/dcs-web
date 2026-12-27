import NavigateButton from './NavigateButton';
import LogoutButton from './LogoutButton';

export default async function ManageNavigation({ buttonLogout }: { buttonLogout: boolean }) {
    return (
        <div className="invwindow playerNavigation">
            <NavigateButton href="/manage/users" buttonText="[user]用&#x3000;户" />
            <NavigateButton href="/manage/booking" buttonText="[event]包 机 场" />
            <NavigateButton href="/manage/advanced" buttonText="[gear]高&#x3000;级" />
            <NavigateButton href="/manage/jizhang" buttonText="[calc]记&#x3000;账" />
            {buttonLogout ? <LogoutButton /> : <NavigateButton href="/manage" buttonText="[back]管理首页" buttonColor="escape"/>}
            <NavigateButton href="/manage/histogram" buttonText="[stats]图&#x3000;表" />
            <NavigateButton href="/manage/leaderboard" buttonText="[ranking]消 费 榜" />
            <NavigateButton href="/dashboard" buttonText="[nokey]玩 家 页" buttonColor="escape2" />
        </div>
    );
}
