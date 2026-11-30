// Only fixed messages reach the UI. Never display a provider's raw error or URL.
export const authMessages:Record<string,string>={
 expired:'ลิงก์ยืนยันหมดอายุหรือถูกใช้แล้ว กรุณาขอลิงก์ใหม่และเปิดเฉพาะอีเมลฉบับล่าสุด',
 browser:'เบราว์เซอร์นี้ไม่มีคำขอเข้าสู่ระบบ กรุณาขอลิงก์ใหม่บนอุปกรณ์และเบราว์เซอร์นี้ แล้วเปิดลิงก์ด้วยเบราว์เซอร์เดียวกัน หากขอในคอมพิวเตอร์ ต้องเปิดลิงก์ในคอมพิวเตอร์เครื่องเดิม',
 'link-rejected':'บริการยืนยันอีเมลไม่ยอมรับลิงก์นี้ อาจถูกใช้แล้วหรือหมดอายุ กรุณาขอลิงก์ใหม่และเปิดอีเมลฉบับล่าสุด',
 'invalid-link':'ลิงก์นี้ไม่มีข้อมูลยืนยันเข้าสู่ระบบ กรุณาขอลิงก์ใหม่จากหน้านี้',
 'unsupported-link':'ลิงก์นี้ใช้รูปแบบที่ไม่รองรับ กรุณาขอลิงก์ใหม่จากหน้าเข้าสู่ระบบ หากยังพบปัญหาให้ผู้ดูแลตรวจ URL และแม่แบบอีเมลใน Supabase',
 'not-approved':'ยืนยันอีเมลแล้ว แต่ยังไม่มีสิทธิ์เข้าถึงสหกรณ์ กรุณาติดต่อผู้ดูแลเพื่อตรวจทะเบียนผู้ติดต่อ',
 unavailable:'ยังเชื่อมต่อบริการเข้าสู่ระบบไม่ได้ กรุณาลองใหม่อีกครั้ง'
};
export function authReason(value:string|undefined){return value&&Object.hasOwn(authMessages,value)?value:'link-rejected';}
export function providerAuthReason(code:string|undefined){return code==='otp_expired'||code==='flow_state_expired'?'expired':'link-rejected';}
export type AuthSearch=Record<string,string|string[]|undefined>;
const first=(v:string|string[]|undefined)=>typeof v==='string'?v:Array.isArray(v)?v[0]:undefined;
// Supabase may fall back to Site URL when the requested redirect is not allowed.
export function returnedAuthTarget(params:AuthSearch){
 if(first(params.error)||first(params.error_code))return '/login?auth_error='+providerAuthReason(first(params.error_code));
 if(params.code!==undefined){const code=first(params.code);return code&&code.length<=500?'/auth/finish?code='+encodeURIComponent(code):'/login?auth_error=invalid-link';}
 return null;
}
export function authFragmentTarget(){
 const hash=new URLSearchParams(window.location.hash.slice(1));
 let reason:string|undefined;
 if(hash.has('error')||hash.has('error_code'))reason=providerAuthReason(hash.get('error_code')||undefined);
 else if(hash.has('access_token')||hash.has('refresh_token'))reason='unsupported-link';
 if(!reason)return null;
 window.history.replaceState({},'',window.location.pathname);
 return '/login?auth_error='+reason;
}
