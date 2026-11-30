import {provider,readCookie,setCookie,memberships,authConfig} from '../../../lib/auth';
import {providerAuthReason} from '../../../lib/auth-return';
import {revokeStaffSession} from '../../../lib/staff-auth';
export async function GET(request:Request){const result=(error?:string)=>{const headers=new Headers({Location:error?'/login?auth_error='+error:'/?view=tickets','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});if(!error)headers.append('Set-Cookie',setCookie(request,'pkce','',0));return new Response(null,{status:303,headers});};try{
 const params=new URL(request.url).searchParams;if(params.has('error')||params.has('error_code'))return result(providerAuthReason(params.get('error_code')||undefined));
 const code=params.get('code');const verifier=readCookie(request,'pkce');if(!authConfig())return result('unavailable');if(!code||code.length>500)return result('invalid-link');if(!verifier)return result('browser');
 const res=await provider('/token?grant_type=pkce',{method:'POST',body:JSON.stringify({auth_code:code,code_verifier:verifier})});if(!res.ok)return result('expired');
 const d=await res.json() as {access_token:string;refresh_token:string;expires_in:number;user:{email?:string;email_confirmed_at?:string}};
 if(!d.access_token||!d.refresh_token||!d.user.email||!d.user.email_confirmed_at||!(await memberships(d.user.email.toLowerCase())).length)return result('not-approved');
 await revokeStaffSession(request);const response=result();for(const name of ['staff','staff_mode'])response.headers.append('Set-Cookie',setCookie(request,name,'',0));response.headers.append('Set-Cookie',setCookie(request,'access',d.access_token,d.expires_in));response.headers.append('Set-Cookie',setCookie(request,'refresh',d.refresh_token,604800));return response;
}catch{return result('unavailable');}}
