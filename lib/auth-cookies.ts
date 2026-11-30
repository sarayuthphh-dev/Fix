export function cookieName(request:Request,name:string){return (new URL(request.url).protocol==='https:'?'__Host-cad_':'cad_')+name;}
export function readCookie(request:Request,name:string){const prefix=cookieName(request,name)+'=';return (request.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(prefix))?.slice(prefix.length)||'';}
export function setCookie(request:Request,name:string,value:string,seconds:number){return cookieName(request,name)+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+seconds+(new URL(request.url).protocol==='https:'?'; Secure':'');}
