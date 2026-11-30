import {z} from 'zod';
import {hash,compare} from 'bcryptjs';
import {and,eq,gt,lt} from 'drizzle-orm';
import {getDb} from '../db';
import {staffMembers,staffCredentials,staffSessions} from '../db/schema';
import {readCookie} from './auth-cookies';
import type {Actor} from './auth';

export const staffSessionSeconds=8*60*60;
// Authentication expires after eight hours; the chosen login method remains a preference.
export const staffModeSeconds=365*24*60*60;
export const staffPassword=z.string().min(12,'รหัสผ่านต้องมีอย่างน้อย 12 ตัวอักษร').max(64,'รหัสผ่านต้องไม่เกิน 64 ตัวอักษร').refine(p=>new TextEncoder().encode(p).length<=72,'รหัสผ่านยาวเกินไป กรุณาลดความยาวหรือใช้ตัวอักษรอังกฤษ');
export const hashStaffPassword=(password:string)=>hash(password,12);
// Public dummy verifier gives unknown accounts the same expensive password check.
const dummyHash='$2b$12$pt0gpBa/tQO64DK9KJbFnu9PtMhL6W74TGBsAjoQ/QYPmeXoeo14u';
export async function checkStaffPassword(email:string,password:string){
 const row=await getDb().select({email:staffMembers.email,name:staffMembers.name,role:staffMembers.role,active:staffMembers.active,passwordHash:staffCredentials.passwordHash,version:staffCredentials.version}).from(staffMembers).innerJoin(staffCredentials,eq(staffCredentials.email,staffMembers.email)).where(eq(staffMembers.email,email)).get();
 const valid=await compare(password,row?.passwordHash||dummyHash);return valid&&row?.active===1?row:null;
}
export async function staffTokenHash(token:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)))).map(b=>b.toString(16).padStart(2,'0')).join('');}
export async function createStaffSession(email:string,credentialVersion:string){
 const bytes=crypto.getRandomValues(new Uint8Array(32));const token=btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');const now=Date.now(),db=getDb();
 await db.delete(staffSessions).where(lt(staffSessions.expiresAt,now)).run();await db.insert(staffSessions).values({tokenHash:await staffTokenHash(token),email,credentialVersion,createdAt:now,expiresAt:now+staffSessionSeconds*1000}).run();return token;
}
export async function resolveStaffSession(request:Request):Promise<Actor|null>{
 const token=readCookie(request,'staff');if(!/^[A-Za-z0-9_-]{43}$/.test(token))return null;
 const row=await getDb().select({email:staffMembers.email,name:staffMembers.name,role:staffMembers.role}).from(staffSessions).innerJoin(staffMembers,eq(staffMembers.email,staffSessions.email)).innerJoin(staffCredentials,and(eq(staffCredentials.email,staffSessions.email),eq(staffCredentials.version,staffSessions.credentialVersion))).where(and(eq(staffSessions.tokenHash,await staffTokenHash(token)),gt(staffSessions.expiresAt,Date.now()),eq(staffMembers.active,1))).get();
 return row?{id:'staff:'+row.email,email:row.email,name:row.name,role:row.role==='admin'?'admin':'agent',cooperativeIds:[],authMethod:'password'}:null;
}
export async function revokeStaffSession(request:Request){const token=readCookie(request,'staff');if(token)await getDb().delete(staffSessions).where(eq(staffSessions.tokenHash,await staffTokenHash(token))).run();}
