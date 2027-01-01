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
            <div className="windowlike master-width" style={{ textIndent: '1rem' }}><h2>搬迁公告</h2>
                <p style={{ textIndent: '0' }}>亲爱的顾客们：</p>
                <p>大家好！我们是直流会馆。感谢大家一路以来的陪伴与支持，这给了我们继续前行的动力。</p>
                <p>但是因多方面考量，很遗憾地告诉大家，我们不得不作出如下决定：直流会馆即日起将暂停营业，并搬离运河湾知识产权园。这是一个困难的决定，我们反复权衡、几经不舍，才走到这一步；不过，前路仍有转机，我们也已找到新的去处。</p>
                <p>经管理层最新决议，我们将搬迁至宝山区的顾众湾398科创，并择期重新开放。新址仍是一个地铁沿线的好地方，期待在那里与大家重逢。</p>
                <p>重新开放后，现有余额和赠点可继续使用，欢迎大家届时继续支持我们。因搬迁给部分顾客带来不便，我们深表歉意。退款通道将于稍后开放，届时您可在通道中提交退款申请，退回此前储值的现金部分；具体安排将另行通知。</p>
                <p>离开是为了更好地回来。感谢大家的理解与等待，我们新址见。</p>
                <div style={{ display: 'flex', marginTop: '1rem', paddingRight: '1rem', justifyContent: 'flex-end', textAlign: 'center' }}>
                    直流会馆管理层<br/>
                    2026.1.1
                </div>
            </div>
        </main>
    );
}
