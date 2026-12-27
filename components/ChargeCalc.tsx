"use client";
import { useState } from "react";
import { formatMoneyFen } from "@/lib/money";
import { calculateCharge } from "@/lib/pricingv2";
import DatetimeSelect from "@/components/DatetimeSelect";
import rater from "@/profiles/ratev2/normal";

export default function ChargeCalc() {
    const [enterTime, setEnterTime] = useState(Date.now());
    const [leaveTime, setLeaveTime] = useState(Date.now());

    let price = null;
    if (enterTime && leaveTime) {
        price = calculateCharge(new Date(enterTime), new Date(leaveTime), rater);
    }
    
    return (<div className="glasswindow master-width"><h2>价格计算器</h2>
        <div>
            <label><span className="">进店</span>
                <DatetimeSelect defaultValue={enterTime} onChange={(value) => setEnterTime(value.getTime())} />
            </label>
            <label><span className="">离店</span>
                <DatetimeSelect defaultValue={leaveTime} onChange={(value) => setLeaveTime(value.getTime())} />
            </label>
            <dl>
                <dt>价格</dt>
                <dd className="info-value">{price ? formatMoneyFen(price.total) : "未计算"}</dd>
                <dt>明细</dt>
                <dd>{price?.priceDetail || "未计算"}</dd>
            </dl>
        </div>
    </div>)
}
