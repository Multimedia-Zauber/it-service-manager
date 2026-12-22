(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ServiceVault=api;})(globalThis,function(){
'use strict';
const ITERATIONS=600000,MAX=20*1024*1024,AAD=new TextEncoder().encode('ITSM-vault-v1|PBKDF2-SHA256|600000|AES-GCM-256');
const fail=e=>{throw Error(e);};
function ensure(){if(!globalThis.crypto?.subtle||!globalThis.crypto?.getRandomValues)fail('cryptoUnavailable');}
function checkPassword(password){if(typeof password!=='string'||password.length<12||password.length>1024)fail('passwordLength');}
function b64(bytes){let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(raw);}
function from64(s,max){if(typeof s!=='string'||s.length>Math.ceil(max/3)*4||s.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))fail('invalidVault');let raw;try{raw=atob(s);}catch{fail('invalidVault');}if(raw.length>max)fail('invalidVault');const result=Uint8Array.from(raw,c=>c.charCodeAt(0));if(b64(result)!==s)fail('invalidVault');return result;}
function parse(raw){
 if(typeof raw!=='string'||raw.length>MAX*1.4)fail('invalidVault');let x;try{x=JSON.parse(raw);}catch{fail('invalidVault');}
 if(!x||x.version!==1||x.kdf!=='PBKDF2-SHA256'||x.iterations!==ITERATIONS||x.cipher!=='AES-GCM-256')fail('invalidVault');
 const salt=from64(x.salt,16),iv=from64(x.iv,12),ciphertext=from64(x.data,MAX);if(salt.length!==16||iv.length!==12||ciphertext.length<16)fail('invalidVault');
 return {salt,iv,ciphertext};
}
async function derive(password,salt){ensure();checkPassword(password);const bytes=new TextEncoder().encode(password);try{const material=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveKey']);return await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITERATIONS,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}finally{bytes.fill(0);}}
async function create(password){ensure();const salt=crypto.getRandomValues(new Uint8Array(16));const key=await derive(password,salt);return {key,salt};}
async function encrypt(state,session){
 ensure();const iv=crypto.getRandomValues(new Uint8Array(12)),bytes=new TextEncoder().encode(JSON.stringify(state));if(bytes.length>MAX-16){bytes.fill(0);fail('vaultTooLarge');}
 try{const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:AAD,tagLength:128},session.key,bytes);return JSON.stringify({version:1,kdf:'PBKDF2-SHA256',iterations:ITERATIONS,cipher:'AES-GCM-256',salt:b64(session.salt),iv:b64(iv),data:b64(new Uint8Array(encrypted))});}finally{bytes.fill(0);}
}
async function open(raw,password){
 ensure();const {salt,iv,ciphertext}=parse(raw),key=await derive(password,salt);let bytes;
 try{bytes=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:AAD,tagLength:128},key,ciphertext));const state=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));return {session:{key,salt},state};}
 catch{fail('unlockFailed');}finally{bytes?.fill(0);}
}
return {ITERATIONS,parse,create,encrypt,open};
});
