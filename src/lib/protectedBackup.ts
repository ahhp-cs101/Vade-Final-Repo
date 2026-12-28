import {checkArchiveSize} from './archiveInput';
// Version 1: fixed magic, 16-byte salt, 12-byte nonce, authenticated ciphertext.
const magic=new TextEncoder().encode('VADESEC1');
export const isProtected=(bytes:Uint8Array)=>magic.every((b,i)=>bytes[i]===b);
async function key(password:string,salt:Uint8Array<ArrayBuffer>){
  if(!globalThis.crypto?.subtle)throw Error('Backup protection requires a secure browser context.');
  const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,
    {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function protectBackup(input:Uint8Array,password:string){
  if(password.length<12)throw Error('Use at least 12 characters for the backup password.');
  checkArchiveSize(input.length+52);
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:magic},await key(password,salt),new Uint8Array(input));
  const result=new Uint8Array(36+encrypted.byteLength);
  result.set(magic);result.set(salt,8);result.set(iv,24);result.set(new Uint8Array(encrypted),36);
  return result;
}
export async function unlockBackup(bytes:Uint8Array,password:string){
  checkArchiveSize(bytes.length);
  if(!isProtected(bytes)||bytes.length<52)throw Error('Invalid protected backup.');
  if(!password)throw Error('Enter the backup password and select the file again.');
  const secret=await key(password,bytes.slice(8,24));
  try{
    return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(24,36),additionalData:magic},secret,bytes.slice(36)));
  }catch{throw Error('Incorrect backup password or damaged file.');}
}
