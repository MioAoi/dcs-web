'use server';
import fs from 'fs';
import path from 'path';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';

export default async function MaintenancePage() {
    const maintenance = fs.readFileSync(path.join(process.cwd(), "在维护否.txt"), "utf-8").charAt(0) === "y";
    if (!maintenance)
        redirect('/');
    if (await requireStaff())
        redirect('/');
    return (
        <main>
            <div className="invwindow master-width"><img src="/images/logo.svg" alt="DCStream logo" /></div>
            <div className="windowlike master-width" style={{ textIndent: '1rem' }}><h2>停业通知</h2>
                <p>为了给打造更安全的环境，直流会馆正在筹备下一阶段的去向。</p>
                <p>届时，我们一并挂起了网页端的服务。</p>
                <div style={{ display: 'flex', marginTop: '1rem', paddingRight: '1rem', justifyContent: 'flex-end', textAlign: 'center' }}>
                    澪碧衣<br/>
                    2026.12.31
                </div>
            </div>
        </main>
    );
}
