"use client";
import {useState} from 'react';
import {KeyRound,Loader2} from 'lucide-react';
import {Modal} from './components';
import {api} from './types';
export default function StaffPassword({email,onClose,onDone}:{email:string;onClose:()=>void;onDone:()=>void}){
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 return <Modal title="ตั้งรหัสผ่านเจ้าหน้าที่" subtitle={email} onClose={()=>{if(!busy)onClose();}}><form className="form-grid" onSubmit={async e=>{e.preventDefault();if(busy)return;const f=new FormData(e.currentTarget);if(f.get('password')!==f.get('confirmation')){setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');return;}setBusy(true);setError('');try{await api('/api/registry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'staff.password',email,password:f.get('password')})});onDone();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>
 <div className="field full"><label htmlFor="staff-new-password">รหัสผ่านใหม่</label><input id="staff-new-password" name="password" type="password" required minLength={12} maxLength={64} autoComplete="new-password"/><small>อย่างน้อย 12 ตัวอักษร ใช้รหัสที่ไม่ซ้ำกับระบบอื่น</small></div><div className="field full"><label htmlFor="staff-confirm-password">ยืนยันรหัสผ่านใหม่</label><input id="staff-confirm-password" name="confirmation" type="password" required minLength={12} maxLength={64} autoComplete="new-password"/></div><p className="article-note field full">เมื่อบันทึก เจ้าหน้าที่ต้องเข้าสู่ระบบใหม่ด้วยรหัสผ่านนี้ อุปกรณ์ที่เคยเข้าสู่ระบบจะถูกยกเลิกสิทธิ์เดิม</p>{error&&<div className="form-error field full" role="alert">{error}</div>}<button className="btn btn-primary" disabled={busy} style={{gridColumn:'1/-1'}}>{busy?<Loader2 size={16} className="spinner"/>:<KeyRound size={16}/>}บันทึกรหัสผ่าน</button></form></Modal>;
}
