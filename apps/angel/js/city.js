/* 1,440の窓の街。1棟=1時間、1窓=1分(下の階の左から :00)。 */
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
var C=window.CITY={};
/* 5×7 の数字 */
var F=['01110100011000110001100011000101110','00100011000010000100001000010001110','01110100010000100010001000100011111','11111000100010000010000011000101110','00010001100101010010111110001000010','11111100001111000001000011000101110','00110010001000011110100011000101110','11111000010001000100010000100001000','01110100011000101110100011000101110','01110100011000101111000010001001100'];
C.font=F;
C.pad=function(n){return (n<10?'0':'')+n};
C.hm=function(m){return Math.floor(m/60)+':'+C.pad(m%60)};
/* 並びの分類(24時間表示) */
C.kinds=[['zoro','ゾロ目','数字がぜんぶ同じ'],['same','時と分が同じ','12:12や19:19'],['mir','左右対称','4けたで書いて、12:21や15:51'],['step','階段','1:23や12:34、5:43']];
C.kind=function(m){var h=Math.floor(m/60),i=m%60,a=h+C.pad(i),b=C.pad(h)+C.pad(i),o=[];if(/^(\d)\1+$/.test(a))o.push('zoro');if(h===i)o.push('same');if(b[0]===b[3]&&b[1]===b[2])o.push('mir');var d=a.split('').map(Number),u=d.every(function(x,j){return !j||x===d[j-1]+1}),w=d.every(function(x,j){return !j||x===d[j-1]-1});if(u||w)o.push('step');return o};
C.sp=[];for(var m=0;m<1440;m++)if(C.kind(m).length)C.sp.push(m);
C.why=function(m){var k=C.kind(m);return C.kinds.filter(function(x){return k.indexOf(x[0])>=0}).map(function(x){return x[1]}).join('、')};
var W=7,H=10.5,PX=9.4,PY=15,TW=5*PX-(PX-W)+13,PT=62; /* 窓と棟の寸法 */
/* 棟ごとの色 [壁, 影, 窓(消灯)] */
var P=[['#322C6B','#241F54','#4B4591'],['#3A3378','#2A2560','#544D9C'],['#2C2A66','#211E50','#48448D'],['#453A80','#332A66','#6055A3'],['#51408A','#3C2F6E','#6F5EAF'],['#6D4C93','#553A78','#8E6DB4'],['#B0688F','#8E4F75','#D59AB8'],['#E39A86','#C37A6A','#F8CDB9'],['#F2C9A5','#D8A67D','#FFF0DC'],['#A9C9DF','#86AAC3','#E6F3FA'],['#F6E2B4','#DDC28A','#FFF9E6'],['#C6DAB0','#A3BC8A','#F0F7E6'],['#F4C4CF','#DB9FAE','#FFF0F3'],['#B7D3EA','#8FB3CF','#EDF6FC'],['#F8E8C4','#DFC795','#FFFAEC'],['#BFD8BC','#98B895','#EEF6EC'],['#F6C79C','#DDA271','#FFEBD6'],['#EE9A70','#CB764D','#FFD0B0'],['#D9735E','#B55543','#F6AE95'],['#A9557A','#87405F','#CE86A5'],['#7A4688','#5F346C','#A06FAF'],['#523C83','#3E2C67','#7560A8'],['#3E3479','#2D2560','#594E9E'],['#332D6C','#252055','#4D4692']];
var BASE=[34,58,22,70,40,18,52,30,66,24,46,74,60,28,50,20,64,36,56,26,48,72,32,54];
C.P=P;
/* 屋根 */
function roof(h,x,y,w,c){var k='#2A2321',s='stroke="'+k+'" stroke-width="2" stroke-linejoin="round"',a=x+w/2;switch(h){
case 0:return '<path d="M'+(x+4)+' '+y+'v-9h'+(w-8)+'v9" fill="'+c[1]+'" '+s+'/><path d="M'+a+' '+(y-9)+'v-20" '+s+'/><circle cx="'+a+'" cy="'+(y-31)+'" r="3" fill="#FF7B6B" '+s+'/>';
case 1:case 14:return '<path d="M'+(x-3)+' '+y+'L'+a+' '+(y-24)+'L'+(x+w+3)+' '+y+'Z" fill="'+c[1]+'" '+s+'/>';
case 2:case 16:return '<path d="M'+(x+6)+' '+y+'v-6h'+(w-12)+'v6" fill="'+c[1]+'" '+s+'/><path d="M'+(x+14)+' '+(y-6)+'v-8M'+(x+w-14)+' '+(y-6)+'v-8" '+s+'/><path d="M'+(x+10)+' '+(y-14)+'h'+(w-20)+'v-12h'+(20-w)+'z" fill="'+c[2]+'" '+s+'/>';
case 3:case 20:return '<path d="M'+x+' '+y+'c0-30 '+w+'-30 '+w+' 0z" fill="'+c[1]+'" '+s+'/>';
case 4:case 9:case 22:return '<path d="M'+x+' '+y+'v-10h9v5h9v-5h'+(w-36)+'v5h9v-5h9v10z" fill="'+c[0]+'" '+s+'/>';
case 5:case 17:return '<path d="M'+(x+w*.2)+' '+y+'v-12h'+(w*.6)+'v12M'+(x+w*.34)+' '+(y-12)+'v-11h'+(w*.32)+'v11" fill="'+c[1]+'" '+s+'/>';
case 6:return '<path d="M'+(x+8)+' '+y+'v-16h11v16" fill="'+c[1]+'" '+s+'/><path class="smk" d="M'+(x+13)+' '+(y-20)+'q6 -6 0 -12t2 -12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>';
case 7:case 15:return '<path d="M'+(x-2)+' '+y+'l'+(w*.3)+' -18h'+(w*.4+4)+'l'+(w*.3)+' 18z" fill="'+c[1]+'" '+s+'/>';
case 8:return '<path d="M'+(x+5)+' '+(y-14)+'h'+(w-10)+'v14h'+(10-w)+'z" fill="#fff" '+s+'/><path d="M'+(x+5)+' '+(y-7)+'h'+(w-10)+'" stroke="#E87950" stroke-width="3"/>';
case 10:return '<path d="M'+(x+10)+' '+y+'q0 -10 7 -12q-3 -10 8 -12q9 -4 12 6q10 4 4 18z" fill="#8DB07C" '+s+'/>';
case 11:return '<path d="M'+x+' '+y+'l'+w+' -16v16z" fill="'+c[1]+'" '+s+'/>';
case 12:return '<path d="M'+(x+6)+' '+y+'v-26l'+(w/2-6)+' -16l'+(w/2-6)+' 16v26z" fill="'+c[1]+'" '+s+'/><circle cx="'+a+'" cy="'+(y-18)+'" r="10.5" fill="#fff" '+s+'/><path d="M'+a+' '+(y-18)+'v-7.5M'+a+' '+(y-18)+'l1.6 -5.5" stroke="'+k+'" stroke-width="2.2" stroke-linecap="round"/>';
case 13:return '<path d="M'+(x+8)+' '+y+'v-7h'+(w-16)+'v7" fill="'+c[1]+'" '+s+'/><path d="M'+(x+18)+' '+(y-7)+'v-20" '+s+'/><path d="M'+(x+18)+' '+(y-27)+'l17 5l-17 6z" fill="#E5502E" '+s+'/>';
case 18:return '<path d="M'+(x+4)+' '+y+'v-5h'+(w-8)+'v5" fill="'+c[1]+'" '+s+'/><path d="M'+(x+16)+' '+(y-5)+'l8 -26l8 26M'+(x+19)+' '+(y-14)+'h10M'+(x+21.5)+' '+(y-22)+'h5" fill="none" '+s+'/>';
case 19:return '<path d="M'+(x+3)+' '+y+'q'+(w/2-3)+' -20 '+(w-6)+' 0z" fill="'+c[1]+'" '+s+'/><path d="M'+a+' '+(y-10)+'v-14" '+s+'/>';
case 21:return '<path d="M'+(x+9)+' '+y+'v-13h'+(w-18)+'v13" fill="'+c[1]+'" '+s+'/><path d="M'+(x+w-16)+' '+(y-13)+'c-9 -1 -9 -13 1 -14c-3 6 0 10 6 10c-1 3 -4 4 -7 4z" fill="#FFE08A" '+s+'/>';
default:return '<path d="M'+(x+7)+' '+y+'v-8h'+(w-14)+'v8" fill="'+c[1]+'" '+s+'/><path d="M'+(x+15)+' '+(y-8)+'v-14M'+(x+21)+' '+(y-8)+'v-9" '+s+'/>'}}
/* 窓の左上の位置(棟の中) */
function wp(i){return [6.5+(i%5)*PX,(11-Math.floor(i/5))*PY]}
C.win=wp;C.W=W;C.H=H;
function shop(h,x,y,w,b){if(b<26)return '<path d="M'+(x+w/2-6)+' '+(y+b)+'v-13h12v13" fill="#2A2321"/>';var c=['#E87950','#F5D66D','#78966B','#D985A5','#7FA9D9'][h%5],o='<path d="M'+(x+w/2-7)+' '+(y+b)+'v-15h14v15" fill="#2A2321"/><rect x="'+(x+5)+'" y="'+(y+b-15)+'" width="11" height="11" fill="#FFF6D8" stroke="#2A2321" stroke-width="1.5"/>';for(var i=0;i<4;i++)o+='<path d="M'+(x+i*w/4)+' '+(y+b-26)+'h'+w/4+'v5a'+w/8+' '+w/8+' 0 0 1 -'+w/4+' 0z" fill="'+(i%2?'#fff':c)+'" stroke="#2A2321" stroke-width="1.5"/>';return o}
var GY=356; /* 地面 */
function tower(h,ox){var c=P[h],b=BASE[h],w=TW,x=ox+(PT-w)/2,bh=12*PY+12,y=GY-b-bh,o='<g class="tw" data-h="'+h+'">';o+=roof(h,x,y,w,c);o+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+(bh+b)+'" fill="'+c[0]+'" stroke="#2A2321" stroke-width="2"/><path d="M'+(x+w-4)+' '+(y+1)+'h3v'+(bh+b-2)+'h-3z" fill="'+c[1]+'"/>';var d='';for(var i=0;i<60;i++){var p=wp(i);d+='M'+(x+p[0]).toFixed(1)+' '+(y+9+p[1]).toFixed(1)+'h'+W+'v'+H+'h-'+W+'z'}o+='<path d="'+d+'" fill="'+c[2]+'" class="wn"/>'+shop(h,x,y+bh,w,b)+'<text x="'+(ox+PT/2)+'" y="'+(GY+20)+'" class="hr">'+h+'</text></g>';return {s:o,x:x,y:y+9}}
function rect(t,i,cls){var p=wp(i);return '<rect class="'+cls+'" x="'+(t.x+p[0]-.8).toFixed(1)+'" y="'+(t.y+p[1]-.8).toFixed(1)+'" width="'+(W+1.6)+'" height="'+(H+1.6)+'"/>'}
/* 街を作る: o={pick:fn(m), label:文, tip:要素} */
C.make=function(host,o){
var S={rows:0,g:null,me:[],sel:null,now:null,num:null,lit:null},T=[],svgs=[],cur=null;
function draw(){var w=host.clientWidth||innerWidth,r=w<620?3:w<1000?2:1;if(r===S.rows)return paint();S.rows=r;var n=24/r;host.innerHTML='';host.dataset.rows=r;svgs=[];T=[];for(var k=0;k<r;k++){var s='';for(var j=0;j<n;j++){var t=tower(k*n+j,j*PT+6);T.push(t);s+=t.s}var vw=n*PT+12,box=document.createElement('div');box.className='row rw'+r+k;box.innerHTML='<svg viewBox="0 60 '+vw+' 322" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M-900 '+GY+'H'+(vw+900)+'V400H-900z" fill="#2A2321"/>'+s+'<g class="ov"></g></svg>';host.appendChild(box);svgs.push(box.firstChild);bind(box.firstChild,k,n)}paint()}
function paint(){var g=svgs.map(function(){return ''}),n=24/S.rows;function add(m,c){var h=Math.floor(m/60);g[Math.floor(h/n)]+=rect(T[h],m%60,c)}
if(S.num){var ds=S.num.split(''),st=Math.max(0,Math.min(24-ds.length,Math.floor((n-ds.length)/2)+(S.rows>1?0:0)));if(S.rows>1&&ds.length>n)ds=ds.slice(0,n);ds.forEach(function(d,j){for(var q=0;q<35;q++)if(F[+d][q]==='1'){var row=Math.floor(q/5);add((st+j)*60+(10-row)*5+q%5,'dg')}})}
else if(S.lit)S.lit.forEach(function(m){add(m,C.kind(m).length?'hit':'gl')});
else C.sp.forEach(function(m){if(!S.g||C.kind(m).indexOf(S.g)>=0)add(m,'sp')});
if(!S.num)S.me.forEach(function(m){add(m,'me')});if(S.now!=null&&!S.num)add(S.now,'now');if(S.sel!=null)add(S.sel,'sel');
svgs.forEach(function(s,i){s.querySelector('.ov').innerHTML=g[i];s.classList.toggle('dim',!!(S.num||S.lit||S.g));s.classList.toggle('num',!!S.num)})}
function at(svg,k,n,e){var r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal,sc=Math.min(r.width/vb.width,r.height/vb.height),x=(e.clientX-r.left-(r.width-vb.width*sc)/2)/sc,y=vb.y+(e.clientY-r.top-(r.height-vb.height*sc))/sc,j=Math.floor((x-6)/PT);if(j<0||j>=n)return null;var h=k*n+j,t=T[h],cx=Math.round((x-t.x-6.5-W/2)/PX),cy=Math.round((y-t.y-H/2)/PY);if(cy<-1||cy>12)return null;cx=Math.max(0,Math.min(4,cx));cy=Math.max(0,Math.min(11,cy));
var best=h*60+(11-cy)*5+cx,bd=1e9;C.sp.forEach(function(m){if(Math.floor(m/60)!==h)return;var p=wp(m%60),d=Math.hypot(p[0]+W/2-(x-t.x),p[1]+H/2-(y-t.y));if(d*sc<(e.pointerType==='touch'?13:3)&&d<bd){bd=d;best=m}});return best}
function bind(svg,k,n){svg.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var m=at(svg,k,n,e);if(m!==cur){cur=m;S.sel=m;paint();o.tip&&o.tip(m,pos(m))}});svg.addEventListener('pointerleave',function(){cur=null;if(document.activeElement!==host){S.sel=null;paint();o.tip&&o.tip(null)}});svg.addEventListener('click',function(e){var m=at(svg,k,n,e);if(m==null)return;S.sel=m;paint();o.tip&&o.tip(m,pos(m),true)})}
function pos(m){if(m==null)return null;var h=Math.floor(m/60),n=24/S.rows,s=svgs[Math.floor(h/n)],r=s.getBoundingClientRect(),q=host.getBoundingClientRect(),vb=s.viewBox.baseVal,sc=Math.min(r.width/vb.width,r.height/vb.height),p=wp(m%60),t=T[h];return {x:r.left-q.left+(r.width-vb.width*sc)/2+(t.x+p[0]+W/2)*sc,y:r.top-q.top+(r.height-vb.height*sc)+(t.y+p[1]-vb.y)*sc}}
if(o.key){host.tabIndex=0;host.setAttribute('role','slider');host.setAttribute('aria-valuemin','0');host.setAttribute('aria-valuemax','1439');host.setAttribute('aria-label',o.label);var kv=function(m){host.setAttribute('aria-valuenow',m);host.setAttribute('aria-valuetext',C.hm(m)+(C.kind(m).length?'、'+C.why(m):''))};kv(671);
host.addEventListener('keydown',function(e){var m=S.sel==null?+host.getAttribute('aria-valuenow'):S.sel,d={ArrowRight:1,ArrowLeft:-1,ArrowUp:5,ArrowDown:-5,PageUp:60,PageDown:-60}[e.key];if(d)m=(m+d+1440)%1440;else if(e.key==='Home')m=0;else if(e.key==='End')m=1439;else if(e.key==='n'||e.key==='N'){m=C.sp.filter(function(x){return x>m})[0]||0}else if(e.key==='Enter'||e.key===' '){e.preventDefault();o.pick&&o.pick(m);return}else if(e.key==='Escape'){S.sel=null;paint();o.tip&&o.tip(null);return}else return;e.preventDefault();S.sel=m;kv(m);paint();o.tip&&o.tip(m,pos(m),true)});host.addEventListener('blur',function(){setTimeout(function(){if(!host.contains(document.activeElement)&&!host.parentNode.contains(document.activeElement)){S.sel=null;paint();o.tip&&o.tip(null)}},10)})}
draw();if(window.ResizeObserver)new ResizeObserver(draw).observe(host);
return {set:function(p){for(var k in p)S[k]=p[k];paint()},get:function(){return S}}};
/* 数字の塔(結果や札のための小さな街)。colors は棟の番号 */
C.num=function(n,big){var ds=n.split(''),o='',vw=ds.length*PT+12,al=n.split('').map(function(d,i){return (+d*2+i*5+(ds.length>4?i:7))%24});ds.forEach(function(d,j){var h=[1,20,6,17,12,9,15,8,13,19][(+d+j*3)%10],c=P[h],w=TW,x=6+j*PT+(PT-w)/2,b=8+((+d*7+j*13)%4)*7,bh=9*PY+10,y=208-b-bh;o+=roof(h,x,y,w,c)+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+(bh+b)+'" fill="'+c[1]+'" stroke="#2A2321" stroke-width="2"/>';var a='',z='';for(var r=0;r<9;r++)for(var q=0;q<5;q++){var on=r>0&&r<8&&F[+d][(r-1)*5+q]==='1',xx=(x+6.5+q*PX).toFixed(1),yy=(y+8+r*PY).toFixed(1);if(on)z+='<rect class="dg" style="animation-delay:'+(j*90+r*26+q*12)+'ms" x="'+(xx-.8)+'" y="'+(yy-.8)+'" width="'+(W+1.6)+'" height="'+(H+1.6)+'"/>';else a+='M'+xx+' '+yy+'h'+W+'v'+H+'h-'+W+'z'}o+='<path d="'+a+'" fill="#1D1838" opacity=".34"/>'+z});return '<svg class="nt" viewBox="0 0 '+vw+' 212" role="img" aria-label="窓あかりで書いた '+n+'">'+o+'<path d="M0 208h'+vw+'v4H0z" fill="#2A2321"/></svg>'};
})();
