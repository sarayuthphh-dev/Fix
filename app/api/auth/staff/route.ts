import {z} from 'zod';
import {limited} from '../../../../lib/limits';
import {checkStaffPassword,createStaffSession,staffSessionSeconds,staffModeSeconds} from '../../../../lib/staff-auth';
import {setCookie} from '../../../../lib/auth-cookies';
import {json,readJson,HttpError,failure} from '../../../../lib/http';

export async function POST(request:Request){try{
 const parsed=z.object({email:z.string().trim().email().max(150),password:z.string().min(1).max(64).refine(p=>new TextEncoder().encode(p).length<=72)}).safeParse(await readJson(request,3000));if(!parsed.success)throw new HttpError(400,'กรุณากรอกอีเมลและรหัสผ่านให้ถูกต้อง');const email=parsed.data.email.toLowerCase();
 // Per-account throttling is shared across source IPs, while IP throttling limits enumeration.
 if(await limited(request,'staff-login-ip',20,900000)||await limited(new Request(request.url,{headers:{'cf-connecting-ip':'staff-account'}}),'staff-login:'+email,10,900000))throw new HttpError(429,'เข้าสู่ระบบบ่อยเกินไป กรุณารอ 15 นาทีแล้วลองใหม่');
 const row=await checkStaffPassword(email,parsed.data.password);if(!row)throw new HttpError(401,'อีเมลหรือรหัสผ่านไม่ถูกต้อง หรือบัญชีถูกระงับ');const token=await createStaffSession(row.email,row.version);
 const response=json({ok:true});response.headers.append('Set-Cookie',setCookie(request,'staff',token,staffSessionSeconds));response.headers.append('Set-Cookie',setCookie(request,'staff_mode','1',staffModeSeconds));for(const name of ['access','refresh','pkce'])response.headers.append('Set-Cookie',setCookie(request,name,'',0));return response;
}catch(e){return failure(e);}}
