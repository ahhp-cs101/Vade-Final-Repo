import {parseAndValidateVadeBackupInput,streamSerializeVadeBackupToGzipSink} from './backupRestore';
import {protectBackup,unlockBackup} from './protectedBackup';

export async function verifiedExport(
  snapshot:Parameters<typeof streamSerializeVadeBackupToGzipSink>[0],
  options:Parameters<typeof streamSerializeVadeBackupToGzipSink>[2],
  password:string|undefined,
  onVerify:()=>void,
){
  const parts:BlobPart[]=[];
  let size=0;
  const info=await streamSerializeVadeBackupToGzipSink(snapshot,chunk=>{
    size+=chunk.byteLength;
    if(size>64*1024*1024)throw Error('Protected or verified exports are limited to 64 MiB. Export the search index separately.');
    parts.push(new Uint8Array(chunk).buffer);
  },options);
  const plain=new Uint8Array(await new Blob(parts).arrayBuffer());
  parts.length=0;
  const output=password===undefined?plain:await protectBackup(plain,password);
  onVerify();
  const parsed=await parseAndValidateVadeBackupInput(password===undefined?output:await unlockBackup(output,password));
  if(parsed.books.length!==snapshot.books.length||(parsed.studyNotes?.length??0)!==(snapshot.studyNotes?.length??0))
    throw Error('Generated backup record counts differ. Export stopped.');
  return {info,output};
}
