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
            <div className="invwindow master-width"><img src="/images/logo.svg" alt="DCStream logo" /></div>
            
            <div className="master-width generic-vert-grid invwindow">
                <NavigateButton href="/login" buttonColor="primary" buttonText="登录" />
                <NavigateButton href="/register" buttonText="注册" />
            </div>
        </main>
    );
}
