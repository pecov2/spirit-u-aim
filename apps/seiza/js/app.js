/* 星座神話図鑑: 壺、今夜の空 (c) Myon */
(function(){'use strict';
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},T=Math.PI/180;
/* 形が目につきやすい星座ほど大きい */
var EZ={Ori:5,UMa:4.4,Cas:4,Sco:4.4,Leo:3.4,Cyg:3.4,Lyr:3,Cru:4.6,Tau:3.2,Gem:2.8,CMa:3,Boo:2.4,Aql:2.6,Vir:1.8,Peg:2.6,CrB:1.8,Sgr:2.2,Aur:2,Cen:2,Per:1.2,And:1.2,Del:1,Arg:1};
var RM=matchMedia('(prefers-reduced-motion: reduce)'),NM=SD.NM,D=SD.D,N=SD.N;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lnk(t,u){return u?'<a class="sr" href="'+u+'" target="_blank" rel="noopener">'+t+'<span class="vh">(新しいタブ)</span></a>':''}
function get(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function cv(c,h,q){var w=c.clientWidth||300,H=h||c.clientHeight||300,r=q||Math.min(2,window.devicePixelRatio||1);if(c.width!==Math.round(w*r)||c.height!==Math.round(H*r)){c.width=Math.round(w*r);c.height=Math.round(H*r)}var g=c.getContext('2d',c.id==='pot'?undefined:{willReadFrequently:true});g.setTransform(r,0,0,r,0,0);return{g:g,W:w,H:H,r:r,big:c.id==='skyc'||c.id==='stc'}}
var tt;function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},3200)}
function fid(id){return id==='Car'||id==='Pup'||id==='Vel'?'Arg':id}
var FAM={Car:1,Pup:1,Vel:1};
var GK={};Object.keys(SD.L).forEach(function(k){var x=SD.L[k].split('|')[2];if(x){var i=x.lastIndexOf(' ');GK[k]=[x.slice(0,i),x.slice(i+1)]}});GK.Arg=GK.Car;
var GN={};SO.ALL.forEach(function(k){if(GK[k])GN[k]=GK[k][0]});
var FONT='"Zen Kaku Gothic New",sans-serif';
window.AP={VC:function(id){return id==='Car'?SO.uv(95.99,-52.7):SO.cen(id).v},$:$,$$:$$,esc:esc,lnk:lnk,get:get,put:put,cv:cv,toast:toast,fid:fid,GK:GK,GN:GN,RM:RM,T:T,FONT:FONT};
/* ---- 見つけた記録、自分の星座 ---- */
AP.found=get('uaim_seiza_found_v1',{});if(!AP.found||typeof AP.found!=='object'||Array.isArray(AP.found))AP.found={};Object.keys(AP.found).forEach(function(k){if(!NM[k]||k==='Arg')delete AP.found[k]});
AP.own=get('uaim_seiza_own_v1',[]);if(!Array.isArray(AP.own))AP.own=[];AP.own=AP.own.filter(function(o){return o&&Array.isArray(o.l)&&typeof o.n==='string'&&o.l.every(function(e){return Array.isArray(e)&&e[0]>=0&&e[0]<SO.N&&e[1]>=0&&e[1]<SO.N})});
AP.onFound=[];
AP.setFound=function(id,on){var d=new Date();if(on)AP.found[id]=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);else delete AP.found[id];if(!put('uaim_seiza_found_v1',AP.found))toast('この端末では、記録を残せませんでした');AP.onFound.forEach(function(f){f(id,on)})};

/* ---- 壺(はじめの画面) ---- */
(function(){var c=$('#pot'),ra=0,tg=null,auto=!RM.matches,vis=true,inv=null,last=0,mon=(new Date()).getMonth(),drag=null,GL=null,front=$('#front'),Y=new Date().getFullYear(),shown=-1;
function raOf(m){return((SO.gmst(Date.UTC(Y,m,15,12,0))+139.75)%360+360)%360}
var RA=[];for(var i=0;i<12;i++)RA.push(raOf(i));ra=RA[mon];
var ms=$('#months');ms.innerHTML=RA.map(function(r,i){return'<button type="button" data-m="'+i+'" aria-pressed="false">'+(i+1)+'<small>月</small></button>'}).join('');
function geo(W,H){var R=Math.min(W*.47,H*.44);if(W>700)R=Math.min(W*.46,H*.43);return{W:W,H:H,R:R,cx:W/2,cy:H*.03+R*1.19,base:H+2}}
function draw(){var o=cv(c),q=geo(o.W,o.H);o.g.clearRect(0,0,o.W,o.H);q.ra0=ra;q.names=GN;q.gl=GL;q.dpr=o.r;inv=POT(o.g,q).inv;
 var m=0,b=999;RA.forEach(function(r,i){var d=Math.abs(((r-ra+540)%360)-180);if(d<b){b=d;m=i}});if(m!==shown){shown=m;$$('button',ms).forEach(function(x,i){x.setAttribute('aria-pressed',i===m?'true':'false')});
  var h=SO.hor(RA[m],35.68),Z=[[],[],[]];Object.keys(EZ).concat('CMi','Cap','Aqr','UMi','Crv','Hya','Cet','PsA','Eri').map(function(id){var q=SO.altaz(h,SO.cen(id).v);return[id,q[0],q[1],rk(id)*1.2-(EZ[id]||0)*3.4]}).filter(function(e){return e[1]>16}).sort(function(a,b){return a[3]-b[3]}).forEach(function(e){if(e[1]>55)Z[1].push(e[0]);else if(e[2]>130&&e[2]<230)Z[0].push(e[0]);else if(e[2]<50||e[2]>310)Z[2].push(e[0])});
  function nm(l,n){return l.slice(0,n).map(function(id){return'<a href="#c-'+(id==='Arg'?'pup':id.toLowerCase())+'">'+NM[id]+'</a>'}).join('、</span><span class="nw">').replace(/^/,'<span class="nw">')}front.innerHTML='<b>'+(m+1)+'月15日の夜9時の東京。</b>'+[['南に',nm(Z[0],3)],['高い空に',nm(Z[1],2)],['北に',nm(Z[2],1)]].filter(function(x){return x[1].indexOf('<a')>=0}).map(function(x){return x[0]+x[1]+'。</span>'}).join('')}}
function rk(id){var a=9;SO.cen(id).st.forEach(function(k){a=Math.min(a,SZ.S[k*5+2]/10)});return a}AP.rk=rk;
function step(t){if(!vis||document.hidden){last=0;return}var dt=last?Math.min(60,t-last)/1000:0;last=t;if(tg!==null){var d=((tg-ra+540)%360)-180;if(Math.abs(d)<.3){ra=tg;tg=null}else ra+=d*Math.min(1,dt*3.2)}else if(auto&&!drag)ra+=dt*3;ra=(ra+360)%360;draw();if(tg!==null||(auto&&!drag))requestAnimationFrame(step);else last=0}
function go(){last=0;requestAnimationFrame(step)}
AP.potGo=go;
var bt=$('#potstop');function lab(){bt.textContent=auto?'回すのを止める':'ゆっくり回す'}lab();bt.onclick=function(){auto=!auto;tg=null;lab();go()};
ms.onclick=function(e){var b=e.target.closest('button');if(!b)return;auto=false;lab();if(RM.matches){ra=RA[+b.dataset.m];draw()}else{tg=RA[+b.dataset.m];go()}};
c.addEventListener('pointerdown',function(e){if(e.button)return;drag={x:e.clientX,y:e.clientY,r:ra,m:0,t:e.pointerType};tg=null});
addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.x;if(Math.abs(dx)>6)drag.m=1;if(drag.m){ra=(drag.r+dx/geo(c.clientWidth,c.clientHeight).R/T+720)%360;draw()}});
function up(e){if(!drag)return;var d=drag;drag=null;if(!d.m&&e.type==='pointerup'&&e.target===c){var r=c.getBoundingClientRect(),v=inv(e.clientX-r.left,e.clientY-r.top);if(v){var id=pick(v);if(id)AP.open(id,c)}}else if(d.m){auto=false;lab()}else go()}
addEventListener('pointerup',up);addEventListener('pointercancel',up);
function pick(v){return SO.inCon(v[0],v[1])}
c.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();auto=false;lab();tg=null;ra=(ra+(e.key==='ArrowLeft'?-8:8)+360)%360;draw()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();var b=null,bd=9;SO.ALL.forEach(function(id){var q=SO.cen(id),d=Math.abs((((q.ra/T-ra)%360+540)%360)-180)/30+Math.abs(q.de/T-5)/40;if(d<bd){bd=d;b=id}});AP.open(b==='Arg'?'Pup':b,c)}});
if('IntersectionObserver'in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis)go()}).observe(c);document.addEventListener('visibilitychange',function(){if(!document.hidden)go()});
addEventListener('resize',function(){draw()});GL=POTGL(c.clientWidth*(window.devicePixelRatio||1)>480);if(!GL)auto=false,lab();draw();if(document.fonts&&document.fonts.load)document.fonts.load('700 20px "GFS Neohellenic"','ΑΩΡ').then(function(){draw()},function(){});go()})();

/* ---- 場所と時刻 ---- */
var PL=[['札幌',43.06,141.35],['仙台',38.27,140.87],['東京',35.68,139.75],['名古屋',35.18,136.91],['大阪',34.69,135.5],['広島',34.39,132.46],['福岡',33.59,130.4],['鹿児島',31.6,130.56],['那覇',26.21,127.68],['石垣島',24.41,124.16],['アテネ',37.98,23.73,'Europe/Athens'],['カイロ',30.04,31.24,'Africa/Cairo'],['ロンドン',51.51,-.13,'Europe/London'],['ニューヨーク',40.71,-74.01,'America/New_York'],['ホノルル',21.31,-157.86,'Pacific/Honolulu'],['シンガポール',1.35,103.82,'Asia/Singapore'],['シドニー',-33.87,151.21,'Australia/Sydney'],['ケープタウン',-33.92,18.42,'Africa/Johannesburg']];
var set=get('uaim_seiza_set_v1',{});if(!set||typeof set!=='object')set={};var P=null;
function place(n){PL.forEach(function(p){if(p[0]===n)P={n:p[0],lat:p[1],lon:p[2],tz:p[3]||'Asia/Tokyo'}})}
place(typeof set.p==='string'?set.p:'東京');if(!P)place('東京');
var FM={};function fm(tz){return FM[tz]||(FM[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}))}
function parts(ms,tz){var o={};fm(tz).formatToParts(new Date(ms)).forEach(function(p){o[p.type]=+p.value});return[o.year,o.month,o.day,o.hour,o.minute]}
function toMs(y,m,d,h,mi,tz){var g=Date.UTC(y,m-1,d,h,mi),i;for(i=0;i<3;i++){var q=parts(g,tz),x=Date.UTC(q[0],q[1]-1,q[2],q[3],q[4]);g+=Date.UTC(y,m-1,d,h,mi)-x}return g}
AP.toMs=toMs;AP.parts=parts;AP.place=function(){return P};
var night,mins; // 夜の日付 [y,m,d] と、その日0時からの分(17*60〜30*60)
function setNow(){var q=parts(Date.now(),P.tz),m=q[3]*60+q[4];if(m<=360){var y=new Date(Date.UTC(q[0],q[1]-1,q[2]-1));night=[y.getUTCFullYear(),y.getUTCMonth()+1,y.getUTCDate()];mins=m+1440;return 1}night=[q[0],q[1],q[2]];if(m>=1020){mins=m;return 1}mins=1200;return 0}
var isNow=setNow();
function msOf(m){return toMs(night[0],night[1],night[2],0,0,P.tz)+m*6e4}
// 太陽(約0.01度)
function sun(ms){var n=ms/864e5+2440587.5-2451545,g=(357.528+.9856003*n)*T,l=(280.46+.9856474*n)+1.915*Math.sin(g)+.02*Math.sin(2*g),e=(23.439-4e-7*n)*T;l*=T;return[Math.cos(l),Math.cos(e)*Math.sin(l),Math.sin(e)*Math.sin(l)]}
function hMat(ms){return SO.hor(SO.gmst(ms)+P.lon,P.lat)}
function jMat(ms){return SO.mul(hMat(ms),SO.prec(2000+(ms/864e5+2440587.5-2451545)/365.25))}
AP.jMat=jMat;AP.hMat=hMat;AP.sun=sun;AP.msOf=function(){return msOf(mins)};AP.night=function(){return night};
var DR=['北','北東','東','南東','南','南西','西','北西'];function dir(a){return DR[Math.round(a/45)%8]}AP.dir=dir;
function fist(h){var f=h/10;return h<4?'地平線すれすれ':h>=75?'ほぼ真上':'にぎりこぶし'+(f<.75?'半分':Math.floor(Math.round(f*2)/2)+'つ'+(Math.round(f*2)%2?'半':'分'))+'の高さ'}AP.fist=fist;function dh(a,h){return h>=75?'ほぼ真上':dir(a)+'の空、'+fist(h)}AP.dh=dh;
/* 目じるしの星の、いまの高さと方角 */
AP.kp=function(id,J){var k=SD.KY[id],w=SD.FW[id],p,n='';if(k){n=k[0];p=k[1].slice(0,k[2]&&k[1].length>4&&k[1][0]===k[1][k[1].length-1]?-1:99).map(function(q){return SO.uv(q[0],q[1])});p=p.reduce(function(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]]});var l=Math.hypot(p[0],p[1],p[2]);p=p.map(function(x){return x/l})}else if(w){n=w[3];p=SO.uv(w[4],w[5])}else p=SO.cen(id).v;var q=SO.altaz(J,p);return{n:n,h:q[0],a:q[1],v:p}};
/* 角度をこぶしの数で: 1つ、1つと少し、1つ半、2つ弱 */
AP.kob=function(d){var x=d/10,n=Math.round(x),e=x-n;if(x<.75)return'半分';if(Math.abs(e)>=.37)return Math.floor(x)+'つ半';return n+'つ'+(e>.12?'と少し':e<-.12?'弱':'')};
/* いまの空で、目じるしの星からどちらへ、こぶし何個か */
AP.way=function(id){var w=SD.FW[id];if(!w)return'';var J=jMat(msOf(mins)),a=SO.altaz(J,SO.uv(w[1],w[2])),b=SO.altaz(J,SO.uv(w[4],w[5]));if(a[0]<4||b[0]<(id==='Car'?.5:3)||a[0]>84||AP.sunAlt(msOf(mins))>-7)return'';var A=a[0]*T,B=b[0]*T,z=(b[1]-a[1])*T,x=Math.cos(B)*Math.sin(z),y=Math.cos(A)*Math.sin(B)-Math.sin(A)*Math.cos(B)*Math.cos(z),d=Math.acos(Math.max(-1,Math.min(1,Math.sin(A)*Math.sin(B)+Math.cos(A)*Math.cos(B)*Math.cos(z))))/T;return w[0]+'から、<b>'+['上','右上','右','右下','下','左下','左','左上'][((Math.round(Math.atan2(x,y)/T/45)%8)+8)%8]+'へ、こぶし'+AP.kob(d)+'</b>の所に、'+w[3]+'があります。'};
AP.fi1=function(id){var o='';(SD.FI[id]||'').split('。').some(function(s){if(!s||/[左右上下]|日本/.test(s.replace(/明るい上|頭の上/g,'')))return 1;o+=s+'。'});return o};
function hm(m){m=Math.round(m);return Math.floor(m/60)%24+':'+('0'+m%60).slice(-2)}
/* のぼる・沈む・南中(その夜の17時〜翌17時の間で、一番近いもの) */
AP.rts=function(v,ms0){var m=ms0||msOf(1020),q=SO.ap(SO.prec(2000+(m/864e5+2440587.5-2451545)/365.25),v),de=Math.asin(q[2]),ra=Math.atan2(q[1],q[0])/T,la=P.lat*T,c=(Math.sin(-.57*T)-Math.sin(la)*q[2])/(Math.cos(la)*Math.cos(de)),mx=90-Math.abs(P.lat-de/T),lst=SO.gmst(m)+P.lon,k=.9972696*240e3;function at(h){var d=((ra+h-lst)%360+360)%360;return m+d*k}return{max:mx,min:-90+Math.abs(P.lat+de/T),tr:at(0),up:c>1?null:c<-1?'all':at(-Math.acos(c)/T),dn:c>1?null:c<-1?'all':at(Math.acos(c)/T),de:de/T}};
AP.clock=function(ms){var q=parts(ms,P.tz);return q[3]+':'+('0'+q[4]).slice(-2)};

/* ---- 空を描く(使い回し) ---- */
var OFF={};
function layer(i,o,fn){var ky=i+(o.big?'b':'s'),c=OFF[ky]||(OFF[ky]=document.createElement('canvas'));if(c.width!==Math.round(o.W*o.r)||c.height!==Math.round(o.H*o.r)){c.width=Math.round(o.W*o.r);c.height=Math.round(o.H*o.r)}var g=c.getContext('2d',{willReadFrequently:true});g.setTransform(o.r,0,0,o.r,0,0);g.clearRect(0,0,o.W,o.H);fn(g);return c}
/* v:{M(J2000→カメラ), f, lit:[..], la(0-1), dim, lines, mag, mw, names, star} */
function sky(o,v){var g=o.g,W=o.W,H=o.H,P=SO.stereo(W,H,v.f),B=[W,H,v.f*.5],sc=v.f;
 if(v.mw!==0)SO.ren(g,{M:v.M,P:P,sc:sc,mw:Math.max(.5,v.f/900),mwc:'rgba(247,234,211,'+(v.mwa||.34)+')',stars:0});
 if(v.dim)g.save(),g.globalAlpha=v.dim,g.drawImage(layer(0,o,function(k){SO.ren(k,{M:v.M,P:P,sc:sc,fig:1,stars:0,box:B,zc:-.1})}),0,0,W,H),g.restore();
 if(v.lines)SO.ren(g,{M:v.M,P:P,sc:sc,lines:1,lc:'rgba(247,234,211,.36)',lw:1,stars:0});
 if(v.lit&&v.lit.length&&v.la!==0){g.save();g.globalAlpha=v.la===undefined?1:v.la;g.drawImage(layer(1,o,function(k){SO.ren(k,{M:v.M,P:P,sc:sc,fig:1,ids:v.lit,stars:0,zc:-.3})}),0,0,W,H);g.restore();if(v.ll)SO.ren(g,{M:v.M,P:P,sc:sc,lines:1,lc:'rgba(255,251,242,.95)',lw:1.6,ids:v.lit,stars:0})}
 if(v.star!==0)SO.ren(g,{M:v.M,P:P,sc:sc,mag:v.mag===undefined?5:v.mag,sm:v.sm||Math.min(5.8,3.2+v.f/420),glow:1});
 return P}
AP.sky=sky;AP.layer=layer;
AP.f=function(fov,w){return w/(4*Math.tan(fov*T/4))};
// 目の向き(空の単位ベクトル d、上 u)→ 行列
AP.look=function(d,u){var r=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],l=Math.hypot(r[0],r[1],r[2])||1;r=r.map(function(x){return x/l});var p=[r[1]*d[2]-r[2]*d[1],r[2]*d[0]-r[0]*d[2],r[0]*d[1]-r[1]*d[0]];return r.concat(p,d)};
function txt(g,s,x,y,c,sz,wt){g.font=(wt||700)+' '+sz+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=sz*.28;g.strokeStyle='rgba(23,18,15,.86)';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)}AP.txt=txt;
/* 地面: 山なみと、帯もよう */
function hill(a){return 1.3+.8*Math.sin(a*T*3+1)+.6*Math.sin(a*T*7+2)+.35*Math.sin(a*T*17)}
AP.ground=function(o,C,f,full,az){var g=o.g,W=o.W,H=o.H;function pr(a,h){var c=Math.cos(h*T),e=[c*Math.sin(a*T),c*Math.cos(a*T),Math.sin(h*T)],q=SO.ap(C,e),z=q[2]<-.9995?-.9995:q[2],k=2*f/(1+z);return[W/2+q[0]*k,H/2-q[1]*k,q[2]]}
 function ring(fn){g.beginPath();g.rect(-1,-1,W+2,H+2);for(var a=0;a<=360;a+=2){var p=pr(a,fn(a));a?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.closePath()}
 ring(hill);g.fillStyle='#A34B24';g.fill('evenodd');ring(function(){return-.6});g.fillStyle='#DB7639';g.fill('evenodd');
 ring(function(){return-1.2});g.fillStyle='#17120F';g.fill('evenodd');ring(function(){return-1.7});g.fillStyle='#DB7639';g.fill('evenodd');
 // 木と神殿
 if(f>150)[[20,0],[52,1],[84,0],[128,2],[161,0],[196,1],[232,0],[262,2],[300,0],[338,1]].forEach(function(t){var a=t[0],p=pr(a,hill(a)-.2);if(p[2]<.1||p[0]<-60||p[0]>W+60)return;var u=pr(a,hill(a)+1),s=Math.hypot(u[0]-p[0],u[1]-p[1]);g.save();g.translate(p[0],p[1]);g.rotate(Math.atan2(u[0]-p[0],-(u[1]-p[1])));g.scale(s,s);g.fillStyle='#A34B24';if(t[1]===2){g.fillRect(-2.2,-.4,4.4,.5);for(var i=0;i<5;i++)g.fillRect(-1.9+i*.88,-2,.3,1.7);g.beginPath();g.moveTo(-2.3,-2);g.lineTo(2.3,-2);g.lineTo(0,-3);g.fill()}else if(t[1]===1){g.beginPath();g.ellipse(0,-1.9,.45,1.9,0,0,7);g.fill()}else{g.fillRect(-.12,-1.2,.24,1.4);[[0,-1.9,.75],[-.6,-1.5,.55],[.6,-1.5,.55]].forEach(function(e){g.beginPath();g.arc(e[0],e[1],e[2],0,7);g.fill()})}g.restore()});
 // 雷文
 if(f>190){g.strokeStyle='#17120F';g.lineWidth=Math.max(1,f*T*.22);var Q=[[0,1],[0,0],[1,0],[1,.72],[.36,.72],[.36,.4],[.64,.4]];g.beginPath();for(var i=0;i<120;i++){var c0=pr(i*3+1.5,-3.6);if(c0[2]<.25||c0[0]<-80||c0[0]>W+80)continue;Q.forEach(function(m,k){var p=pr((i+m[0]*.84+.08)*3,-4.7+2.2*(1-m[1]));k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])})}g.stroke();ring(function(){return-5.4});g.fillStyle='#17120F';g.fill('evenodd');ring(function(){return-5.8});g.fillStyle='#DB7639';g.fill('evenodd')}
 if(az===undefined||full||pr(az,-7.7)[1]<H-8)for(var d=0;d<8;d++){var p=pr(d*45,full?-8.5:f>190?-7.7:-5);if(p[2]>(full?-.4:.2)&&p[0]>-20&&p[0]<W+20){g.font='900 '+(d%2?15:21)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#17120F';g.fillText(DR[d],p[0],p[1])}}
 return pr};

/* ---- 今夜の空 ---- */
(function(){var c=$('#skyc'),V={a:180,h:26,fov:126},tgt=null,ME={fig:1,line:1,name:1,gd:1,mag:4.4},cur=null,la=0,lastT=0,run=false,play=0,AS=null,bod=[],pf=null,wh=[],B2=null;
var MG=[['街なか',3.1],['郊外',4.4],['山や海',5.3]];if(typeof set.g==='number'&&MG[set.g])ME.mag=MG[set.g][1];
function wide(){return c.clientWidth>700}
if(!wide())V.fov=66;
/* 目じるし: 三角や、のばす線。大円にそって点線で */
function guide(g,M,J,S,f,W,H){g.save();g.strokeStyle='#FFE3A8';g.lineWidth=1.8;g.setLineDash([2,7]);g.lineCap='round';SD.GU.forEach(function(u){var p=u.p,c=[0,0,0],up=0;g.beginPath();for(var i=0;i<p.length-1;i++){var a=SO.uv(p[i][0],p[i][1]),b=SO.uv(p[i+1][0],p[i+1][1]),pen=0;c[0]+=a[0]+b[0];c[1]+=a[1]+b[1];c[2]+=a[2]+b[2];for(var k=0;k<=12;k++){var t=k/12,v=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],l=Math.hypot(v[0],v[1],v[2]);v=v.map(function(x){return x/l});var q=SO.ap(M,v),X=S(q[0],q[1],q[2]);if(q[2]<-.2||!X||SO.ap(J,v)[2]<-.02){pen=0;continue}up++;pen?g.lineTo(X[0],X[1]):g.moveTo(X[0],X[1]);pen=1}}g.stroke();if(u.n&&up>6){var l2=Math.hypot(c[0],c[1],c[2]);c=c.map(function(x){return x/l2});var q2=SO.ap(M,c),Y=S(q2[0],q2[1],q2[2]);if(Y&&q2[2]>.2&&SO.ap(J,c)[2]>0&&Y[0]>50&&Y[0]<W-50&&Y[1]>14&&Y[1]<H-14)wh.push([u.n,Y[0],Y[1],'#FFE3A8',14])}});g.restore()}
var kn='';
/* さがす星に、線と札 */
function keys(g,M,J,S,k,z,cx){var P=[];k[1].forEach(function(p){var v=SO.uv(p[0],p[1]),q=SO.ap(M,v);if(q[2]<0||SO.ap(J,v)[2]<-.01)return;var X=S(q[0],q[1],q[2]);X&&P.push(X)});if(!P.length)return;g.save();g.lineJoin=g.lineCap='round';if(k[2]&&P.length===k[1].length){g.beginPath();P.forEach(function(p,i){i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.strokeStyle='#17120F';g.lineWidth=7*z;g.stroke();g.strokeStyle='#FFE3A8';g.lineWidth=3.2*z;g.stroke();P.forEach(function(p){g.fillStyle='#17120F';g.beginPath();g.arc(p[0],p[1],6.4*z,0,7);g.fill();g.fillStyle='#FFFBF2';g.beginPath();g.arc(p[0],p[1],4.4*z,0,7);g.fill()});var a=P[0];P.forEach(function(p){if(p[0]>a[0])a=p});wh.push([k[0],a[0]+k[0].length*8+16,a[1]-2,'#FFE3A8',16])}else{g.strokeStyle='#FFE3A8';g.lineWidth=2;g.beginPath();g.arc(P[0][0],P[0][1],12,0,7);g.stroke();wh.push([k[0],P[0][0]+(P[0][0]<cx?-1:1)*(k[0].length*8+18),P[0][1]-4,'#FFE3A8',15]);kn=k[0]}g.restore()}
var NS=SD.NA.filter(function(n){return n[2]<1.6||n[0].indexOf('北極星')===0}).map(function(n){return[n[0].replace(/\(.*/,''),SO.uv(n[7],n[8])]});
function nam(M,J,S,W,H){NS.forEach(function(n){if(cur&&SD.KY[cur]&&SD.KY[cur][0]===n[0])return;var q=SO.ap(M,n[1]);if(q[2]<.2||SO.ap(J,n[1])[2]<.01)return;var X=S(q[0],q[1],q[2]);if(X&&X[0]>20&&X[1]>6&&X[0]<W-20&&X[1]<H-24)wh.push([n[0],X[0],X[1]+15,'#CFE0FF',12.5])})}
var ps=$('#place');ps.innerHTML='<optgroup label="日本">'+PL.slice(0,10).map(op).join('')+'</optgroup><optgroup label="外国">'+PL.slice(10).map(op).join('')+'</optgroup><option>いまいる場所をしらべる</option>';function op(p){return'<option>'+p[0]+'</option>'}ps.value=P.n;
var dt=$('#date'),ti=$('#time');
function dv(){dt.value=night[0]+'-'+('0'+night[1]).slice(-2)+'-'+('0'+night[2]).slice(-2);ti.value=mins;lab()}
function lab(){var h=Math.floor(mins/60),s=(h>=24?'翌朝 ':'')+hm(mins);$('#timeV').textContent=s;ti.setAttribute('aria-valuetext',s)}
function fz(){if(AS)return;var s=document.createElement('script');s.src='js/astronomy.js';s.onload=function(){AS=window.Astronomy;bodies();kick();lists()};document.head.appendChild(s);AS=undefined}
var BD=[['Moon','月','#FFF8E4'],['Venus','金星','#FFF6D8'],['Jupiter','木星','#FFE9C2'],['Mars','火星','#FF9A6A'],['Saturn','土星','#F4DDA0'],['Mercury','水星','#E9E2D8']];
function bodies(){if(!AS)return;var ms=msOf(mins),ob=new AS.Observer(P.lat,P.lon,0);bod=BD.map(function(b){var e=AS.Equator(b[0],new Date(ms),ob,false,true),m=0,ph=0;try{var il=AS.Illumination(b[0],new Date(ms));m=il.mag;ph=il.phase_fraction}catch(x){}return{k:b[0],n:b[1],c:b[2],v:SO.uv(e.ra*15,e.dec),m:m,ph:ph}});if(AS.MoonPhase)bod[0].age=AS.MoonPhase(new Date(ms))}
AP.bodies=function(){return bod};
function sunAlt(ms){return Math.asin(SO.ap(hMat(ms),sun(ms))[2])/T}AP.sunAlt=sunAlt;
function bg(a){function mx(p,q,t){return'rgb('+p.map(function(x,i){return Math.round(x+(q[i]-x)*t)})+')'}var K=[[-18,[23,18,15]],[-11,[37,27,27]],[-5,[96,58,48]],[0,[176,112,74]],[8,[222,176,132]]];if(a<=-18)return mx(K[0][1],K[0][1],0);for(var i=1;i<5;i++)if(a<K[i][0])return mx(K[i-1][1],K[i][1],(a-K[i-1][0])/(K[i][0]-K[i-1][0]));return mx(K[4][1],K[4][1],0)}
var slow=0,rest;function draw(mv){var t0=performance.now(),o=cv(c,0,mv&&slow>22?1:0),g=o.g,ms=msOf(mins),J=jMat(ms),C=SO.cam(V.a,V.h),M=SO.mul(C,J),f=AP.f(V.fov,o.W),sa=sunAlt(ms),mag=Math.min(ME.mag,sa>0?-1.5:sa>-6?.5+(-sa)*.3:sa>-12?2.3+(-sa-6)*.4:9);
 g.fillStyle=bg(sa);g.fillRect(0,0,o.W,o.H);
 // 真ん中の星座
 var b=null,bd=24;SO.ALL.forEach(function(id){var e=SO.cen(id),q=SO.ap(M,e.v),h=SO.ap(J,e.v)[2];if(h<.03)return;var d=Math.acos(Math.min(1,q[2]))/T-Math.min(7,ext(id)*.35)-(EZ[id]||0)*1.8-(SO.ANC[id]?3:0);if(q[2]>.7&&d<bd*1){bd=d;b=id}});if(hold&&SO.ap(J,SO.cen(hold).v)[2]<-.02)hold=null;if(tgt&&tgt.id)b=tgt.id;else if(hold)b=hold;if(b!==cur){cur=b;la=RM.matches?1:0;info()}
 var S=sky(o,{M:M,f:f,lit:ME.fig&&cur?[cur]:null,la:la,ll:ME.line,dim:ME.fig?(sa>-6?.08:.17):0,lines:ME.line,mag:mag,mwa:ME.mag>5?.42:ME.mag>4?.2:.05,mw:sa>-10?0:1});
 wh=[];
 // 月と惑星
 bod.forEach(function(p){if(p.m>2.2&&p.k!=='Moon')return;if(SO.ap(J,p.v)[2]<-.01)return;if(sa>-3&&p.k!=='Moon'&&p.k!=='Venus'&&p.k!=='Jupiter')return;var q=SO.ap(M,p.v),X=S(q[0],q[1],q[2]);if(!X||X[0]<-30||X[1]<-30||X[0]>o.W+30||X[1]>o.H+30)return;if(p.k==='Moon'){moon(g,X[0],X[1],Math.max(9,f*T*.9),p,M,ms)}else{g.globalAlpha=.2;g.fillStyle=p.c;g.beginPath();g.arc(X[0],X[1],11,0,7);g.fill();g.globalAlpha=1;g.beginPath();g.arc(X[0],X[1],Math.max(3,6-p.m*.6),0,7);g.fill()}wh.push([p.n,X[0],X[1]-(p.k==='Moon'?Math.max(9,f*T*.9)+13:16),'#FFE3A8',15])});
 if(ME.gd&&sa<-6)guide(g,M,J,S,f,o.W,o.H);if(ME.name&&sa<-6)nam(M,J,S,o.W,o.H);if(ME.name){SO.ALL.forEach(function(id){if(id===cur||f<250&&!SO.ANC[id])return;var v=SO.cen(id).v,q=SO.ap(M,v),e=SO.ap(J,v)[2];if(q[2]<.3||e<.02)return;var X=S(q[0],q[1],q[2]);if(X[0]<10||X[1]<10||X[0]>o.W-10||X[1]>o.H-10)return;wh.push([NM[id],X[0],X[1],'rgba(247,234,211,.74)',13.5])})}
 if(cur){var q=SO.ap(M,SO.cen(cur).v),X=S(q[0],q[1],q[2]),y0=1e9,y1=-1e9;SO.cen(cur).st.forEach(function(k){var V=SO.V,q=SO.ap(M,[V[k*3],V[k*3+1],V[k*3+2]]);if(q[2]<.05)return;var Y=S(q[0],q[1],q[2]);if(Y){y0=Math.min(y0,Y[1]);y1=Math.max(y1,Y[1])}});var ky=SD.KY[cur];if(ky&&ME.gd&&sa<-6)keys(g,M,J,S,ky,Math.min(1,f/330),X?X[0]:0);if(X){var yn=y1+Math.min(34,(y1-y0)*.12)+18;if(yn>o.H-44)yn=y0-26>44?y0-26:o.H-44;wh.unshift([NM[cur]+(cur==='Arg'?'座(むかしの)':'座'),X[0],yn,'#FFFBF2',19])}}
 var used=[],pr=AP.ground(o,C,f,V.fov>165,V.a);var rs=rose(o,pr);if(ME.gd)used=ladder(o,pr);if(rs&&V.h<70)used.push([80,o.H-38,82]);if(sa>0)used.push([o.W/2,24,o.W>600?250:180]);var zm=$('.zm'),zl=zm.offsetLeft,zr=zl+zm.offsetWidth,zb=zm.offsetTop+zm.offsetHeight;wh.forEach(function(w,wi){if(wi&&rs&&w[2]>o.H-36)return;var wd=w[0].length*w[4]*.55;if(w[1]+wd>o.W-(wide()?0:66)&&w[2]<(wide()?0:236)){if(wi||!cur)return;w[1]=o.W-70-wd}if(!wi&&cur)w[1]=Math.max(wd+4,Math.min(o.W-wd-4,w[1]));if(wi&&w[1]+wd>zl&&w[1]-wd<zr&&w[2]<zb+8)return;if(used.some(function(u){return Math.abs(u[0]-w[1])<u[2]+wd&&Math.abs(u[1]-w[2])<19}))return;used.push([w[1],w[2],wd]);txt(g,w[0],w[1],w[2],w[3],w[4],w[4]>18?900:700)});
 if(sa>0){txt(g,'太陽が出ている時刻です。時刻を夜にすると、星が見えます',o.W/2,24,'#FFFBF2',o.W>600?16:12.5)}if(!(mv&&slow>22))slow=performance.now()-t0}
/* 地平線が見えないとき、下のふちに方角の目盛り。方角のボタンにも印 */
var dn0=-1;function rose(o,pr){var g=o.g,W=o.W,H=o.H,k=V.h>70?4:Math.abs(((V.a+45)%90)-45)<24?Math.round(V.a/90)%4:-2;if(k!==dn0){dn0=k;$$('#dirs button').forEach(function(b,i){b.setAttribute('aria-pressed',i===k)})}
 if(V.fov>165&&V.h>74||pr(V.a,-7.7)[1]<H-8)return 0;var gr=g.createLinearGradient(0,H-52,0,H-14);gr.addColorStop(0,'rgba(23,18,15,0)');gr.addColorStop(1,'rgba(23,18,15,.94)');g.fillStyle=gr;g.fillRect(0,H-52,W,52);g.fillStyle='#F7EAD3';if(V.h<70){var l0=-20,h0=V.h;for(var j=0;j<14;j++){var m0=(l0+h0)/2;if(pr(V.a,m0)[1]>H-24)l0=m0;else h0=m0}g.font='700 13px '+FONT;g.textAlign='left';g.textBaseline='middle';g.fillStyle='rgba(247,234,211,.86)';var hn=Math.round(h0/5)/2;if(hn>=.5)g.fillText('↓ 地平線まで、こぶし'+(hn<1?'半分':Math.floor(hn)+'つ'+(hn%1?'半':'')),12,H-38);g.fillStyle='#F7EAD3'}for(var d=0;d<360;d+=15){var lo=-20,hi=Math.min(89,V.h+60),p;if(Math.cos((d-V.a)*T)<.05)continue;for(var i=0;i<14;i++){var m=(lo+hi)/2;p=pr(d,m);if(p[1]>H-12)lo=m;else hi=m}if(!p||Math.abs(p[1]-H+12)>4||p[0]<8||p[0]>W-8)continue;if(d%45)g.fillRect(p[0]-1,H-26,2,8);else{g.font='900 '+(d%90?14:18)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(DR[d/45],p[0],H-12.5)}}return 1}
/* 左のふちに、高さの目もり(こぶしひとつ=10度) */
function ladder(o,pr){var g=o.g,H=o.H,w=wide(),L=[];if(V.h>74)return[];for(var h=10;h<=80;h+=10){var lo=-100,hi=0;if(pr(V.a+lo,h)[0]>9)continue;for(var i=0;i<16;i++){var m=(lo+hi)/2;if(pr(V.a+m,h)[0]<9)lo=m;else hi=m}var p=pr(V.a+hi,h);if(p[1]<16||p[1]>H-58)continue;L.push([h/10,p[1]])}g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';L.forEach(function(e,i){var s=(i===L.length-1||w?'こぶし':'')+e[0]+'つ';g.fillStyle='#FFE3A8';g.fillRect(0,e[1]-1,12,2);g.font='700 '+(w?13:12)+'px '+FONT;g.lineWidth=4;g.strokeStyle='rgba(23,18,15,.86)';g.strokeText(s,17,e[1]);g.fillStyle='#FFE3A8';g.fillText(s,17,e[1])});return L.map(function(e){return[36,e[1],w?42:34]})}
var EX={};function ext(id){if(EX[id])return EX[id];var e=SO.cen(id),m=0;e.st.forEach(function(k){var V=SO.V,d=Math.acos(Math.min(1,V[k*3]*e.v[0]+V[k*3+1]*e.v[1]+V[k*3+2]*e.v[2]))/T;m=Math.max(m,d)});return EX[id]=Math.max(3,m)}AP.ext=ext;
function moon(g,x,y,r,p,M,ms){var sv=SO.ap(M,pinv(ms)),mv=SO.ap(M,p.v),an=Math.atan2(-(sv[1]-mv[1]*(sv[0]*mv[0]+sv[1]*mv[1]+sv[2]*mv[2])),sv[0]-mv[0]*(sv[0]*mv[0]+sv[1]*mv[1]+sv[2]*mv[2])),k=p.ph;g.save();g.translate(x,y);g.fillStyle='rgba(255,248,228,.12)';g.beginPath();g.arc(0,0,r*2,0,7);g.fill();g.rotate(an);g.fillStyle='#55473C';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle='#FFF8E4';g.beginPath();g.arc(0,0,r,-Math.PI/2,Math.PI/2);g.ellipse(0,0,r*Math.abs(1-2*k),r,0,Math.PI/2,-Math.PI/2,k<.5);g.fill();g.restore()}
function pinv(ms){var s=sun(ms),m=SO.prec(2000+(ms/864e5+2440587.5-2451545)/365.25);return[m[0]*s[0]+m[3]*s[1]+m[6]*s[2],m[1]*s[0]+m[4]*s[1]+m[7]*s[2],m[2]*s[0]+m[5]*s[1]+m[8]*s[2]]}
function tick(t){run=false;var dtm=lastT?Math.min(60,t-lastT)/1000:.016;lastT=t;var more=false;if(tgt){var da=((tgt.a-V.a+540)%360)-180,dh=tgt.h-V.h,df=(tgt.fov||V.fov)-V.fov,k=RM.matches?1:Math.min(1,dtm*4.5);V.a=(V.a+da*k+360)%360;V.h+=dh*k;V.fov+=df*k;if(Math.abs(da)+Math.abs(dh)+Math.abs(df)<.25){V.a=(tgt.a+360)%360;V.h=tgt.h;hold=tgt.id;tgt=null}more=true}if(play){mins+=dtm*40;if(mins>1800)mins=1020;dv();if(AS&&Math.random()<.2)bodies();if(!(AP.pl=(AP.pl||0)+1)||AP.pl%24===0){lists();info()}more=true}if(la<1){la=Math.min(1,la+dtm*2.6);more=true}draw(more||pc>0);clearTimeout(rest);if(more)kick();else{lastT=0;if(pc>0||slow>22)rest=setTimeout(function(){if(!run)draw()},140)}}
var hold=null;
function kick(){if(!run){run=true;requestAnimationFrame(tick)}}
AP.skyKick=function(){fz();kick();if(!lst)lists()};
function stopPlay(){play=0;$('#play').textContent='時間を進める';lists();info()}
function changed(k){if(!k){hold=null;tgt=null;miss='';msg()}bodies();kick();clearTimeout(pf);pf=setTimeout(function(){lists();info()},160)}
ti.oninput=function(){mins=+ti.value;play&&stopPlay();lab();changed();nowv(0)};
ti.addEventListener('change',function(){if(!man&&sunAlt(msOf(mins))<-7)lead()});
dt.onchange=function(){var q=dt.value.split('-').map(Number);if(q.length===3&&q[0]>=1900&&q[0]<=2100&&q[1]&&q[2]){night=q;dusk();changed();nowv(0);lead()}};
dt.addEventListener('blur',function(){var q=dt.value.split('-').map(Number);if(q.length!==3||q[0]<1900||q[0]>2100){dv();toast('日付は、1900年から2100年までにしてください')}});
ps.onchange=function(){if(ps.value==='いまいる場所をしらべる'){ps.value=P.n;$('#geo').click();return}place(ps.value);set.p=ps.value;put('uaim_seiza_set_v1',set);if(isNow)isNow=setNow();dv();dusk();changed();head();lead()};
function dusk(){if(sunAlt(msOf(mins))<-9)return;for(var m=1200;m<=1800;m+=10)if(sunAlt(msOf(m))<-9){mins=m;dv();toast('明るい時刻だったので、'+hm(m)+'の空にしました');return}}
function nowv(b){isNow=b;head()}
$('#now').onclick=function(){isNow=setNow();dv();changed();head();lead();if(!isNow)toast('いまは昼なので、今夜8時の空にしました')};
$('#play').onclick=function(){if(play){stopPlay();return}if(mins>=1795){mins=1020}play=1;this.textContent='止める';nowv(0);kick()};
$('#geo').onclick=function(){if(!navigator.geolocation){toast('この端末では、場所を使えません');return}var b=this;b.disabled=true;navigator.geolocation.getCurrentPosition(function(p){b.disabled=false;var o=$('#geoo')||ps.appendChild(Object.assign(document.createElement('option'),{id:'geoo'}));o.textContent='いまいる場所';ps.value='いまいる場所';P={n:'いまいる場所',lat:Math.round(p.coords.latitude*100)/100,lon:Math.round(p.coords.longitude*100)/100,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Tokyo'};if(isNow)isNow=setNow();dv();changed();head();lead();toast('いまいる場所の空にしました。場所は、どこにも送りません')},function(){b.disabled=false;toast('場所がわかりませんでした。一覧からえらんでください')},{timeout:9000,maximumAge:6e5})};
function head(){$('#skh').innerHTML='<span class="ib">'+esc(P.n)+'の空、</span><span class="ib">'+night[1]+'月'+night[2]+'日の夜'+(isNow&&Math.abs(msOf(mins)-Date.now())<6e5?(mins<1440?'(いま)':'</span><span class="ib">(いま、'+(function(){var q=parts(msOf(mins),P.tz);return q[1]+'月'+q[2]+'日の'})()+(mins<1680?'夜ふけ':'明けがた')+')'):'')+'</span>'}
/* その方角で、いちばん見つけやすい星座を真ん中に */
function turn(a,h){man=1;hold=null;miss='';msg();var J=jMat(msOf(mins)),b=null;CD.forEach(function(id){var q=SO.altaz(J,SO.cen(id).v),d=((q[1]-a+540)%360)-180;if(h?q[0]<66:q[0]<15||q[0]>70||Math.abs(d)>(wide()?34:22))return;var s=AP.rk(id)*3-(EZ[id]||0)*3.4+(h?(90-q[0])*.7:Math.abs(d)*.16);if(!b||s<b.s)b={s:s,id:id,d:d,h:q[0],a:q[1]}});var w=wide();if(!b)tgt={a:a,h:h||(w?26:33),fov:h?(w?140:110):w?126:66};else if(h)tgt={a:b.a,h:84,id:b.id,fov:w?120:86};else{var z=fit(b.h,b.id,w?112:66);tgt={a:a,h:Math.max(9,Math.min(w?56:62,z[0])),id:b.id,fov:z[1]}}kick()}
function msg(){var m=$('#skm');m.hidden=!miss;m.innerHTML=miss}
$('#dirs').onclick=function(e){var b=e.target.closest('button');if(b)turn(+b.dataset.a,b.dataset.h?+b.dataset.h:undefined)};
$('#zin').onclick=function(){zoom(.75)};$('#zout').onclick=function(){zoom(1.34)};
$('#zu').onclick=function(){tilt(1)};$('#zd').onclick=function(){tilt(-1)};function tilt(s){man=1;hold=null;miss='';msg();tgt={a:V.a,h:Math.max(12,Math.min(88,V.h+s*V.fov/4)),fov:V.fov};kick()}
/* せまいほうは星座ひとつ分、広いほうは空ぜんぶ */
function lim(x){return Math.max(wide()?34:20,Math.min(4*Math.atan(1.3*Math.max(1,c.clientWidth/c.clientHeight))/T,x))}
function zoom(k){tgt=null;V.fov=lim(V.fov*k);if(k>1&&V.fov>165&&V.h<88)tgt={a:V.a,h:89,fov:V.fov};kick()}
$$('#lay button').forEach(function(b){b.onclick=function(){var k=b.dataset.k;ME[k]=ME[k]?0:1;b.setAttribute('aria-pressed',!!ME[k]);kick()}});
var mg=$('#mag');mg.innerHTML=MG.map(function(m,i){return'<button type="button" data-i="'+i+'" aria-pressed="'+(m[1]===ME.mag)+'">'+m[0]+'</button>'}).join('');mg.onclick=function(e){var b=e.target.closest('button');if(!b)return;ME.mag=MG[+b.dataset.i][1];set.g=+b.dataset.i;put('uaim_seiza_set_v1',set);$$('button',mg).forEach(function(x){x.setAttribute('aria-pressed',x===b)});kick()};
// さわる
var pt={},pc=0,base=null;c.addEventListener('pointerdown',function(e){if(e.button)return;pt[e.pointerId]=[e.clientX,e.clientY];pc=Object.keys(pt).length;c.setPointerCapture(e.pointerId);base={x:e.clientX,y:e.clientY,a:V.a,h:V.h,m:0,d:0,fov:V.fov};tgt=null});
c.addEventListener('pointermove',function(e){if(!pt[e.pointerId])return;pt[e.pointerId]=[e.clientX,e.clientY];var k=Object.keys(pt);if(k.length>1){var a=pt[k[0]],b=pt[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(!base.d){base.d=d;base.fov=V.fov}V.fov=lim(base.fov*base.d/d);base.m=1;kick();return}var dx=e.clientX-base.x,dy=e.clientY-base.y;if(Math.abs(dx)+Math.abs(dy)>5)base.m=1;if(base.m){man=1;hold=null;if(miss){miss='';msg()}var s=1/(AP.f(V.fov,c.clientWidth)*T);V.a=(base.a-dx*s/Math.max(.35,Math.cos(V.h*T))+720)%360;V.h=Math.max(9,Math.min(89,base.h+dy*s));kick()}});
function up(e){if(!pt[e.pointerId])return;delete pt[e.pointerId];pc=Object.keys(pt).length;if(!base.m&&e.type==='pointerup'){var r=c.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(2*AP.f(V.fov,r.width)),y=-(e.clientY-r.top-r.height/2)/(2*AP.f(V.fov,r.width)),k=x*x+y*y,q=[2*x/(1+k),2*y/(1+k),(1-k)/(1+k)],M=SO.mul(SO.cam(V.a,V.h),jMat(msOf(mins))),v=[M[0]*q[0]+M[3]*q[1]+M[6]*q[2],M[1]*q[0]+M[4]*q[1]+M[7]*q[2],M[2]*q[0]+M[5]*q[1]+M[8]*q[2]],id=SO.inCon((Math.atan2(v[1],v[0])/T+360)%360,Math.asin(v[2])/T);id=fid(id);if(id===cur&&la>=1)AP.open(id==='Arg'?'Pup':id,c);else{miss='';msg();aim(id,1)}}var l=Object.keys(pt);if(l.length)base={x:pt[l[0]][0],y:pt[l[0]][1],a:V.a,h:V.h,m:1,d:0,fov:V.fov}}
c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
c.addEventListener('wheel',function(e){if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom(e.deltaY>0?1.08:.93)},{passive:false});
c.addEventListener('keydown',function(e){var s=V.fov/9,k=e.key;if(k==='ArrowLeft')V.a=(V.a-s+360)%360;else if(k==='ArrowRight')V.a=(V.a+s)%360;else if(k==='ArrowUp')V.h=Math.min(89,V.h+s);else if(k==='ArrowDown')V.h=Math.max(9,V.h-s);else if(k==='+'||k==='=')zoom(.8);else if(k==='-'){zoom(1.25);e.preventDefault();return}else if(k==='Enter'&&cur){AP.open(cur==='Arg'?'Pup':cur,c);return}else return;e.preventDefault();tgt=null;if(/^Arrow/.test(k)){man=1;hold=null;miss='';msg()}kick()});
/* 地平線も入る高さと広さ。入りきらない高い星座は、まんなかに */
function fit(q0,id,fov){var W=c.clientWidth,H=c.clientHeight,e=Math.min(ext(id),24)*.85,vh=2*Math.atan(H/(4*AP.f(fov,W)))/T,nd=(q0+e+12)/2,mx=wide()?37:46;if(nd<=mx&&nd<=vh*1.45){vh=Math.max(vh,nd);return[vh-8,4*Math.atan(W/(4*(H/2)/(2*Math.tan(vh*T/2))))/T]}return[q0,fov]}
/* id を空の真ん中に */
function aim(id,soft){var q=SO.altaz(jMat(msOf(mins)),SO.cen(id).v),kz=AP.kp(id,jMat(msOf(mins)));if(q[0]>45&&kz.h>45&&kz.h<80)q[1]=kz.a;if(q[0]<-ext(id)*.5){if(!soft)toast(NM[id]+'座は、この時刻には地平線の下です');return false}var w=fit(q[0],id,Math.max(wide()?58:34,Math.min(wide()?115:80,ext(id)*(wide()?6.4:3.6))));tgt={id:id,a:q[1],h:Math.max(9,Math.min(86,w[0])),fov:w[1]};kick();return true}
/* 夜のあいだで、一番高くなる時刻(分)と高さ */
AP.best=function(v,nt){var b=null,z=toMs(nt[0],nt[1],nt[2],0,0,P.tz);for(var m=1020;m<=1800;m+=10){var x=z+m*6e4;if(sunAlt(x)>-9)continue;var a=SO.altaz(jMat(x),v);if(!b||a[0]>b[1])b=[m,a[0],a[1]]}return b};
AP.at=function(){var n=isNow&&Math.abs(msOf(mins)-Date.now())<6e5;return{ms:n?Date.now():msOf(mins),now:n,s:night[1]+'月'+night[2]+'日の'+(mins>=1440?'翌朝':'')+hm(mins)}};
/* この空のリンク: #t-2027-01-15-2130-東京 (朝は24時をこえた数。いまいる場所は、近い町の名にする) */
$('#skl').onclick=function(){var n=P.n,b=1e9;if(n==='いまいる場所')PL.forEach(function(p){var d=Math.hypot(p[1]-P.lat,(p[2]-P.lon)*Math.cos(P.lat*T));if(d<b){b=d;n=p[0]}});AP.copy(location.origin+location.pathname+'#t-'+dt.value+'-'+('0'+Math.floor(mins/60)).slice(-2)+('0'+mins%60).slice(-2)+'-'+encodeURIComponent(n)+(cur&&cur!=='Arg'?'-'+cur.toLowerCase():''),P.n==='いまいる場所'?'リンクをコピーしました。場所は、近い町('+n+')にしてあります':0)};
AP.sky0=function(m){var q=m[1].split('-').map(Number),t=+m[2]*60+ +m[3];if(q[0]<1900||q[0]>2100||q[1]<1||q[1]>12||q[2]<1||q[2]>31)return;if(m[4])place(m[4]);ps.value=P.n;night=q;mins=Math.max(1020,Math.min(1800,t));dv();changed();nowv(0);fz();lead();if(m[5]){var id=SO.ALL.filter(function(k){return k.toLowerCase()===m[5]})[0];if(id)aim(id,1)}};
AP.nextNight=function(m){var y=night[0];if(m<night[1])y++;return[y,m,15]};
AP.aim=function(id0){var id=fid(id0),v=AP.VC(id0),nm=NM[id0]+'座';AP.tab('sky');fz();miss='';hold=null;var h=SO.altaz(jMat(msOf(mins)),v)[0],b=AP.best(v,night),lim=Math.min(16,AP.rts(v).max-1),lo=Math.min(1.5,AP.rts(v).max*.4);
 function put(){dv();changed();nowv(0)}
 if(b&&b[1]>lo&&(h<lim&&b[1]>h+3||sunAlt(msOf(mins))>-7)){mins=b[0];put();toast(nm+'が一番高くなる、'+hm(mins)+'の空にしました')}else if(!b||b[1]<=lo){var mx=AP.rts(v).max,pl='シドニー';if(mx<1.5){if(v[2]>.3)pl='東京';else PL.slice(0,10).some(function(p){if(90-Math.abs(p[1]-Math.asin(v[2])/T)>=5){pl=p[0];return 1}})}tgt=null;miss='<p class="k">さがした星座</p><h3>'+nm+'</h3>'+(mx<1.5?'<p>'+esc(P.n)+'では、いつも地平線の下です。</p><div class="act"><button type="button" class="btn btn-s" data-pl="'+pl+'" data-id="'+id0+'">'+pl+'の空で見る</button></div>':'<p>この季節は、太陽に近い方向にいるので、夜には見えません。見ごろは'+AP.bmt(id0)+'の夜8時ごろです。</p><div class="act"><button type="button" class="btn btn-s" data-mo="'+AP.bm(id0)+'" data-id="'+id0+'">'+AP.bm(id0)+'月の空で見る</button></div>');msg();info();sc();return}
 if(id0==='Car'){var q=SO.altaz(jMat(msOf(mins)),v);tgt={id:'Arg',a:q[1],h:wide()?22:19,fov:wide()?95:64};kick()}else aim(id,1);sc();function sc(){$('#skyw').scrollIntoView({behavior:RM.matches?'auto':'smooth',block:'start'})}};
[$('#mid'),$('#skm')].forEach(function(el){el.addEventListener('click',mgo)});function mgo(e){var b=e.target.closest('[data-mo],[data-pl]');if(!b)return;var id=b.dataset.id;if(b.dataset.pl){place(b.dataset.pl);ps.value=P.n;set.p=P.n;put('uaim_seiza_set_v1',set);var v=AP.VC(id),x=AP.best(v,night);if(!x||x[1]<12)night=AP.nextNight(AP.bm(id))}else night=AP.nextNight(+b.dataset.mo);mins=1200;dv();changed();nowv(0);AP.aim(id)}
var miss='';function info(){var el=$('#mid');if(miss){el.innerHTML=miss;return}if(!cur){el.innerHTML='<p class="k">まんなかの星座</p><p>空を動かすと、まんなかに来た星座が、絵になります。</p>';return}
 var v=SO.cen(cur).v,q=AP.kp(cur,jMat(msOf(mins))),id=cur==='Arg'?'Pup':cur,d=D[cur]||N[cur],f=AP.found[id];
 el.innerHTML='<p class="k">まんなかの星座</p><h3>'+NM[cur]+(cur==='Arg'?'座<small>いまは、りゅうこつ・とも・ほ</small>':'座')+'</h3><p class="wh">'+(q.n?q.n+'は、':'')+dh(q.a,q.h)+'</p><p>'+d.t+'。</p><div class="act"><button type="button" class="btn btn-s" data-open="'+id+'">神話を読む</button><button type="button" class="btn btn-s btn-g" data-found="'+id+'" aria-pressed="'+!!f+'">'+(f?'見つけた印':'見つけた!')+'</button></div>'}
AP.onFound.push(info);
var lst=0;
var CD='UMa,Cas,Ori,Tau,Gem,CMa,CMi,Aur,Leo,Vir,Boo,CrB,Sco,Sgr,Lyr,Cyg,Aql,Del,Peg,And,Per,PsA,Crv,UMi,Cnc,Ari,Her,Oph,Cet,Aqr,Cap,Lib,Hya,Cen,Cru,Lup,Arg,Gru,Lep,CrA'.split(',');
function lists(){lst=1;var ms=msOf(mins),J=jMat(ms),dark=sunAlt(ms)<-7,A=CD.map(function(id){var q=SO.altaz(J,SO.cen(id).v);return{id:id,h:q[0],a:q[1],s:AP.rk(id)*3-Math.min(45,q[0])*.22-(EZ[id]||0)*3.4+CD.indexOf(id)*.05}}).filter(function(e){return e.h>14&&e.h-0>ext(e.id)*.3}).sort(function(a,b){return a.s-b.s}).slice(0,wide()?6:5);
 var a0=A[0],kk;$('#ska').innerHTML=dark&&a0?(kk=AP.kp(a0.id,J),kk.h>=75?'まずは、<b>ほぼ真上</b>に、':'まずは、<b>'+dir(kk.a)+'</b>。'+fist(kk.h).replace('の高さ','の高さに、').replace('すれすれ','すれすれに、'))+'<button type="button" class="lk" data-aim="'+a0.id+'">'+NM[a0.id]+'座</button>'+(kk.n?'の<b>'+kk.n+'</b>':'')+'。'+AP.fi1(a0.id)+AP.way(a0.id):'星は、日が暮れてから見えます。';$('#easy').innerHTML=dark?A.map(function(e){return'<li><button type="button" data-aim="'+e.id+'"><canvas width="96" height="96" data-fig="'+e.id+'"></canvas><span><b>'+NM[e.id]+'座</b>'+(kk=AP.kp(e.id,J),kk.n?'<i>'+kk.n+'</i> ':'')+dh(kk.a,kk.h).replace('の空','')+'</span></button></li>'}).join(''):'<li class="em">空がまだ明るい時刻です。時刻を、日が暮れたあとに動かしてください。</li>';$$('#easy canvas').forEach(function(x){AP.fig(x,x.dataset.fig,{st:0})});
 AP.sml&&AP.sml();var p=$('#plan');if(!bod.length){p.textContent='';return}var W=bod.filter(function(b){return(b.k==='Moon'||b.m<1.6)}).map(function(b){var q=SO.altaz(J,b.v);return{b:b,h:q[0],a:q[1]}}).filter(function(e){return e.h>3&&(e.b.k==='Moon'||dark)});
 p.innerHTML=W.length?W.map(function(e){return'<li><button type="button" data-pa="'+e.a.toFixed(1)+','+e.h.toFixed(1)+'"><b>'+e.b.n+'</b>'+(e.b.k==='Moon'?mname(e.b.age,e.b.ph)+'。':'')+dh(e.a,e.h).replace('の空','')+'</button></li>'}).join(''):'<li class="em">月も明るい惑星も、いまは地平線の下か、見えにくい場所です。</li>'}
/* 外で見る: 画面いっぱい、赤く暗く */
var nb=$('#nite'),ob=$('#ori'),ne=$('#niteX');function nite(on){document.documentElement.classList.toggle('nite',on);nb.setAttribute('aria-pressed',on);ne.hidden=!on;if(on){ne.focus({preventScroll:true})}else{sense(0);nb.focus({preventScroll:true});$('#skyw').scrollIntoView({block:'start'})}slow=0;kick()}
nb.onclick=function(){nite(!document.documentElement.classList.contains('nite'))};ne.onclick=function(){nite(false)};$('#skyw').addEventListener('keydown',function(e){if(e.key==='Escape'&&document.documentElement.classList.contains('nite'))nite(false)});
/* スマホの背中が向いている方角と高さ。a,b,g は deviceorientation の角度(a は北から) */
AP.aimOf=function(a,b,g){a*=T;b*=T;g*=T;var x=-(Math.cos(a)*Math.sin(g)+Math.sin(a)*Math.sin(b)*Math.cos(g)),y=-(Math.sin(a)*Math.sin(g)-Math.cos(a)*Math.sin(b)*Math.cos(g)),z=-Math.cos(b)*Math.cos(g);return[(Math.atan2(x,y)/T+360)%360,Math.asin(Math.max(-1,Math.min(1,z)))/T]};
var sen=0,got=0;function onO(e){var a=typeof e.webkitCompassHeading==='number'?360-e.webkitCompassHeading:e.alpha;if(a===null||a===undefined||e.beta===null)return;if(e.type==='deviceorientation'&&!e.absolute&&typeof e.webkitCompassHeading!=='number')return;var q=AP.aimOf(a,e.beta,e.gamma),d=((q[0]-V.a+540)%360)-180,h=Math.max(9,Math.min(89,q[1])),k=got?.18:1;got=1;hold=null;tgt=null;man=1;V.a=(V.a+d*k+360)%360;V.h+=(h-V.h)*k;kick()}
function sense(on){sen=on;ob.setAttribute('aria-pressed',!!on);['deviceorientationabsolute','deviceorientation'].forEach(function(n){if(on)addEventListener(n,onO);else removeEventListener(n,onO)});if(on){got=0;toast('スマホの背中を、空に向けてください。磁石をもとにするので、数度ずれることがあります');setTimeout(function(){if(sen&&!got){sense(0);toast('この端末では、向きを受けとれませんでした')}},2500)}}
if(!('DeviceOrientationEvent' in window)||!matchMedia('(pointer:coarse)').matches)ob.hidden=true;
ob.onclick=function(){if(sen){sense(0);return}var D=window.DeviceOrientationEvent;if(D.requestPermission)D.requestPermission().then(function(r){if(r==='granted')sense(1);else toast('向きを使えませんでした')},function(){toast('向きを使えませんでした')});else sense(1)};
function toSky(){var r=c.getBoundingClientRect();if(r.bottom<innerHeight*.5||r.top>innerHeight*.55)$('#skyw').scrollIntoView({behavior:RM.matches?'auto':'smooth',block:'start'})}
/* 場所や日付をかえたら、いちばん見つけやすい星座へ向く */
var man=0;function lead(){man=0;clearTimeout(pf);lists();var b=$('#easy [data-aim]');if(b)aim(b.dataset.aim,1);info()}
function first(){lists();var b=$('#easy [data-aim]');if(b&&!tgt&&!hold){var q=SO.altaz(jMat(msOf(mins)),SO.cen(b.dataset.aim).v),kz=AP.kp(b.dataset.aim,jMat(msOf(mins)));if(q[0]>45&&kz.h>45&&kz.h<80)q[1]=kz.a;var z=fit(q[0],b.dataset.aim,V.fov);V.a=q[1];V.h=Math.max(9,Math.min(70,z[0]));V.fov=z[1];hold=b.dataset.aim}}
function mname(a,ph){if(P.lat<0&&(a>=78&&a<102||a>=258&&a<282))a=360-a;return a<12||a>348?'新月のころ':a<78?(ph<.28?'夕方の細い月':'半月より少し細い月'):a<102?'右半分の半月':a<168?'満月へふくらむ月':a<192?'満月':a<258?'欠けていく月':a<282?'左半分の半月':(ph<.28?'明けがたの細い月':'半月より少し細い月')}
$('#p-sky').addEventListener('click',function(e){var b=e.target.closest('[data-aim]');if(b){aim(b.dataset.aim);toSky();return}b=e.target.closest('[data-pa]');if(b){var q=b.dataset.pa.split(',');hold=null;miss='';msg();tgt={a:+q[0],h:Math.max(wide()?20:17,Math.min(86,+q[1])),fov:wide()?100:62};kick();toSky()}});
AP.upFig=function(){};
addEventListener('resize',function(){if(!$('#p-sky').hidden)kick()});
dv();head();
document.addEventListener('DOMContentLoaded',function(){if('IntersectionObserver'in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();fz();first();kick()}},{rootMargin:'300px'});io.observe(c)}else{fz();first();kick()}});
AP.view=V})();
})();
