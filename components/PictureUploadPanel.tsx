'use client';
import { useState } from 'react';

export default function PictureUploadPanel() {
    const [file, setFile] = useState<File | null>(null);
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [crop, setCrop] = useState("no");
    async function handleUpload() {
        if (!file) return;
        const formData = new FormData();
        formData.append("image", file);
        formData.append("name", name);
        formData.append("crop", crop);

        const res = await fetch("/api/image/upload", {
            method: "POST",
            body: formData,
        });
        const data = await res.json();
        if (res.ok) {
            setMessage(`成功上传到 ${data.filename}`);
            setError("");
        } else {
            setError(data.error);
            setMessage("");
        }
    }
    return (
        <div className="glasswindow master-width" style={{ display: 'grid', gap: '0.5rem', gridTemplateColumns: '11rem 6rem 6rem' }}>
            <label style={{ gridColumn: '1 / span 3', gridRow: '1' }}>选择图片<br/>
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                        setFile(e.target.files ? e.target.files[0] : null)
                        if (e.target.files && e.target.files[0]) {
                            setName(e.target.files[0].name.replace(/\.[^.]+$/, ""));
                        }
                    }}
                />
            </label>
            <label style={{ gridColumn: '1', gridRow: '2' }}>图片名称<br/>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ width: '100%' }}
                />
            </label>
            <div style={{ gridColumn: '2', gridRow: '2' }}>
                <input type="checkbox" id="crop" onChange={(e) => setCrop(e.target.checked ? 'yes' : 'no')} /> <label htmlFor="crop">剪裁<p>(512px 正方形)</p></label>
            </div>
            <button type="submit" className="primary" onClick={handleUpload} style={{ gridColumn: '3', gridRow: '2' }}>上传</button>
            <div className={"feedback " + (error ? "error" : "success")} style={{ gridColumn: '1 / span 2', gridRow: '3' }}>
                {error || message}
            </div>
        </div>
    );
}
