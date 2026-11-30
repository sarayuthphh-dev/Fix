import {redirect} from 'next/navigation';
import Portal from './portal';
import {returnedAuthTarget,authReason,type AuthSearch} from '../lib/auth-return';
export default async function Home({searchParams}:{searchParams:Promise<AuthSearch>}){
 const params=await searchParams;const target=returnedAuthTarget(params);if(target)redirect(target);
 if(params.auth_error)redirect('/login?auth_error='+authReason(typeof params.auth_error==='string'?params.auth_error:undefined));
 return <Portal/>;
}
