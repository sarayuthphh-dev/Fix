"use client";
import {useEffect,useState} from 'react';
import {Mail,Loader2} from 'lucide-react';
import {api} from './types';

export default function EmailLogin({ready,checking=false}:{ready:boolean;checking?:boolean}){
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [error,setError]=useState('');const [cooldown,setCooldown]=useState(0);
 useEffect(()=>{if(!cooldown)return;const timer=setTimeout(()=>setCooldown(n=>n-1),1000);return()=>clearTimeout(timer);},[cooldown]);
 return <form onSubmit={async e=>{e.preventDefault();if(busy||!ready||cooldown)return;const email=new FormData(e.currentTarget).get('email');setBusy(true);setError('');setMessage('');try{const d=await api<{message:string}>('/api/auth/email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});setMessage(d.message);setCooldown(60);}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>
 <div className="field"><label htmlFor="login-email">อีเมลที่ลงทะเบียนไว้</label><input id="login-email" name="email" type="email" required maxLength={150} autoComplete="email" inputMode="email" placeholder="name@cooperative.org" aria-describedby="login-email-help"/><small id="login-email-help">ใช้อีเมลผู้ติดต่อที่ผู้ดูแลตรวจสอบและอนุมัติแล้ว</small></div>
 <button className="btn btn-primary" disabled={!ready||busy||checking||cooldown>0} type="submit">{busy?<Loader2 size={16} className="spinner"/>:<Mail size={16}/>}รับลิงก์เข้าใช้งาน</button>
 {cooldown>0&&<small>ขอใหม่ได้ใน {cooldown} วินาที ระหว่างนี้ให้เปิดอีเมลฉบับล่าสุด</small>}
 {!ready&&!checking&&<p className="portal-email-pending">การรับลิงก์อีเมลยังไม่เปิดให้บริการ กรุณาติดต่อผู้ดูแล</p>}
 {message&&<div className="portal-auth-message" role="status"><strong>ตรวจสอบอีเมลของคุณ</strong><p>{message}</p><p>เปิดเฉพาะอีเมลฉบับล่าสุด และตรวจในจดหมายขยะด้วย</p><p>ถ้าขอในคอมพิวเตอร์ ให้เปิดลิงก์ในคอมพิวเตอร์และเบราว์เซอร์เดิม ถ้าจะเข้าใน iPhone ให้เปิดหน้านี้ใน Safari แล้วขอลิงก์ใหม่บน iPhone</p></div>}
 {error&&<div className="form-error" role="alert">{error}</div>}
 </form>;
}
