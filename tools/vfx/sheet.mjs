import {client} from './mcp.mjs';import fs from 'fs';const c=client();await c.init();
const E={blast:[327,['#e8503a','#ff9a3d','#fff0a8'],0.02,1.0],dust:[27,['#d9c6b4','#fff1dc','#ffffff'],0.09,1.2],pop:[345,['#ff86a8','#ffcf4a','#fffdf0'],0.09,1.16],quake:[587,['#e0a070','#ffd9ac','#fffaf0'],1.42,2.9],violet:[587,['#5f58ba','#a49df0','#efeaff'],1.42,2.9],heal:[703,['#f0a030','#ffd76a','#fffbe0'],0,2.0]};
const pick=process.argv[2]?process.argv[2].split(','):Object.keys(E);const size=+(process.argv[3]||256);
for(const k of pick){const [id,pal,a,b]=E[k];const g=await c.call('vfx_get',{ref:id});const doc=JSON.parse(g.content[0].text).doc;doc.palette=pal;delete doc.id;delete doc.key;doc.origin='fx:'+id;const N=16;const times=[...Array(N)].map((_,i)=>+(a+(b-a)*(i+0.5)/N).toFixed(3));
const r=await c.call('vfx_storyboard_render',{doc,frames:N,columns:4,size,labels:false,transparent:true,times,settings:{style:'toon',mood:'none',bloom:0.3}});const im=r.content?.find(x=>x.type==='image');if(im)fs.writeFileSync(`/home/claude/test/vfx/S_${k}.png`,Buffer.from(im.data,'base64'));console.log(k,im?'ok':JSON.stringify(r).slice(0,500))}
c.close();process.exit()
