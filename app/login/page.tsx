import {redirect} from 'next/navigation';
import {authReason,returnedAuthTarget,type AuthSearch} from '../../lib/auth-return';
import CooperativeLogin from './login-screen';
export default async function Login({searchParams}:{searchParams:Promise<AuthSearch>}){
 const params=await searchParams;const target=returnedAuthTarget(params);if(target)redirect(target);
 const reason=params.auth_error?authReason(typeof params.auth_error==='string'?params.auth_error:undefined):'';
 return <CooperativeLogin initialAuthError={reason}/>;
}
