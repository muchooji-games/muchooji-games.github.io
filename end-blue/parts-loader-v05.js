(()=>{
const manifest={
 "index.pck":[["index.crew-v05.pck.part00.bin", 19198180], ["index.crew-v05.pck.part01.bin", 19198180], ["index.crew-v05.pck.part02.bin", 19198180], ["index.crew-v05.pck.part03.bin", 19198180]],
 "index.wasm":[["index.wasm.part00.bin",16777216],["index.wasm.part01.bin",15235199]]
};
const original=window.fetch.bind(window);
window.fetch=async(request,options)=>{
 const u=new URL(request.url||request,document.baseURI);
 const key=u.pathname.split('/').pop();
 if(!Object.hasOwn(manifest,key)||u.origin!==location.origin)return original(request,options);
 const parts=manifest[key],total=parts.reduce((a,p)=>a+p[1],0);
 let n=0;
 const body=new ReadableStream({async pull(c){
  const [name,len]=parts[n++];
  try{
   const r=await original(new URL(name,u),{cache:"no-cache"});
   if(!r.ok)throw Error(name+" HTTP "+r.status);
   const b=new Uint8Array(await r.arrayBuffer());
   if(b.length!==len)throw Error(name+" size "+b.length+" / "+len);
   c.enqueue(b);
   if(n===parts.length)c.close();
  }catch(e){window.showFailure?.(e);c.error(e)}
 }});
 return new Response(body,{headers:{"Content-Length":String(total),"Content-Type":key==="index.wasm"?"application/wasm":"application/octet-stream"}});
};
})();
