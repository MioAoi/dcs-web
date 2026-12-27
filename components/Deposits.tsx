'use client';
import { formatMoneyFen } from '@/lib/money';
import { useState } from 'react';
import { formatTimeMagnitude } from '@/lib/datetime';
import { useRouter } from 'next/navigation';
import DatetimeSelect from '@/components/DatetimeSelect';
import { type DepositDiet } from '@/lib/types';

export function DepositDietSelect({ diets, now, onChange }: { 
    diets: DepositDiet[], 
    now: Date, 
    onChange?: (dietName: string) => void,
}) {
    return (
        <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "0.5rem"
        }}>
            {diets.map((diet) => (
            <label className="radio-card" key={diet.name}>
                <input
                    type="radio"
                    name="deposit-diet"
                    value={diet.name}
                    disabled={diet.availFrom !== null && new Date(diet.availFrom) > now || diet.availTill !== null && new Date(diet.availTill) < now}
                    onChange={() => onChange?.(diet.name)}
                />
                <p>充 <b>{formatMoneyFen(diet.cash, false)} </b><br/>
                赠 <b>{formatMoneyFen(diet.bonus, false)}</b><br/>
                { diet.bonusExpires ? <>有效期 <b>{formatTimeMagnitude(diet.bonusExpires)}</b></> : <span className="ignorable">不限时</span> }<br/>
                { diet.availTill ? <><b>{formatTimeMagnitude(new Date(diet.availTill).getTime() - now.getTime())}</b> 后下架</> : <span className="ignorable">常驻</span> }<br/>
                <span className={diet.remaining ? "" : "ignorable"}>剩 <b>{diet.remaining || '\u221e'}</b> 次</span></p>
            </label>))}
        </div>
    );
}

export function ManualDepositPanel({ userId, diets }: { 
    userId: number,
    diets: DepositDiet[],
}) {
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [dietByName, setDietByName] = useState(""); 
    const now = new Date();
    const [timestamp, SetTimestamp] = useState(now);

    async function handleManualDepositSubmit({ userId, dietName, manualTimeStamp } : { userId: number, dietName: string, manualTimeStamp: string }) {
        const response = await fetch('/api/manualDeposit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId, dietName, manualTimeStamp })
        });
        const result = await response.json();
        if (result.success) {
            setError("");
            setMessage("充值成功，3秒后刷新");
            setTimeout(() => location.reload(), 3000);
        } else {
            setError(result.error);
            setMessage("");
        }
    }

    return (<div className="glasswindow master-width"> <h3>手动定额充值</h3>
        <DepositDietSelect diets={diets} now={now} onChange={(dietName) => setDietByName(dietName)} />
        <label>到账时间戳<br />
            <DatetimeSelect defaultValue={timestamp.getTime()} onChange={(value) => SetTimestamp(value)} />
        </label>
        <div className={"feedback " + (error ? "error" : "success")}>
            <p>{error || message}</p>
        </div>
        <button className="Button" onClick={() => {
            const selectedDiet = dietByName;
            const manualTimeStamp = timestamp.toISOString();
            if (selectedDiet && manualTimeStamp) {
                handleManualDepositSubmit({ userId, dietName: selectedDiet, manualTimeStamp });
            }
        } }>提交</button>
    </div>)
}

export function UserDepositPanel({ userId, diets }: {
    userId: number,
    diets: DepositDiet[],
}) {
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [dietByName, setDietByName] = useState(""); 
    const now = new Date();

    const router = useRouter();
    async function handlePayment(dietName: string, bank: string) {
        const response =await fetch("/api/orderDeposit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId,
                dietName,
                bank,
                returnUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard`
            })
        });
        if (response.ok) {
            const { orderNo } = await response.json();
            setMessage("订单创建成功……");
            router.push(`/pay?order=${orderNo}`);
        } else {
            setError("内部错误");
        }
    }

    return (
        <div className="glasswindow master-width"> <h3>充值套餐</h3>
            <DepositDietSelect diets={diets} now={now} onChange={(dietName) => setDietByName(dietName)} />
            <div className={"feedback " + (error ? "error" : "success")}>
                <p>{error || message}</p>
            </div>
            <div className="bipartite">
                <div className="Button alipay" onClick={() => {
                    const selectedDiet = dietByName;
                    if (selectedDiet) {
                        handlePayment(selectedDiet, "alipay");
                    }
                }}>使用支付宝</div>
                <div className="Button wechat" onClick={() => {
                    const selectedDiet = dietByName;
                    if (selectedDiet) {
                        handlePayment(selectedDiet, "wxpay");
                    }
                }}>使用微信支付</div>
            </div>
        </div>
    );
}
