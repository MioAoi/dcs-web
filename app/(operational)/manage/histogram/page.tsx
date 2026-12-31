import ManageNavigation from "@/components/ManageNavigation";
export default function HistogramPage() {
    return (
        <main>
            <ManageNavigation buttonLogout={false} />
            <h1>本日</h1>
            <DayVisitHistogram />
            <h1>本周</h1>
            <WeekVisitHistogram />
        </main>
    );
}
import DayVisitHistogram from "@/components/DayVisitHistogram";
import WeekVisitHistogram from "@/components/WeekVisitHistogram";