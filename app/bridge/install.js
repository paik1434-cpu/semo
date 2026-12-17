// 스케치업·블렌더에 연동 파일을 넣어요. 다시 실행해도 괜찮아요. 지우려면 안내된 파일을 삭제하세요.
const fs=require("fs"),path=require("path");const AD=process.env.APPDATA;const done=[];
const put=(src,dir)=>{fs.mkdirSync(dir,{recursive:true});const to=path.join(dir,path.basename(src));fs.copyFileSync(path.join(__dirname,src),to);done.push(to)};
const su=path.join(AD,"SketchUp");if(fs.existsSync(su))for(const v of fs.readdirSync(su)){const d=path.join(su,v,"SketchUp","Plugins");if(fs.existsSync(d))put("rhino_dojo_sketchup.rb",d)}
const bl=path.join(AD,"Blender Foundation","Blender");if(fs.existsSync(bl))for(const v of fs.readdirSync(bl))if(parseFloat(v)>=4)put("rhino_dojo_blender.py",path.join(bl,v,"scripts","startup"));
console.log(done.join("\n")||"설치할 스케치업·블렌더 폴더를 찾지 못했어요.");
