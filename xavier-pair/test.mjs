import {webcrypto as wc} from "node:crypto";
import assert from "node:assert/strict";
const origin="http://127.0.0.1:8787";
async function request(path,data,status=200){
 const r=await fetch(origin+"/"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});
 assert.equal(r.status,status,path+" HTTP "+r.status);return r.json();
}
const keys=await wc.subtle.generateKey({name:"RSA-OAEP",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},false,["encrypt","decrypt"]);
const pub=Buffer.from(await wc.subtle.exportKey("spki",keys.publicKey)).toString("base64");
let s=await request("new",{pub});
assert.match(s.code,/^\d{6}$/);
await request("poll",{...s,owner:"0".repeat(64)},410);
assert.ok((await request("poll",s)).waiting);
let join=await request("join",{code:s.code});
assert.equal(join.pub,pub);
await request("send",{code:s.code,send:join.send,packet:"short"},400);
const packet=Buffer.alloc(400).toString("base64");
await request("send",{code:s.code,send:join.send,packet});
await request("send",{code:s.code,send:join.send,packet},410);
assert.equal((await request("poll",s)).packet,packet);
await request("poll",s,410);
s=await request("new",{pub});
for(let i=0;i<5;i++)await request("join",{code:s.code});
await request("join",{code:s.code},410);
await request("cancel",s);
await request("poll",s,410);
console.log("PASS owner check, session, single send and read, join limit, cancellation");
