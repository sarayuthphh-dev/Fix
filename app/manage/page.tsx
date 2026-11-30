"use client";
import {useEffect,useState} from 'react';
import Dashboard from '../dashboard';
import {api} from '../types';
import StaffLogin from '../staff-login';
import {ShieldCheck,ArrowUpRight} from 'lucide-react';
export default function Manage(){const [allowed,setAllowed]=useState<boolean|null>(null);const [returnTo,setReturnTo]=useState('/manage');useEffect(()=>{const params=new URLSearchParams(window.location.search);const ticket=params.get('ticket');if(ticket&&/^[0-9a-f-]{36}$/i.test(ticket))setReturnTo('/manage?ticket='+encodeURIComponent(ticket));else if(['line','reports','registry'].includes(params.get('view')||''))setReturnTo('/manage?view='+params.get('view')+(params.get('view')==='registry'&&['email-requests','staff'].includes(params.get('tab')||'')?'&tab='+params.get('tab'):''));api<{user:{role:string}|null}>('/api/session').then(d=>setAllowed(d.user?.role==='admin'||d.user?.role==='agent')).catch(()=>setAllowed(false));},[]);if(allowed===null)return <main className="access-screen"><ShieldCheck size={32}/><p>กำลังตรวจสอบสิทธิ์เจ้าหน้าที่...</p></main>;if(!allowed)return <StaffLogin returnTo={returnTo}/>;return <Dashboard/>;}
