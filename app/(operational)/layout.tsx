import fs from 'fs';
import path from 'path';
import { requireStaff } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function OperationalLayout({ children }: { children: React.ReactNode }) {
    const maintenance = fs.readFileSync(path.join(process.cwd(), '在维护否.txt'), 'utf-8').charAt(0) === 'y';
    if (maintenance && !(await requireStaff()))
        redirect('/maint');
    return (
        <>
            {children}
        </>
    );
}
