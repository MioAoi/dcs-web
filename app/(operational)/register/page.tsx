"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/dist/client/link";

export default function Register() {
    const [username, setUsername] = useState("");
    const [nickname, setNickname] = useState("");
    const [password, setPassword] = useState("");
    const [password2, setPassword2] = useState(""); 
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [captcha, setCaptcha] = useState<{
        id: string;
        svg: string;
    } | null>(null);
    const [captchaAnswer, setCaptchaAnswer] = useState("");
    async function fetchCaptcha() {
        const response = await fetch("/api/captcha");
        const data = await response.json();
        setCaptcha({
            id: data.id,
            svg: data.svg
        });
    }
    useEffect(() => {
        fetchCaptcha();
    }, []);

    const router = useRouter();

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (password !== password2) {
            setError("两次输入的密码不一致");
            return;
        }

        const response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                username,
                password,
                nickname,
                captchaId: captcha?.id,
                captchaAnswer,
            }),
        });

        const result = await response.json();

        if (result.success) {
            setMessage("注册成功");
            setError("");
            setTimeout(() => {
                router.push("/");
            }, 1000);
        } else {
            setError(result.error);
        }
    }

    const usernameHint = (
        username.length < 3 ? "至少 3 个字符" :
        username.length > 15 ? "至多 15 个字符" :
        !/^\w*$/.test(username) ? "限用英、数、下划线" :
        /^[1-9][0-9]{4,9}$/.test(username) ? "不能是有效 QQ 号" :
        username ? "" : " ");
    const nicknameHint = (
        nickname.length < 1 ? "不能为空" :
        nickname.length > 63 ? "至多 63 个字符" :
        nickname ? "" : " ");
    const passwordHint = (
        password.length < 6 ? "至少 6 个字符" :
        password.length > 255 ? "至多 255 个字符" :
        password ? "" : " ");
    const password2Hint = (
        password2 !== password ? "须一致" :
        password2 ? "" : " ");
    const isValid = !(usernameHint || nicknameHint || passwordHint || password2Hint);

    return (
        <main>
            <div className="invwindow master-width"><img src="/images/logo.svg" alt="DCStream logo" /></div>
            <h1>注册</h1>

            <form className="glasswindow" onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.5rem' }}>
                <label>用户名<span className="error">{usernameHint}</span><br/>
                <span style={{ color: 'var(--cnt-blue1)'}}>^(!?[1-9]\d&#x7b;4,9&#x7d;)\w&#x7b;3,15&#x7d;$</span>
                <br/>
                    <input
                        type="text"
                        className="username"
                        style={{ minWidth: '9rem', width: '100%' }}
                        value={username}
                        autoComplete="username"
                        onChange={(e) => { setUsername(e.target.value); }}
                /></label>
                <label>显示名<span className="error">{nicknameHint}</span><br/>
                    <input
                        type="text"
                        style={{ width: '100%' }}
                        value={nickname}
                        onChange={(e) => { setNickname(e.target.value); }}
                /></label>
                <label>密码<span className="error">{passwordHint}</span><br/>
                    <input
                        type="password"
                        style={{ width: '100%' }}
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); }}
                /></label>
                <label>再次输入密码<span className="error">{password2Hint}</span><br/>
                    <input
                        type="password"
                        style={{ width: '100%' }}
                        value={password2}
                        onChange={(e) => { setPassword2(e.target.value); }}
                /></label>
                <label>验证码<br/>
                    {captcha && <div style={{ justifyContent: "center", display: "flex", backgroundColor: "#fff" }}>
                        <img 
                            src={`data:image/svg+xml;utf8,${encodeURIComponent(captcha.svg)}`} 
                            alt="captcha"
                            onClick={fetchCaptcha}
                            style={{ cursor: "pointer" }}
                        />
                    </div>}
                    <input
                        type="text"
                        style={{ minWidth: '4rem', width: '100%' }}
                        value={captchaAnswer}
                        onChange={(e) => setCaptchaAnswer(e.target.value)}
                /></label>
                { isValid ? <button onClick={handleSubmit} className="primary">注册</button> : <button className="disabled">注册</button> }
                <div className={"feedback " + (error ? "error" : "success")}>
                    {error || message}
                </div>
            </form>
            
            <div className="master-width invwindow">
                <Link href="/" className="Button escape">返回</Link>
            </div>
        </main>
    );
}
