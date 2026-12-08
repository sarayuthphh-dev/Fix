import {env} from 'cloudflare:workers';
import {z} from 'zod';
import {resolveActor} from '../../../../lib/auth';
import {json,readJson,HttpError,failure} from '../../../../lib/http';

function database(){if(!env.DB)throw new HttpError(503,'ฐานข้อมูลยังไม่พร้อม');return env.DB;}
async function cleanFiles(){const db=database();
 const rows=await db.prepare("SELECT id,target FROM registry_events WHERE action='cooperative.files.pending' LIMIT 100").all<{id:string;target:string}>();
 for(const row of rows.results){try{const attachments=JSON.parse(row.target) as {key:string}[];const keys=attachments.map(f=>f.key);if(keys.length){if(!env.BUCKET)continue;await env.BUCKET.delete(keys);}await db.prepare('DELETE FROM registry_events WHERE id=?').bind(row.id).run();}catch{console.error('Cooperative attachment cleanup is pending.');}}
 return (await db.prepare("SELECT count(*) AS count FROM registry_events WHERE action='cooperative.files.pending'").first<{count:number}>())?.count||0;
}
export async function POST(request:Request){try{
 const actor=await resolveActor(request);if(actor?.role!=='admin')throw new HttpError(actor?403:401,'เฉพาะผู้ดูแลระบบที่ลบข้อมูลได้');
 const db=database();const data=z.object({scope:z.enum(['one','all','cleanup']),id:z.string().uuid().optional(),confirmation:z.string()}).parse(await readJson(request,2000));
 if(data.confirmation!==(data.scope==='all'?'ลบทั้งหมด':'DELETE'))throw new HttpError(400,'กรุณายืนยันการลบให้ถูกต้อง');
 if(data.scope==='cleanup')return json({ok:true,pending:await cleanFiles()});
 if(data.scope==='one'&&!data.id)throw new HttpError(400,'กรุณาเลือกสหกรณ์');
 if(data.scope==='one'&&!await db.prepare('SELECT id FROM cooperatives WHERE id=?').bind(data.id!).first())throw new HttpError(404,'ไม่พบสหกรณ์');
 const ticketWhere=data.scope==='all'?'':' WHERE cooperative_id=?';const coopWhere=data.scope==='all'?'':' WHERE id=?';
 const statement=(sql:string)=>data.scope==='one'?db.prepare(sql).bind(data.id!):db.prepare(sql);
 const auditDelete=data.scope==='all'?db.prepare("DELETE FROM registry_events WHERE (action LIKE 'cooperative.%' OR action LIKE 'contact.%' OR action='import' OR action LIKE 'line.email.%' OR action='email.link.request') AND action<>'cooperative.files.pending'"):db.prepare("DELETE FROM registry_events WHERE target=? OR target LIKE ?").bind(data.id!,data.id!+':%');
 // Queue attachment cleanup and delete relational data atomically. Failed R2 cleanup can be retried.
 await db.batch([auditDelete,
  statement("INSERT INTO registry_events(id,actor,action,target,at) SELECT 'purge:'||id,'system','cooperative.files.pending',attachments,CAST(unixepoch()*1000 AS INTEGER) FROM tickets"+ticketWhere),
  statement('DELETE FROM line_notifications WHERE ticket_id IN (SELECT id FROM tickets'+ticketWhere+')'),
  statement('DELETE FROM tickets'+ticketWhere),statement('DELETE FROM contacts'+(data.scope==='all'?'':' WHERE cooperative_id=?')),statement('DELETE FROM cooperatives'+coopWhere),
  db.prepare('INSERT INTO registry_events(id,actor,action,target,at) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),actor.email,'registry.purge',data.scope==='all'?'all':data.id!,Date.now())]);
 return json({ok:true,pending:await cleanFiles()});
}catch(e){if(e instanceof z.ZodError)return json({error:'คำสั่งลบไม่ถูกต้อง'},400);return failure(e);}}
