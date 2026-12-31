/* 36枚の風景。240×400。左右のはしで、稜線・丘・野・道の高さが必ずそろうので、どうならべてもつながる。 */
(function(){'use strict';
var W=240,H=400,ER=214,EH=252,EF=290,EP=334,EN=374;
var PAL={
D:{n:'夜明け',s1:'#5E74AE',s2:'#FBCBAA',g:'#FFE9C4',r:'#A98DB3',h:'#7C86A8',f:'#8FA98C',n1:'#3F5F66',p:'#FBE6C8',k:'#2C3A52',l:'#FFF4DE',t:'#5C8478',t2:'#7FA48C',a:'#E8674A',b:'#F6B93F',w:'#A9C4D6'},
M:{n:'朝',s1:'#7CC0D8',s2:'#FDF0C8',g:'#FFFBE6',r:'#9CC3C6',h:'#76AF93',f:'#AECB7E',n1:'#3E7A64',p:'#FFF3D6',k:'#24473F',l:'#FFFDF2',t:'#4E9472',t2:'#79B684',a:'#E8674A',b:'#F7C445',w:'#A7DAE0'},
N:{n:'昼',s1:'#3F9BD0',s2:'#DDF3EC',g:'#FFFFFF',r:'#7DB5CB',h:'#559C7B',f:'#97C362',n1:'#28705A',p:'#FFEFC9',k:'#1D3F4A',l:'#FFFFFF',t:'#3C8A66',t2:'#69AE6D',a:'#E5553C',b:'#FAC43A',w:'#74C6DB'},
E:{n:'夕方',s1:'#DE6148',s2:'#FFD98A',g:'#FFF3C4',r:'#C2625A',h:'#8E5767',f:'#CF9250',n1:'#54384C',p:'#FFE7B8',k:'#3B2438',l:'#FFF2D2',t:'#7A5A58',t2:'#B0774E',a:'#C93A2E',b:'#FFC04A',w:'#F2A77A'},
U:{n:'宵',s1:'#27376F',s2:'#E79AA0',g:'#FFE3C8',r:'#77619A',h:'#4B5288',f:'#54708A',n1:'#212D4E',p:'#F0D8CC',k:'#18213F',l:'#FFEBC9',t:'#3C5277',t2:'#5C7796',a:'#EE7A5C',b:'#FFC95C',w:'#8E93C0'},
K:{n:'夜',s1:'#0D1838',s2:'#3C629A',g:'#FFF6D8',r:'#304A80',h:'#22386A',f:'#2F5668',n1:'#0F1C3A',p:'#B9C8DA',k:'#0A1330',l:'#FFF3C6',t:'#24496A',t2:'#3B6A7E',a:'#F0765A',b:'#FFD15C',w:'#4C78AC'}};
var SNOW={f:'#E4ECF5',n1:'#B9CBE0',p:'#FFFFFF'};
function hx(a){return[parseInt(a.substr(1,2),16),parseInt(a.substr(3,2),16),parseInt(a.substr(5,2),16)]}
function mix(a,b,t){a=hx(a);b=hx(b);return'#'+a.map(function(v,i){return('0'+Math.round(v+(b[i]-v)*t).toString(16)).slice(-2)}).join('')}
var c=PAL.N,U='x',seed=1;
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function n1(v){return Math.round(v*10)/10}
function P(d,f,x){return'<path d="'+d+'" fill="'+(f||'none')+'"'+(x||'')+'/>'}
function S(d,s,w,x){return'<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(x||'')+'/>'}
function E(x,y,rx,ry,f,z){return'<ellipse cx="'+n1(x)+'" cy="'+n1(y)+'" rx="'+n1(rx)+'" ry="'+n1(ry)+'" fill="'+f+'"'+(z||'')+'/>'}
function O(x,y,r,f,z){return'<circle cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+n1(r)+'" fill="'+f+'"'+(z||'')+'/>'}
function R(x,y,w,h,f,r,z){return'<rect x="'+n1(x)+'" y="'+n1(y)+'" width="'+n1(w)+'" height="'+n1(h)+'" fill="'+f+'"'+(r?' rx="'+r+'"':'')+(z||'')+'/>'}
function G(x,y,s,b,rot){return'<g transform="translate('+n1(x)+' '+n1(y)+')'+(rot?' rotate('+rot+')':'')+(s!==1?' scale('+s+')':'')+'">'+b+'</g>'}
function cr(p,close){var d='',i,n=p.length;for(i=0;i<n-1;i++){var a=p[Math.max(0,i-1)],b=p[i],e=p[i+1],f=p[Math.min(n-1,i+2)];d+='C'+n1(b[0]+(e[0]-a[0])/6)+' '+n1(b[1]+(e[1]-a[1])/6)+' '+n1(e[0]-(f[0]-b[0])/6)+' '+n1(e[1]-(f[1]-b[1])/6)+' '+n1(e[0])+' '+n1(e[1])}return d}
function curve(y0,ys){var p=[[-60,y0],[0,y0]],n=ys.length;ys.forEach(function(y,i){p.push(Array.isArray(y)?y:[W*(i+1)/(n+1),y])});p.push([W,y0],[W+60,y0]);return'M-60 '+y0+cr(p)}
function land(y0,ys,f,x){return P(curve(y0,ys)+'V'+(H+10)+'H-60Z',f,x)}
function ribbon(pts,k){var p=[[-60,EP],[0,EP]].concat(pts,[[W,EP],[W+60,EP]]),s=[],i,t;for(i=0;i<p.length-1;i++){var a=p[Math.max(0,i-1)],b=p[i],e=p[i+1],f=p[Math.min(p.length-1,i+2)];for(t=0;t<1;t+=.125){var q=function(j){var m0=(e[j]-a[j])/2,m1=(f[j]-b[j])/2,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[j]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*e[j]+(t3-t2)*m1};s.push([q(0),q(1)])}}
 var A=[],B=[];s.forEach(function(v,i){var a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=Math.max(1.6,(v[1]-262)*.125)*(1+((k||1)-1)*Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,v[0]/W)))));var ux=-dy/l*w*1.25,uy=dx/l*w*.8;A.push(n1(v[0]+ux)+' '+n1(v[1]+uy));B.unshift(n1(v[0]-ux)+' '+n1(v[1]-uy))});return'M'+A.concat(B).join('L')+'Z'}
function branch(pts,w0,w1){var s=[],i;var d=[],e=[];for(i=0;i<pts.length;i++){var a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=w0+(w1-w0)*i/(pts.length-1);d.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w*.7]);e.unshift([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w*.7])}return P('M'+d[0].join(' ')+cr(d)+'L'+e[0].join(' ')+cr(e)+'Z',c.p)}
/* 部品 */
function inn(x,l,r,s){return s>1.5?x:Math.max(l*s+11,Math.min(229-r*s,x))}
function tree(x,y,s,o){o=o||{};x=inn(x,39,38,s);var a=o.a||c.t,b=o.b||c.t2,k=o.k||mix(c.k,c.a,.25);return G(x,y,s,P('M-5 2Q-3 -18 -4 -36L-14 -52L-11 -54L-2 -43L0 -60L4 -60L4 -42L13 -54L16 -51L5 -34Q4 -16 7 2Z',k)+E(-18,-62,21,18,a)+E(16,-60,22,19,a)+E(0,-84,25,22,a)+E(0,-64,24,18,a)+E(-8,-88,14,11,b)+E(-22,-66,11,9,b)+E(14,-66,12,9,b)+(o.f?[[-26,-58],[-8,-76],[10,-90],[24,-62],[2,-58],[-14,-94],[18,-76],[-4,-66]].map(function(q){return O(q[0],q[1],o.fr||3.2,o.f)}).join(''):''))}
function fir(x,y,s,o){o=o||{};x=inn(x,29,29,s);var a=o.a||c.t,b=o.b||c.t2,w=o.snow;return G(x,y,s,R(-3,-10,6,12,c.k)+P('M0 -92L17 -56H9L23 -32H13L29 -6H-29L-13 -32H-23L-9 -56H-17Z',a)+P('M0 -92L17 -56H9L23 -32H13L29 -6H4Q8 -50 0 -92Z',b,' opacity=".55"')+(w?P('M0 -92L10 -70Q4 -66 0 -70Q-5 -65 -10 -70Z',w)+P('M-17 -56Q-8 -50 0 -55Q9 -49 17 -56L9 -56L13 -48Q2 -43 -13 -48Z',w)+P('M-23 -32Q-10 -24 0 -30Q12 -24 23 -32L28 -22Q10 -16 -28 -22Z',w,' opacity=".9"'):''))}
function pop(x,y,s,a,b){return G(x,y,s,R(-2,-8,4,10,c.k)+P('M0 -96C14 -74 15 -28 7 -6H-7C-15 -28 -14 -74 0 -96Z',a||c.t)+P('M0 -96C5 -70 4 -28 -1 -6H-7C-15 -28 -14 -74 0 -96Z',b||c.t2,' opacity=".7"'))}
function bush(x,y,s,o){o=o||{};x=inn(x,32,32,s);return G(x,y,s,P('M-26 0Q-32 -14 -18 -17Q-12 -30 2 -24Q18 -30 20 -15Q32 -12 26 0Z',o.a||c.t)+E(-8,-16,9,6,o.b||c.t2)+E(11,-12,7,5,o.b||c.t2)+(o.f?[[-16,-8],[-6,-18],[5,-7],[14,-16],[20,-6],[-22,-3]].map(function(q){return O(q[0],q[1],2.8,o.f)}).join(''):''))}
function tuft(x,y,s,f){return G(x,y,s,P('M-9 1Q-8 -8 -12 -14Q-4 -9 -4 -1Q-3 -12 0 -21Q3 -12 3 -1Q6 -10 12 -15Q8 -7 9 1Z',f||c.n1))}
function flower(x,y,s,f,h,ce){return G(x,y,s,S('M0 0Q2 '+(-h/2)+' 0 '+(-h),mix(c.t,c.k,.2),1.8)+E(5,-h*.4,5,2,c.t,' transform="rotate(-28 5 '+(-h*.4)+')"')+[0,72,144,216,288].map(function(a){return'<ellipse cx="0" cy="'+(-h-4.6)+'" rx="3" ry="4.8" fill="'+f+'" transform="rotate('+a+' 0 '+(-h)+')"/>'}).join('')+O(0,-h,2.5,ce||c.b))}
function cloud(x,y,s,f,o){x=inn(x,50,50,s);return G(x,y,s,P('M-44 0Q-50 -13 -34 -15Q-30 -30 -12 -25Q0 -39 16 -26Q32 -30 34 -14Q50 -13 44 0Z',f||c.l,' opacity="'+(o||.85)+'"'))}
function stars(n,y1,y2,z){var s='';for(var i=0;i<n;i++){var x=6+rnd()*228,y=y1+rnd()*(y2-y1),r=.7+rnd()*1.1;s+=O(x,y,r,c.l,' opacity="'+n1(.55+rnd()*.45)+'"')}return s}
function star4(x,y,r,f){return P('M'+x+' '+(y-r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+r)+'Q'+x+' '+y+' '+(x-r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-r)+'Z',f||c.l)}
function sun(x,y,r,f){return O(x,y,r*2.1,c.g,' opacity=".18"')+O(x,y,r*1.5,c.g,' opacity=".28"')+O(x,y,r,f||c.g)}
function moon(x,y,r,rot){return glow(x,y,r*2,c.g,.06)+G(x,y,1,P('M0 '+(-r)+'A'+r+' '+r+' 0 1 1 0 '+r+'A'+n1(r*.78)+' '+n1(r*.98)+' 0 1 0 0 '+(-r)+'Z',c.g),rot||0)}
function bird(x,y,s,f,rot){return G(x,y,s,P('M0 2Q-7 -9 -20 -7Q-9 -3 -3 6Q0 9 3 6Q9 -3 20 -7Q7 -9 0 2Z',f||c.k),rot)}
function perch(x,y,s,f,b,flip){return'<g transform="translate('+x+' '+y+') scale('+(flip?-s:s)+' '+s+')">'+P('M-15 3L-25 8L-24 12L-10 8Q0 13 8 6Q14 0 12 -7Q11 -14 4 -14Q-3 -13 -4 -6Q-14 -4 -15 3Z',f||c.k)+P('M12 -9L19 -7L12 -5Z',b||c.b)+O(7,-9,1.3,c.l)+S('M-1 9V14M4 8V14',f||c.k,1.4)+'</g>'}
function house(x,y,s,o){o=o||{};var wl=o.w||c.l,rf=o.r||c.a,sh=mix(wl,c.k,.22),wi=o.win||c.b;return G(x,y,s,(o.ch?P('M12 -66H22V-44H12Z',mix(rf,c.k,.3)):'')+P('M-30 0V-34L0 -60L30 -34V0Z',wl)+P('M6 0V-55L30 -34V0Z',sh)+P('M-38 -30L0 -66L38 -30L33 -25L0 -56L-33 -25Z',rf)+R(-20,-28,14,14,wi,1)+S('M-13 -28V-14M-20 -21H-6',mix(rf,c.k,.35),1.4)+P('M9 0V-20Q15 -28 21 -20V0Z',mix(rf,c.k,.35))+O(18.5,-9,1.1,wi))}
function smoke(x,y,s,o){return G(x,y,s,S('M0 0C-8 -10 9 -17 1 -29C-7 -40 10 -47 4 -60',c.l,6,' opacity="'+(o||.6)+'"')+S('M1 -29C-7 -40 10 -47 4 -60C0 -68 8 -74 6 -80',c.l,9,' opacity="'+(o||.6)*.6+'"'))}
function person(x,y,s,o){o=o||{};var co=o.c||c.a,sk='#F3C9A5',hr=o.h||c.k,f=o.flip?-1:1;return'<g transform="translate('+x+' '+y+') scale('+s*f+' '+s+')">'+(o.sit?P('M-3 -2H13V3L16 14H11L8 4H-7Z',c.k)+P('M-8 3Q-9 -20 0 -24Q9 -20 7 1Z',co):S('M-3 -8V8M4 -8V8',c.k,4.4)+P('M-9 -4Q-8 -24 0 -27Q9 -24 10 -4Z',co))+(o.wave?S('M6 -22L15 -37',co,4.2)+O(16,-39,2.6,sk):'')+(o.arm?S('M5 -21L16 -14',co,4)+O(17,-13.5,2.4,sk):'')+O(o.up?-1.5:0,-33,6.4,sk)+P(o.up?'M-8.4 -31Q-9 -41 0 -40Q3 -40 4 -37Q-3 -36 -4 -29Q-6 -28 -8.4 -31Z':'M-6.6 -32Q-8 -41 1 -40.4Q8 -40 6.6 -33Q3 -37 -2 -36Q-4 -30 -6.6 -29Z',hr)+(o.hat?P('M-10 -37Q0 -41 10 -37L6 -39Q5 -46 0 -46Q-5 -46 -6 -39Z',o.hat):'')+'</g>'}
function lamp(x,y,s,h){return G(x,y,s,O(0,-h-6,22,c.b,' opacity=".2"')+O(0,-h-6,13,c.b,' opacity=".35"')+S('M0 0V'+(-h),c.k,3)+R(-5,-h-14,10,14,c.b,2)+P('M-7 '+(-h-13)+'L0 '+(-h-21)+'L7 '+(-h-13)+'Z',c.k)+R(-6,-h-1,12,2.6,c.k))}
function rock(x,y,s,a,b){return G(x,y,s,P('M-22 0Q-26 -14 -12 -20Q2 -26 14 -18Q26 -10 22 0Z',a||mix(c.r,c.k,.25))+P('M-14 -17Q0 -25 12 -17Q4 -12 -4 -14Q-10 -12 -14 -17Z',b||mix(c.r,c.l,.35)))}
function fence(x,y,n,s,f){var o='';for(var i=0;i<n;i++)o+=P('M'+(i*14-2.4)+' 2V-17L'+i*14+' -21L'+(i*14+2.4)+' -17V2Z',f);return G(x,y,s,S('M-7 -6H'+(n*14-7)+'M-7 -13H'+(n*14-7),f,2.2)+o)}
function water(d,f){return P(d,f||c.w)}
function fog(b){var i='fg'+(++uid);return'<filter id="'+i+'" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="9 5"/></filter><g filter="url(#'+i+')">'+b+'</g>'}
function mist(x,y,w,h,o){var s='';for(var k=0;k<5;k++)s+=E(x+(k%2?5:-4)*k,y,w*(1-k*.17),h*(1-k*.17),c.l,' opacity="'+(o||.2)+'"');return s}
function glow(x,y,r,f,o){var s='';for(var k=0;k<4;k++)s+=O(x,y,r*(1-k*.22),f||c.b,' opacity="'+(o||.1)+'"');return s}
function rip(x,y,w,o){return S('M'+x+' '+y+'q'+w/4+' -2.4 '+w/2+' 0t'+w/2+' 0',c.l,1.6,' opacity="'+(o||.6)+'"')}
function bench(x,y,s,f){f=f||mix(c.a,c.k,.35);return G(x,y,s,R(-24,-14,48,4.6,f,2)+R(-24,-27,48,4,f,2)+R(-24,-34,48,4,f,2)+S('M-19 -34V2M19 -34V2',c.k,2.8))}
function mottle(){var s='',i;for(i=0;i<16;i++){var x=rnd()*W,y=300+rnd()*66,w=5+rnd()*9;s+=S('M'+n1(x)+' '+n1(y)+'h'+n1(w),i%3?mix(c.f,c.l,.4):mix(c.f,c.k,.3),1.5,' opacity=".45"')}return s}
function edge(){return tuft(30+rnd()*30,378,.9)+tuft(196,380,.8)+tuft(150+rnd()*20,383,1.1)}
var Z=window.OA={W:W,H:H,PAL:PAL,SNOW:SNOW,mix:mix,EP:EP,sc:[],lib:{P:P,S:S,E:E,O:O,R:R,G:G,cr:cr,tree:tree,fir:fir,pop:pop,bush:bush,tuft:tuft,flower:flower,cloud:cloud,stars:stars,star4:star4,sun:sun,moon:moon,bird:bird,perch:perch,house:house,smoke:smoke,person:person,lamp:lamp,rock:rock,fence:fence,water:water,mist:mist,fog:fog,glow:glow,rip:rip,bench:bench,branch:branch,mix:mix,rnd:rnd,land:land,curve:curve,n1:n1}};
Z.use=function(t){c=PAL[t];seed=4242;return c};
/* 道のまん中の高さ */
Z.roadY=function(i,x){var s=Z.sc[i];if(s.noroad)return x<40||x>200?EP:EP-3+Math.sin((x-40)/160*Math.PI)*20;var p=[[-60,EP],[0,EP]].concat(s.road||[[80,340],[160,328]],[[W,EP],[W+60,EP]]),j=1;while(j<p.length-3&&x>p[j+1][0])j++;var a=p[j-1],b=p[j],e=p[j+1],f=p[j+2],t=Math.max(0,Math.min(1,(x-b[0])/(e[0]-b[0]))),m0=(e[1]-a[1])/2,m1=(f[1]-b[1])/2,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[1]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*e[1]+(t3-t2)*m1};
Z.pal=function(i){var s=Z.sc[i],p={},b=PAL[s.t],k;for(k in b)p[k]=b[k];for(k in s.pal||{})p[k]=s.pal[k];return p};
var uid=0;
/* i番のカードの中身。l,r=となりのカードの番号(なければ自分) */
Z.inner=function(i,l,r){var s=Z.sc[i],o=Z.pal(i),A=l==null?o:Z.pal(l),B=r==null?o:Z.pal(r),u='oa'+(++uid),df='';seed=7919*(i+3);c=o;
 function lg(id,k){var a=mix(o[k],A[k],.5),b=mix(o[k],B[k],.5);if(a===o[k]&&b===o[k])return o[k];df+='<linearGradient id="'+u+id+'" gradientUnits="userSpaceOnUse" x1="0" x2="240"><stop offset="0" stop-color="'+a+'"/><stop offset=".36" stop-color="'+o[k]+'"/><stop offset=".64" stop-color="'+o[k]+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';return'url(#'+u+id+')'}
 function sky(id,a,b){df+='<linearGradient id="'+u+id+'" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset=".62" stop-color="'+b+'"/></linearGradient>';return'url(#'+u+id+')'}
 var J=l!=null||r!=null;function gp(b){return b&&J?'<g mask="url(#'+u+'e)">'+b+'</g>':b||''}if(J)df+='<linearGradient id="'+u+'ef"><stop offset="0" stop-color="#'+(l==null?'fff':'000')+'"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#'+(r==null?'fff':'000')+'"/></linearGradient><mask id="'+u+'e" maskUnits="userSpaceOnUse" x="-5" y="-5" width="250" height="410"><rect width="240" height="410" fill="url(#'+u+'ef)"/></mask>';
 var rf=lg('r','r'),hf=lg('h','h'),ff=lg('f','f'),nf=lg('n','n1'),pf=lg('p','p'),x='';
 x+=R(0,0,W,H,sky('s',o.s1,o.s2));
 [[A,0],[B,1]].forEach(function(q){if(q[0].s1===o.s1&&q[0].s2===o.s2)return;var k=q[1];df+='<linearGradient id="'+u+'m'+k+'"><stop offset="'+(k?.55:0)+'" stop-color="'+(k?'#000':'#fff')+'"/><stop offset="'+(k?1:.45)+'" stop-color="'+(k?'#fff':'#000')+'"/></linearGradient><mask id="'+u+'k'+k+'" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="400"><rect width="240" height="400" fill="url(#'+u+'m'+k+')"/></mask>';x+=R(0,0,W,H,sky('q'+k,mix(o.s1,q[0].s1,.5),mix(o.s2,q[0].s2,.5)),0,' mask="url(#'+u+'k'+k+')"')});
 x+=gp(s.sky&&s.sky(c));x+=s.noridge?'':land(ER,s.ridge||[196,206,188],rf);x+=gp(s.mid&&s.mid(c));x+=land(EH,s.hill||[240,256,238],hf)+S(curve(EH,s.hill||[240,256,238]),mix(o.h,o.l,.45),1.6,' opacity=".55"');x+=gp(s.back&&s.back(c));
 x+=land(EF,s.field||[284,292,286],ff)+(s.noroad?"":mottle());x+=gp(s.under&&s.under(c));x+=s.noroad?P('M-1 326H40V342H-1ZM200 326H241V342H200Z',pf):P(ribbon(s.road||[[80,340],[160,328]],s.rk),pf);x+=gp(s.main&&s.main(c));x+=land(EN,s.near||[368,378,370],nf)+gp(s.noedge?'':edge());x+=gp(s.front&&s.front(c));
 return'<defs>'+df+'</defs>'+x};
Z.back=function(){var d='<rect width="240" height="400" fill="#1E3A56"/>';for(var y=0;y<5;y++)d+=S('M-20 '+(60+y*62)+'q35 -34 70 0t70 0t70 0t70 0','#2F5676',9)+S('M-20 '+(60+y*62)+'q35 -34 70 0t70 0t70 0t70 0','#4C7894',1.4);return d+P('M-10 334Q60 322 120 334T250 334V348Q180 336 120 348T-10 348Z','#F2C661')+O(120,150,40,'#F6E3B4')+O(120,150,33,'#1E3A56')+G(120,150,.62,P('M-32 34V-6Q0 -44 32 -6V34H18V0Q0 -20 -18 0V34Z','#F2C661')+P('M-8 34L-3 6H3L10 34Z','#F6E3B4'))};
Z.svg=function(i,o){o=o||{};return'<svg class="oa" viewBox="0 0 240 400" preserveAspectRatio="xMidYMid slice" '+(o.t?'role="img" aria-label="'+o.t+'"':'aria-hidden="true"')+' focusable="false">'+(i<0?Z.back():Z.inner(i,o.l,o.r))+'</svg>'};
/* 画面に出すときは、絵を画像にして使いまわす(動きが軽くなる) */
var bl={};Z.pic=function(i,o){o=o||{};var l=o.l==null?-1:o.l,r=o.r==null?-1:o.r,k=i+'_'+l+'_'+r;if(!bl[k]){bl[k]=URL.createObjectURL(new Blob([Z.svg(i,{l:o.l,r:o.r}).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="480" height="800" ')],{type:'image/svg+xml'}))}return'<img class="oa" src="'+bl[k]+'" alt="'+(o.t||'')+'" width="240" height="400" draggable="false" decoding="async">'};
/* 何枚もならべた1枚の絵 */
Z.pano=function(a,o){o=o||{};var g=o.gap||0,w=a.length*(W+g)-g;return'<svg xmlns="http://www.w3.org/2000/svg" class="pano" viewBox="0 0 '+w+' 400" '+(o.w?'width="'+o.w*w/400+'" height="'+o.w+'" ':'')+(o.t?'role="img" aria-label="'+o.t+'"':'aria-hidden="true"')+'>'+a.map(function(i,k){return'<svg x="'+k*(W+g)+'" width="240" height="400" viewBox="0 0 240 400">'+Z.inner(i,k?a[k-1]:null,k<a.length-1?a[k+1]:null)+'</svg>'}).join('')+'</svg>'};
})();
