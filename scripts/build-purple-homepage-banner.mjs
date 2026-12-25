import sharp from "sharp";
const A=await sharp("orig.png").removeAlpha().raw().toBuffer({resolveWithObject:true});
const B=await sharp("purple.png").removeAlpha().raw().toBuffer();
const w=A.info.width,h=A.info.height,DX=-1,DY=1;
const box={x0:985,y0:370,x1:1440,y1:610};
const hsv=(r,g,b)=>{const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let hh=0;if(d){if(mx===r)hh=((g-b)/d)%6;else if(mx===g)hh=(b-r)/d+2;else hh=(r-g)/d+4;hh*=60;if(hh<0)hh+=360;}return[hh,mx?d/mx:0,mx/255];};
let m=new Uint8Array(w*h);
const gp=(x,y)=>{const j=((y+DY)*w+x+DX)*3;return[B[j],B[j+1],B[j+2]];};
for(let y=box.y0;y<box.y1;y++)for(let x=box.x0;x<box.x1;x++){const[r,g,b]=gp(x,y);const[hh,s,v]=hsv(r,g,b);
  // magenta-purple paint incl. bright pinkish highlights
  if(hh>=262&&hh<=345&&s>=0.22&&v>=0.10&&(r-g)>14&&(b-g)>10)m[y*w+x]=1;}
const morph=(src,rad,dil)=>{const o=new Uint8Array(w*h);for(let y=box.y0-6;y<box.y1+6;y++)for(let x=box.x0-6;x<box.x1+6;x++){let v=dil?0:1;for(let dy=-rad;dy<=rad&&v===(dil?0:1);dy++)for(let dx=-rad;dx<=rad;dx++){if(dx*dx+dy*dy>rad*rad+1)continue;const s=src[(y+dy)*w+x+dx];if(dil?s:!s){v=dil?1:0;break;}}o[y*w+x]=v;}return o;};
m=morph(morph(m,2,true),2,false); // close small holes
// protect original grille badge, grille band, plate and roof sign
const protect=(x,y)=>((x-1318)**2+(y-494)**2<=17*17)||(x>=1240&&x<=1392&&y>=484&&y<=508)||(x>=1280&&x<=1368&&y>=518&&y<=552)||(y<392&&x>1125&&x<1235);
for(let y=box.y0;y<box.y1;y++)for(let x=box.x0;x<box.x1;x++)if(protect(x,y))m[y*w+x]=0;
// feather
const f=new Float32Array(w*h);for(let y=box.y0-3;y<box.y1+3;y++)for(let x=box.x0-3;x<box.x1+3;x++){let s=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)s+=m[(y+dy)*w+x+dx];f[y*w+x]=s/9;}
const out=Buffer.from(A.data);let n=0;
for(let y=box.y0-3;y<box.y1+3;y++)for(let x=box.x0-3;x<box.x1+3;x++){const a=f[y*w+x];if(!a)continue;n++;const i=(y*w+x)*3,[r,g,b]=gp(x,y);out[i]=Math.round(out[i]*(1-a)+r*a);out[i+1]=Math.round(out[i+1]*(1-a)+g*a);out[i+2]=Math.round(out[i+2]*(1-a)+b*a);}
console.log("painted px",n);
await sharp(out,{raw:{width:w,height:h,channels:3}}).png().toFile("comp.png");
await sharp("comp.png").extract({left:960,top:320,width:500,height:320}).resize(1500).toFile("c-crop.png");
await sharp(Buffer.from(m.map(v=>v*255)),{raw:{width:w,height:h,channels:1}}).extract({left:960,top:320,width:500,height:320}).resize(1000).toFile("m-crop.png");
