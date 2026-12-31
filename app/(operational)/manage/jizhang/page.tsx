"use server";
import ChargeCalc from "@/components/ChargeCalc";
import ManageNavigation from "@/components/ManageNavigation";
import ManualOrderCompletion from "@/components/ManualOrderCompletion";

export default async function JizhangPage() {
    return (
        <main>
            <ManageNavigation buttonLogout={false} />
            <h1>记账</h1>
            <ChargeCalc />
            <ManualOrderCompletion />
        </main>
    )
}
