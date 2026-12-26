import assert from "node:assert/strict";
import {webcrypto as wc} from "node:crypto";
async function request(path,data,status=200){
 const r=await fetch("http://127.0.0.1:8787/"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});
 assert.equal(r.status,status,path+" HTTP "+r.status);return r.json();
}
async function create(){
 const k=await wc.subtle.generateKey({name:"RSA-OAEP",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},false,["encrypt","decrypt"]);
 const pub=Buffer.from(await wc.subtle.exportKey("spki",k.publicKey)).toString("base64");
 return request("new",{pub});
}
const [a,b]=await Promise.all([create(),create()]);
assert.notEqual(a.code,b.code);
const [x,y]=await Promise.all([request("join",{code:a.code}),request("join",{code:b.code})]);
assert.notEqual(x.pub,y.pub);
const [p,q]=[1,2].map(n=>Buffer.alloc(400,n).toString("base64"));
await request("poll",{...a,owner:b.owner},410);
await request("send",{code:a.code,send:y.send,packet:q},410);
await Promise.all([request("send",{code:a.code,send:x.send,packet:p}),request("send",{code:b.code,send:y.send,packet:q})]);
const [r,t]=await Promise.all([request("poll",a),request("poll",b)]);
assert.equal(r.packet,p);assert.equal(t.packet,q);
console.log("PASS concurrent sessions, isolated public keys, write access and retrieval");
