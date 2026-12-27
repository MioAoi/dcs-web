'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Goods } from '@/lib/types';
import { formatMoneyFen } from '@/lib/money';

export function GoodsCreate() {
    const [desc, setDesc] = useState('');
    const [picture, setPicture] = useState('');
    const [price, setPrice] = useState(0);
    const [stock, setStock] = useState(0);

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    async function createGoods() {
        const res= await fetch('/api/goods', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ desc, picture, price, stock })
        });
        const data = await res.json();
        if (!res.ok) {
            setError(data.error);
            setMessage('');
        } else {
            setError('');
            setMessage('创建成功');
            setTimeout(() => location.reload(), 1000);
            setDesc('');
            setPicture('');
            setPrice(0);
            setStock(0);
        }
    }
    return (<div className="glasswindow master-width" style={{ display: 'grid', gap: '0.5rem', gridTemplateColumns: '4rem 9.5rem 4.5rem 4.5rem' }}>
        <label style={{ gridRow: '1', gridColumn: '2' }}>名称<br/>
            <input type="text" value={desc} style={{ width: '100%' }} onChange={e => setDesc(e.target.value)} />
        </label>
        <label style={{ gridRow: '2', gridColumn: '2' }}>图片名<br/>
            <input type="text" value={picture} style={{ width: '100%' }} onChange={e => setPicture(e.target.value)} />
        </label>
        <label style={{ gridRow: '1', gridColumn: '3' }}>价格<br/>
            <input type="number" step="0.01" min="0" value={price / 100} style={{ width: '100%' }} onChange={e => setPrice(Math.round(Number(e.target.value) * 100))} />
        </label>
        <label style={{ gridRow: '1', gridColumn: '4' }}>库存<br/>
            <input type="number" step="1" min="0" value={stock} style={{ width: '100%' }} onChange={e => setStock(Number(e.target.value))} />
        </label>
        <button className="primary" style={{ gridRow: '2', gridColumn: '3 / span 2' }} onClick={createGoods}>
            创建
        </button>
        <div className={'feedback ' + (error ? 'error' : 'success')} style={{ gridRow: '3', gridColumn: '1 / span 4' }}>
            {error || message}
        </div>
    </div>)
}

export function GoodsManage({ goods }: { goods: Goods }) {
    const [desc, setDesc] = useState(goods.desc);
    const [picture, setPicture] = useState(goods.picture);
    const [price, setPrice] = useState(goods.price);
    const [stock, setStock] = useState(goods.stock);

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    async function updateGoods() {
        const res = await fetch(`/api/goods/${goods.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ desc, picture, price, stock })
        });
        const data = await res.json();
        if (!res.ok) {
            setError(data.error);
            setMessage('');
        } else {
            setError('');
            setMessage('更新成功');
            setTimeout(() => location.reload(), 1000);
        }
    }
    async function deleteGoods() {
        const res = await fetch(`/api/goods/${goods.id}`, {
            method: 'DELETE'
        });
        const data = await res.json();
        if (!res.ok) {
            setError(data.error);
            setMessage('');
        } else {
            setError('');
            setMessage('删除成功');
            setTimeout(() => location.reload(), 1000);
        }
    }
    return (<div className="glasswindow master-width" style={{ display: 'grid', gap: '0.5rem', gridTemplateColumns: '4rem 9.5rem 4.5rem 4.5rem' }}>
        <img src={`/picture/${picture}`} alt={desc} style={{ gridRow: '1 / span 2', gridColumn: '1', width: '100%', height: 'auto', alignSelf: 'center' }} />
        <label style={{ gridRow: '1', gridColumn: '2' }}>名称<br/>
            <input type="text" value={desc} style={{ width: '100%' }} onChange={e => setDesc(e.target.value)} />
        </label>
        <label style={{ gridRow: '2', gridColumn: '2' }}>图片名<br/>
            <input type="text" value={picture} style={{ width: '100%' }} onChange={e => setPicture(e.target.value)} />
        </label>
        <label style={{ gridRow: '1', gridColumn: '3' }}>价格<br/>
            <input type="number" step="0.01" min="0" value={price / 100} style={{ width: '100%' }} onChange={e => setPrice(Math.round(Number(e.target.value) * 100))} />
        </label>
        <label style={{ gridRow: '1', gridColumn: '4' }}>库存<br/>
            <input type="number" step="1" min="0" value={stock} style={{ width: '100%' }} onChange={e => setStock(Number(e.target.value))} />
        </label>
        <button className="primary" style={{ gridRow: '2', gridColumn: '3' }} onClick={updateGoods}>
            更新
        </button>
        <button className="danger" style={{ gridRow: '2', gridColumn: '4' }} onClick={deleteGoods}>
            删除
        </button>
        <div className={'feedback ' + (error ? 'error' : 'success')} style={{ gridRow: '3', gridColumn: '2 / span 3' }}>
            {error || message}
        </div>
    </div>);
}

export function GoodsInfo({ goods, userCashBalance }: {
    goods: Goods,
    userCashBalance: number
}) {
    const [amount, setAmount] = useState(1);
    
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const router = useRouter();
    async function purchaseGoods() {
        setError("");
        setMessage("");
        const res = await fetch("/api/purchase", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ goodsId: goods.id, amount })
        });
        const data = await res.json();
        if (!res.ok) {
            setError(data.error || "购买失败");
        } else {
            setMessage("购买成功");
            setTimeout(() => {
                router.push("/shop/bought");
            }, 1000);
        }
    }

    return (<div className="glasswindow master-width" style={{ display: 'grid', gap: '0.5rem', gridTemplateColumns: '4rem 9.5rem 2rem 3.3rem 3.2rem' }}>
        <img src={`/picture/${goods.picture}`} alt={goods.desc} style={{ gridRow: '1 / span 2', gridColumn: '1', width: '100%', height: 'auto', alignSelf: 'center' }} />
        <dl style={{ gridRow: '1', gridColumn: '2' }}>
            <dt>名称</dt>
            <dd>{goods.desc}</dd>
        </dl>
        <dl style={{ gridRow: '1', gridColumn: '4' }}>
            <dt>价格</dt>
            <dd>{formatMoneyFen(goods.price)}</dd>
        </dl>
        <dl style={{ gridRow: '1', gridColumn: '3' }}>
            <dt>库存</dt>
            {goods.stock >= 5 ? <dd>有</dd> : <dd className="money-owe">或无</dd>}
        </dl>
        <label style={{ gridRow: '1', gridColumn: '5' }}>购买数量<br/>
            <input type="number" step="1" min="1" value={amount} style={{ width: '100%' }} onChange={e => setAmount(Number(e.target.value))} />
        </label>
        <div className={'feedback ' + (error ? 'error' : 'success')} style={{ gridRow: '2', gridColumn: '2' }}>
            {error || message}
        </div>
        { userCashBalance >= goods.price * amount ?
            <button className="primary" style={{ gridRow: '2', gridColumn: '3 / span 3' }} onClick={purchaseGoods}>
                购买
            </button>
        :
            <button className="disabled" style={{ gridRow: '2', gridColumn: '3 / span 3' }}>
                购买
            </button>
        }
    </div>)
}
