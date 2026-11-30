import {setCookie} from '../../../../lib/auth-cookies';
import {revokeStaffSession} from '../../../../lib/staff-auth';
export async function GET(request:Request){
 const value=new URL(request.url).searchParams.get('return_to')||'/manage';let target='/manage';
 try{const parsed=new URL(value,'https://internal.invalid');if(parsed.origin==='https://internal.invalid'&&['/','/manage','/login'].includes(parsed.pathname))target=parsed.pathname+parsed.search;}catch{}
 await revokeStaffSession(request);const response=new Response(null,{status:303,headers:{Location:'/signin-with-chatgpt?return_to='+encodeURIComponent(target),'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});for(const name of ['staff','staff_mode'])response.headers.append('Set-Cookie',setCookie(request,name,'',0));return response;
}
