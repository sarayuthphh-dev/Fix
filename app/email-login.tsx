"use client";
import {useState} from 'react';
import {Mail,Loader2} from 'lucide-react';
import {api} from './types';

export default function EmailLogin({ready,checking=false}:{ready:boolean;checking?:boolean}){
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [error,setError]=useState('');
 return <form onSubmit={async e=>{e.preventDefault();if(busy||!ready)return;const email=new FormData(e.currentTarget).get('email');setBusy(true);setError('');setMessage('');try{const d=await api<{message:string}>('/api/auth/email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});setMessage(d.message);}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>
 <div className="field"><label htmlFor="login-email">อีเมลที่ลงทะเบียนไว้</label><input id="login-email" name="email" type="email" required maxLength={150} autoComplete="email" inputMode="email" placeholder="name@cooperative.org" aria-describedby="login-email-help"/><small id="login-email-help">ใช้อีเมลผู้ติดต่อที่ผู้ดูแลตรวจสอบและอนุมัติแล้ว</small></div>
 <button className="btn btn-primary" disabled={!ready||busy||checking} type="submit">{busy?<Loader2 size={16} className="spinner"/>:<Mail size={16}/>}รับลิงก์เข้าใช้งาน</button>
 {!ready&&!checking&&<p className="portal-email-pending">การรับลิงก์อีเมลยังไม่เปิดให้บริการ กรุณาติดต่อผู้ดูแล</p>}
 {message&&<div className="portal-auth-message" role="status"><strong>ตรวจสอบอีเมลของคุณ</strong><p>{message}</p><p>ตรวจในจดหมายขยะด้วย และเปิดลิงก์ด้วยอุปกรณ์และเบราว์เซอร์เดียวกับที่ขอ</p></div>}
 {error&&<div className="form-error" role="alert">{error}</div>}
 </form>;
}
