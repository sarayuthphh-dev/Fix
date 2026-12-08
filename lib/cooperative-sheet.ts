import type {Worksheet} from 'exceljs';
export type CooperativeImportRow={code:string;name:string;programsUsed?:string;programVersion?:string};
export function parseCooperativeSheet(ws:Worksheet):CooperativeImportRow[]{
 const aliases=[['รหัสสหกรณ์'],['ชื่อสหกรณ์'],['โปรแกรมที่ใช้'],['เวอร์ชั่นโปรแกรม','เวอร์ชันโปรแกรม']];
 const indices=aliases.map(names=>{let idx=0;ws.getRow(1).eachCell((cell,i)=>{if(names.includes(cell.text.trim())){if(idx)throw new Error('หัวคอลัมน์ซ้ำ: '+names[0]);idx=i;}});return idx;});
 if(!indices[0]||!indices[1])throw new Error('หัวตารางต้องมี รหัสสหกรณ์ และ ชื่อสหกรณ์');
 const groups=new Map<string,{row:CooperativeImportRow;pairs:{program:string;version:string}[]}>();let current='';let count=0;
 ws.eachRow((row,n)=>{if(n===1)return;const values=indices.map(i=>{if(!i)return '';const cell=row.getCell(i);if(cell.type===6)throw new Error('แถว '+n+' มีสูตร กรุณาแปลงเป็นข้อความก่อน');return cell.text.trim();});
 if(values.every(v=>!v)){current='';return;}if(++count>5000)throw new Error('นำเข้าได้ไม่เกิน 5,000 แถวต่อครั้ง');
 const [code,name,program,version]=values;if(code)current=code;if(!current)throw new Error('แถว '+n+' ต้องมีรหัสและชื่อสหกรณ์ก่อนระบุโปรแกรม');
 let group=groups.get(current);if(!group){if(!name)throw new Error('แถว '+n+' ต้องมีรหัสและชื่อสหกรณ์');group={row:{code:current,name},pairs:[]};groups.set(current,group);}else if(name&&name!==group.row.name)throw new Error('รหัสซ้ำแต่ชื่อสหกรณ์ไม่ตรงกัน: '+current);
 if(!program&&version)throw new Error('แถว '+n+' มีเวอร์ชันแต่ไม่มีชื่อโปรแกรม');
 if(program&&!group.pairs.some(p=>p.program===program&&p.version===version))group.pairs.push({program,version});
 });
 if(!groups.size)throw new Error('ไฟล์ยังไม่มีข้อมูลสหกรณ์');
 return [...groups.values()].map(({row,pairs})=>{if(indices[2])row.programsUsed=pairs.map(p=>p.program).join('\n');if(indices[3])row.programVersion=pairs.map(p=>p.version||'ไม่ระบุ').join('\n');if((row.programsUsed?.length||0)>1000||(row.programVersion?.length||0)>500)throw new Error('ข้อมูลโปรแกรมของสหกรณ์ '+row.code+' ยาวเกินกำหนด กรุณาลดความยาว');return row;});
}
