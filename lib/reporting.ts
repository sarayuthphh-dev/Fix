import {z} from 'zod';
import type {TicketData} from '../app/types';
import {statuses,requestTypes} from '../app/types';

const day=z.string().refine(v=>{if(!v)return true;const n=Date.parse(v+'T00:00:00Z');return /^\d{4}-\d{2}-\d{2}$/.test(v)&&v>='2000-01-01'&&v<='2199-12-31'&&Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===v;},'วันที่ไม่ถูกต้อง');
export const reportFilterSchema=z.object({from:day.default(''),to:day.default(''),cooperative:z.string().max(240).default(''),program:z.string().max(200).default(''),requestType:z.enum(['','issue','change']).default(''),status:z.enum(['','open','new','progress','waiting','resolved']).default(''),approval:z.enum(['','pending','approved','rejected','not_required']).default(''),q:z.string().trim().max(200).default('')}).refine(f=>!f.from||!f.to||f.from<=f.to,'วันที่เริ่มต้นต้องไม่เกินวันที่สิ้นสุด');
export type ReportFilters=z.infer<typeof reportFilterSchema>;
export const emptyReportFilters:ReportFilters={from:'',to:'',cooperative:'',program:'',requestType:'',status:'',approval:'',q:''};
export const approvalLabels:Record<string,string>={pending:'รออนุมัติ',approved:'อนุมัติแล้ว',rejected:'ไม่อนุมัติ',not_required:'ไม่ต้องอนุมัติ'};
export const reportStatusLabels={...statuses,open:'ยังไม่ปิดเรื่อง',resolved:'แก้ไขแล้ว / ปิดเรื่อง'};
export type ReportRow=Pick<TicketData,'id'|'cooperativeId'|'office'|'number'|'title'|'reporter'|'assignee'|'program'|'requestType'|'status'|'approvalStatus'|'createdAt'>;
export const cooperativeKey=(t:Pick<ReportRow,'cooperativeId'|'office'>)=>t.cooperativeId?'id:'+t.cooperativeId:'legacy:'+t.office;
export const reportDayStart=(day:string)=>Date.parse(day+'T00:00:00+07:00');
export function matchesReport(t:ReportRow,f:ReportFilters){return (!f.from||t.createdAt>=reportDayStart(f.from))&&(!f.to||t.createdAt<reportDayStart(f.to)+86400000)&&(!f.cooperative||cooperativeKey(t)===f.cooperative)&&(!f.program||t.program===f.program)&&(!f.requestType||(t.requestType||'issue')===f.requestType)&&(!f.status||(f.status==='open'?t.status!=='resolved':t.status===f.status))&&(!f.approval||t.approvalStatus===f.approval)&&(!f.q||[t.number,t.title,t.office,t.reporter,t.assignee].some(v=>v.toLowerCase().includes(f.q.toLowerCase())));}
export function reportSummary(rows:ReportRow[]){const grouped=new Map<string,{key:string;name:string;total:number;changes:number;issues:number;pending:number;open:number;closed:number}>();for(const t of rows){const key=cooperativeKey(t);const g=grouped.get(key)||{key,name:t.office||'ไม่ระบุสหกรณ์',total:0,changes:0,issues:0,pending:0,open:0,closed:0};g.total++;t.requestType==='change'?g.changes++:g.issues++;if(t.approvalStatus==='pending')g.pending++;t.status==='resolved'?g.closed++:g.open++;grouped.set(key,g);}return [...grouped.values()].sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,'th'));}
export function reportStatus(t:Pick<ReportRow,'status'|'approvalStatus'>){return t.approvalStatus==='rejected'&&t.status==='resolved'?'ปิดเรื่อง (ไม่อนุมัติ)':statuses[t.status]||t.status;}
export function reportConditions(f:ReportFilters,rows:ReportRow[]){return [['วันที่แจ้งเริ่มต้น',f.from||'ไม่จำกัด'],['วันที่แจ้งสิ้นสุด',f.to||'ไม่จำกัด'],['สหกรณ์',f.cooperative?(rows.find(t=>cooperativeKey(t)===f.cooperative)?.office||f.cooperative):'ทุกสหกรณ์'],['โปรแกรม',f.program||'ทุกโปรแกรม'],['ประเภทเรื่อง',f.requestType?requestTypes[f.requestType]:'ทุกประเภท'],['สถานะดำเนินการ',f.status?reportStatusLabels[f.status]:'ทุกสถานะ'],['การอนุมัติ',f.approval?approvalLabels[f.approval]:'ทุกสถานะอนุมัติ'],['คำค้นหา',f.q||'ไม่ระบุ']];}

export function reportActions(t:Pick<TicketData,'events'>){return [...(t.events||[])].sort((a,b)=>a.at-b.at);}
