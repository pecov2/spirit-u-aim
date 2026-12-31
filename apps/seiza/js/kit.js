/* 壺絵の部品。体は関節の位置から作る。点は星座ごとの平面の「度」(右=西、下=南)。 (c) Myon */
(function(){'use strict';
var T=Math.PI/180;
function v(a,b){return[b[0]-a[0],b[1]-a[1]]}function len(a){return Math.hypot(a[0],a[1])}function mix(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
function nrm(a){var l=len(a)||1;return[a[0]/l,a[1]/l]}
// なめらかな線(Catmull-Rom)。点の3つめが1なら角
function sm(p,closed,n){n=n||5;var N=p.length,o=[],i,k;if(N<3)return p.map(function(q){return[q[0],q[1]]});
 for(i=0;i<(closed?N:N-1);i++){var b=p[i],c=p[(i+1)%N],a=b[2]?b:(i||closed?p[(i-1+N)%N]:b),d=c[2]?c:(i+2<N||closed?p[(i+2)%N]:c);
  for(k=0;k<n;k++){var t=k/n,t2=t*t,t3=t2*t;o.push([.5*(2*b[0]+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(3*b[0]-a[0]-3*c[0]+d[0])*t3),.5*(2*b[1]+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(3*b[1]-a[1]-3*c[1]+d[1])*t3)])}}
 if(!closed)o.push([p[N-1][0],p[N-1][1]]);return o}
function K(s){this.s=s;this.o=[]}
var P=K.prototype;
// 0=土の色 1=黒 2=白 3=赤紫 4=かげの土
P.poly=function(p,c,o){o=o||{};var q=o.raw?p:sm(p,true,o.n);this.o.push(['p',c||0,o.w===undefined?.09*this.s:o.w,q]);return this};
P.line=function(p,w,c,o){o=o||{};this.o.push(['l',c===undefined?1:c,w*this.s,o.raw?p:sm(p,false,o.n)]);return this};
P.dot=function(x,y,r,c,w){var q=[],n=r>.13*this.s?28:10;for(var i=0;i<n;i++)q.push([x+r*Math.cos(i*360/n*T),y+r*Math.sin(i*360/n*T)]);this.o.push(['p',c||0,w||0,q]);return this};
P.ell=function(x,y,a,b,rot,c,w){var q=[],C=Math.cos((rot||0)*T),S=Math.sin((rot||0)*T);for(var i=0;i<28;i++){var u=a*Math.cos(i*360/28*T),t=b*Math.sin(i*360/28*T);q.push([x+u*C-t*S,y+u*S+t*C])}this.o.push(['p',c||0,w===undefined?.09*this.s:w,q]);return this};
// 絵の型を置く: f(k) が単位の大きさでかく。up=上の向き、dir=1で右向き
P.put=function(at,up,dir,sc,f){var k=new K(1),u=nrm(up),r=[-u[1]*dir,u[0]*dir],s=this;f(k);k.o.forEach(function(e){s.o.push([e[0],e[1],e[2]*sc,e[3].map(function(p){return[at[0]+(p[0]*r[0]-p[1]*u[0])*sc,at[1]+(p[0]*r[1]-p[1]*u[1])*sc]})])});return this};
// 太さの変わる管。cap=端の丸み
function off(p,w){var N=p.length,L=[],R=[],i;for(i=0;i<N;i++){var a=p[Math.max(0,i-1)],b=p[Math.min(N-1,i+1)],d=nrm(v(a,b)),x=-d[1]*w[i],y=d[0]*w[i];L.push([p[i][0]+x,p[i][1]+y]);R.push([p[i][0]-x,p[i][1]-y])}return[L,R]}
function widths(w,n,m){var o=[];for(var i=0;i<m;i++){var t=i/(m-1)*(w.length-1),k=Math.min(w.length-2,Math.floor(t)),f=t-k;f=f*f*(3-2*f);o.push(w[k]+(w[k+1]-w[k])*f)}return o}
P.tube=function(p,w,c,o){o=o||{};var q=o.raw?p:sm(p,false,o.n||6),W=widths(w,p.length,q.length),e=off(q,W),a=nrm(v(q[1],q[0])),b=nrm(v(q[q.length-2],q[q.length-1])),A=o.c0===undefined?.7:o.c0,B=o.c1===undefined?.7:o.c1,r=[],i,m=q.length-1;
 function arc(c,d,w,k,s){if(k<=0)return;for(var j=1;j<6;j++){var t=(j/6*180-90)*T*s,x=Math.cos(t)*k,y=Math.sin(t);r.push([c[0]+(d[0]*x-d[1]*y)*w,c[1]+(d[1]*x+d[0]*y)*w])}}
 for(i=0;i<=m;i++)r.push(e[0][i]);arc(q[m],b,W[m],B,-1);for(i=m;i>=0;i--)r.push(e[1][i]);arc(q[0],a,W[0],A,-1);
 this.o.push(['p',c||0,o.w===undefined?.09*this.s:o.w,r]);return{q:q,W:W,L:e[0],R:e[1]}};
// 二つの骨の手足。ふくらみつき
P.limb=function(a,b,c,w,col,o){var p=[a,mix(a,b,.4),b,mix(b,c,.35),c];return this.tube(p,[w[0],w[1],w[2],w[3],w[4]],col||0,o||{c0:.5,c1:.4})};
P.weld=function(n){var a=this.o.slice(-n).filter(function(e){return e[0]==='p'});for(var i=0;i<a.length;i++)this.o.push(['p',a[i][1],0,a[i][3]]);return this};
/* ---- 人 ---- */
function face(k,o){var y=o.skin||0;
 k.poly([[-.05,-.5],[.2,-.45],[.32,-.3],[.36,-.13],[.4,-.02],[.49,.09,1],[.4,.125],[.425,.17],[.385,.2],[.415,.245],[.37,.285],[.4,.36],[.33,.455],[.2,.47],[.02,.4],[-.06,.5],[-.28,.45],[-.36,.15],[-.43,-.08],[-.34,-.36]],y,{w:.03,n:4});
 k.line([[.2,-.07],[.29,-.1],[.36,-.06]],.028);k.line([[.2,-.07],[.28,-.03],[.36,-.05]],.02);k.dot(.29,-.065,.032,1);k.line([[.17,-.17],[.28,-.21],[.38,-.17]],.028);k.line([[.4,.2],[.3,.2]],.022);
 var h=o.hair||'short';
 if(h==='short')k.poly([[.27,-.36],[.12,-.24],[.04,-.12],[.02,.06],[-.1,.1],[-.2,.24],[-.33,.12],[-.38,-.08],[-.3,-.33],[-.05,-.45],[.17,-.42]],1,{w:0});
 if(h==='curl'){k.poly([[.27,-.36],[.12,-.24],[.05,-.1],[.02,.08],[-.1,.12],[-.18,.3],[-.33,.2],[-.38,-.08],[-.3,-.33],[-.05,-.45],[.17,-.42]],1,{w:0});[[.27,-.34],[.18,-.27],[.1,-.19],[.05,-.08],[.02,.05]].forEach(function(p){k.dot(p[0],p[1],.045,1);k.dot(p[0],p[1],.018,y)})}
 if(h==='bun'||h==='long'||h==='veil'){k.poly([[.27,-.36],[.14,-.22],[.05,-.1],[.03,.05],[-.12,.12],[-.24,.2],[-.36,.1],[-.38,-.08],[-.3,-.33],[-.05,-.45],[.17,-.42]],1,{w:0});}
 if(h==='bun'){k.poly([[-.26,-.02],[-.42,-.14],[-.62,-.08],[-.66,.12],[-.5,.24],[-.32,.18]],y,{w:.03});k.poly([[-.32,.02],[-.43,-.07],[-.57,-.03],[-.6,.1],[-.49,.18],[-.36,.13]],1,{w:0})}
 if(h==='long'){k.poly([[-.2,.1],[-.38,.1],[-.5,.4],[-.56,.8],[-.44,1.02],[-.3,.8],[-.22,.5],[-.1,.3]],1,{w:0});k.line([[-.3,.2],[-.4,.5],[-.44,.9]],.02,y);k.line([[-.2,.3],[-.32,.55],[-.36,.86]],.02,y)}
 if(h==='veil'){k.poly([[.3,-.42],[.05,-.56],[-.28,-.47],[-.48,-.14],[-.56,.3],[-.74,.9],[-.42,1.0],[-.2,.66],[-.12,.3],[-.02,-.05],[.12,-.26]],y,{w:.03});k.line([[.16,-.46],[-.1,-.46],[-.32,-.2],[-.42,.3],[-.56,.9]],.022);k.line([[-.05,-.32],[-.24,0],[-.32,.4],[-.42,.86]],.022)}
 if(o.beard){k.poly([[.02,.06],[.14,.16],[.28,.15],[.37,.13],[.33,.22],[.4,.27],[.44,.42],[.36,.62],[.2,.6],[.06,.42],[-.02,.22]],1,{w:0});k.line([[.4,.2],[.31,.205]],.03,3)}
 if(h!=='veil'){k.ell(-.02,.05,.05,.075,-10,y,.02);}
 if(o.band)k.line([[.3,-.3],[.05,-.31],[-.2,-.22],[-.38,-.06]],.055,o.band);
 if(o.wreath){for(var i=0;i<6;i++){var a=i/5,x=.32-.7*a,z=-.34+.1*Math.sin(a*3)*0+.3*a*a;k.poly([[x,z,1],[x-.1,z-.12],[x-.16,z-.02,1],[x-.07,z+.03]],2,{w:0})}}
 if(o.crown){k.poly([[.33,-.32,1],[.36,-.68,1],[.2,-.52,1],[.08,-.78,1],[-.06,-.56,1],[-.24,-.76,1],[-.28,-.5,1],[-.46,-.56,1],[-.4,-.16,1],[-.05,-.4]],o.crown===1?2:o.crown,{w:.03});k.line([[.32,-.36],[-.03,-.45],[-.38,-.24]],.025)}
 if(o.tiara){k.poly([[.34,-.28,1],[.3,-.6],[.02,-1.02],[-.2,-1.0],[-.3,-.7],[-.45,-.2],[-.5,.4,1],[-.34,.36,1],[-.24,0],[-.02,-.3]],3,{w:.03});k.line([[.33,-.34],[.02,-.42],[-.34,-.2]],.05,2);k.dot(.05,-.72,.04,2);k.dot(-.14,-.62,.04,2);k.dot(-.1,-.84,.04,2)}
 if(o.cap){k.poly([[.42,-.26,1],[.3,-.42],[.2,-.68],[-.1,-.72],[-.36,-.46],[-.42,-.1],[-.56,-.02,1],[-.3,-.08],[.05,-.26]],3,{w:.03});k.poly([[-.12,-.5],[-.3,-.86],[-.7,-.98,1],[-.6,-.76],[-.72,-.66,1],[-.5,-.56],[-.5,-.4,1],[-.3,-.36]],2,{w:.03});k.line([[-.2,-.54],[-.62,-.9]],.02);k.line([[-.24,-.46],[-.62,-.68]],.02)}
 if(o.lion){k.poly([[.3,-.24,1],[.52,-.3],[.5,-.46],[.32,-.58],[.2,-.72],[.08,-.8],[0,-.68],[-.2,-.7],[-.46,-.5],[-.58,-.1],[-.56,.5],[-.4,1.0],[-.16,.9],[-.1,.5],[-.02,.3],[-.06,0],[.06,-.2]],4,{w:.03});k.dot(.24,-.5,.035,1);k.poly([[.3,-.28,1],[.34,-.18,1],[.38,-.28,1],[.43,-.19,1],[.47,-.3,1]],2,{w:0});for(var j=0;j<6;j++)k.line([[-.12-.04*j,-.6+.14*j],[-.26-.04*j,-.46+.17*j]],.022)}
 if(o.phry){k.poly([[.34,-.3,1],[.28,-.58],[.06,-.78],[.1,-.98],[-.06,-1.04],[-.3,-.8],[-.44,-.4],[-.5,.3,1],[-.32,.36,1],[-.2,0],[.02,-.26]],3,{w:.03})}}
P.head=function(at,up,dir,sc,o){return this.put(at,up,dir,sc,function(k){face(k,o||{})})};
P.hand=function(h,from,sz,col){var d=nrm(v(from,h)),n=[-d[1],d[0]];var q=function(a,b){return[h[0]+d[0]*a*sz+n[0]*b*sz,h[1]+d[1]*a*sz+n[1]*b*sz]};return this.poly([q(-.3,-.32),q(.4,-.42),q(1,-.3),q(1.15,0),q(.95,.28),q(.4,.36),q(.45,.7),q(.2,.72),q(-.1,.42),q(-.3,.3)],col||0,{n:3})};
P.foot=function(a,kn,sz,dir,col){var d=nrm(v(kn,a)),n=[-d[1]*-dir,d[0]*-dir];var q=function(x,y){return[a[0]+n[0]*x*sz+d[0]*y*sz,a[1]+n[1]*x*sz+d[1]*y*sz]};this.poly([q(-.34,-.5),q(.36,-.5),q(.55,.05),q(1.2,.35),q(1.75,.5),q(1.8,.74),q(.6,.8),q(-.35,.78),q(-.5,.4)],col||0,{n:3});this.line([q(1.4,.5),q(1.7,.56)],.02);return this};
/* 布: 中心の線と幅。ひだつき */
P.cloth=function(p,w,c,o){o=o||{};var N=o.folds===undefined?5:o.folds,q=sm(p,false,8),W=widths(w,p.length,q.length),e=off(q,W),i,j,s=this.s,m=q.length-1,pl=e[0].slice(),z=o.hem===undefined?7:o.hem;
 if(z)for(j=1;j<z*2;j++){var t=j/(z*2),a=mix(e[0][m],e[1][m],t),d=nrm(v(q[m-1],q[m]));pl.push([a[0]+d[0]*W[m]*(j%2?.1:-.04),a[1]+d[1]*W[m]*(j%2?.1:-.04),1])}
 pl=pl.concat(e[1].slice().reverse());this.o.push(['p',c||0,.09*s,pl]);var lc=o.lc===undefined?1:o.lc;
 for(j=1;j<=N;j++){var f=j/(N+1),l=[],st=Math.floor(m*(o.from||0)+(j%2)*m*.06);for(i=st;i<=m;i++){var g=f+.03*Math.sin(i*.5+j*2);l.push(mix(e[0][i],e[1][i],g))}if(l.length>1)this.o.push(['l',lc,.055*s,l])}
 if(o.band){var b=[],b2=[],k0=Math.max(1,m-1);for(j=0;j<=6;j++){b.push(mix(mix(e[0][k0],e[0][m],.2),mix(e[1][k0],e[1][m],.2),j/6))}this.o.push(['l',o.band===1?1:o.band,.2*s,b])}
 return{q:q,L:e[0],R:e[1],W:W}};
/* 人の体。j=関節, o=よそおい。hs=頭の高さ */
P.human=function(j,o){o=o||{};var S0=mix(j.shL,j.shR,.5),D0=v(S0,j.hd),L0=len(D0),h=o.hs;if(!o.keep&&L0>h*.98){h=Math.min(h*1.16,L0*.94);var z=Math.min(L0,h*1.0)/L0;j.hd=[S0[0]+D0[0]*z,S0[1]+D0[1]*z];j.nk=[S0[0]+D0[0]*z*.45,S0[1]+D0[1]*z*.45]}var s=h*.24,f=o.f||{},col=o.col||0,m=o.thin||1,A=this,dress=o.dress,up=v(j.nk,j.hd),D=o.dir||1,hc=mix(j.hipL,j.hipR,.5),sc=mix(j.shL,j.shR,.5);
 var aw=[s*1.0*m,s*.98*m,s*.68*m,s*.7*m,s*.42*m],lw=[s*1.55*m,s*1.5*m,s*.95*m,s*1.08*m,s*.5*m];
 function arm(x,c){var S=j['sh'+x],E=j['el'+x],H=j['ha'+x];if(!E)return;A.limb(S,E,H,aw,c);A.hand(H,E,s*.95,c)}
 function leg(x,c){var S=j['hip'+x],E=j['kn'+x],H=j['ft'+x];if(!E)return;A.limb(S,E,H,lw,c);A.foot(H,E,s*1.05,(o.fdir&&o.fdir[x])||D,c);var a=mix(E,H,.25),b=mix(E,H,.75);A.line([a,b],.04);if(!dress){A.line([mix(S,E,.55),mix(S,E,.9)],.04)}}
 if(o.back)o.back(A);
 if(o.farArm)arm(o.farArm,4);
 if(!dress){leg(o.near==='L'?'R':'L',o.shade?4:0);leg(o.near==='L'?'L':'R',0)}else{['L','R'].forEach(function(x){if(j['ft'+x])A.foot(j['ft'+x],j['kn'+x]||hc,s*1.05,(o.fdir&&o.fdir[x])||D,0)})}
 // くび
 A.tube([mix(sc,j.nk,.0),j.nk,mix(j.nk,j.hd,.55)],[s*1.0,s*.74,s*.7],0,{c0:0,c1:0});
 // 胴
 var d=nrm(v(sc,hc)),L=len(v(sc,hc)),wL=mix(mix(j.shL,j.hipL,.62),hc,.16),wR=mix(mix(j.shR,j.hipR,.62),hc,.16),sl=nrm(v(j.shR,j.shL));
 function ex(p,a,b){return[p[0]+sl[0]*a*s+d[0]*b*s,p[1]+sl[1]*a*s+d[1]*b*s]}
 A.poly([ex(sc,0,-1.0),ex(j.shL,.2,-.62),ex(j.shL,.62,.2),ex(j.shL,.2,2),wL,ex(j.hipL,.8,-.1),ex(j.hipL,.3,1.4),ex(hc,0,1.7),ex(j.hipR,-.3,1.4),ex(j.hipR,-.8,-.1),wR,ex(j.shR,-.2,2),ex(j.shR,-.62,.2),ex(j.shR,-.2,-.62)],0,{n:4});A.weld(2);
 if(!dress&&!o.tunic){var c1=mix(sc,hc,.36);A.line([ex(j.shL,-.3,1.5),ex(c1,.9,.25),c1,ex(c1,-.9,.25),ex(j.shR,.3,1.5)],.055);A.line([mix(sc,hc,.1),mix(sc,hc,.86)],.045);A.line([ex(mix(sc,hc,.58),1.0,0),ex(mix(sc,hc,.6),-1.0,0)],.035);A.line([ex(j.hipL,.2,-.4),ex(hc,0,1.1),ex(j.hipR,-.2,-.4)],.05);A.dot(mix(sc,hc,.76)[0],mix(sc,hc,.76)[1],.045*A.s,1)}
 if(dress){var r=A.cloth(dress.p,dress.w,dress.c||0,{folds:dress.n||6,band:dress.band===undefined?1:dress.band,from:.12,lc:dress.lc});if(dress.belt!==0){var i=Math.round((r.q.length-1)*(dress.belt||.3));A.line([r.L[i],r.R[i]],.24,3)}A.line([ex(j.shL,-.2,.1),ex(sc,0,1.1),ex(j.shR,.2,.1)],.06);if(dress.dots)for(i=2;i<r.q.length-2;i+=2)A.dot(r.q[i][0]+(i%4?1:-1)*r.W[i]*.42,r.q[i][1],.07*A.s,dress.dots)}
 if(o.tunic){var t=o.tunic===true?{}:o.tunic,kL=mix(j.hipL,j.knL,t.l||.62),kR=mix(j.hipR,j.knR,t.l||.62),e1=mix(kL,kR,.5);var q=A.cloth([mix(sc,hc,.02),mix(sc,hc,.55),hc,e1],[len(v(j.shL,j.shR))*.5,len(v(j.shL,j.shR))*.42,len(v(j.hipL,j.hipR))*.5+s*1.1,len(v(kL,kR))*.5+s*2],t.c||0,{folds:6,hem:6,band:t.band===undefined?1:t.band,lc:t.lc});var i2=Math.round((q.q.length-1)*.5);A.line([q.L[i2],q.R[i2]],.22,t.belt||3)}
 if(o.mid)o.mid(A);
 ['L','R'].forEach(function(x){if(o.farArm!==x)arm(x,0)});
 A.head(j.hd,up,D,h,f);
 if(o.front)o.front(A);return this};
/* ---- けものの頭(右向き、付け根が原点の左) ---- */
var H={
lion:function(k){k.poly([[-.1,-.52],[.12,-.5],[.22,-.36],[.1,-.3],[-.1,.5],[-.3,.62],[-.52,.5],[-.66,.2],[-.68,-.14],[-.54,-.42],[-.34,-.56]],4,{w:.03});for(var i=0;i<11;i++){var a=(100+i*20)*T,b=a+.12;k.line([[-.22+.24*Math.cos(a),.0+.3*Math.sin(a)],[-.24+.42*Math.cos(b),.02+.5*Math.sin(b)]],.03)}
 k.poly([[-.2,-.3],[.0,-.36],[.16,-.3],[.3,-.16],[.46,-.1],[.56,.0],[.54,.1],[.4,.14],[.5,.2,1],[.42,.3],[.2,.32],[.02,.26],[-.16,.16],[-.26,-.06]],0,{w:.03});k.poly([[-.16,-.26],[-.24,-.44],[-.1,-.5],[.02,-.34]],0,{w:.03});k.line([[.08,-.12],[.18,-.15],[.24,-.1]],.03);k.dot(.17,-.11,.03,1);k.poly([[.46,-.1],[.56,-.02],[.5,.04]],1,{w:0});k.line([[.5,.12],[.34,.14],[.24,.1]],.035);k.poly([[.42,.13,1],[.44,.2,1],[.47,.13,1]],2,{w:0});k.line([[.36,.04],[.24,.02]],.018);k.line([[.36,.08],[.24,.07]],.018)},
bear:function(k){k.ell(-.06,-.43,.11,.12,0,4,.028);k.ell(-.3,-.36,.13,.14,-20,0,.032);k.ell(-.3,-.355,.055,.065,-20,4,0);k.poly([[-.56,-.16],[-.44,-.32],[-.18,-.38],[.04,-.32],[.16,-.16],[.36,-.13],[.5,-.06],[.52,.06],[.42,.16],[.2,.2],[.06,.26],[-.1,.38],[-.3,.44],[-.52,.34]],0,{w:.034});k.poly([[.2,-.1],[.38,-.11],[.5,-.04],[.5,.07],[.4,.14],[.22,.16],[.14,.04]],4,{w:0});k.poly([[.42,-.13],[.54,-.08],[.52,.02],[.42,-.02]],1,{w:0});k.line([[.46,.06],[.3,.1],[.16,.07]],.028);k.dot(.06,-.13,.036,1);k.line([[-.02,-.2],[.12,-.2]],.024);[[-.36,.0],[-.26,.16],[-.4,.2],[-.16,.04],[-.24,-.12],[-.08,.2]].forEach(function(p){k.line([[p[0],p[1]],[p[0]-.05,p[1]+.09]],.022)})},
cub:function(k){k.ell(.0,-.4,.1,.11,0,4,.026);k.ell(-.22,-.35,.12,.13,-16,0,.03);k.ell(-.22,-.345,.05,.06,-16,4,0);k.poly([[-.44,-.18],[-.3,-.32],[-.06,-.36],[.1,-.26],[.2,-.1],[.36,-.06],[.42,.04],[.36,.14],[.2,.2],[.04,.28],[-.14,.36],[-.36,.3],[-.46,.1]],0,{w:.032});k.poly([[.32,-.09],[.43,-.03],[.4,.05],[.31,.0]],1,{w:0});k.line([[.36,.08],[.22,.12],[.12,.07]],.026);k.dot(.08,-.1,.034,1);k.line([[.0,-.17],[.13,-.16]],.022);k.line([[.1,.14],[.18,.17]],.018)},
dog:function(k){k.poly([[-.4,-.2],[-.18,-.36],[.04,-.34],[.18,-.2],[.48,-.1],[.58,0],[.54,.08],[.36,.1],[.46,.18],[.3,.22],[.1,.2],[-.1,.28],[-.36,.36]],0,{w:.03});k.poly([[-.02,-.32],[-.2,-.52],[-.42,-.58,1],[-.38,-.36],[-.22,-.2]],0,{w:.03});k.line([[-.08,-.34],[-.32,-.5]],.02);k.dot(.12,-.12,.032,1);k.line([[.06,-.17],[.17,-.18]],.022);k.dot(.55,-.03,.045,1);k.line([[.46,.09],[.3,.08],[.18,.04]],.03)},
wolf:function(k){k.poly([[-.44,-.24],[-.2,-.36],[.02,-.34],[.18,-.2],[.46,-.12],[.58,-.02],[.52,.05],[.3,.08],[.44,.22],[.26,.26],[.08,.2],[-.1,.32],[-.4,.42]],0,{w:.03});k.poly([[-.06,-.32],[-.08,-.62,1],[-.26,-.36]],0,{w:.03});k.poly([[-.2,-.32],[-.28,-.6,1],[-.38,-.3]],4,{w:.03});k.dot(.12,-.13,.032,1);k.dot(.55,-.05,.04,1);k.poly([[.3,.08,1],[.33,.15,1],[.36,.07,1],[.41,.13,1],[.44,.06,1]],2,{w:0});k.line([[-.2,.1],[-.34,.3]],.025);k.line([[-.08,.12],[-.18,.3]],.025)},
fox:function(k){k.poly([[-.36,-.18],[-.14,-.32],[.06,-.28],[.2,-.12],[.56,.06],[.54,.12],[.3,.14],[.08,.2],[-.12,.3],[-.34,.3]],0,{w:.03});k.poly([[0,-.28],[-.04,-.64,1],[-.24,-.3]],0,{w:.03});k.poly([[-.14,-.28],[-.24,-.58,1],[-.36,-.22]],4,{w:.03});k.poly([[.04,.14],[.3,.12],[.16,.2],[-.06,.28]],2,{w:0});k.dot(.14,-.07,.03,1);k.dot(.55,.07,.035,1)},
lynx:function(k){k.poly([[-.36,-.24],[-.1,-.34],[.14,-.3],[.28,-.12],[.4,-.02],[.38,.1],[.22,.2],[.2,.34],[.02,.26],[-.1,.4],[-.36,.36]],0,{w:.03});k.poly([[.06,-.3],[.02,-.6],[-.02,-.8,1],[-.1,-.6],[-.16,-.3]],0,{w:.03});k.poly([[-.12,-.3],[-.24,-.56],[-.32,-.74,1],[-.34,-.5],[-.34,-.24]],4,{w:.03});k.dot(.16,-.1,.035,1);k.poly([[.32,-.08],[.41,-.02],[.34,.02]],1,{w:0});k.line([[.36,.08],[.26,.1],[.18,.06]],.025);[[-.1,-.1],[-.2,.02],[-.06,.08]].forEach(function(p){k.dot(p[0],p[1],.03,1)})},
horse:function(k){k.poly([[-.34,-.3],[-.16,-.42],[.0,-.36],[.14,-.2],[.4,.04],[.52,.2],[.48,.32],[.34,.36],[.22,.24],[.06,.16],[-.08,.2],[-.3,.36],[-.5,.2]],0,{w:.03});k.poly([[-.1,-.38],[-.08,-.62,1],[-.22,-.4]],0,{w:.03});k.dot(.06,-.12,.035,1);k.line([[-.0,-.17],[.12,-.15]],.022);k.dot(.45,.2,.025,1);k.line([[.46,.31],[.36,.27]],.025);k.line([[-.06,.18],[-.12,.04],[-.06,-.08]],.025)},
bull:function(k){k.poly([[-.4,-.36],[-.12,-.42],[.1,-.34],[.24,-.12],[.42,.16],[.48,.32],[.4,.44],[.24,.44],[.1,.3],[-.1,.26],[-.36,.4],[-.56,.2]],0,{w:.03});k.poly([[-.16,-.3],[-.42,-.36],[-.5,-.22],[-.3,-.16]],0,{w:.03});k.dot(.1,-.1,.04,1);k.line([[.02,-.18],[.16,-.16]],.028);k.dot(.42,.3,.03,1);k.line([[.42,.42],[.3,.36]],.028);[[-.04,-.4],[.04,-.36],[.1,-.3],[-.1,-.36],[0,-.3]].forEach(function(p){k.dot(p[0],p[1],.04,1);k.dot(p[0],p[1],.016,0)})},
ram:function(k){k.poly([[-.3,-.28],[-.08,-.36],[.1,-.3],[.26,-.08],[.42,.12],[.42,.24],[.28,.3],[.08,.22],[-.12,.24],[-.34,.3]],0,{w:.03});k.dot(.14,-.1,.032,1);k.dot(.38,.14,.022,1);k.line([[.4,.23],[.28,.2]],.024);var q=[],i;for(i=0;i<=22;i++){var a=(-70-i*25)*T,r=.34-.011*i;q.push([-.12+r*Math.cos(a)*-1*-1*.9,-.02+r*Math.sin(a)])}k.tube(q,[.1,.09,.05,.02],2,{raw:1,w:.03,c0:.2,c1:.6});for(i=1;i<18;i+=2){a=(-70-i*25)*T;r=.34-.011*i;k.line([[-.12+(r-.06)*Math.cos(a)*.9,-.02+(r-.06)*Math.sin(a)],[-.12+(r+.06)*Math.cos(a)*.9,-.02+(r+.06)*Math.sin(a)]],.018)}},
goat:function(k){k.poly([[-.3,-.26],[-.08,-.34],[.08,-.28],[.24,-.08],[.44,.12],[.42,.24],[.28,.26],[.2,.26],[.16,.5,1],[.08,.28],[-.1,.24],[-.34,.3]],0,{w:.03});k.tube([[.0,-.3],[-.1,-.62],[-.36,-.84],[-.62,-.8]],[.07,.06,.045,.015],2,{w:.03});k.tube([[-.1,-.3],[-.24,-.56],[-.46,-.7],[-.66,-.62]],[.06,.05,.035,.012],2,{w:.03});k.poly([[-.14,-.2],[-.4,-.22],[-.42,-.1],[-.2,-.08]],0,{w:.03});k.dot(.12,-.11,.03,1);k.dot(.4,.13,.022,1);k.line([[.4,.22],[.28,.2]],.022)},
hare:function(k){k.poly([[-.3,-.2],[-.06,-.3],[.16,-.22],[.34,-.02],[.36,.1],[.2,.18],[-.04,.2],[-.3,.24]],0,{w:.03});k.poly([[-.0,-.26],[-.12,-.66],[-.34,-1.0],[-.42,-.86],[-.32,-.5],[-.18,-.22]],0,{w:.03});k.poly([[-.12,-.24],[-.34,-.56],[-.64,-.78],[-.66,-.62],[-.46,-.38],[-.26,-.16]],4,{w:.03});k.line([[-.1,-.36],[-.32,-.84]],.02);k.dot(.12,-.06,.04,1);k.dot(.34,.0,.025,1);k.line([[.22,.06],[.0,.12]],.014);k.line([[.24,.08],[.06,.17]],.014)},
giraffe:function(k){k.poly([[-.24,-.24],[-.02,-.3],[.14,-.2],[.44,.08],[.44,.2],[.3,.24],[.06,.16],[-.16,.24],[-.32,.16]],0,{w:.03});k.line([[-.04,-.28],[-.06,-.5]],.05,0);k.dot(-.06,-.52,.045,1);k.line([[-.14,-.26],[-.18,-.46]],.05,0);k.dot(-.18,-.48,.045,1);k.poly([[-.16,-.2],[-.4,-.26],[-.34,-.1]],0,{w:.03});k.dot(.08,-.08,.035,1);k.dot(.4,.1,.02,1);k.line([[.42,.18],[.3,.17]],.022)},
ketos:function(k){k.poly([[-.6,-.24],[-.3,-.4],[-.06,-.38],[.1,-.24],[.34,-.22],[.56,-.34],[.66,-.24],[.52,-.08],[.2,.02],[.5,.12],[.56,.24],[.36,.3],[.04,.28],[-.2,.36],[-.54,.4]],0,{w:.025});k.poly([[-.16,-.36],[-.2,-.62],[-.34,-.76,1],[-.4,-.5],[-.42,-.3]],0,{w:.025});for(var i=0;i<5;i++){k.poly([[.18+i*.075,-.02-i*.02,1],[.215+i*.075,.05-i*.02,1],[.25+i*.075,-.04-i*.022,1]],2,{w:0});k.poly([[.18+i*.07,.06+i*.016,1],[.21+i*.07,-.0+i*.016,1],[.245+i*.07,.07+i*.018,1]],2,{w:0})}k.dot(.0,-.2,.06,2,.02);k.dot(.015,-.2,.028,1);k.line([[-.1,-.28],[.04,-.32],[.12,-.24]],.035);k.poly([[-.36,.3],[-.5,.56,1],[-.26,.44],[-.22,.62,1],[-.1,.36]],3,{w:.02});[[.4,-.24],[.5,-.27],[.6,-.27]].forEach(function(p){k.dot(p[0],p[1],.014,1)})},
snake:function(k){k.poly([[-.4,-.16],[-.1,-.24],[.14,-.2],[.4,-.08],[.5,.0],[.42,.06],[.16,.05],[.36,.14],[.2,.2],[-.1,.2],[-.4,.18]],0,{w:.03});k.dot(.12,-.1,.045,2,.02);k.dot(.13,-.1,.022,1);k.line([[.4,.08],[.62,.12],[.76,.06]],.025,3);k.line([[.62,.12],[.76,.18]],.025,3)},
drakon:function(k){H.snake(k);k.poly([[.2,.18],[.24,.46,1],[.1,.34],[.02,.5,1],[-.04,.2]],3,{w:.02});k.poly([[-.04,-.2],[-.16,-.44,1],[-.2,-.26],[-.36,-.42,1],[-.34,-.16]],3,{w:.02})},
lizard:function(k){k.poly([[-.4,-.16],[-.06,-.24],[.24,-.14],[.46,.0],[.24,.12],[-.06,.2],[-.4,.16]],0,{w:.03});k.dot(.12,-.1,.045,1);k.line([[.44,.02],[.2,.06]],.02)},
cham:function(k){k.poly([[-.4,-.2],[-.28,-.5,1],[-.06,-.38],[.16,-.2],[.46,-.02],[.44,.08],[.2,.14],[-.1,.24],[-.4,.26]],0,{w:.03});k.dot(.1,-.1,.1,2,.025);k.dot(.13,-.1,.035,1);k.line([[.44,.04],[.16,.06]],.022);k.line([[-.3,-.3],[-.1,-.16]],.02)}};
P.beastHead=function(kind,at,face,sc,up){ // face=鼻の向き。up=1で上が反時計まわり側
 var f=nrm(face),u=up===-1?[-f[1],f[0]]:[f[1],-f[0]];return this.put(at,u,(-u[1]*f[0]+u[0]*f[1])>0?1:-1,sc,H[kind])};
/* 四つ足。body=胸→腰の線と幅 */
P.beast=function(o){var A=this,s=A.s,lw=o.lw;function leg(l,c){var n=l.length,w=l.w||lw;var ws=n===3?[w*1.7,w*1.25,w*.8,w*.6,w*.5]:[w*1.8,w*1.2,w*.7,w*.62,w*.5];if(n===3)A.limb(l[0],l[1],l[2],ws,c);else A.tube(l,[w*1.8,w*1.05,w*.62,w*.5],c);var e=l[n-1],d=nrm(v(l[n-2],e)),r=o.paw||0;if(r){var D=o.dir,q=[e[0]+(o.pv?o.pv[0]:D*1)*w*.7,e[1]+(o.pv?o.pv[1]:0)*w*.7];A.ell(q[0],q[1],w*1.15,w*.68,Math.atan2(o.pv?o.pv[1]:0,o.pv?o.pv[0]:D)/T,c)}else{var n2=[-d[1],d[0]];A.poly([[e[0]-n2[0]*w*.5,e[1]-n2[1]*w*.5,1],[e[0]+n2[0]*w*.5,e[1]+n2[1]*w*.5,1],[e[0]+n2[0]*w*.75+d[0]*w*.9,e[1]+n2[1]*w*.75+d[1]*w*.9,1],[e[0]-n2[0]*w*.6+d[0]*w*.9,e[1]-n2[1]*w*.6+d[1]*w*.9,1]],1,{w:0,raw:1})}}
 (o.far||[]).forEach(function(l){leg(l,4)});
 var B0=o.body,bw=o.bw,sg=0;(o.near||[]).forEach(function(l){var c=v(B0[0],B0[B0.length-1]),q=v(l[0],l[l.length-1]);sg+=c[0]*q[1]-c[1]*q[0]});sg=sg>0?1:-1;
 function ext(i,k,w){var e=B0[i],g=nrm(v(B0[k],e)),c=nrm(v(B0[0],B0[B0.length-1])),dn=[-c[1]*sg,c[0]*sg];return[e[0]+g[0]*w*.62+dn[0]*w*.16,e[1]+g[1]*w*.62+dn[1]*w*.16]}
 var bp=B0.slice(),wp=bw.slice(),nb=B0.length-1;if(!o.cut0){bp.unshift(ext(0,1,bw[0]));wp.unshift(bw[0]*.68)}if(!o.cut){bp.push(ext(nb,nb-1,bw[bw.length-1]));wp.push(bw[bw.length-1]*.64)}
 if(o.tail)o.tail=[mix(o.tail[0],B0[nb],.45)].concat(o.tail);
 if(o.tail)A.tube(o.tail,o.tailw||[lw*.7,lw*.5,lw*.3],o.tailc===undefined?0:o.tailc,{c0:0});
 if(o.mid0)o.mid0(A);
 if(o.neck){A.tube(o.neck,o.neckw,0,{c0:.4,c1:.2})}var b=A.tube(bp,wp,0,{c0:o.cut0?0:.7,c1:o.cut?0:.66});if(o.neck)A.weld(2);
 (o.near||[]).forEach(function(l){leg(l,0);});
 var r=o.body[0],t=o.body[o.body.length-1],d=nrm(v(r,t));
 if(o.ribs!==0){var m=b.q.length;for(var i=0;i<4;i++){var k=Math.round(m*(.4+i*.07)),p=b.q[Math.min(k,m-1)],w=b.W[Math.min(k,m-1)],L=b.L[Math.min(k,m-1)],R=b.R[Math.min(k,m-1)];A.line([mix(L,R,.3),mix(mix(L,R,.52),b.q[Math.min(k+3,m-1)],.35),mix(L,R,.78)],.045)}}
 if(o.after)o.after(A,b);
 if(o.head)A.beastHead(o.head,o.hp,o.hf,o.hs,o.hu);return b};
/* 毛: 線にそって短い毛を立てる。side=1 で進む向きの左 */
P.fur=function(p,l,n,side,c){var q=sm(p,false,8),m=q.length-1;for(var i=0;i<n;i++){var a=Math.round((i+.5)/n*m),e=q[a],d=nrm(v(q[Math.max(0,a-1)],q[Math.min(m,a+1)])),h=[d[1]*side,-d[0]*side],w=l*.5;this.poly([[e[0]-d[0]*w-h[0]*l*.3,e[1]-d[1]*w-h[1]*l*.3,1],[e[0]-d[0]*l*.55+h[0]*l*.62,e[1]-d[1]*l*.55+h[1]*l*.62,1],[e[0]+d[0]*w-h[0]*l*.3,e[1]+d[1]*w-h[1]*l*.3,1]],c||0,{w:0,raw:1})}return this};
P.claws=function(e,d,w){for(var i=-1;i<2;i++){var n=[-d[1],d[0]];this.line([[e[0]+n[0]*i*w*.5+d[0]*w*.6,e[1]+n[1]*i*w*.5+d[1]*w*.6],[e[0]+n[0]*i*w*.62+d[0]*w*1.5,e[1]+n[1]*i*w*.62+d[1]*w*1.5]],.07,2)}return this};
/* 鳥のつばさ: 付け根→ひじ→先。羽を後ろのふちに並べる */
P.wing=function(r,e,t,L,o){o=o||{};var A=this,n=o.n||9,q=sm([r,e,t],false,10),m=q.length-1,side=o.side||1,i,c=o.c||0,f=[];
 for(i=0;i<n;i++){var a=i/(n-1),k=Math.round((.12+.88*a)*m),p=q[k],d=nrm(v(q[Math.max(0,k-1)],q[Math.min(m,k+1)])),z=[-d[1]*side,d[0]*side],g=nrm([z[0]*(1-a*.75)+d[0]*(.15+a*.95),z[1]*(1-a*.75)+d[1]*(.15+a*.95)]),l=L*(.72+.34*Math.sin(a*2.6))*(o.k||1),w=len(v(r,t))/n*.74,h=[-g[1],g[0]];f.push([p,g,h,l,w])}
 for(i=n-1;i>=0;i--){var x=f[i],p2=x[0],g2=x[1],h2=x[2],l2=x[3],w2=x[4];A.poly([[p2[0]-h2[0]*w2,p2[1]-h2[1]*w2],[p2[0]+g2[0]*l2*.8-h2[0]*w2*.8,p2[1]+g2[1]*l2*.8-h2[1]*w2*.8],[p2[0]+g2[0]*l2,p2[1]+g2[1]*l2],[p2[0]+g2[0]*l2*.8+h2[0]*w2*.8,p2[1]+g2[1]*l2*.8+h2[1]*w2*.8],[p2[0]+h2[0]*w2,p2[1]+h2[1]*w2]],o.fc&&i%2?o.fc:c,{n:3});A.line([[p2[0]+g2[0]*l2*.25,p2[1]+g2[1]*l2*.25],[p2[0]+g2[0]*l2*.86,p2[1]+g2[1]*l2*.86]],.04)}
 var mid=q.map(function(p,i){var d=nrm(v(q[Math.max(0,i-1)],q[Math.min(m,i+1)]));return[p[0]-d[1]*side*L*.16*(1-i/m*.5),p[1]+d[0]*side*L*.16*(1-i/m*.5)]});A.tube(mid,[L*.24,L*.24,L*.17,L*.07],o.bc===undefined?c:o.bc,{raw:1});
 for(i=2;i<m-1;i+=2)A.dot(mid[i][0],mid[i][1],.055*A.s,1);return this};
P.fan=function(at,dir,L,W,n,o){o=o||{};var A=this,b=Math.atan2(dir[1],dir[0]);for(var j=0;j<n;j++){var i=j%2?n-1-(j-1)/2:j/2,a=b+(n>1?(i/(n-1)-.5):0)*W*T,g=[Math.cos(a),Math.sin(a)],h=[-g[1],g[0]],w=L*(o.fw||.13);A.poly([[at[0]-h[0]*w*.5,at[1]-h[1]*w*.5],[at[0]+g[0]*L*.8-h[0]*w,at[1]+g[1]*L*.8-h[1]*w],[at[0]+g[0]*L,at[1]+g[1]*L],[at[0]+g[0]*L*.8+h[0]*w,at[1]+g[1]*L*.8+h[1]*w],[at[0]+h[0]*w*.5,at[1]+h[1]*w*.5]],o.c||0,{n:3});A.line([[at[0]+g[0]*L*.3,at[1]+g[1]*L*.3],[at[0]+g[0]*L*.88,at[1]+g[1]*L*.88]],.04);if(o.eye){var e=[at[0]+g[0]*L*.84,at[1]+g[1]*L*.84];A.dot(e[0],e[1],w*.6,3);A.dot(e[0],e[1],w*.28,2)}}return this};
var BK={hook:[[.2,-.14],[.42,-.1],[.6,.04],[.58,.2,1],[.44,.1],[.24,.12]],strt:[[.2,-.1],[.8,.02,1],[.2,.12]],shrt:[[.2,-.1],[.5,.04,1],[.2,.12]],swan:[[.2,-.12],[.5,-.02],[.66,.08],[.6,.14],[.2,.14]],big:[[.16,-.26],[.6,-.32],[1.1,-.16],[1.4,.14,1],[.9,.12],[.18,.2]],crow:[[.2,-.14],[.55,-.08],[.78,.08,1],[.5,.1],[.2,.14]]};
P.birdHead=function(at,face,sc,kind,up,o){o=o||{};var f=nrm(face),u=up===-1?[-f[1],f[0]]:[f[1],-f[0]];return this.put(at,u,(-u[1]*f[0]+u[0]*f[1])>0?1:-1,sc,function(k){if(o.crest)for(var i=0;i<o.crest;i++){var a=(-100-i*22)*T;k.line([[-.02,-.18],[.0+.62*Math.cos(a),-.1+.62*Math.sin(a)]],.035,0);k.dot(.0+.64*Math.cos(a),-.1+.64*Math.sin(a),.06,3)}k.poly(BK[kind],o.bc===undefined?2:o.bc,{w:.03});k.line([[.2,.01],[(kind==='big'?1.2:.46),.05]],.02);k.poly([[-.3,-.1],[-.1,-.28],[.14,-.24],[.28,-.06],[.24,.12],[.06,.24],[-.2,.24],[-.36,.1]],o.c||0,{w:.03});k.dot(.08,-.06,.06,2,.02);k.dot(.09,-.06,.03,1)})};
/* 魚。path=頭→尾 */
P.fish=function(p,w,o){o=o||{};var A=this,s=A.s,q=sm(p,false,8),m=q.length-1,e=q[m],d=nrm(v(q[m-2],e)),n=[-d[1],d[0]],t=o.tail||w[1]*1.3,c=o.c||0;
 A.poly([[e[0]-d[0]*t*.3,e[1]-d[1]*t*.3],[e[0]+d[0]*t*.9+n[0]*t,e[1]+d[1]*t*.9+n[1]*t,1],[e[0]+d[0]*t*.5,e[1]+d[1]*t*.5],[e[0]+d[0]*t*.9-n[0]*t,e[1]+d[1]*t*.9-n[1]*t,1]],c,{n:4});for(var i=-2;i<3;i++)A.line([[e[0]+d[0]*t*.05,e[1]+d[1]*t*.05],[e[0]+d[0]*t*.62+n[0]*t*.34*i,e[1]+d[1]*t*.62+n[1]*t*.34*i]],.035);
 (o.fins||[]).forEach(function(f){var k=Math.round(f[0]*m),a=q[k],b=q[Math.min(m,k+Math.round(f[2]*m))],g=nrm(v(q[Math.max(0,k-1)],q[Math.min(m,k+1)])),z=[-g[1]*f[1],g[0]*f[1]],l=f[3],ex=f[4]||.8;A.poly([[a[0]+z[0]*w[1]*.5,a[1]+z[1]*w[1]*.5],[a[0]+z[0]*(w[1]*.8+l)+g[0]*l*ex,a[1]+z[1]*(w[1]*.8+l)+g[1]*l*ex,1],[b[0]+z[0]*w[1]*.5,b[1]+z[1]*w[1]*.5]],f[5]||c,{n:4});for(var y=1;y<4;y++)A.line([mix([a[0]+z[0]*w[1]*.8,a[1]+z[1]*w[1]*.8],[b[0]+z[0]*w[1]*.7,b[1]+z[1]*w[1]*.7],y/4),mix([a[0]+z[0]*(w[1]*.8+l)+g[0]*l*ex,a[1]+z[1]*(w[1]*.8+l)+g[1]*l*ex],[b[0]+z[0]*w[1]*.7,b[1]+z[1]*w[1]*.7],y/5)],.035)});
 var b=A.tube(p,w,c,{c0:o.nose===undefined?.9:o.nose,c1:0});
 if(!o.dol){for(var x=.3;x<.9;x+=.09){var k=Math.round(x*m*(b.q.length-1)/m),L=b.L[k],R=b.R[k];A.line([mix(L,R,.12),mix(mix(L,R,.5),b.q[Math.min(b.q.length-1,k+2)],.9),mix(L,R,.88)],.035)}var g1=Math.round(.2*(b.q.length-1));A.line([mix(b.L[g1],b.R[g1],.08),b.q[Math.min(b.q.length-1,g1+2)],mix(b.L[g1],b.R[g1],.92)],.07)}
 var ek=Math.round(.09*(b.q.length-1)),ep=mix(b.L[ek],b.R[ek],o.es||.32);if(o.eye!==0)A.dot(ep[0],ep[1],w[0]*.24+w[1]*.08,2,.04*s);if(o.eye!==0)A.dot(ep[0],ep[1],w[0]*.1+w[1]*.035,1);if(o.mouth!==0){var f0=b.q[0],g0=nrm(v(b.q[1],b.q[0]));A.line([[f0[0]+g0[0]*w[0]*.7,f0[1]+g0[1]*w[0]*.7],mix(b.q[ek],b.R[ek],.3)],.05)}return b};
/* へび。path=頭のつけ根→尾 */
P.snake=function(p,w,o){o=o||{};var A=this,b=A.tube(p,w,o.c||0,{c0:0,c1:1,n:8}),q=b.q,m=q.length,i,st=o.step||2;for(i=1;i<m-2;i+=st){if((i/st|0)%2)A.o.push(['l',1,.05*A.s,sm([mix(b.L[i],b.R[i],.08),mix(q[i],q[Math.min(m-1,i+1)],.8),mix(b.L[i],b.R[i],.92)],false,3)]);else A.dot(q[i][0],q[i][1],b.W[i]*.26,o.dc||3)}
 A.beastHead(o.head||'snake',o.hp||[p[0][0]+(p[0][0]-q[1][0])*.6,p[0][1]+(p[0][1]-q[1][1])*.6],o.hf||[p[0][0]-q[2][0],p[0][1]-q[2][1]],o.hs||w[0]*3.4,o.hu);return b};
window.KIT={K:K,sm:sm,mix:mix,v:v,nrm:nrm,len:len,H:H};
})();
