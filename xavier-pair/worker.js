import { DurableObject } from "cloudflare:workers";
import html from "./index.html";
const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Permissions-Policy":"camera=(), microphone=(), geolocation=()"};
const reply=(status,data={})=>Response.json(data,{status,headers});
const secret=()=>crypto.randomUUID().replaceAll("-","")+crypto.randomUUID().replaceAll("-","");
const valid=(s,re)=>typeof s==="string"&&re.test(s);
const allowed=/^[A-Za-z0-9+/]+={0,2}$/;
function code(){
 const n=new Uint32Array(1);
 do{crypto.getRandomValues(n)}while(n[0]>=4294000000);
 return String(n[0]%1000000).padStart(6,"0");
}
export class Room extends DurableObject{
 async alarm(){
  const s=this.ctx.storage, room=await s.get("r");
  if(room&&room.end>Date.now())await s.setAlarm(room.end);
  else await s.deleteAll();
 }
 async process(op,b){
  const s=this.ctx.storage;
  return this.ctx.blockConcurrencyWhile(async()=>{
   const r=await s.get("r"),now=Date.now();
   if(op==="new"){
    if(r&&now<r.end)return [409];
    const end=now+180000,owner=secret();
    await s.setAlarm(end);
    await s.put("r",{pub:b.pub,owner,end,joins:0,send:secret()});
    return [200,{owner}];
   }
   if(!r||now>=r.end)return [410];
   if(op==="join"){
    if(r.packet||r.joins>=5)return [410];
    r.joins++;await s.put("r",r);
    return [200,{pub:r.pub,send:r.send,seconds:Math.ceil((r.end-now)/1000)}];
   }
   if(op==="send"){
    if(!r.send||b.send!==r.send||r.packet)return [410];
    await s.put("r",{end:r.end,owner:r.owner,packet:b.packet});
    return [200,{ok:true}];
   }
   if(r.owner!==b.owner)return [410];
   if(op==="poll"&&!r.packet)return [200,{waiting:true}];
   await s.deleteAll();
   return [200,op==="poll"?{packet:r.packet}:{ok:true}];
  });
 }
}
export default {async fetch(req,env){
 try{
  const u=new URL(req.url);
  if(u.protocol!=="https:"&&!["localhost","127.0.0.1"].includes(u.hostname))return reply(400);
  if(req.method==="GET"&&u.pathname==="/"){
   const nonce=secret();
   return new Response(html.replaceAll("NONCEVALUE",nonce),{headers:{...headers,"content-type":"text/html; charset=utf-8","content-security-policy":"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'nonce-"+nonce+"'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"}});
  }
  if(req.method==="GET"&&u.pathname==="/health")return reply(200,{service:"xavier-pair-v1"});
  const op=u.pathname.slice(1);
  if(!["new","join","send","poll","cancel"].includes(op)||req.method!=="POST"||req.headers.get("content-type")!=="application/json")return reply(404);
  if(req.headers.has("origin")&&req.headers.get("origin")!==u.origin)return reply(403);
  const size=Number(req.headers.get("content-length"));
  if(!size||size>16384||req.headers.has("content-encoding"))return reply(413);
  if(!["poll","cancel"].includes(op)&&!(await env.LIMIT.limit({key:op+":"+(req.headers.get("cf-connecting-ip")||"local")})).success)return reply(429);
  const b=await req.json();
  if(!b||typeof b!=="object")return reply(400);
  if(op==="new"){
   if(!valid(b.pub,allowed)||b.pub.length!==392)return reply(400);
   for(let i=0;i<5;i++){
    const c=code(),room=env.ROOMS.getByName(c);
    const [status,data]=await room.process(op,{pub:b.pub});
    if(status===200)return reply(200,{code:c,owner:data.owner});
   }
   return reply(503);
  }
  if(!valid(b.code,/^[0-9]{6}$/))return reply(400);
  if(op==="send"&&(!valid(b.send,/^[a-f0-9]{64}$/)||!valid(b.packet,allowed)||b.packet.length<384||b.packet.length>15000))return reply(400);
  if(["poll","cancel"].includes(op)&&!valid(b.owner,/^[a-f0-9]{64}$/))return reply(400);
  const [status,data]=await env.ROOMS.getByName(b.code).process(op,{send:b.send,owner:b.owner,packet:b.packet});
  return reply(status,data);
 }catch{return reply(400)}
}};
