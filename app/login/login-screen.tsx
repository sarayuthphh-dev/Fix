"use client";
import {useEffect,useState} from 'react';
import {BookOpen,ArrowLeft,ArrowUpRight,Mail,ShieldCheck,Loader2,LogOut,Building2} from 'lucide-react';
import {api} from '../types';
import EmailLogin from '../email-login';
import './login.css';
import {authMessages,authFragmentTarget} from '../../lib/auth-return';

type Session={user:{name:string;email:string;role:string;authMethod?:string}|null;cooperatives:{id:string;name:string}[];emailLoginReady:boolean};
export default function CooperativeLogin({initialAuthError}:{initialAuthError:string}){
 const [session,setSession]=useState<Session|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [authError,setAuthError]=useState(initialAuthError?authMessages[initialAuthError]||authMessages['link-rejected']:'');const [busy,setBusy]=useState(false);
 async function load(){setLoading(true);setError('');try{setSession(await api<Session>('/api/session'));}catch{setError('ตรวจสอบสถานะเข้าสู่ระบบไม่ได้ กรุณาลองใหม่');}finally{setLoading(false);}}
 useEffect(()=>{const target=authFragmentTarget();if(target){window.location.replace(target);return;}load();},[]);
 const staff=session?.user?.role==='admin'||session?.user?.role==='agent';
 return <div className="coop-login"><header className="coop-login-header"><a className="brand" href="/" style={{padding:0}}><div className="brand-mark"><BookOpen size={23}/></div><div><div className="brand-name">CADUN Support</div><div className="brand-sub">สำนักงานตรวจบัญชีสหกรณ์อุทัยธานี</div></div></a><a className="text-link" href="/"><ArrowLeft size={16}/>กลับหน้าแจ้งปัญหา</a></header>
 <main className="coop-login-main"><section className="coop-login-intro"><span className="coop-login-kicker"><ShieldCheck size={18}/>พื้นที่ผู้ติดต่อสหกรณ์</span><h1>เข้าสู่ระบบสหกรณ์</h1><p>ดูเรื่องที่แจ้ง ติดตามการดำเนินงาน และส่งคำขอแก้ไขของสหกรณ์ที่คุณได้รับสิทธิ์</p><ol><li><strong>กรอกอีเมลที่ลงทะเบียนไว้</strong><span>ผู้ดูแลต้องอนุมัติผู้ติดต่อของสหกรณ์ก่อนใช้งาน</span></li><li><strong>เปิดลิงก์ที่ได้รับทางอีเมล</strong><span>ใช้เบราว์เซอร์เดียวกับที่กดขอลิงก์ ไม่ต้องตั้งรหัสผ่าน</span></li><li><strong>เข้าสู่หน้าติดตามเรื่องของสหกรณ์</strong><span>แสดงเฉพาะข้อมูลของสหกรณ์ที่คุณได้รับสิทธิ์</span></li></ol><p className="coop-login-note">หากได้รับอีเมลหัวข้อ “Confirm your email address” ให้กดลิงก์ยืนยันในอีเมล ระบบจะตรวจสิทธิ์และพากลับมาที่เว็บ</p></section>
 <section className="card coop-login-card" aria-labelledby="coop-login-card-title"><div className="portal-aside-icon"><Mail size={25}/></div><h2 id="coop-login-card-title">{session?.user?'คุณเข้าสู่ระบบแล้ว':'รับลิงก์เข้าสู่ระบบ'}</h2>
 {authError&&<div className="form-error" role="alert">{authError}</div>}
 {error&&<div className="form-error" role="alert">{error}<button className="text-link" onClick={load}>ลองใหม่</button></div>}
 {loading?<p role="status" className="coop-login-loading"><Loader2 size={18} className="spinner"/>กำลังตรวจสอบสถานะ...</p>:error&&!session?null:session?.user?<><p>{session.user.name}<br/>{session.user.email}</p><div className="portal-memberships">{session.cooperatives.map(c=><span key={c.id}><Building2 size={14}/>{c.name}</span>)}</div><a className="btn btn-primary" href={staff?'/manage':'/?view=tickets'}>{staff?'เปิดพื้นที่เจ้าหน้าที่':'ดูเรื่องของสหกรณ์'}<ArrowUpRight size={16}/></a><button className="btn btn-secondary" disabled={busy} onClick={async()=>{setBusy(true);try{await api('/api/auth/logout',{method:'POST'});if(session.user?.authMethod==='chatgpt'){window.location.href='/signout-with-chatgpt?return_to=/login';return;}setAuthError('');await load();}catch{setError('ออกจากระบบไม่สำเร็จ กรุณาลองใหม่');}finally{setBusy(false);}}}><LogOut size={16}/>ออกจากระบบ</button></>:<><p>สำหรับผู้ติดต่อสหกรณ์ที่ลงทะเบียนและได้รับอนุมัติแล้ว</p><EmailLogin ready={!!session?.emailLoginReady} checking={loading}/><div className="portal-divider"/><a className="coop-login-register" href="/?register=1">ยังไม่ได้ลงทะเบียน? ขอสิทธิ์ผู้ติดต่อสหกรณ์ <ArrowUpRight size={15}/></a><a className="portal-native-link" href="/api/auth/native?return_to=/%3Fview%3Dtickets" target="_top">เข้าสู่ระบบด้วย ChatGPT ที่ใช้อีเมลตรงกับทะเบียน</a></>}
 </section></main><footer className="coop-login-footer">CAD Support · ระบบแจ้งปัญหาการใช้งานโปรแกรมกรมตรวจบัญชีสหกรณ์<a href="/manage">เข้าสู่ระบบเจ้าหน้าที่ <ArrowUpRight size={14}/></a></footer></div>;
}
