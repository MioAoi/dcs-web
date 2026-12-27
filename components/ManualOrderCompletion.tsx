'use client';
import { useState } from "react";

export default function ManualOrderCompletion() {
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [orderNo, setOrderNo] = useState("");
    async function handleSubmit() {
        const data = await (await fetch("/api/manualOrderCompletion", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ orderNo })
        })).json();
        if (data.success) {
            setMessage("订单通过成功");
            setError("");
        } else {
            setError(data.error);
            setMessage("");
        }
    }
    return (<div className="glasswindow">
        <h2>手动通过订单</h2>
        <label>订单号<br/>
            <input type="text" className="mono32" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} />
        </label>
        <div className={"feedback " + (error ? "error" : "success")}>
            <p>{error || message}</p>
        </div>
        <button className="primary" onClick={() => handleSubmit()}>确定</button>
    </div>)
}
