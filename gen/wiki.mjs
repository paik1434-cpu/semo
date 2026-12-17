import fs from "fs";
import { fileURLToPath } from "url";
process.chdir(fileURLToPath(new URL("..", import.meta.url)));
import a from "./buildings1.mjs"; import b from "./buildings2.mjs";
const UA={headers:{"User-Agent":"semo-study-app/1.0"}}, all=[...a,...b], sleep=ms=>new Promise(r=>setTimeout(r,ms));
const api=async(host,params)=>{for(let t=0;t<4;t++){const r=await fetch(host+"?format=json&"+new URLSearchParams(params),UA);const x=await r.text();if(x.startsWith("{"))return JSON.parse(x);await sleep(20000)}throw new Error("rate limited")};
const q=await api("https://en.wikipedia.org/w/api.php",{action:"query",redirects:1,titles:all.map(x=>x[3]).join("|"),prop:"pageimages",piprop:"name",pilicense:"free",pilimit:50});
const fwd={};for(const k of ["normalized","redirects"])for(const r of q.query[k]||[])fwd[r.from]=r.to;
const final=t=>{while(fwd[t])t=fwd[t];return t};
const pages=Object.fromEntries(Object.values(q.query.pages).map(p=>[p.title,p]));
const wiki={},files={};
for(const x of all){const p=pages[final(x[3])];if(!p||p.missing!==undefined){console.log("NO PAGE",x[0],x[3]);continue}wiki[x[0]]="https://en.wikipedia.org/wiki/"+encodeURIComponent(p.title.replace(/ /g,"_"));if(p.pageimage)files["File:"+p.pageimage.replace(/_/g," ")]=x[0]}
fs.writeFileSync("gen/wiki.json",JSON.stringify(wiki,null,1));
await sleep(5000);
const c=await api("https://commons.wikimedia.org/w/api.php",{action:"query",titles:Object.keys(files).join("|"),prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:1280});
const norm=Object.fromEntries((c.query.normalized||[]).map(r=>[r.to,r.from]));
const photos=JSON.parse(fs.readFileSync("src/photos.json","utf8"));
const clean=s=>(s||"").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim().slice(0,80);
for(const p of Object.values(c.query.pages)){const id=files[norm[p.title]||p.title],ii=p.imageinfo?.[0];if(!id||!ii){continue}
  await sleep(2500); const r=await fetch(ii.thumburl,UA); if(!r.ok){console.log("http",r.status,id);continue}
  fs.writeFileSync("public/photo/"+id+".jpg",Buffer.from(await r.arrayBuffer()));
  const m=ii.extmetadata; photos[id]={author:clean(m.Artist?.value)||"Wikimedia Commons",license:clean(m.LicenseShortName?.value),page:ii.descriptionurl};
}
fs.writeFileSync("src/photos.json",JSON.stringify(photos,null,1));
console.log("pages",Object.keys(wiki).length,"photos",Object.keys(photos).length);
