/* 小石の絵、数の形、砂に書く数字 */
(function(root){
'use strict';
function rnd(s){return function(){s=(s*1103515245+12345)%2147483648;return s/2147483648}}
function f(n){return Math.round(n*10)/10}
/* 角の取れた、ゆがんだ丸 */
function blob(seed,rx,ry,am){var r=rnd(seed),n=8,a=[],i;for(i=0;i<n;i++){var t=i/n*6.2832,k=1-am/2+r()*am;a.push([Math.cos(t)*rx*k,Math.sin(t)*ry*k])}
 var d='M'+f(a[0][0])+' '+f(a[0][1]);for(i=0;i<n;i++){var p0=a[(i+n-1)%n],p1=a[i],p2=a[(i+1)%n],p3=a[(i+2)%n];d+='C'+[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]].map(f).join(' ')}return d+'Z'}
/* 石のもよう: [地の色, 明るい面, もようの種類, もようの色] */
var K=[['#5E6B78','#8794A0','band','#F4F1E8'],['#D79A3C','#EBBE6E','dots','#A56A1E'],['#F3EDE0','#FFFFFF','vein','#B9AE9C'],['#BF5B3F','#DC8367','plain',''],['#7F9268','#A5B58C','dots','#5B6E48'],['#34476B','#5D7299','two','#DCE4F0'],['#D9A3A0','#EDC6C1','dots','#B06F70'],['#C9AE82','#E2CDA6','layer','#9C7C4E'],['#3E3D42','#6B6A72','vein','#D8D3CB'],['#8FB3B0','#B7D2CE','band','#F6FAF8'],['#A4684A','#C48D6D','layer','#7C4730'],['#E8C95A','#F6E293','vein','#C39C28'],['#6A5475','#93799F','two','#E6D9EC'],['#B8B4AA','#D8D5CC','dots','#837E72']];
var N=K.length,P=[];
for(var i=0;i<N;i++)P.push(blob(i*77+13,20,16.5-(i%3)*1.2,.2));
function sym(i){var k=K[i],p=P[i],r=rnd(i*31+7),o='',j;
 if(k[2]==='band')o='<path d="M-24 '+f(3-i%4)+'C-10 -5 8 9 24 -2" stroke="'+k[3]+'" stroke-width="4.6" fill="none"/>';
 if(k[2]==='two')o='<path d="M-9 -22C-4 -8 -14 6 -7 22M1 -22C6 -6 -4 8 3 22" stroke="'+k[3]+'" stroke-width="2.4" fill="none"/>';
 if(k[2]==='vein')o='<path d="M-22 7C-8 -1 -2 4 6 -6S18 -12 24 -9M0 0C3 7 9 10 12 18" stroke="'+k[3]+'" stroke-width="1.7" fill="none"/>';
 if(k[2]==='layer')o='<path d="M-24 -6C-8 -10 8 -3 24 -7M-24 1C-8 -3 8 4 24 0M-24 8C-8 4 8 11 24 7" stroke="'+k[3]+'" stroke-width="2.3" opacity=".75" fill="none"/>';
 if(k[2]==='dots')for(j=0;j<16;j++)o+='<circle cx="'+f(r()*36-18)+'" cy="'+f(r()*28-14)+'" r="'+f(.6+r()*1.3)+'" fill="'+k[3]+'"/>';
 return '<symbol id="st'+i+'" viewBox="-26 -26 52 52" overflow="visible"><clipPath id="sc'+i+'"><path d="'+p+'"/></clipPath><path d="'+p+'" transform="translate(1.6 3.4)" fill="#6B4E22" opacity=".32"/><path d="'+p+'" fill="'+k[0]+'"/><g clip-path="url(#sc'+i+')"><path d="'+p+'" transform="translate(-3 -4.5) scale(.88)" fill="'+k[1]+'" opacity=".75"/>'+o+'<path d="M-13 -9C-9 -13 -2 -14 4 -12.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".5" fill="none"/></g></symbol>'}
function defs(){var s='';for(var i=0;i<N;i++)s+=sym(i);return '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'+s+'</defs></svg>'}
/* 数の形: 小石を置く場所 (となりとの間が 1) */
var H=.866;
function rows(a,h){var o=[];a.forEach(function(n,y){for(var x=0;x<n;x++)o.push([x-(n-1)/2,(y-(a.length-1)/2)*(h||H)])});return o}
var F={
1:[[0,0]],
2:[[-.56,0],[.56,0]],
3:rows([1,2]),
4:rows([2,2],1),
5:[[-.95,-.55],[-.95,.55],[.25,-1],[.25,0],[.25,1]],
6:rows([1,2,3]),
7:[[0,0]].concat([0,1,2,3,4,5].map(function(i){return [Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)]})),
8:[[-1.4,-.5],[.5,-.5],[-1.4,1.4],[.5,1.4],[-.45,-1.35],[1.45,-1.35],[-.45,.55],[1.45,.55]],
9:rows([3,3,3],1),
11:(function(){var o=[],i;for(i=0;i<6;i++)o.push([-2.5,i-2.5]);for(i=1;i<6;i++)o.push([i-2.5,2.5]);return o})(),
22:(function(){var o=[[0,0]],k,s,i;for(k=1;k<4;k++){var v=[];for(s=0;s<5;s++)v.push([Math.sin(s*1.2566)*k*.85,(1-Math.cos(s*1.2566))*k*.85]);for(s=1;s<4;s++)for(i=0;i<k;i++)o.push([v[s][0]+(v[s+1][0]-v[s][0])*i/k,v[s][1]+(v[s+1][1]-v[s][1])*i/k]);o.push(v[4])}return o.map(function(p){return [p[0],p[1]-2.2]})})(),
33:rows([3,4,5,6,7,8]),
10:rows([1,2,3,4])};
function box(p){var x=p.map(function(q){return q[0]}),y=p.map(function(q){return q[1]});return [Math.min.apply(0,x),Math.min.apply(0,y),Math.max.apply(0,x),Math.max.apply(0,y)]}
/* 形をひとつのSVGに。cls でまわりの大きさを決める */
function fig(n,o){o=o||{};var p=o.pts||F[n],b=box(p),u=46,m=30,x0=b[0]*u-m,y0=b[1]*u-m,w=(b[2]-b[0])*u+m*2,h=(b[3]-b[1])*u+m*2,s=(o.seed||n)*5,mn=o.min||0;
 if(w<mn){x0-=(mn-w)/2;w=mn}if(h<mn){y0-=(mn-h)/2;h=mn}
 return '<svg class="fig'+(o.cls?' '+o.cls:'')+'" viewBox="'+[x0,y0,w,h].map(f).join(' ')+'" '+(o.label?'role="img" aria-label="'+o.label+'"':'aria-hidden="true"')+'>'+(n===8&&!o.pts?'<path d="M-1.4 -.5H.5V1.4H-1.4ZM-.45 -1.35H1.45V.55H-.45ZM-1.4 -.5L-.45 -1.35M.5 -.5L1.45 -1.35M.5 1.4L1.45 .55M-1.4 1.4L-.45 .55" transform="scale('+u+')" fill="none" stroke="#A78552" stroke-width=".05" stroke-dasharray=".12 .1"/>':'')+p.map(function(q,i){var k=o.col?o.col(i):(i*5+s)%N;return use(k,q[0]*u,q[1]*u,1,(i*47+s*13)%50-25)}).join('')+'</svg>'}
function use(k,x,y,sc,ro){return '<use href="#st'+k+'" x="-26" y="-26" width="52" height="52" transform="translate('+f(x)+' '+f(y)+') rotate('+ro+') scale('+(sc||1)+')"/>'}
/* 砂に書く数字 (一筆) 60×94 */
var DG=['M30 6C8 6 5 30 5 47S10 88 30 88 55 64 55 47 52 6 30 6Z','M14 24 32 7V88','M8 25C10 9 24 5 34 6C50 8 56 23 48 39C40 55 18 71 7 87H56','M9 15C20 3 48 3 49 24C50 41 32 45 24 45C36 45 55 49 54 67C53 90 18 94 6 77','M40 88V7L5 63H57','M51 8H17L12 43C24 34 53 35 54 61C55 89 20 95 6 77','M46 7C22 19 6 41 6 63C6 95 54 95 54 64C54 39 18 37 8 59','M6 9H54C40 35 28 61 24 88','M30 45C8 39 8 7 30 7S52 39 30 45C2 53 2 88 30 88S58 53 30 45Z','M52 33C50 3 8 3 8 31C8 57 46 57 52 31C54 55 44 77 26 88'];
function sand(n,cls,x,y,s){var t=String(n),w=t.length*66-6,g=t.split('').map(function(c,i){return '<path d="'+DG[+c]+'" transform="translate('+i*66+' 0)" pathLength="1"/>'}).join('');
 var in3='<g class="sn1">'+g+'</g><g class="sn2">'+g+'</g><g class="sn3">'+g+'</g>';
 if(x!=null)return '<g class="snd" transform="translate('+x+' '+y+') scale('+s+')">'+in3+'</g>';
 return '<svg class="snd '+(cls||'')+'" viewBox="-9 -4 '+(w+18)+' 104" aria-hidden="true">'+in3+'</svg>'}
root.ST={defs:defs,fig:fig,F:F,use:use,sand:sand,N:N,P:P,K:K,DG:DG,rows:rows,box:box,blob:blob};
})(window);
