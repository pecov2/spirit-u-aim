/* 星空を描く: 歳差、恒星時、投影、壺 (c) Myon */
(function(){'use strict';
var T=Math.PI/180,Z=SZ,S=Z.S,N=S.length/5,V=new Float32Array(N*3),i;
function uv(ra,de){ra*=T;de*=T;var c=Math.cos(de);return[c*Math.cos(ra),c*Math.sin(ra),Math.sin(de)]}
for(i=0;i<N;i++){var q=uv(S[i*5]/100,S[i*5+1]/100);V[i*3]=q[0];V[i*3+1]=q[1];V[i*3+2]=q[2]}
var MW=new Float32Array(Z.M.length/2*3);for(i=0;i<Z.M.length/2;i++){q=uv(Z.M[i*2]/10,Z.M[i*2+1]/10);MW.set(q,i*3)}
Z.L.Arg=Z.L.Pup.concat(Z.L.Vel,Z.L.Car);
var CE={},FC={};
function cen(id){if(CE[id])return CE[id];var x=0,y=0,z=0,u={};Z.L[id].forEach(function(l){l.forEach(function(k){u[k]=1})});Object.keys(u).forEach(function(k){x+=V[k*3];y+=V[k*3+1];z+=V[k*3+2]});return CE[id]={ra:Math.atan2(y,x),de:Math.atan2(z,Math.hypot(x,y)),v:KIT_n([x,y,z]),st:Object.keys(u).map(Number)}}
function KIT_n(a){var l=Math.hypot(a[0],a[1],a[2]);return[a[0]/l,a[1]/l,a[2]/l]}
// 星座ごとの平面(度)→ 空の向き
function un(id,x,y){var c=cen(id),X=-x*T,Y=-y*T,r=Math.hypot(X,Y)||1e-9,k=2*Math.atan(r/2),sk=Math.sin(k),ck=Math.cos(k),d=Math.asin(ck*Math.sin(c.de)+Y*sk*Math.cos(c.de)/r),a=c.ra+Math.atan2(X*sk,r*Math.cos(c.de)*ck-Y*Math.sin(c.de)*sk),cd=Math.cos(d);return[cd*Math.cos(a),cd*Math.sin(a),Math.sin(d)]}
function pl(id,v){var c=cen(id),d=Math.asin(v[2]),a=Math.atan2(v[1],v[0])-c.ra,k=1+Math.sin(c.de)*Math.sin(d)+Math.cos(c.de)*Math.cos(d)*Math.cos(a),f=2/k/T;return[-f*Math.cos(d)*Math.sin(a),-f*(Math.cos(c.de)*Math.sin(d)-Math.sin(c.de)*Math.cos(d)*Math.cos(a))]}
function figv(id){if(FC[id])return FC[id];var sh=FG.F[id]();return FC[id]=sh.map(function(e){var a=new Float32Array(e[3].length*3);e[3].forEach(function(p,i){a.set(un(id,p[0],p[1]),i*3)});return{t:e[0],c:e[1],w:e[2],v:a}})}
function flat(id){return FG.F[id]()}
/* 歳差(IAU 2006, P03)。J2000 → その年 */
function prec(y){var t=(y-2000)/100,s=T/3600,a=(2.650545+t*(2306.083227+t*(.2988499+t*(.01801828+t*(-5.971e-6-3.173e-7*t)))))*s,z=(-2.650545+t*(2306.077181+t*(1.0927348+t*(.01826837+t*(-2.8596e-5-2.904e-7*t)))))*s,h=t*(2004.191903+t*(-.4294934+t*(-.04182264+t*(-7.089e-6-1.274e-7*t))))*s;
 var ca=Math.cos(a),sa=Math.sin(a),cz=Math.cos(z),sz=Math.sin(z),ch=Math.cos(h),sh=Math.sin(h);
 return[ca*ch*cz-sa*sz,-sa*ch*cz-ca*sz,-sh*cz, ca*ch*sz+sa*cz,-sa*ch*sz+ca*cz,-sh*sz, ca*sh,-sa*sh,ch]}
function mul(a,b){var o=[],r,c;for(r=0;r<3;r++)for(c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[c+3]+a[r*3+2]*b[c+6]);return o}
function ap(m,v){return[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]}
function gmst(ms){var d=ms/864e5+2440587.5-2451545,t=d/36525;return((280.46061837+360.98564736629*d+.000387933*t*t)%360+360)%360}
// 赤道座標(その日)→ 地平座標 [東,北,上]
function hor(lst,lat){var c=Math.cos(lst*T),s=Math.sin(lst*T),p=Math.sin(lat*T),q=Math.cos(lat*T);return[-s,c,0,-p*c,-p*s,q,q*c,q*s,p]}
function altaz(m,v){var e=ap(m,v);return[Math.asin(Math.max(-1,Math.min(1,e[2])))/T,(Math.atan2(e[0],e[1])/T+360)%360]}
// 見る向き(方位a、高さh)→ カメラ [右,上,前]
function cam(a,h){a*=T;h*=T;var ca=Math.cos(a),sa=Math.sin(a),ch=Math.cos(h),sh=Math.sin(h);return[ca,-sa,0,-sa*sh,-ca*sh,ch,sa*ch,ca*ch,sh]}
var ANC={};'And Aql Aqr Ara Arg Ari Aur Boo CMa CMi Cap Car Cas Cen Cep Cet Cnc CrA CrB Crt Crv Cyg Del Dra Equ Eri Gem Her Hya Leo Lep Lib Lup Lyr Oph Ori Peg Per PsA Psc Pup Sco Ser Sge Sgr Tau Tri UMa UMi Vel Vir'.split(' ').forEach(function(k){ANC[k]=1});
var PA=['#DB7639','#17120F','#F7EAD3','#932F29','#A9532A'],PM=['#EFE3CC','#17120F','#FFFDF6','#B5543A','#BBA98A'];
function pal(id){return ANC[id]?PA:PM}
var ALL=Z.C.filter(function(k){return k!=='Car'&&k!=='Pup'&&k!=='Vel'}).concat('Arg');
function bvc(b){return b<0?'#CFE0FF':b<.3?'#EEF3FF':b<.7?'#FFFBEF':b<1.1?'#FFE9BE':b<1.5?'#FFCE93':'#FFAF7C'}
var BC=[];for(i=0;i<N;i++)BC.push(bvc(S[i*5+3]/10));
/* 描く。P(x,y,z)->[X,Y] か null。M=J2000→カメラ */
function ren(g,o){var M=o.M,P=o.P,sc=o.sc,i,p,L=o.lit,A=o.fa===undefined?1:o.fa;
 function pt(a,k){var x=a[k],y=a[k+1],z=a[k+2];return P(M[0]*x+M[1]*y+M[2]*z,M[3]*x+M[4]*y+M[5]*z,M[6]*x+M[7]*y+M[8]*z)}
 if(o.mw){g.fillStyle=o.mwc||'rgba(247,234,211,.34)';var r=Math.min(1.5,o.mw);for(i=0;i<MW.length;i+=3){p=pt(MW,i);if(p)g.fillRect(p[0]-r,p[1]-r,r*2,r*2)}}
 if(o.grid)o.grid(g,pt);
 var ids=o.ids||ALL;
 if(o.fig)ids.forEach(function(id){var f=L?(L[id]?1:o.dim===undefined?.2:o.dim):A;if(f<=0)return;var c=cen(id).v,q=ap(M,c);if(q[2]<(o.zc===undefined?-.35:o.zc))return;var c2=P(q[0],q[1],q[2]);if(c2&&o.box&&(c2[0]<-o.box[2]||c2[1]<-o.box[2]||c2[0]>o.box[0]+o.box[2]||c2[1]>o.box[1]+o.box[2]))return;
  var pa=pal(id);g.globalAlpha=f;g.lineJoin='round';g.lineCap='round';figv(id).forEach(function(e){g.beginPath();var n=0,k,pp,ok=0;for(k=0;k<e.v.length;k+=3){pp=pt(e.v,k);if(!pp){if(e.t==='l')n=0;continue}ok++;if(n)g.lineTo(pp[0],pp[1]);else g.moveTo(pp[0],pp[1]);n=1}if(ok<2)return;if(e.t==='p'){g.closePath();g.fillStyle=pa[e.c];g.fill();if(e.w){g.strokeStyle=pa[1];g.lineWidth=Math.max(e.w*sc*T,.55);g.stroke()}}else{var w=e.w*sc*T;if(w<.28)return;g.strokeStyle=pa[e.c];g.lineWidth=Math.max(w,.5);g.stroke()}})});
 g.globalAlpha=1;
 if(o.lines){g.lineWidth=o.lw||1.2;ids.forEach(function(id){var on=!L||L[id];if(L&&!on&&o.lines===2)return;g.strokeStyle=on?(o.lc||'rgba(190,224,255,.75)'):'rgba(190,224,255,.24)';g.beginPath();Z.L[id].forEach(function(l){var n=0;l.forEach(function(k){var p=pt(V,k*3);if(!p){n=0;return}if(n)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);n=1})});g.stroke()})}
 if(o.stars!==0){var mx=o.mag===undefined?5:o.mag,ss=o.ss||1;for(i=0;i<N;i++){var m=S[i*5+2]/10;if(m>mx)break;p=pt(V,i*3);if(!p)continue;var rr=Math.max(.55,(o.sm||4.1)*Math.pow(.74,m+1.4)+.35)*ss;g.fillStyle=BC[i];g.beginPath();g.arc(p[0],p[1],rr,0,6.3);g.fill();if(m<1.6&&o.glow){g.globalAlpha=.16;g.beginPath();g.arc(p[0],p[1],rr*2.7,0,6.3);g.fill();g.globalAlpha=1}}}
 return pt}
// 名札を置く場所
var LB={};function lab(id){if(LB[id])return LB[id];var c=cen(id),lo=1e9;c.st.forEach(function(k){lo=Math.min(lo,S[k*5+1]/100)});return LB[id]=[(c.ra/T+360)%360,lo-2.6]}
// 星図の投影(平射図法)
function stereo(W,H,f){return function(x,y,z){if(z<-.72)return null;var k=2*f/(1+z);return[W/2+x*k,H/2-y*k]}}
// 境界で星座をひく(B1875の線をJ2000にしたもの。0.1度)
function inCon(ra,de){var hit=null;Z.C.forEach(function(id){if(hit||id==='UMi'||id==='Oct')return;Z.D[id].forEach(function(r){var n=r.length/2,c=false,i,x=ra*10,y=de*10;for(i=0;i<n;i++){var x1=r[i*2],y1=r[i*2+1],j=(i+1)%n,x2=r[j*2],y2=r[j*2+1];var a=((x1-x+5400)%3600)-1800,b=((x2-x+5400)%3600)-1800;if(Math.abs(a-b)>1800)continue;if((a>0)!==(b>0)){var yy=y1+(y2-y1)*(-a)/(b-a);if(yy>y)c=!c}}if(c)hit=id})});return hit||(de>0?'UMi':'Oct')}
window.SO={T:T,uv:uv,V:V,N:N,S:S,cen:cen,un:un,pl:pl,figv:figv,flat:flat,prec:prec,mul:mul,ap:ap,gmst:gmst,hor:hor,altaz:altaz,cam:cam,ren:ren,stereo:stereo,pal:pal,ALL:ALL,ANC:ANC,inCon:inCon,lab:lab,BC:BC};
})();
