"use client";
import {useState} from 'react';
import {ShieldCheck,LogIn,Loader2,ArrowUpRight} from 'lucide-react';
import {api} from './types';
export default function StaffLogin({returnTo}:{returnTo:string}){
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 return <main className="access-screen"><section className="card staff-login-card"><ShieldCheck size={38}/><h1>เข้าสู่ระบบเจ้าหน้าที่</h1><p>ใช้อีเมลและรหัสผ่านที่ผู้ดูแลกำหนด</p><form onSubmit={async e=>{e.preventDefault();if(busy)return;setBusy(true);setError('');try{const fields=Object.fromEntries(new FormData(e.currentTarget));await api('/api/auth/staff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)});window.location.assign(returnTo);}catch(e){setError((e as Error).message);setBusy(false);}}}>
 <div className="field"><label htmlFor="staff-login-email">อีเมลเจ้าหน้าที่</label><input id="staff-login-email" name="email" type="email" required maxLength={150} autoComplete="username" placeholder="officer@example.org"/></div>
 <div className="field"><label htmlFor="staff-login-password">รหัสผ่าน</label><input id="staff-login-password" name="password" type="password" required maxLength={64} autoComplete="current-password"/></div>
 {error&&<div className="form-error" role="alert">{error}</div>}<button className="btn btn-primary" type="submit" disabled={busy}>{busy?<Loader2 size={17} className="spinner"/>:<LogIn size={17}/>}เข้าสู่ระบบ</button></form><p className="staff-login-help">ยังไม่มีรหัสผ่านหรือลืมรหัสผ่าน ให้ติดต่อผู้ดูแลเพื่อกำหนดรหัสใหม่</p>
 <details><summary>ผู้ดูแลที่ยังไม่ได้ตั้งรหัสผ่าน</summary><p>เข้าสู่ระบบด้วยบัญชีเดิม แล้วไปที่ ทะเบียนสหกรณ์ → เจ้าหน้าที่ → ตั้งรหัสผ่านของฉัน</p><a className="text-link" href={'/api/auth/native?return_to='+encodeURIComponent(returnTo)} target="_top">เข้าสู่ระบบด้วย ChatGPT เดิม <ArrowUpRight size={15}/></a></details><a className="text-link" href="/">กลับหน้ารับแจ้งสำหรับสหกรณ์</a></section></main>;
}
