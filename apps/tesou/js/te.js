// 手形の台: 座標は 720×880、左の手のひらを自分に向けて見た向き(親指が左)
window.TE=(()=>{
const W=720,H=880,Y0=430,S=1.5;
const F={"親":{"b":[192,604],"t":[44,420],"r":45,"q":41,"j":0.52,"c":[13.333,389.333]},"人":{"b":[263,398],"t":[214,116],"r":37,"q":32,"j":0.66,"c":[156.0,88.667]},"中":{"b":[345,374],"t":[342,58],"r":38,"q":33,"j":0.66,"c":[276.667,36.667]},"薬":{"b":[426,388],"t":[462,94],"r":36,"q":31,"j":0.66,"c":[390.0,68.667]},"小":{"b":[498,430],"t":[572,208],"r":32,"q":27,"j":0.66,"c":[493.333,170.667]}},OUT=[[346,830],[331,831],[290,828],[269,826],[250,821],[233,815],[221,809],[207,799],[196,788],[186,774],[174,751],[165,730],[157,703],[153,677],[153,659],[154,644],[157,628],[118,582],[84,533],[59,505],[41,482],[34,469],[32,455],[33,444],[36,435],[43,426],[50,420],[60,416],[70,414],[81,415],[91,419],[98,424],[105,430],[123,452],[146,484],[175,514],[197,540],[199,541],[200,540],[206,528],[212,506],[216,485],[218,456],[224,428],[230,413],[230,402],[219,354],[214,305],[205,261],[201,217],[190,169],[188,153],[190,143],[194,133],[201,126],[209,121],[218,119],[227,120],[237,124],[244,131],[249,139],[256,167],[260,207],[268,233],[272,253],[277,294],[290,345],[296,390],[300,403],[301,404],[305,403],[309,399],[309,377],[310,372],[308,323],[308,297],[311,264],[308,219],[309,196],[312,166],[309,125],[310,93],[313,81],[321,71],[331,64],[342,62],[354,64],[364,71],[371,81],[375,93],[376,125],[374,165],[378,213],[377,263],[381,315],[380,371],[381,377],[381,397],[380,401],[381,402],[386,404],[390,403],[392,386],[394,382],[397,336],[401,313],[408,281],[411,241],[414,219],[421,191],[423,157],[426,132],[430,116],[434,109],[440,104],[447,100],[455,98],[463,98],[471,100],[477,105],[483,111],[486,119],[488,127],[486,157],[479,197],[478,226],[477,247],[469,289],[466,343],[459,390],[459,395],[458,413],[467,424],[468,424],[472,419],[482,382],[499,342],[507,310],[513,295],[523,275],[531,244],[539,223],[545,217],[553,212],[561,210],[570,211],[578,215],[584,221],[588,229],[589,237],[588,245],[584,259],[571,291],[563,327],[550,359],[540,401],[526,437],[526,441],[531,446],[534,453],[540,481],[541,501],[541,531],[540,555],[534,601],[528,635],[520,667],[508,699],[488,744],[475,769],[464,788],[445,811],[430,820],[411,826],[381,829],[346,830]],CW=132,CH=150;
const C={heart:'#D9301A',head:'#1D5FD0',life:'#0A7F54',fate:'#8A3FB5',sun:'#C77700',money:'#0F7F93',mar:'#C2377E',mas:'#D9301A',ex:'#C2410C'};
const FK=['親','人','中','薬','小'];
// ---- 形のもと ----
const PH={J:[[543,510],[462,510],[372,488],[300,455],[263,424]],B:[[543,510],[464,508],[386,484],[330,448],[305,414]],S:[[543,508],[472,503],[408,491],[350,472]],U:[[543,508],[466,504],[402,482],[362,448],[346,414]],F:[[543,502],[450,500],[352,492],[262,474]],M:[[543,522],[440,516],[330,510],[206,520]]};
const PD={F:[[300,538],[402,550],[502,560]],G:[[298,542],[390,582],[474,642]],D:[[292,548],[370,614],[432,716]]};
const PL={W:[[206,522],[292,560],[354,650],[358,742],[318,812]],N:[[206,522],[276,562],[322,650],[318,738],[284,808]],T:[[206,522],[252,566],[280,650],[272,730],[242,800]]};
const PF={W:[[338,806],[346,690],[351,560],[347,420]],M:[[464,772],[410,680],[371,560],[349,420]],L:[[232,736],[290,672],[340,560],[347,420]],K:[[306,772],[330,680],[348,560],[347,420]],C:[[352,606],[351,512],[347,420]]};
const cl=a=>a.map(p=>[...p]);
function def(){return{v:1,side:'L',heart:'B',head:'G',gap:0,life:'N',fate:'N',fork:0,short:0,lsh:0,kus:0,nj:0,fta:0,f2:0,fcu:0,dbl:0,br:0,cut:0,sun:0,money:0,mar:0,mdir:0,palm:0,fing:0,tip:[3,3,3,3,3],ex:0,on:0,pt:{}}}
// どの線を選んだか (0なら、まだ何も選んでいない見本の手)
const ON=['heart','head','life','gap','fate','sun','money','mar','tip'],has=(h,k)=>!!(h.on>>ON.indexOf(k)&1),set=(h,k)=>{h.on|=1<<ON.indexOf(k)};
const off0=(h,k)=>h.on>0&&!has(h,k);
function headPts(h){const st=h.gap?[214,482]:[206,522],P=cl(PD[h.head]);if(h.gap){P[0][1]-=22;P[1][1]-=10}let r=[st,...P];if(h.short)r=cut(r,.62);return r}
function pts(h,k){if(h.pt[k])return h.pt[k];if(k==='heart')return cl(PH[h.heart]);if(k==='head')return headPts(h);if(k==='life')return cl(PL[h.life]);if(k==='fate')return h.fate==='N'?null:fatePts(h);return null}
function fatePts(h){const P=cl(PF[h.fate]);if(h.fate==='L'){if(h.life==='T')P[0]=[222,728]}else if(h.fate==='K'){const s=near(cr(pts(h,'life')),[PF.K[0][0],742]),q=at(cr(pts(h,'life')),s[1]);P[0]=q;P[1]=[q[0]+(347-q[0])*.45,q[1]-92];P[2]=[Math.max(342,P[1][0]-4),555]}else if(h.life==='W'){if(h.fate==='W'){P[0][0]=384;P[1][0]=382;P[2][0]=364}if(h.fate==='C')P[0][0]=374}return P}
// ---- 曲線 ----
function cr(P,n=16){const N=P.length,o=[];for(let i=0;i<N-1;i++){const g=k=>P[Math.min(Math.max(i+k,0),N-1)],a=g(-1),b=g(0),c=g(1),d=g(2);for(let j=0;j<n;j++){const t=j/n;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)))}}o.push(P[N-1]);return o}
function len(Q){let s=0;for(let i=1;i<Q.length;i++)s+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);return s}
function at(Q,f){let L=len(Q)*f;for(let i=1;i<Q.length;i++){const d=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);if(L<=d||i===Q.length-1){const t=d?Math.min(1,L/d):0;return[Q[i-1][0]+(Q[i][0]-Q[i-1][0])*t,Q[i-1][1]+(Q[i][1]-Q[i-1][1])*t]}L-=d}return Q[0]}
function cut(P,f){const Q=cr(P);return[0,.33,.66,1].map(t=>at(Q,t*f))}
function near(Q,p){let b=1e9,i0=0;Q.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<b){b=d;i0=i}});return[b,i0/(Q.length-1)]}
const D=(P,k=1)=>P.map((p,i)=>(i?'L':'M')+(p[0]*k).toFixed(1)+' '+(p[1]*k).toFixed(1)).join('');
// ---- 動かした線から形を読む ----
function read(h){const g={...h};let P;
 if((P=h.pt.heart)&&h.heart!=='M'){const e=P[P.length-1];g.heart=e[1]>452&&e[0]<318?'F':e[0]<284?'J':e[0]<327?'B':e[1]>445?'S':'U'}
 if(P=h.pt.head){const e=P[P.length-1],Q=cr(P);const sl=(e[1]-P[0][1])/Math.max(60,e[0]-P[0][0]);g.head=sl<.33?'F':sl<.68?'G':'D';g.short=e[0]<395&&g.head!=='D'?1:0}
 if(P=h.pt.life){const m=Math.max(...cr(P).map(q=>q[0]));g.life=m<301?'T':m<343?'N':'W'}
 if(h.heart!=='M'&&(h.pt.head||h.pt.life)){const a=pts(h,'head')[0],b=pts(h,'life')[0];g.gap=Math.hypot(a[0]-b[0],a[1]-b[1])>21?1:0}
 if(P=h.pt.fate){const s=P[0];const LQ=cr(pts(h,'life')),nl=near(LQ,s),lx=LQ.reduce((a,q)=>Math.abs(q[1]-s[1])<Math.abs(a[1]-s[1])?q:a)[0];g.fate=nl[0]>24&&s[0]<lx?'L':s[1]<665&&nl[0]>24?'C':s[0]>402?'M':nl[0]<=24?'K':'W'}
 return g}
// ---- たてのちぢみ(手の形) ----
const sc=h=>({p:h.palm===1?.92:h.palm===2?1.05:1,f:h.fing===1?.9:h.fing===2?1.05:1});
function wy(y,h){const s=sc(h);return y>Y0?Y0+(y-Y0)*s.p:Y0-(Y0-y)*s.f}
function iy(y,h){const s=sc(h);return y>Y0?Y0+(y-Y0)/s.p:Y0-(Y0-y)/s.f}
const mx=(x,h)=>h.side==='R'?W-x:x;
const map=(P,h)=>P.map(p=>[mx(p[0],h),wy(p[1],h)]);
// ---- 小さな線 ----
// 「ほかの線・しるし」: 座標は左手。trig は感情線の先にあわせる
const EX=['haou','eye','mystic','trig','girdle','koujou','solo','intu','chou'];
const EG={eye:[[[84,534],[90,500],[136,474]],[[84,534],[128,512],[136,474]]],mystic:[[[322,506],[355,523],[388,540]],[[384,496],[356,524],[328,552]]],girdle:[[[304,404],[330,444],[385,462],[438,448],[463,414]]],koujou:[[[252,546],[246,494],[258,432]]],solo:[[[303,410],[290,448],[258,466],[218,460]]],intu:[[[498,470],[446,520],[420,610],[430,690],[466,764]]],chou:[[[474,734],[444,700],[410,668]]],haou:[[[344,792],[350,690],[352,560],[347,420]],[[351,628],[392,548],[424,412]],[[352,650],[430,572],[497,446]]]};
function exl(h){const o=[];EX.forEach((k,i)=>{if(!(h.ex>>i&1))return;if(k==='trig'){const e=pts(h,'heart').slice(-1)[0];[[-34,-30],[-44,6]].forEach(d=>o.push(['ex',[[e[0]+30,e[1]+12],[e[0]+6,e[1]+d[1]*.35+5],[e[0]+d[0],e[1]+d[1]]]]));return}if(k==='haou'&&h.fate!=='N'&&pts(h,'fate')){const Q=cr(pts(h,'fate')),t=h.fate==='C'?.05:.42,a=at(Q,t),b=at(Q,t+.06);o.push(['ex',[a,[430,572],[497,446]]],['ex',[b,[392,540],[424,412]]]);return}EG[k].forEach(P=>o.push(['ex',P]))});return o}
function small(h){const o=exl(h);
 if(h.sun===1)o.push(['sun',[[423,505],[426,460],[424,412]]]);if(h.sun===2)[-13,0,14].forEach((d,i)=>o.push(['sun',[[421+d,482+i%2*8],[425+d,412+Math.abs(d)*.2]]]));
 if(h.money===1)o.push(['money',[[482,500],[490,468],[497,440]]]);if(h.money===2)[-12,1,14].forEach((d,i)=>o.push(['money',[[484+d,494-i%2*8],[494+d,446]]]));
 for(let i=0;i<h.mar;i++){const y=[482,466,498][i],l=i?26:36,t=(h.mdir===1?-13:h.mdir===2?13:0)*(i===2?.5:1);o.push(['mar',[[543,y],[543-l*.6,y+t*.35],[543-l,y+t]]])}
 return o}
function extra(h){const o=[],L=cr(pts(h,'life')),hd=h.heart==='M'?null:cr(pts(h,'head'));
 if(h.dbl)o.push(['life',[.14,.36,.6,.8].map(t=>{const p=at(L,t);return[p[0]-26-14*Math.sin(t*3),p[1]+10]}),.7]);
 if(h.br){const a=at(L,.66);o.push(['life',[a,[a[0]+34,a[1]+52],[a[0]+92,a[1]+96]],.8])}
 if(h.fork&&hd){const a=at(hd,.74),b=hd[hd.length-1],dy=h.head==='D'?-1:1;o.push(['head',[a,[(a[0]+b[0])/2+3,(a[1]+b[1])/2+20*dy],[b[0]-10,b[1]+46*dy]],.8])}
 return o}
function lines(h){const o=[];const M=h.heart==='M';o.push([M?'mas':'heart',pts(h,'heart'),1,off0(h,'heart')]);if(!M)o.push(['head',pts(h,'head'),1,off0(h,'head')]);const L=pts(h,'life');
 if(h.cut){const Q=cr(L);o.push(['life',[0,.2,.4,.56].map(t=>at(Q,t)),1],['life',[.46,.64,.82,1].map(t=>{const p=at(Q,t);return[p[0]+17*(1-(t-.46)/.54),p[1]]}),1])}else o.push(['life',h.lsh?cut(L,.6):L,1,off0(h,'life')]);if(h.kus){const Q=cr(pts(h,'heart')),n=26;[1,-1].forEach(d=>o.push([M?'mas':'heart',Array.from({length:n+1},(_,i)=>{const p=at(Q,.04+.9*i/n);return[p[0],p[1]+d*6.5*Math.sin(i*Math.PI/2)]}),.5]))}
 if(h.nj){const Q=cr(pts(h,'heart'));o.push([M?'mas':'heart',[.12,.36,.6,.82].map(t=>{const p=at(Q,t);return[p[0],p[1]-17]}),.6])}if(h.fta&&!M){const Q=cr(pts(h,'heart')),a=at(Q,.74),e=Q[Q.length-1];o.push(['heart',[a,[(a[0]+e[0])/2-6,(a[1]+e[1])/2+15],[e[0]-14,e[1]+(h.heart==='F'||h.heart==='S'?26:40)]],.75])}
 const FT=pts(h,'fate');if(FT){if(h.fcu){const Q=cr(FT);o.push(['fate',[0,.2,.36,.52].map(t=>at(Q,t)),.75],['fate',[.44,.62,.8,1].map(t=>{const p=at(Q,t);return[p[0]+15*(1-(t-.44)/.56),p[1]]}),.75])}else o.push(['fate',FT,.75,off0(h,'fate')]);if(h.f2){const Q=cr(FT);o.push(['fate',[.2,.45,.7,.95].map(t=>{const p=at(Q,t);return[p[0]+17,p[1]]}),.55])}}extra(h).forEach(x=>o.push(x));small(h).forEach(x=>o.push([x[0],x[1],.55]));return o}
// ---- 絵を読みこむ ----
let IM={},ready=null;const VER='?v=1798729693';
const load=()=>ready||(ready=Promise.all(['print','tips'].map(n=>new Promise((ok,ng)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let k=0;k<a.length;k+=4){a[k+3]=255-a[k];a[k]=22;a[k+1]=17;a[k+2]=14}x.putImageData(d,0,0);IM[n]=c;ok()};i.onerror=ng;i.src=(TE.base||'')+'img/'+n+'.webp'+VER}))));
const rnd=s=>()=>{s=Math.imul(s^s>>>15,2246822519)+0x9E3779B9|0;return((s^s>>>13)>>>0)/4294967296};
// 白いしわ: 太さのゆらぐ帯
function groove(x,P,w,seed,col){const Q=cr(P,20),n=Q.length,r=rnd(seed),a=[],b=[];let j=0,j2=0;for(let i=0;i<n;i++){const t=i/(n-1),p=Q[i],q=Q[Math.min(n-1,i+1)],o=Q[Math.max(0,i-1)];let dx=q[0]-o[0],dy=q[1]-o[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;j+=(r()-.5)*.9-j*.25;j2+=(r()-.5)*.9-j2*.25;const e=Math.min(1,t*7+.25,(1-t)*3.2+.12),ww=w*e;a.push([p[0]-dy*(ww/2+j),p[1]+dx*(ww/2+j)]);b.push([p[0]+dy*(ww/2+j2),p[1]-dx*(ww/2+j2)])}x.beginPath();[...a,...b.reverse()].forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill()}
function hair(x,P,seed,w){const Q=cr(P,10),r=rnd(seed+9);x.lineCap='round';for(let i=0;i<7;i++){const p=at(Q,.12+.76*r()),a=(r()-.5)*1.6+(r()<.5?0:Math.PI),l=8+r()*16;x.lineWidth=1+r()*w*.18;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+Math.cos(a+.7)*l,p[1]+Math.sin(a+.7)*l);x.stroke()}}
// h を c に描く。o: {ink:'#..',lines:false,skip:[...],press:bool(紙に押した向き)}
let off=null,off2=null;
function draw(c,h,o={}){if(!IM.print||!IM.tips)return false;const k=IM.print.width/W;if(!off){off=document.createElement('canvas');off.width=IM.print.width;off.height=IM.print.height;off2=document.createElement('canvas');off2.width=off.width;off2.height=off.height}
 const x=off.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,off.width,off.height);x.drawImage(IM.print,0,0);
 FK.forEach((f,i)=>{const t=o.tip||h.tip;x.drawImage(IM.tips,Math.round(i*CW*k),Math.round(t[i]%3*CH*k),Math.round(CW*k),Math.round(CH*k),Math.round(F[f].c[0]*k),Math.round(F[f].c[1]*k),Math.round(CW*k),Math.round(CH*k))});
 if(o.lines!==false){x.setTransform(k,0,0,k,0,0);const LS=lines(h);
  x.globalCompositeOperation='source-atop';x.lineCap='round';x.lineJoin='round';LS.forEach(([t,P,s,z])=>{if(z)return;x.strokeStyle='rgba(22,17,14,.34)';x.lineWidth=19*s;x.stroke(new Path2D(D(cr(P))));x.strokeStyle='rgba(22,17,14,.4)';x.lineWidth=14*s;x.stroke(new Path2D(D(cr(P))))});
  x.globalCompositeOperation='destination-out';LS.forEach(([t,P,s,z],i)=>{if(z){x.globalAlpha=.75;groove(x,P,2.6,i*17+5);x.globalAlpha=1;return}x.fillStyle='#000';x.strokeStyle='#000';const w=(t==='sun'||t==='money'||t==='mar'||t==='ex'?7:9.5)*Math.max(s,.62);groove(x,P,w,i*17+5);})}
 x.setTransform(1,0,0,1,0,0);
 if(o.ink){x.globalCompositeOperation='source-in';x.fillStyle=o.ink;x.fillRect(0,0,off.width,off.height)}x.globalCompositeOperation='source-over';
 const y=c.getContext('2d',{willReadFrequently:true}),q=c.width/W,s=sc(h);y.setTransform(1,0,0,1,0,0);if(!o.keep)y.clearRect(0,0,c.width,c.height);const R=(h.side==='R')!==!!o.press;y.setTransform(R?-q:q,0,0,q,R?c.width:0,0);if(o.at)y.setTransform(R?-o.at[2]:o.at[2],0,0,o.at[2],R?o.at[0]+W*o.at[2]:o.at[0],o.at[1]);
 y.imageSmoothingQuality='high';const yk=Y0*k;y.drawImage(off,0,0,off.width,yk,0,Y0-Y0*s.f,W,Y0*s.f+.4);y.drawImage(off,0,yk,off.width,off.height-yk,0,Y0,W,(H-Y0)*s.p);return true}
// ---- SVGの小さな手 ----
const outP=h=>{const P=map(OUT,h),n=P.length,f=p=>p.map(v=>v.toFixed(1)).join(' '),m=i=>[(P[i%n][0]+P[(i+1)%n][0])/2,(P[i%n][1]+P[(i+1)%n][1])/2];return'M'+f(m(0))+P.map((p,i)=>'Q'+f(P[(i+1)%n])+' '+f(m(i+1))).join('')+'Z'};
function mini(h,hi,o={}){const L=lines(h).filter(l=>o.all||!l[3]),vb=o.vb||(h.side==='R'?'150 370 420 480':'150 370 420 480');return`<svg viewBox="${vb}" aria-hidden="true"><path class="mo" d="${outP(h)}"/>${L.map(([k,P,s])=>{const on=!hi||hi.includes(k);return`<path d="${D(map(cr(P),h))}" fill="none" stroke="${on?(o.mono||C[k]):'#B9AE9C'}" stroke-width="${(on?(o.w||15):8)*(s<.6?.8:1)}" stroke-linecap="round"/>`}).join('')}</svg>`}
return{W,H,EX,F,OUT,C,FK,def,has,set,ON,pts,cr,at,len,near,D,read,wy,iy,mx,map,lines,small,extra,load,draw,mini,outP,PH,PD,PL,PF,sc,groove,base:'',get im(){return IM}}})();
