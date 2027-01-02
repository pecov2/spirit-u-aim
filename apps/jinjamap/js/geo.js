/* 神社・聖地マップの地図: 本物の標高から描いた日本の鳥瞰図を WebGL2 で動かす。外のライブラリは使わない */
(function(){'use strict';
const PI=Math.PI,rad=PI/180,K=32421,B={x0:0.8397216796875,y0:0.3557586669921875,x1:0.90911865234375,y1:0.4321746826171875};
const mx=lo=>(lo+180)/360,my=la=>(1-Math.asinh(Math.tan(la*rad))/PI)/2;
const W=(la,lo)=>[(mx(lo)-B.x0)*K,(my(la)-B.y0)*K],unW=(x,z)=>{const u=x/K+B.x0,v=z/K+B.y0;return[Math.atan(Math.sinh(PI*(1-2*v)))/rad,u*360-180]};
const MW=(B.x1-B.x0)*K,MH=(B.y1-B.y0)*K,PS=2/4096*K,PM=2/1024*K,RS=4/512*K,HM=3780;
const R=6371;
function dest(la,lo,b,d){const p=la*rad,q=d/R,t=b*rad,s=Math.asin(Math.sin(p)*Math.cos(q)+Math.cos(p)*Math.sin(q)*Math.cos(t));return[s/rad,lo+Math.atan2(Math.sin(t)*Math.sin(q)*Math.cos(p),Math.cos(q)-Math.sin(p)*Math.sin(s))/rad]}
function bd(a,b,c,e){const p=a*rad,q=c*rad,d=(e-b)*rad,y=Math.sin(d)*Math.cos(q),x=Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(d),k=Math.sin(p)*Math.sin(q)+Math.cos(p)*Math.cos(q)*Math.cos(d);return[(Math.atan2(y,x)/rad+360)%360,R*Math.acos(Math.max(-1,Math.min(1,k)))]}
const diff=(a,b)=>((a-b+540)%360)-180,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
/* ---- 行列 ---- */
function persp(f,a,n,r){const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]}
function look(e,t){let z=[e[0]-t[0],e[1]-t[1],e[2]-t[2]],l=Math.hypot(...z);z=z.map(v=>v/l);let x=[z[2],0,-z[0]];l=Math.hypot(...x)||1;x=x.map(v=>v/l);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1]}
function mul(a,b){const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
/* ---- 社の形 ---- */
const V=[];// [x,y,z, nx,ny,nz, role]
function tri(o,a,b,c,r){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(t=>t/l);for(const p of[a,b,c])o.push(p[0],p[1],p[2],n[0],n[1],n[2],r)}
function quad(o,a,b,c,d,r){tri(o,a,b,c,r);tri(o,a,c,d,r)}
function box(o,x0,y0,z0,x1,y1,z1,r){const p=(x,y,z)=>[x?x1:x0,y?y1:y0,z?z1:z0];quad(o,p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),r);quad(o,p(1,0,0),p(0,0,0),p(0,1,0),p(1,1,0),r);quad(o,p(1,0,1),p(1,0,0),p(1,1,0),p(1,1,1),r);quad(o,p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0),r);quad(o,p(0,1,1),p(1,1,1),p(1,1,0),p(0,1,0),r)}
function roof(o,pr,a,b,ax,th,cx,cz,wl){const q=(t,u,v)=>ax?[cx+u,v,cz+t]:[cx+t,v,cz+u];// ax=1: 棟が左右(平入り)
 const F=(...x)=>ax?quad(o,x[0],x[1],x[2],x[3],x[4]):quad(o,x[3],x[2],x[1],x[0],x[4]);
 for(let i=0;i<pr.length-1;i++){const[p,y]=pr[i],[s,w]=pr[i+1];F(q(p,a,y),q(s,a,w),q(s,b,w),q(p,b,y),0);F(q(p,b,y-th),q(s,b,w-th),q(s,a,w-th),q(p,a,y-th),0);F(q(p,b,y-th),q(p,b,y),q(s,b,w),q(s,b,w-th),4);F(q(s,a,w-th),q(s,a,w),q(p,a,y),q(p,a,y-th),4)}
 const e=pr.length-1,z=pr[e],f=pr[0];F(q(z[0],a,z[1]-th),q(z[0],b,z[1]-th),q(z[0],b,z[1]),q(z[0],a,z[1]),4);F(q(f[0],b,f[1]-th),q(f[0],a,f[1]-th),q(f[0],a,f[1]),q(f[0],b,f[1]),4);
 const i=.09;let t=0;for(let k=0;k<pr.length;k++)if(pr[k][1]>pr[t][1])t=k;for(const u of[a+i,b-i]){const A=q(wl[0],u,wl[2]),C=q(wl[1],u,wl[2]),T=q(pr[t][0],u,pr[t][1]-th);tri(o,A,C,T,1);tri(o,C,A,T,1)}}
const SY=[[-.66,.60],[-.36,.80],[0,1.14],[.36,.80],[.66,.60]],NG=[[-.58,.64],[-.28,.86],[0,1.14],[.32,.84],[.62,.64],[.98,.52]];
function chigi(o,ax,a,b,y,n,cx,cz){for(const u of[a,b])for(const s of[-1,1]){const d=.16,h=.3,w=.035;const P=(t,v,k)=>ax?[cx+u+k,v,cz+t]:[cx+t,v,cz+u+k];quad(o,P(-s*.05,y-.06,-w),P(-s*.05,y-.06,w),P(s*d,y+h,w),P(s*d,y+h,-w),4);quad(o,P(s*d,y+h,-w),P(s*d,y+h,w),P(-s*.05,y-.06,w),P(-s*.05,y-.06,-w),4)}
 for(let i=0;i<n;i++){const u=lerp(a+.16,b-.16,n>1?i/(n-1):.5);ax?box(o,cx+u-.035,y,cz-.17,cx+u+.035,y+.08,cz+.17,4):box(o,cx-.17,y,cz+u-.035,cx+.17,y+.08,cz+u+.035,4)}}
function torii(o,z,s){const w=.62*s,h=.95*s,t=.055*s;box(o,-w-t,0,z-t,-w+t,h,z+t,2);box(o,w-t,0,z-t,w+t,h,z+t,2);box(o,-w*1.32,h*.72,z-t*.7,w*1.32,h*.8,z+t*.7,2);box(o,-w*1.55,h*.98,z-t*1.3,w*1.55,h*1.12,z+t*1.3,2)}
const MODELS={shinmei(o){box(o,-.62,.0,-.42,.62,.14,.42,5);box(o,-.56,.14,-.36,.56,.64,.36,1);roof(o,SY,-.8,.8,1,.07,0,0,[-.36,.36,.62]);chigi(o,1,-.7,.7,1.14,5,0,0);torii(o,1.5,1)},
 taisha(o){box(o,-.52,0,-.5,.52,.26,.5,5);box(o,-.46,.26,-.44,.46,.78,.44,1);roof(o,SY.map(p=>[p[0]*1.05,p[1]+.16]),-.66,.72,0,.08,0,0,[-.44,.44,.76]);chigi(o,0,-.52,.58,1.3,3,0,0);torii(o,1.6,1)},
 nagare(o){box(o,-.64,0,-.46,.64,.16,.72,5);box(o,-.56,.16,-.4,.56,.68,.36,1);box(o,-.56,.16,.66,-.48,.56,.74,1);box(o,.48,.16,.66,.56,.56,.74,1);roof(o,NG,-.8,.8,1,.07,0,0,[-.4,.4,.66]);torii(o,1.75,1)},
 hachiman(o){for(const z of[-.45,.5]){box(o,-.64,0,z-.36,.64,.16,z+.36,5);box(o,-.56,.16,z-.3,.56,.64,z+.3,1);roof(o,SY.map(p=>[p[0]*.78,p[1]*.94+.02]),-.78,.78,1,.07,0,z,[-.3,.3,.62])}torii(o,1.75,1)},
 gongen(o){box(o,-.84,0,-.85,.84,.14,.85,5);box(o,-.5,.14,-.78,.5,.72,-.18,1);roof(o,SY.map(p=>[p[0]*.72,p[1]+.1]),-.66,.66,1,.08,0,-.48,[-.3,.3,.7]);box(o,-.2,.14,-.2,.2,.6,.2,1);box(o,-.74,.14,.12,.74,.62,.72,1);roof(o,SY.map(p=>[p[0]*.82,p[1]*.96]),-.92,.92,1,.08,0,.42,[-.3,.3,.6]);roof(o,SY.map(p=>[p[0]*.42,p[1]*.5+.36]),.42,1.04,0,.05,0,0,[-.14,.14,.66]);torii(o,1.85,1)},
 fuji(o){const N=72,H=[[2.3,0],[1.45,.22],[.9,.58],[.5,1.06],[.22,1.52],[.15,1.58]];for(let k=0;k<5;k++)for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI,w=t=>1+.035*Math.sin(t*7)+.03*Math.sin(t*12),p=(t,q)=>[Math.cos(t)*q[0]*w(t),q[1],Math.sin(t)*q[0]*w(t)];const A=H[k],C=H[k+1];if(k===2){const f=.12+.5*(.5+.5*Math.sin(a*9+Math.sin(a*4)*1.5)),m=t=>[lerp(A[0],C[0],t),lerp(A[1],C[1],t)],M=m(f);quad(o,p(b,A),p(a,A),p(a,M),p(b,M),8);quad(o,p(b,M),p(a,M),p(a,C),p(b,C),9)}else quad(o,p(b,A),p(a,A),p(a,C),p(b,C),k<2?(k?8:7):9)}},
 rock(o){const P=[];for(let i=0;i<7;i++){const a=i/7*2*PI,r=.5+.12*Math.sin(i*2.3);P.push([Math.cos(a)*r,0,Math.sin(a)*r])}const Q=P.map((p,i)=>[p[0]*.72+.04,.62+.16*Math.sin(i*1.7),p[2]*.7]);for(let i=0;i<7;i++){const j=(i+1)%7;quad(o,P[j],P[i],Q[i],Q[j],6);tri(o,Q[j],Q[i],[.06,1.08,0],6)}for(let i=0;i<7;i++){const j=(i+1)%7,m=(p,q,t)=>[lerp(p[0],q[0],t)*1.04,lerp(p[1],q[1],t),lerp(p[2],q[2],t)*1.04];quad(o,m(P[j],Q[j],.62),m(P[i],Q[i],.62),m(P[i],Q[i],.8),m(P[j],Q[j],.8),3)}torii(o,1.4,.9)}};
/* ---- シェーダー ---- */
const NO=`float hs(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
const HZ='vec3 hz(float e){return mix(vec3(.973,.874,.792),vec3(.965,.80,.76),smoothstep(.0,.12,e));}';
const SH={tv:`#version 300 es
precision highp float;in vec2 t;uniform mat4 M;uniform vec2 T,S;uniform vec4 E;uniform vec3 P,Q;uniform vec2 PH,QH;uniform float ex,QT;uniform sampler2D hb,hp,hq;out vec2 w;out float y;out float pa;
float dec(float v,float m){float e=max(0.,(v*255.-1.)/254.);return e*e*m;}
void main(){vec2 a=abs(t);vec2 q=E.x*t+(E.y-E.x)*t*a*a*a;float sp=(E.x+(E.y-E.x)*4.*max(a.x*a.x*a.x,a.y*a.y*a.y))*${(2/254).toFixed(6)};
w=T+vec2(q.x*S.y-q.y*S.x,q.x*S.x+q.y*S.y);vec2 u=w/vec2(${MW.toFixed(3)},${MH.toFixed(3)});float h=0.;
if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)h=dec(textureLod(hb,u,max(0.,log2(sp/1.98))).r,${HM}.);
pa=0.;if(QH.y>0.){vec2 v=(w-Q.xy)/Q.z;vec2 b=min(v,1.-v);float k=smoothstep(.0,.16,min(b.x,b.y))*QH.y;if(k>0.)h=mix(h,dec(textureLod(hq,v,max(0.,log2(sp/QT))).r,QH.x),k);}if(PH.y>0.){vec2 v=(w-P.xy)/P.z;vec2 b=min(v,1.-v);float k=smoothstep(.02,.16,min(b.x,b.y))*PH.y;if(k>0.)h=mix(h,dec(textureLod(hp,v,max(0.,log2(sp/.124))).r,PH.x),k);}
y=h;gl_Position=M*vec4(w.x,h*.001*ex,w.y,1.);}`,
tf:`#version 300 es
precision highp float;in vec2 w;in float y;uniform sampler2D cb,cp,cq;uniform vec3 P,Q,C;uniform vec2 PH,QH;uniform float D;out vec4 o;${NO}${HZ}
void main(){vec2 s=vec2(${MW.toFixed(3)},${MH.toFixed(3)}),u=w/s;vec3 c=texture(cb,clamp(u,.001,.999)).rgb;vec2 v=(w-Q.xy)/Q.z;vec2 b=min(v,1.-v);float k=smoothstep(.0,.14,min(b.x,b.y))*QH.y;if(k>0.)c=mix(c,texture(cq,v).rgb,k);v=(w-P.xy)/P.z;b=min(v,1.-v);k=smoothstep(.0,.14,min(b.x,b.y))*PH.y;if(k>0.)c=mix(c,texture(cp,v).rgb,k);
vec2 e=min(w,s-w);float m=min(e.x,e.y),n=vn(vec2(w.x*.006,w.y*.028))*.6+vn(vec2(w.x*.017,w.y*.07))*.4;float cloud=smoothstep(-6.,26.,210.*n-m+(w.x<700.&&w.y<900.?40.:0.));
vec3 cc=mix(vec3(.975,.93,.83),vec3(.96,.84,.78),smoothstep(.35,.8,n));cc=mix(cc,vec3(.094,.247,.525),smoothstep(.55,.8,u.x)*smoothstep(.24,.42,u.y));c=mix(c,cc,cloud);
float ds=distance(vec3(w.x,y*.001,w.y),C);float f=1.-exp(-pow(max(0.,ds-D*1.05)/(D*2.2+60.),1.35));c=mix(c,hz(.0),clamp(f,0.,.96));o=vec4(c,1.);}`,
sv:`#version 300 es
in vec2 t;out vec2 p;void main(){p=t;gl_Position=vec4(t,.99999,1.);}`,
sf:`#version 300 es
precision highp float;in vec2 p;uniform vec3 X,Y,Z;uniform vec4 sun;out vec4 o;${NO}${HZ}
void main(){vec3 d=normalize(Z+X*p.x+Y*p.y);float e=d.y,a=atan(d.x,-d.z);vec3 c=hz(max(0.,e));c=mix(c,vec3(.93,.84,.80),smoothstep(.05,.16,e));c=mix(c,vec3(.62,.79,.85),smoothstep(.12,.34,e));c=mix(c,vec3(.30,.56,.75),smoothstep(.3,.8,e));
if(sun.w>0.){float r=acos(clamp(dot(d,normalize(sun.xyz)),-1.,1.));c=mix(c,vec3(.98,.70,.52),sun.w*.55*exp(-r*5.5));float s=smoothstep(.0445,.042,r);c=mix(c,vec3(.86,.22,.15),s*sun.w);}
float n=vn(vec2(a*5.,e*46.+3.))*.62+vn(vec2(a*13.+7.,e*120.))*.38;float b=smoothstep(.53,.56,n)*smoothstep(.0,.02,e)*smoothstep(.30,.12,e);c=mix(c,vec3(.985,.945,.87),b*.8);o=vec4(c,1.);}`,
mv:`#version 300 es
precision highp float;in vec3 q,n;in float r;in vec4 i;in vec4 j;in vec3 k;uniform mat4 M;out vec3 c;out float g;uniform vec3 pal[12];
void main(){float s=sin(j.x),z=cos(j.x);vec3 p=q*i.w;vec3 w=vec3(-p.x*z+p.z*s,p.y,-p.x*s-p.z*z)+i.xyz;vec3 m=vec3(-n.x*z+n.z*s,n.y,-n.x*s-n.z*z);int a=int(r+.5);vec3 b=a==0?pal[int(k.x+.5)]:a==1?pal[int(k.y+.5)]:a==2?pal[int(k.z+.5)]:a==3?vec3(.97,.94,.86):a==4?vec3(.55,.40,.26):a==5?vec3(.80,.74,.63):a==7?vec3(.22,.50,.36):a==8?vec3(.20,.42,.62):a==9?vec3(1.,.99,.95):vec3(.56,.58,.56);
float l=dot(m,normalize(vec3(-.55,.75,.35)));c=b*(.66+.42*max(l,-.3))+vec3(.10,.07,.02)*max(l,0.);c=mix(c,vec3(1.,.82,.36),j.y*.28);g=j.z;gl_Position=M*vec4(w,1.);}`,
mf:`#version 300 es
precision highp float;in vec3 c;in float g;out vec4 o;void main(){o=vec4(mix(vec3(.85,.86,.84),c,g),1.);}`,
bv:`#version 300 es
precision highp float;in vec3 q;in vec4 c;uniform mat4 M;out vec4 k;void main(){k=c;gl_Position=M*vec4(q,1.);}`,
bf:`#version 300 es
precision highp float;in vec4 k;out vec4 o;void main(){o=vec4(k.rgb*k.a,k.a);}`};
const PAL=[[.44,.31,.22],[.42,.64,.56],[.80,.66,.42],[.30,.35,.40],[.83,.28,.18],[.80,.64,.44],[.95,.92,.84],[.58,.60,.58],[.16,.15,.16],[.36,.26,.22],[.72,.20,.16],[.9,.5,.2]].flat();
function load(u){return new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=u})}
function pix(i){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,i.width,i.height).data,o=new Uint8Array(i.width*i.height);for(let k=0;k<o.length;k++)o[k]=d[k*4];return{w:i.width,h:i.height,d:o}}
const decH=(v,m)=>{const e=Math.max(0,(v-1)/254);return e*e*m};
window.GEO={W,unW,dest,bd,diff,PS,MW,MH,rad,cl,lerp};
window.JMap=function(el,opt){
 const cv=el.querySelector('canvas'),S=opt.shrines,base=opt.base||'';let gl=null;if(!opt.flat)try{gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'})}catch(e){}
 const me={S,fj:{la:35.3606,lo:138.7274,c:[0,5,7],b:0,fj:1},flat:!gl,ready:false},rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let w=1,h=1,dpr=1,dirty=true,HB=null,HP=null,HQ=null,patch=null,jp=null,lost=false;
 const cam={x:0,z:0,y:0,d:2100,a:318,p:44,f:36},sun={on:0,b:0,e:0};me.cam=cam;me.sun=sun;me.door=null;
 const fit=()=>{const b=w>=980,t=14,u=b?h-210:h-26,zn=W(45.6,141)[1],zs=W(30.9,131)[1],xw=W(33,128.7)[0],xe=W(43,146)[0],k=Math.min(u/(zs-zn),(w-(b?120:20))/(xe-xw)),s=me.shift||[0,0];return{x:(xw+xe)/2+(b?30/k:0)+w*s[0]/2/k,z:(zn+zs)/2-(t+u/2-h*(.5-s[1]/2))/k,d:h/(2*Math.tan(cam.f*rad/2)*k),a:0,p:89.9}};
 const home=()=>{if(!gl)return fit();const r=w/h;const c=r>1.25?W(36.5,138.6):W(36.4,137.2);return r>1.25?{x:1335,z:1125,d:cl(2700/Math.min(2,r),1400,2200),a:319,p:33}:{x:1300,z:c[1]-60,d:cl(2380/r,1500,5600),a:0,p:66}};
 me.home=home;me.north=()=>{if(!gl)return fit();const r=w/h;return{x:r>1.25?1230:1240,z:r>1.25?1190:1160,d:r>1.25?2500:cl(2700/r,1700,4200),a:0,p:me.flat?89.9:66}};
 function hAt(x,z){let v=0;if(HB){const i=x/MW*HB.w-.5,j=z/MH*HB.h-.5;if(i>=0&&j>=0&&i<HB.w-1&&j<HB.h-1){const a=i|0,b=j|0,f=i-a,g=j-b,q=HB.d,o=b*HB.w+a;v=decH(lerp(lerp(q[o],q[o+1],f),lerp(q[o+HB.w],q[o+HB.w+1],f),g),HM)}}
  if(patch&&patch.k>0&&HQ){const pa=(H,x0,z0,Z,mx,e0,e1)=>{const u=(x-x0)/Z,t=(z-z0)/Z,b=Math.min(u,t,1-u,1-t);if(b<=e0)return;const i=u*H.w-.5,j=t*H.h-.5,a=cl(i|0,0,H.w-2),c=cl(j|0,0,H.h-2),f=cl(i-a,0,1),g=cl(j-c,0,1),q=H.d,o=c*H.w+a,e=decH(lerp(lerp(q[o],q[o+1],f),lerp(q[o+H.w],q[o+H.w+1],f),g),mx);let k=cl((b-e0)/(e1-e0),0,1);k=k*k*(3-2*k)*patch.k;v=lerp(v,e,k)};pa(HQ,patch.qx,patch.qz,patch.qs,patch.qm,0,.16);if(!patch.re)pa(HP,patch.x,patch.z,PS,patch.m,.02,.16)}return v}
 me.hAt=hAt;const exOf=d=>me.door?1.5:d>600?lerp(9,15,cl((d-600)/700,0,1)):d>40?lerp(2.6,9,Math.pow((d-40)/560,.7)):lerp(1.6,2.6,cl((d-6)/34,0,1));
 let ex=9,M=null,eye=[0,0,0],ax=null;
 function setup(){const a=cam.a*rad,p=cam.p*rad;const fx=Math.sin(a),fz=-Math.cos(a);ex=exOf(cam.d);let e,t;
  if(me.door){e=[cam.x,cam.y,cam.z];t=[cam.x+fx*Math.cos(p),cam.y-Math.sin(p),cam.z+fz*Math.cos(p)]}
  else{const ty=cam.d<300?hAt(cam.x,cam.z)*.001*ex:0;t=[cam.x,ty,cam.z];e=[cam.x-fx*Math.cos(p)*cam.d,ty+Math.sin(p)*cam.d,cam.z-fz*Math.cos(p)*cam.d];const g=hAt(e[0],e[2])*.001*ex+cam.d*.03;if(e[1]<g)e[1]=g}
  eye=e;const near=me.door?.05:cam.d*.02,far=me.door?900:cam.d*9+900;const f=me.door?cam.f2||50:cam.f;const P=persp(f*rad,w/h,near,far);if(!me.door&&me.shift){P[8]=-me.shift[0];P[9]=-me.shift[1]}M=mul(P,look(e,t));
  const l=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],n=Math.hypot(...l),z=l.map(v=>v/n),x0=[-z[2],0,z[0]],q=Math.hypot(...x0),x=x0.map(v=>v/q),y=[x[1]*z[2]-x[2]*z[1],x[2]*z[0]-x[0]*z[2],x[0]*z[1]-x[1]*z[0]],T=Math.tan(f*rad/2);const s=(!me.door&&me.shift)||[0,0];ax={X:x.map(v=>v*T*w/h),Y:y.map(v=>v*T),Z:z.map((v,i)=>v-s[0]*x[i]*T*w/h-s[1]*y[i]*T)}}
 const fk=()=>h/(2*Math.tan(cam.f*rad/2)*cam.d),fs=()=>me.shift||[0,0];
 function proj(x,y,z){if(!gl)return[(x-cam.x)*fk()+w*(.5+fs()[0]/2),(z-cam.z)*fk()+h*(.5-fs()[1]/2),1];const a=M[0]*x+M[4]*y+M[8]*z+M[12],b=M[1]*x+M[5]*y+M[9]*z+M[13],c=M[3]*x+M[7]*y+M[11]*z+M[15];return c<=0?null:[(a/c*.5+.5)*w,(.5-b/c*.5)*h,c]}
 me.calc=setup;me.off=()=>{const g=ground(w/2,h/2);return g?[g[0]-cam.x,g[1]-cam.z]:[0,0]};me.project=(la,lo,up)=>{const q=W(la,lo);return proj(q[0],hAt(q[0],q[1])*.001*ex+(up||0),q[1])};me.projW=(x,y,z)=>proj(x,y,z);me.ex=()=>ex;me.eye=()=>eye;
 function ground(px,py){if(!gl)return[(px-w*(.5+fs()[0]/2))/fk()+cam.x,(py-h*(.5-fs()[1]/2))/fk()+cam.z];const u=px/w*2-1,v=1-py/h*2,d=[0,1,2].map(i=>ax.Z[i]+ax.X[i]*u+ax.Y[i]*v);const ty=me.door?0:cam.d<300?hAt(cam.x,cam.z)*.001*ex:0;if(d[1]>=-1e-4)return null;const t=(ty-eye[1])/d[1];return[eye[0]+d[0]*t,eye[2]+d[2]*t]}
 me.ground=ground;
 /* GL */
 let G=null;
 function prog(v,f,at){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}at.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return{p,u}}
 function tex(img,lum){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);if(lum)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,img.w,img.h,0,gl.RED,gl.UNSIGNED_BYTE,img.d);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e&&!lum)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
 function init(){G={t:prog(SH.tv,SH.tf,['t']),s:prog(SH.sv,SH.sf,['t']),m:prog(SH.mv,SH.mf,['q','n','r','i','j','k']),b:prog(SH.bv,SH.bf,['q','c'])};
  const N=255,v=new Float32Array(N*N*2),ix=new Uint16Array((N-1)*(N-1)*6);for(let j=0;j<N;j++)for(let i=0;i<N;i++){v[(j*N+i)*2]=i/(N-1)*2-1;v[(j*N+i)*2+1]=j/(N-1)*2-1}let k=0;for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i;ix[k++]=a;ix[k++]=a+N;ix[k++]=a+1;ix[k++]=a+1;ix[k++]=a+N;ix[k++]=a+N+1}
  const buf=(t,d,u)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u||gl.STATIC_DRAW);return b};
  G.ta=gl.createVertexArray();gl.bindVertexArray(G.ta);buf(gl.ARRAY_BUFFER,v);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);buf(gl.ELEMENT_ARRAY_BUFFER,ix);G.n=k;
  G.sa=gl.createVertexArray();gl.bindVertexArray(G.sa);buf(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  G.mo={};for(const k in MODELS){const o=[];MODELS[k](o);const L=k==='fuji'?[me.fj]:S.filter(s=>s.md===k);if(!L.length)continue;const a=gl.createVertexArray();gl.bindVertexArray(a);buf(gl.ARRAY_BUFFER,new Float32Array(o));[3,3,1].forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,[0,12,24][i])});const ib=buf(gl.ARRAY_BUFFER,new Float32Array(L.length*11),gl.DYNAMIC_DRAW);[4,4,3].forEach((n,i)=>{gl.enableVertexAttribArray(3+i);gl.vertexAttribPointer(3+i,n,gl.FLOAT,false,44,[0,16,32][i]);gl.vertexAttribDivisor(3+i,1)});G.mo[k]={a,ib,n:o.length/7,L,d:new Float32Array(L.length*11)}}
  G.ba=gl.createVertexArray();gl.bindVertexArray(G.ba);G.bb=buf(gl.ARRAY_BUFFER,new Float32Array(7*12000),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(null);
  G.cb=tex(jp);G.hb=tex(HB,1);G.nil=tex({w:1,h:1,d:new Uint8Array(1)},1);if(patch)upPatch()}
 function upPatch(){for(const k of['cp','hp','cq','hq'])if(G[k])gl.deleteTexture(G[k]);if(patch.re)G.cp=G.hp=null;else{G.cp=tex(patch.img);G.hp=tex(HP,1)}G.cq=tex(patch.mid);G.hq=tex(HQ,1)}
 const size=s=>{const q=s.w||(s.w=W(s.la,s.lo));if(s.fj)return cam.d>260?lerp(0,.0155,cl((cam.d-260)/300,0,1))*cam.d*(w<700?.55:1)*(me.fon?.38:1):0;const d=Math.hypot(eye[0]-q[0],eye[1],eye[2]-q[1]),nq=s===me.sel||cam.d>300?1:cl(2.4-Math.hypot(cam.x-q[0],cam.z-q[1])/(cam.d*2.4+24),0,1),n=s===me.sel||me.door?1:lerp(Math.max(.4,Math.min(1,(s.nn||99)*.62/(d*.0155))),1,cl((cam.d-420)/500,0,1));return nq*n*Math.max(me.door?.35:.16,d*(s===me.sel?.030:.0155)*(w<600?lerp(1.3,.72,cl((cam.d-250)/500,0,1)):1)*(s===me.sel?1:lerp(1,s.pr<42?.80:.30,cl((cam.d-250)/500,0,1))))*(s.big||1)};
 let BV=[];const pv=(x,y,z,c,a)=>BV.push(x,y,z,c[0],c[1],c[2],a);const GOLD=[1,.84,.38],WHT=[1,.97,.86],PNK=[.98,.55,.45];
 function ribbon(pts,wd,c,a0,a1){for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1],dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz)||1,f=(p,k)=>{const d=Math.hypot(eye[0]-p[0],eye[1]-p[1],eye[2]-p[2])*wd*.5;return[[p[0]-dz/l*d,p[1],p[2]+dx/l*d],[p[0]+dz/l*d,p[1],p[2]-dx/l*d]]};const[a,b]=f(p),[e,g]=f(q),u=lerp(a0,a1,i/(pts.length-1)),v=lerp(a0,a1,(i+1)/(pts.length-1));pv(...a,c,u);pv(...b,c,u);pv(...e,c,v);pv(...e,c,v);pv(...b,c,u);pv(...g,c,v)}}
 function geoLine(la,lo,b,L){const o=[],n=Math.max(8,Math.min(160,L/4|0));for(let i=0;i<=n;i++){const t=i/n,d=L*(cam.d<120?t*t:t),q=dest(la,lo,b,d),p=W(q[0],q[1]);o.push([p[0],hAt(p[0],p[1])*.001*ex+(cam.d<120?.06:1.5),p[1]])}const y=o.map(p=>p[1]),k=cam.d<120?7:3;return o.map((p,i)=>{let a=0,n=0;for(let j=Math.max(0,i-k);j<=Math.min(o.length-1,i+k);j++){a+=y[j];n++}return[p[0],i?a/n:y[0],p[2]]})}
 me.intro=1;
 function beams(){BV=[];const it=me.intro;
  if(!me.door)for(const s of S){if(s.b==null||s.dim)continue;const q=s.w,z=size(s),y=hAt(q[0],q[1])*.001*ex+z*.3,k=cl(it*S.length*1.15-s.ord*1,0,1);if(k<=0)continue;const fa=cl((cam.d-250)/500,0,1),L=(s===me.sel?0:lerp(z*6.2,cam.d*.0155*8.2*(w<600?.72:1),fa))*k*(s.pr<42||s===me.sel?1:lerp(1,.62,fa)),a=s.b*rad;if(L<=0)continue;const A=lerp(.085,.07,fa),e=(t,l)=>[q[0]+Math.sin(a+t)*l,y+z*.05,q[1]-Math.cos(a+t)*l];
   for(const[t,al]of[[A,lerp(.62,.92,fa)],[A*.36,lerp(.8,1,fa)]]){pv(...e(0,z*.3),WHT,al);pv(...e(-t,L),GOLD,0);pv(...e(t,L),GOLD,0)}
   if(fa>.5){const g=[1,.72,.16],u=(fa-.5)*1.5;pv(...e(0,z*.3),g,u);pv(...e(-.022,L*.8),g,0);pv(...e(.022,L*.8),g,0)}}
  for(const l of me.lines||[]){const g=geoLine(l.la,l.lo,l.b,l.L);ribbon(g,l.w||.0045,l.c==='p'?PNK:GOLD,l.a||.95,l.e==null?.95:l.e)}
  const s=me.sel;if(s&&s.b!=null&&!me.door){const L=me.gL||700;const g=geoLine(s.la,s.lo,s.b,L);ribbon(g,.020,GOLD,.45,.0);ribbon(g,.0048,WHT,1,.25)}
  return BV.length/7}
 function draw(){if(lost)return;setup();
  if(!gl){flat();place();return}
  gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.useProgram(G.s.p);gl.uniform3fv(G.s.u.X,ax.X);gl.uniform3fv(G.s.u.Y,ax.Y);gl.uniform3fv(G.s.u.Z,ax.Z);const sb=sun.b*rad,se=sun.e*rad;gl.uniform4f(G.s.u.sun,Math.sin(sb)*Math.cos(se),Math.sin(se),-Math.cos(sb)*Math.cos(se),sun.on);gl.bindVertexArray(G.sa);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);
  const T=G.t,near=me.door?3:cam.d*1.25,far=me.door?520:Math.min(3400,Math.max(700,cam.d*7));gl.useProgram(T.p);gl.uniformMatrix4fv(T.u.M,false,M);gl.uniform2f(T.u.T,me.door?eye[0]:cam.x,me.door?eye[2]:cam.z);gl.uniform2f(T.u.S,Math.sin(cam.a*rad),Math.cos(cam.a*rad));gl.uniform4f(T.u.E,near,far,0,0);gl.uniform1f(T.u.ex,ex);gl.uniform3fv(T.u.C,eye);gl.uniform1f(T.u.D,me.door?22:cam.d);
  gl.uniform1f(T.u.QT,patch&&patch.re?.99:.495);if(patch&&patch.k>0&&G.cq){if(patch.re){gl.uniform3f(T.u.P,0,0,1);gl.uniform2f(T.u.PH,0,0)}else{gl.uniform3f(T.u.P,patch.x,patch.z,PS);gl.uniform2f(T.u.PH,patch.m,patch.k)}gl.uniform3f(T.u.Q,patch.qx,patch.qz,patch.qs);gl.uniform2f(T.u.QH,patch.qm,patch.k)}else{gl.uniform3f(T.u.P,0,0,1);gl.uniform2f(T.u.PH,0,0);gl.uniform3f(T.u.Q,0,0,1);gl.uniform2f(T.u.QH,0,0)}
  [[G.cb,'cb'],[G.hb,'hb'],[G.cp||G.nil,'cp'],[G.hp||G.nil,'hp'],[G.cq||G.nil,'cq'],[G.hq||G.nil,'hq']].forEach(([t,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(T.u[n],i)});gl.bindVertexArray(G.ta);gl.drawElements(gl.TRIANGLES,G.n,gl.UNSIGNED_SHORT,0);
  const n=beams();if(n){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);gl.useProgram(G.b.p);gl.uniformMatrix4fv(G.b.u.M,false,M);gl.bindVertexArray(G.ba);gl.bindBuffer(gl.ARRAY_BUFFER,G.bb);const f=new Float32Array(BV);if(f.length>7*12000)gl.bufferData(gl.ARRAY_BUFFER,f,gl.DYNAMIC_DRAW);else gl.bufferSubData(gl.ARRAY_BUFFER,0,f);gl.drawArrays(gl.TRIANGLES,0,n);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)}
  const m=G.m;gl.useProgram(m.p);gl.uniformMatrix4fv(m.u.M,false,M);gl.uniform3fv(m.u.pal,PAL);gl.clear(gl.DEPTH_BUFFER_BIT*(cam.d>120&&!me.door?1:0));
  for(const k in G.mo){const o=G.mo[k];o.L.forEach((s,i)=>{const q=s.w||(s.w=W(s.la,s.lo)),z=(me.door&&s===me.sel)?0:size(s)*(s.dim?.6:1),b=(s.b==null?(s.b0||180):s.b)*rad;o.d.set([q[0],hAt(q[0],q[1])*.001*ex,q[1],z,b,s===me.sel||s===me.hov?1:0,s.dim?.28:1,0,s.c[0],s.c[1],s.c[2]],i*11)});gl.bindVertexArray(o.a);gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,o.d);gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.L.length)}
  gl.bindVertexArray(null);place()}
 /* WebGL が使えないときの平らな地図 */
 let c2=null;const sf=new WeakMap;function soft(i){let c=sf.get(i);if(c)return c;c=document.createElement('canvas');const n=c.width=c.height=i.width,x=c.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='destination-in';for(const v of[0,1]){const g=v?x.createLinearGradient(0,0,0,n):x.createLinearGradient(0,0,n,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.14,'#000');g.addColorStop(.86,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,n,n)}sf.set(i,c);return c}
 function flat(){c2=c2||cv.getContext('2d');cam.p=89.9;cam.a=0;setup();c2.setTransform(dpr,0,0,dpr,0,0);c2.fillStyle='#183F86';c2.fillRect(0,0,w,h);const a=proj(0,0,0),b=proj(MW,0,MH);if(a&&b&&jp)c2.drawImage(jp,a[0],a[1],b[0]-a[0],b[1]-a[1]);if(a&&a[0]>0){const g=c2.createLinearGradient(a[0],0,a[0]+110,0);g.addColorStop(0,'#183F86');g.addColorStop(1,'rgba(24,63,134,0)');c2.fillStyle=g;c2.fillRect(a[0]-1,0,112,h)}if(b&&b[0]<w){const g=c2.createLinearGradient(b[0],0,b[0]-110,0);g.addColorStop(0,'#183F86');g.addColorStop(1,'rgba(24,63,134,0)');c2.fillStyle=g;c2.fillRect(b[0]-111,0,112,h)}if(b&&b[1]<h){const g=c2.createLinearGradient(0,b[1],0,b[1]-90);g.addColorStop(0,'#183F86');g.addColorStop(1,'rgba(24,63,134,0)');c2.fillStyle=g;c2.fillRect(0,b[1]-90,w,91)}if(patch&&patch.on){c2.globalAlpha=patch.k;for(const[i,x,z,s]of[[patch.mid,patch.qx,patch.qz,patch.qs],[patch.img,patch.x,patch.z,PS]]){if(!i)continue;const e=proj(x,0,z),f=proj(x+s,0,z+s);c2.imageSmoothingQuality='high';c2.drawImage(soft(i),e[0],e[1],f[0]-e[0],f[1]-e[1])}c2.globalAlpha=1}
  for(const l of me.lines||[]){c2.strokeStyle='#F2C14E';c2.lineWidth=3;c2.beginPath();for(let i=0;i<=24;i++){const g=dest(l.la,l.lo,l.b,l.L*i/24),m=W(g[0],g[1]),q=proj(m[0],0,m[1]);i?c2.lineTo(q[0],q[1]):c2.moveTo(q[0],q[1])}c2.stroke()}
  const A=S.filter(s=>!s.dim);for(const s of S){const q=s.w||(s.w=W(s.la,s.lo)),p=proj(q[0],0,q[1]);s.xy=p;if(!p||s.dim)continue;if(s.b!=null){const L=s===me.sel?900:46,t=s.b*rad;c2.fillStyle=s===me.sel?'rgba(255,226,120,.55)':'rgba(255,224,120,.6)';c2.beginPath();c2.moveTo(p[0],p[1]);c2.lineTo(p[0]+Math.sin(t-.07)*L,p[1]-Math.cos(t-.07)*L);c2.lineTo(p[0]+Math.sin(t+.07)*L,p[1]-Math.cos(t+.07)*L);c2.fill()}}
  for(const s of A)if(s.xy){c2.fillStyle=s===me.sel?'#F2C14E':'#D8412F';c2.strokeStyle='#fff';c2.lineWidth=1.5;c2.beginPath();c2.arc(s.xy[0],s.xy[1],s===me.sel?8:5,0,7);c2.fill();c2.stroke()}}
 function place(){opt.onframe&&opt.onframe(me)}
 me.pos=s=>{const q=s.w||(s.w=W(s.la,s.lo));return proj(q[0],hAt(q[0],q[1])*.001*ex+(gl?size(s)*1.15:0),q[1])};me.size=size;
 me.pick=(px,py)=>{let b=null,m=w<600?30:26;for(const s of S){if(s.dim)continue;const q=s.w,p=proj(q[0],hAt(q[0],q[1])*.001*ex+size(s)*.5,q[1]);if(!p)continue;const d=Math.hypot(p[0]-px,p[1]-py)-(s===me.sel?4:0);if(d<m){m=d;b=s}}return b};
 /* 動き */
 let an=null,raf=0;const tick=t=>{raf=0;if(an){const k=rm?1:cl((t-an.t0)/an.ms,0,1);an.f(ease(k),k);dirty=true;if(k>=1){const c=an.end;an=null;c&&c()}}if(me.intro<1){me.intro=rm?1:Math.min(1,me.intro+.011);dirty=true}if(patch&&patch.k<1&&patch.on){patch.k=rm?1:Math.min(1,patch.k+.05);dirty=true}if(dirty&&me.vis!==false){dirty=false;draw()}if(an||me.intro<1||(patch&&patch.on&&patch.k<1))kick()};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};me.dirty=()=>{dirty=true;kick()};me.busy=()=>!!an;
 me.stop=()=>{an=null};
 me.fly=(to,ms,end)=>{if(!gl)to={...to,d:Math.max(to.d||cam.d,me.pt&&me.pt[0]!=='r'?26:60),a:0,p:89.9};const f={x:cam.x,z:cam.z,d:cam.d,a:cam.a,p:cam.p},da=diff(to.a==null?f.a:to.a,f.a),g={...f,...to};const L=Math.hypot(g.x-f.x,g.z-f.z),up=Math.max(0,L*1.1-Math.max(f.d,g.d));an={t0:performance.now(),ms:ms||1500,end,f(k){const m=Math.sin(k*PI);cam.d=Math.exp(lerp(Math.log(f.d),Math.log(g.d),k))+up*m;const q=g.d<f.d?1-Math.pow(1-k,2.2):k*k;cam.x=lerp(f.x,g.x,cl(up>0?k:q,0,1));cam.z=lerp(f.z,g.z,cl(up>0?k:q,0,1));cam.a=(f.a+da*k+360)%360;cam.p=lerp(f.p,g.p,k)}};kick()};
 me.goHome=(ms,end)=>{me.fly(home(),ms||1400,end)};
 me.anim=(ms,f,end)=>{an={t0:performance.now(),ms,f,end};kick()};
 const cache={};me.patch=async s=>{const t=me.pt=s.id;try{const[a,b,c,d]=cache[s.id]||(cache[s.id]=await Promise.all(['lo','mi'].flatMap(k=>['.webp','.png'].map(x=>load(base+'img/'+k+'/'+s.id+x)))));if(me.pt!==t)return;const q=s.w||(s.w=W(s.la,s.lo));HP=pix(b);HQ=pix(d);patch={x:q[0]-PS/2,z:q[1]-PS/2,m:s.pm,qx:q[0]-PM/2,qz:q[1]-PM/2,qs:PM,qm:s.qm,mid:c,k:0,on:1,img:a};if(gl)upPatch();kick()}catch(e){}};
 /* 社をえらんでいないとき: 見ているあたりの地方図(約250km四方) */
 const RL=Object.keys(opt.re||{}).map(k=>{const[i,j]=k.split('_').map(Number);return{k,x:(i/512-B.x0)*K,z:(j/512-B.y0)*K,m:opt.re[k]}});
 me.region=async()=>{const O=r=>Math.max(Math.abs(cam.x-r.x-RS/2),Math.abs(cam.z-r.z-RS/2)),b=RL.reduce((a,r)=>O(r)<O(a)?r:a,RL[0]);if(!b||O(b)>RS*.6)return;const now=patch&&patch.on&&patch.re&&RL.find(r=>r.k===patch.re);if(now&&me.pt==='r'+now.k&&(now===b||O(now)<RS*.3))return;const t=me.pt='r'+b.k;try{const[a,h]=cache[t]||(cache[t]=await Promise.all(['.webp','.png'].map(x=>load(base+'img/re/'+b.k+x))));if(me.pt!==t)return;HQ=pix(h);HP=null;patch={re:b.k,qx:b.x,qz:b.z,qs:RS,qm:b.m,mid:a,k:0,on:1};if(gl)upPatch();kick()}catch(e){}};
 me.clearPatch=()=>{me.pt=null;if(patch){patch.k=0;patch.on=0;me.dirty()}};me.hasPatch=()=>patch&&patch.on&&patch.k>=1;
 me.resize=()=>{const r=cv.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(window.devicePixelRatio||1,w<600?2:1.75);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);me.w=w;me.h=h;me.dirty()};
 me.zoom=(f,px,py)=>{an=null;if(me.door)return;const a=px==null?null:ground(px,py);cam.d=cl(cam.d*f,gl?6:patch&&patch.on?(patch.re?50:14):110,w/h>1.25?2600:5800);setup();if(a){const b=ground(px,py);if(b){cam.x=cl(cam.x+a[0]-b[0],0,MW);cam.z=cl(cam.z+a[1]-b[1],0,MH)}}me.dirty()};
 me.pan=(dx,dy)=>{const k=cam.d*Math.tan(cam.f*rad/2)*2/h,a=cam.a*rad,sy=k/Math.max(.35,Math.sin(cam.p*rad));cam.x=cl(cam.x-Math.cos(a)*dx*k+Math.sin(a)*dy*sy,0,MW);cam.z=cl(cam.z-Math.sin(a)*dx*k-Math.cos(a)*dy*sy,0,MH);me.dirty()};
 me.turn=(da,dp)=>{cam.a=(cam.a+da+360)%360;cam.p=me.door?cl(cam.p+dp,-24,40):cl(cam.p+dp,14,88);me.dirty()};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cv.addEventListener('webglcontextrestored',()=>{lost=false;try{init();me.dirty()}catch(e){}});
 me.start=async()=>{const[a,b]=await Promise.all([load(base+'img/jp.webp'),load(base+'img/jph.png')]);jp=a;HB=pix(b);S.forEach(s=>{s.w=W(s.la,s.lo)});[...S].sort((a,b)=>a.lo-b.lo).forEach((s,i)=>s.ord=i);S.forEach(s=>{s.nn=Math.min(...S.map(x=>x===s?999:Math.hypot(x.w[0]-s.w[0],x.w[1]-s.w[1])))});if(gl)try{init()}catch(e){console.warn(e);gl=null;me.flat=true;const n=cv.cloneNode();cv.replaceWith(n)}me.resize();Object.assign(cam,home());if(!gl)cam.p=89.9;me.ready=true;if(window.IntersectionObserver)new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v!==me.vis){me.vis=v;if(v)me.dirty()}}).observe(el);me.dirty()};
 return me};
})();
