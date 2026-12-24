import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import NavigateButton from "@/components/NavigateButton";

export default async function Home() {
    const user = await getCurrentUser();
    if (user) {
        redirect("/dashboard");
    }

    return (
        <main>
            <img src="/images/logo.svg" alt="DCStream logo" />
            <div className="master-width generic-vert-grid invwindow">
                <NavigateButton href="/login" buttonColor="primary" buttonText="登录" />
                <NavigateButton href="/register" buttonText="注册" />
                <NavigateButton href="/stafflogin" buttonText="管理" />
            </div>
        </main>
    );
}
