/* 福笑いの紙の部品を描く。どれも創作の線画。ここの関数は SVG の文字列を返す(原点が部品のまん中)。
   右側(見る人の右)の形で描き、左は裏返して使う */
(function(){
'use strict';
var K='#1E1713',P='#FFFDF6',R='#C8281C',N=0;
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function f(n){return Math.round(n*10)/10}
function pt(a){return a.map(function(p,i){return(i?'L':'M')+f(p[0])+' '+f(p[1])}).join('')}
// 点をなめらかに結ぶ(Catmull-Rom)
function sm(a,close){var n=a.length,d='M'+f(a[0][0])+' '+f(a[0][1]);for(var i=0;i<(close?n:n-1);i++){var g=function(j){return close?a[(j+n)%n]:a[Math.max(0,Math.min(n-1,j))]},p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);d+='C'+f(p1[0]+(p2[0]-p0[0])/6)+' '+f(p1[1]+(p2[1]-p0[1])/6)+' '+f(p2[0]-(p3[0]-p1[0])/6)+' '+f(p2[1]-(p3[1]-p1[1])/6)+' '+f(p2[0])+' '+f(p2[1])}return d+(close?'Z':'')}
// 筆の線: 点の列に太さをつける w(t)
function br(a,w){var L=[],Q=[],n=a.length;for(var i=0;i<n;i++){var p=a[Math.max(0,i-1)],q=a[Math.min(n-1,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,t=i/(n-1),h=w(t)/2;L.push([a[i][0]-dy/l*h,a[i][1]+dx/l*h]);Q.unshift([a[i][0]+dy/l*h,a[i][1]-dx/l*h])}return sm(L.concat(Q),true)}
function cb(p0,p1,p2,p3,n){var o=[];n=n||14;for(var i=0;i<=n;i++){var t=i/n,u=1-t;o.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]])}return o}
function rot(a,d){var r=d*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return a.map(function(p){return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]})}
function ink(d,o,c){return'<path d="'+d+'" fill="'+(c||K)+'"'+(o?' opacity="'+o+'"':'')+'/>'}
function ln(d,w,c,o){return'<path d="'+d+'" fill="none" stroke="'+(c||K)+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(o?' opacity="'+o+'"':'')+'/>'}
function wrap(h,body,bare){if(bare)return body;return'<path d="'+h+'" transform="translate(2.5 5)" fill="#2A0D06" stroke="#2A0D06" stroke-width="15" stroke-linejoin="round" opacity=".26"/><path d="'+h+'" fill="'+P+'" stroke="'+P+'" stroke-width="15" stroke-linejoin="round"/>'+body}
/* 眉 L長さ A弧 T外の上がり w太さ[頭,中,尾] d濃さ s散り g切れ目 c渦 u頭が立つ k色 */
function brow(o,bare){var L=o.L,A=o.A||0,w=o.w,r=rng(o.seed||7),pk=o.pk||.58,n=22,a=[],i,t;
 for(i=0;i<=n;i++){t=i/n;var y=t<pk?1-Math.pow(1-t/pk,2):1-Math.pow((t-pk)/(1-pk),2);a.push([(t-.5)*L,-A*y+(o.dr||0)*Math.pow(Math.max(0,(t-.6)/.4),2)])}
 a=rot(a,-(o.T||0));var my=a.reduce(function(s,p){return s+p[1]},0)/a.length;a=a.map(function(p){return[p[0],p[1]-my]});
 var W=function(t){return t<.35?w[0]+(w[1]-w[0])*t/.35:w[1]+(w[2]-w[1])*Math.pow((t-.35)/.65,1.25)},Wt=function(t){return Math.max(1.5,W(t)*Math.min(1,.55+t*4))*(o.sq||t<.86?1:Math.max(.12,(1-t)/.14))};
 var k=o.k||K,b='',hull=br(a,function(t){return Wt(t)+(o.s||0)*Math.max(0,t-.4)*12+3}),d=o.d==null?1:o.d,H='',H2='';
 if(!o.g)b+=ink(br(a,function(t){return Wt(t)*.86}),d>=1?.92:Math.max(.12,d*.62),k);
 else{var c=Math.round(n*o.g);b+=ink(br(a.slice(0,c),function(t){return Wt(t*o.g)*.86*(1-.4*Math.pow(t,6))}),d*.7,k)+ink(br(a.slice(c+3),function(t){return Wt(o.g+.12+t*(1-o.g-.12))*.86}),d*.7,k)}
 var m=Math.round(L*(.34+.5*Math.min(1,d)));
 for(i=0;i<m;i++){t=(i+.5)/m;if(o.g&&t>o.g-.02&&t<o.g+.12)continue;var j=t*n,q=Math.floor(j),e=j-q,p0=a[q],p1=a[Math.min(n,q+1)],x=p0[0]+(p1[0]-p0[0])*e,y0=p0[1]+(p1[1]-p0[1])*e,an=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]),v=(r()-.5),h=Wt(t),up=-(1-t)*(1-t)*(o.u?1.25:.75)*(v<.1?1:.3)+v*(.5+(o.s||0)*1.5*t),l=(h*.75+7)*(.7+r()*.6)*(o.s?1+t*.35:1),sx=x-Math.sin(an)*v*h*.9,sy=y0+Math.cos(an)*v*h*.9;
  var s='M'+f(sx)+' '+f(sy)+'q'+f(Math.cos(an+up)*l*.55)+' '+f(Math.sin(an+up)*l*.55)+' '+f(Math.cos(an+up*.45)*l)+' '+f(Math.sin(an+up*.45)*l);if(i%3)H+=s;else H2+=s}
 b+=ln(H,o.rough?3:2,k,d<.6?.75:.95)+ln(H2,o.rough?2:1.2,k,.8);
 if(o.c){for(i=0;i<o.c;i++){t=(i+.5)/o.c;var z=a[Math.round(t*n)],R0=W(t)*.62,sp=[];for(var u=0;u<=16;u++){var g=u/16*Math.PI*3.2;sp.push([z[0]+Math.cos(g)*R0*(1-u/19),z[1]+Math.sin(g)*R0*(1-u/19)])}b+=ln(sm(sp),2.6,P)+ln(sm(sp),1,k,.5)}}
 return wrap(hull,b,bare)}
/* 目 W幅 H開き T外の上がり p山の位置 lo下の深さ r黒目 k黒目の色 dy黒目の上下 up上の線 dn下の線 lid太さ tail目尻 */
function eye(o,bare){var W=o.W,H=o.H,p=o.p==null?.5:o.p,lo=o.lo==null?.45:o.lo,T=o.T||0,h=H*(1-lo),l=H*lo,x=W/2,id='e'+(++N);
 var c1=x*(1.15-(o.rd||0)*.25),U=cb([-x,0],[-x+W*.22*(1-p)*2*c1/x,-h*1.36],[x-W*.22*p*2*c1/x,-h*1.36],[x,0],18),D=cb([-x,0],[-x+W*.24,l*1.36],[x-W*.24,l*1.36],[x,0],18);
 if(o.tri)U=cb([-x,0],[-x*.2,-h*1.9],[x*.3,-h*1.2],[x,0],18);
 U=rot(U,-T);D=rot(D,-T);var sh=sm(U.concat(D.slice(1,-1).reverse()),true),hull,r=o.r,k=o.k||'#221914',cy=(l-h)*.5*.62+(o.dy||0),cx=(o.dx||0);
 var b='<clipPath id="'+id+'"><path d="'+sh+'"/></clipPath><path d="'+sh+'" fill="'+(o.wh||'#fff')+'"/><g clip-path="url(#'+id+')">';
 if(o.rx)b+='<ellipse cx="'+f(cx)+'" cy="'+f(cy)+'" rx="'+f(r*.62)+'" ry="'+f(r*1.05)+'" fill="'+k+'"/>';
 else b+='<circle cx="'+f(cx)+'" cy="'+f(cy)+'" r="'+f(r)+'" fill="'+k+'"/>'+(o.k?'<circle cx="'+f(cx)+'" cy="'+f(cy)+'" r="'+f(r-1)+'" fill="none" stroke="'+K+'" stroke-width="2.4"/><circle cx="'+f(cx)+'" cy="'+f(cy)+'" r="'+f(r*.46)+'" fill="'+K+'"/>':'');
 b+='<circle cx="'+f(cx-r*.34)+'" cy="'+f(cy-r*.36)+'" r="'+f(Math.max(1.6,r*(o.sh||.24)))+'" fill="#fff"/>';
 b+='<path d="'+sm(U.map(function(q){return[q[0],q[1]+4]}))+'" fill="none" stroke="#5a4636" stroke-width="7" opacity=".2"/></g>';
 var li=o.lid||7,tl=o.tail||0,e=U[U.length-1],e1=U[U.length-3],dx=e[0]-e1[0],dy=e[1]-e1[1],le=Math.hypot(dx,dy)||1,V=U.slice();
 if(tl){var tu=o.tu==null?.35:o.tu;for(var i=1;i<=3;i++)V.push([e[0]+(dx/le*(1-tu)+tu*.9)*tl*i/3,e[1]+(dy/le*(1-tu)*.6-tu*.45)*tl*i/3])}
 b+=ink(br(V,function(t){return li*(.32+1.05*Math.pow(Math.sin(Math.PI*Math.min(1,t*.86+.1)),.8))*(t>.93?.5:1)}));
 b+=ink(br(D,function(t){return(o.dl||2.4)*(.5+.8*t)}),.85);
 for(i=1;i<=(o.up||0);i++){var g=U.map(function(q,j){var t=j/(U.length-1);return[q[0]*(1+.04*i)+(o.ext||0)*Math.pow(t,3)*(.5+i*.25),q[1]-(5+6.5*i)*(.72+.28*Math.sin(Math.PI*t))]}).slice(2,o.ext?19:18);b+=ink(br(g,function(t){return 2.5*(.35+Math.sin(Math.PI*t))}),.8)}
 for(i=1;i<=(o.dn||0);i++){g=D.map(function(q){return[q[0]*.9,q[1]+4.5+6*i]}).slice(4,17);b+=ink(br(g,function(t){return 2.1*(.3+Math.sin(Math.PI*t))}),.6)}
 if(o.la)b+=ln(D.filter(function(q,j){return j>10&&j<18&&j%2}).map(function(q){return'M'+f(q[0])+' '+f(q[1])+'l'+4+' '+6}).join(''),1.8);
 var ux=6+7*(o.up||0),dx2=4+6*(o.dn||0);hull=sm(V.map(function(q){return[q[0],q[1]-ux]}).concat(D.slice(1,-1).reverse().map(function(q){return[q[0],q[1]+dx2]})),true);
 return wrap(hull,b,bare)}
/* 鼻 L長さ r根もと m中ほど t先の幅 h先の丸み w小鼻の張り(片側) wh小鼻の高さ n穴 pt先のとがり bone骨 hook垂れ bump中の山 bend曲がり */
function nose(o,bare){var L=o.L,y0=-L*.62,y1=L*.38,r=o.r/2,m=o.m/2,t=o.t/2,h=o.h,w=o.w||0,wh=o.wh||h*.9,pt0=o.pt||0,hk=o.hook||0,b='',yt=y1-h,be=o.bend||0;
 var X=t+w,wy=y1-wh*.55-hk*.2,ye=wy-wh*.55,sd=function(s){return cb([s*(r+7),y0],[s*(r*.62),y0+L*.16],[s*m*.92,y0+L*.42],[s*(m+(t-m)*.55),ye],12).map(function(q,i){return[q[0]+be*Math.sin(i/12*Math.PI*3)*7+(o.bump?s*o.bump*Math.sin(Math.min(1,i/12)*Math.PI)*.6:0),q[1]]})};
 var sl=sd(-1),sr=sd(1),tip=[[-t*.92,wy+wh*.2],[-t*.7*(1-pt0*.35),y1-h*.16],[-t*.34*(1-pt0*.45),y1+hk*.7],[0,y1+hk*1.05+pt0*5],[t*.34*(1-pt0*.45),y1+hk*.7],[t*.7*(1-pt0*.35),y1-h*.16],[t*.92,wy+wh*.2]];
 var all=[0,3,6,9,12].map(function(i){return sl[i]}).concat([[-X*.96-1,wy-wh*.3],[-X-4,wy+wh*.12],[-X*.86-2,wy+wh*.55]]).concat(tip.slice(1,-1)).concat([[X*.86+2,wy+wh*.55],[X+4,wy+wh*.12],[X*.96+1,wy-wh*.3]]).concat([12,9,6,3,0].map(function(i){return sr[i]}));
 var hull=sm(all,true);
 var gi='g'+(++N);b+='<linearGradient id="'+gi+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8E3CE" stop-opacity="0"/><stop offset=".45" stop-color="#F6DCC2" stop-opacity=".85"/><stop offset="1" stop-color="#F6D9BE"/></linearGradient><path d="'+hull+'" fill="url(#'+gi+')"/><path d="'+sm(cb([m*.1,y0+L*.12],[m*.5,y0+L*.3],[m*.55,y0+L*.5],[t*.4,yt],8).concat(cb([t*.05,yt+2],[m*.2,y0+L*.5],[m*.1,y0+L*.3],[m*.0,y0+L*.14],8)),true)+'" fill="#EFC9AB" opacity=".45"/><ellipse cx="0" cy="'+f(yt+h*.5)+'" rx="'+f(t*.66)+'" ry="'+f(h*.44)+'" fill="#EFB79A" opacity=".6"/><ellipse cx="'+f(-t*.18)+'" cy="'+f(yt+h*.3)+'" rx="'+f(t*.2)+'" ry="'+f(h*.13)+'" fill="#fff" opacity=".9"/>';
 var bw=o.bl==null?3.4:o.bl;
 b+=ink(br(sl,function(q){return bw*(.35+.95*Math.sin(Math.PI*Math.min(1,q*.8+.16)))}),.95)+ink(br(sr.slice(5),function(q){return bw*.6*(.2+.85*Math.sin(Math.PI*Math.min(1,q*.8+.16)))}),.8);
 if(o.bone)b+=ln('M'+f(-m*.2)+' '+f(y0+L*.2)+'q'+f(m*.35)+' '+f(L*.18)+' '+f(m*.1)+' '+f(L*.42),2,'#8A6A52',.8)+ln('M'+f(m*.35)+' '+f(y0+L*.22)+'q'+f(m*.2)+' '+f(L*.16)+' 0 '+f(L*.34),1.6,'#8A6A52',.6);
 [-1,1].forEach(function(s){if(w>0||wh){var a=cb([s*(X*.9-2),wy-wh*.5],[s*(X+7),wy-wh*.3],[s*(X+7),wy+wh*.62],[s*(X*.78-2),wy+wh*.5],12);b+=ink(br(a,function(q){return(o.wl||3.8)*(.3+Math.sin(Math.PI*q))}))}
  if(o.n){var nx=s*(t*.5+w*.3),ny=wy+wh*.5,nw=(4+o.n*5.5),nh=(1.6+o.n*3.6)*(o.nv||1);b+='<ellipse cx="'+f(nx)+'" cy="'+f(ny)+'" rx="'+f(nw)+'" ry="'+f(nh)+'" transform="rotate('+(s*(o.nv?-60:14))+' '+f(nx)+' '+f(ny)+')" fill="'+K+'"/>'}});
 b+=ink(br(sm2(tip),function(q){return 3.9*(.28+Math.sin(Math.PI*q))}));
 return wrap(hull,b,bare)}
function sm2(a){var o=[];for(var i=0;i<a.length-1;i++){var p0=a[Math.max(0,i-1)],p1=a[i],p2=a[i+1],p3=a[Math.min(a.length-1,i+2)];for(var j=0;j<4;j++){var t=j/4,t2=t*t,t3=t2*t;o.push([0,1].map(function(k){return .5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*t3)}))}}o.push(a[a.length-1]);return o}
/* 口 W幅 u上唇 l下唇 c口角の上がり b弓の山 op開き sq角ばり k色 wr しわ te歯 po突き出し */
function mouth(o,bare){var x=o.W/2,u=o.u,l=o.l,c=o.c||0,B=o.b==null?.5:o.b,op=o.op||0,sq=o.sq||0,k=o.k||R,b='',z=op/2;
 var bow=u*.42*B;
 var up=sm2([[-x,-c],[-x*.72,-c*.55-u*(.34+sq*.55)-z*.7],[-x*.24,-u-z-c*.02],[0,-u-z+bow],[x*.24,-u-z-c*.02],[x*.72,-c*.55-u*(.34+sq*.55)-z*.7],[x,-c]]);
 var lo=sm2([[x,-c],[x*.7,-c*.35+l*(.5+sq*.42)+z*.7],[x*.3,l*.97+z],[0,l+z],[-x*.3,l*.97+z],[-x*.7,-c*.35+l*(.5+sq*.42)+z*.7],[-x,-c]]);
 var cu=sm2([[-x,-c],[-x*.55,-c*.3+u*.02-z*.72],[-x*.2,u*.1*B-z],[0,u*.24*B-z],[x*.2,u*.1*B-z],[x*.55,-c*.3+u*.02-z*.72],[x,-c]]),cl=sm2([[-x,-c],[-x*.5,-c*.25+z*.8],[0,z],[x*.5,-c*.25+z*.8],[x,-c]]);
 var all=up.concat(lo.slice(1,-1)),d=sm(all,true);
 b+='<path d="'+d+'" fill="'+k+'"/><path d="'+sm(up.concat(cu.slice(1,-1).reverse()),true)+'" fill="#3A0A06" opacity=".26"/>';
 if(l>5)b+='<path d="'+sm(cb([-x*.4,l*.42+z],[-x*.2,l*.62+z],[x*.05,l*.64+z],[x*.3,l*.44+z],8))+'" fill="none" stroke="#fff" stroke-width="'+f(Math.min(6,l*.22))+'" stroke-linecap="round" opacity=".55"/>';
 if(op){b+='<path d="'+sm(cu.concat(cl.slice(1,-1).reverse()),true)+'" fill="#3B0F0B"/>';if(o.te){var q='';for(var i=-3;i<=3;i++)q+='M'+f(i*x*.2)+' '+f(-z*.55)+'v'+f(op*.42);b+='<path d="'+sm(cb([-x*.7,-z*.35],[-x*.3,-z*1.05],[x*.3,-z*1.05],[x*.7,-z*.35]).concat(cb([x*.62,-z*.05],[x*.3,z*.2],[-x*.3,z*.2],[-x*.62,-z*.05])),true)+'" fill="#fff"/>'+ln(q,1,'#9b8a80')}}
 else b+=ink(br(cu,function(t){return(o.li||4.6)*(.55+.55*Math.abs(Math.cos(Math.PI*t))+.25*Math.sin(Math.PI*t))}));
 [-1,1].forEach(function(s){b+=ln('M'+f(s*(x-1))+' '+f(-c-3)+'q'+f(s*5)+' '+f(c>4?-3:c<-4?6:2)+' '+f(s*4)+' '+f(c>4?-7:c<-4?11:7),2.6)});
 if(o.wr){var v='';for(i=-3;i<=3;i++){v+='M'+f(i*x*.21)+' '+f(-u*.85)+'l'+f(i*.6)+' '+f(u*.6)+'M'+f(i*x*.21)+' '+f(l*.25)+'l'+f(-i*.5)+' '+f(l*.55)}b+=ln(v,1.6,'#5A120B',.75)}
 if(o.po)b+=ln('M'+f(-x*1.35)+' '+f(-u*.9)+'q-6 '+f(u)+' 1 '+f(u*1.9)+'M'+f(x*1.35)+' '+f(-u*.9)+'q6 '+f(u)+' -1 '+f(u*1.9),2.4,K,.8);
 b+=ln('M'+f(-x*.26)+' '+f(l+z+8+Math.max(0,-c)*.2)+'q'+f(x*.26)+' 4 '+f(x*.52)+' 0',2.2,K,.55);
 var hull=sm(all.map(function(q){return[q[0]*1.06,q[1]+(q[1]>2?7:0)]}),true);return wrap(hull,b,bare)}
/* 耳 H高さ W張り出し tp先のとがり lb耳たぶ大きさ lh垂れ f内の線 bk後ろへ(顔にかくれる) wv波 */
function ear(o,bare){var H=o.H,W=o.W,tp=o.tp||0,lb=o.lb==null?.5:o.lb,lh=o.lh||0,wv=o.wv||0,b='';
 var a=[[-10,-H*.34],[W*.18,-H*(.5+tp*.02)],[W*(.62+tp*.25),-H*(.5+tp*.14)],[W*(.98-tp*.12),-H*.3],[W*(.98-tp*.2),-H*.05],[W*(.74),H*.16],[W*(.5+lb*.22),H*(.3+lb*.05)],[W*(.44+lb*.26),H*(.42+lb*.06)+lh*.7],[W*.26,H*(.46+lb*.07)+lh],[W*.02,H*(.42+lb*.02)+lh*.6],[-10,H*.3]];
 if(wv)a=a.map(function(q,i){return i>1&&i<7?[q[0]+(i%2?wv:-wv*.5),q[1]]:q});
 var d=sm(a,true);b+='<path d="'+d+'" fill="#FFF6E6"/>';
 var rim=sm2(a.slice(0,10));b+=ink(br(rim,function(t){return 4.6*(.45+.8*Math.sin(Math.PI*Math.min(1,t*.9+.08)))}));
 var g=a.slice(1,7).map(function(q){return[(q[0]-W*.3)*.62+W*.2,q[1]*.7]});
 if(o.f!==0){b+=ink(br(sm2(g),function(t){return 3*(.3+Math.sin(Math.PI*t))}),.85)+ink(br(cb([W*.12,-H*.12],[W*.52,-H*.12],[W*.5,H*.14],[W*.16,H*.16],10),function(t){return 3*(.3+Math.sin(Math.PI*t))}),.8)}
 if(o.bo)b+=ink(br(cb([W*.2,-H*.3],[W*.6,-H*.3],[W*.62,H*.02],[W*.3,H*.2],10),function(t){return 3.4*(.3+Math.sin(Math.PI*t))}),.8);
 if(lb>.45)b+='<ellipse cx="'+f(W*.3)+'" cy="'+f(H*.38+lh*.6)+'" rx="'+f(W*.16*(1+lb))+'" ry="'+f(H*.055*(1+lb))+'" fill="#EFBFA2" opacity=".55"/>';
 return bare?b:wrap(d,b)}
/* 輪郭 片側の幅を高さごとに */
var F={
 tamago:{n:'たまご',p:[[0,84],[112,104],[176,176],[202,268],[205,356],[190,452],[150,552],[84,630],[0,660]]},
 maru:{n:'まる',p:[[0,96],[124,116],[196,186],[232,280],[240,376],[226,474],[182,562],[106,626],[0,648]]},
 kaku:{n:'しかく',p:[[0,88],[126,106],[190,170],[210,262],[214,360],[212,462],[190,560],[122,632],[0,652]]},
 omo:{n:'おもなが',p:[[0,62],[100,82],[158,156],[180,256],[184,356],[176,468],[146,580],[86,666],[0,700]]},
 gyaku:{n:'さかさ三角',p:[[0,82],[128,102],[196,172],[220,260],[214,350],[186,446],[134,546],[70,626],[0,656]]},
 shimo:{n:'しもぶくれ',p:[[0,88],[104,106],[160,174],[186,262],[208,356],[230,456],[222,552],[142,630],[0,656]]}};
function half(k,y){var p=F[k].p;if(y<=p[0][1])return 0;for(var i=1;i<p.length;i++)if(y<=p[i][1]){var a=p[i-1],b=p[i],t=(y-a[1])/(b[1]-a[1]);if(i===1)return b[0]*Math.sqrt(t);if(i===p.length-1)return a[0]*Math.sqrt(1-t*t);return a[0]+(b[0]-a[0])*(t*t*(3-2*t)*.4+t*.6)}return 0}
function facePath(k){var p=F[k].p,r=p.map(function(q){return[300+q[0],q[1]]}),l=p.slice(1,-1).reverse().map(function(q){return[300-q[0],q[1]]});return sm(r.concat(l),true)}
function chin(k){var p=F[k].p;return p[p.length-1][1]}
/* 髪 hy=生えぎわの高さ(まん中) */
var HAIR={yui:'ゆいがみ',bob:'ボブ',mij:'みじかい髪',kuse:'くせ毛',maru:'ぼうず',tenu:'手ぬぐい'};
function hair(h,k,hy){var p=F[k].p,top=p[0][1],back='',fr='',G='#4B3F38',i,q,W=half(k,hy+20),wy=function(y,d){return half(k,y)+d};
 var hl=function(dip,side){return[[300-wy(hy+90,2),hy+90],[300-wy(hy+40,-14),hy+36],[300-W*.62,hy+4],[300-W*.28,hy-6],[300,hy+dip],[300+W*.28,hy-6],[300+W*.62,hy+4],[300+wy(hy+40,-14),hy+36],[300+wy(hy+90,2),hy+90]]};
 var cap=function(d,t){var o=[],Y=[hy+92,hy+62,hy+30,hy-4,hy-34,(hy+top)/2-8];Y.forEach(function(y,i){o.push([300+half(k,Math.max(y,top+24))+d*Math.min(1,.12+i*.24),y])});o.push([300+half(k,top+30)*.98+d*.4,top+8-t*.45]);o.push([300+half(k,top+30)*.55,top-t*.9]);o.push([300,top-t*1.06]);return o.concat(o.slice(0,-1).reverse().map(function(z){return[600-z[0],z[1]]}))};
 var shape=function(dip,d,t){return sm(cap(d,t),false)+'L'+sm(hl(dip),false).slice(1)+'Z'};
 var comb=function(dip,d,t,n){var s='';for(var i=1;i<n;i++){var u=i/n,a=300-W*.9+W*1.8*u,e=Math.abs(u-.5)*2,yy=hy+(e>.7?(e-.7)*90:0)-3;s+='M'+f(a)+' '+f(yy)+'Q'+f(300+(a-300)*.96)+' '+f((yy+top-t)/2)+' '+f(300+(a-300)*.34)+' '+f(top-t*.72)}return s};
 if(h==='yui'){back='<path d="'+sm([[300,top-92],[352,top-84],[370,top-48],[340,top-14],[260,top-14],[230,top-48],[248,top-84]],true)+'" fill="'+K+'"/>'+ln('M250 '+(top-50)+'q50 -34 100 0M262 '+(top-34)+'q38 -26 76 0',2.4,G)+'<path d="'+sm([[232,top-20],[300,top-32],[368,top-20],[362,top-4],[300,top-14],[238,top-4]],true)+'" fill="'+R+'"/>';fr='<path d="'+shape(12,16,26)+'" fill="'+K+'"/>'+ln(comb(12,16,26,17),1.8,G)}
 else if(h==='bob'){q=[[300,top-34],[300+wy(top+40,34),top+30],[300+wy(hy,44),hy-10],[300+wy(hy+140,46),hy+140],[300+wy(hy+270,48),hy+276],[300+wy(hy+270,6),hy+300],[300,hy+290]];back='<path d="'+sm(q.concat(q.slice(1,-1).reverse().map(function(z){return[600-z[0],z[1]]})),true)+'" fill="'+K+'"/>';for(i=0;i<5;i++)back+=ln('M'+f(300+wy(hy+60,14+i*7))+' '+(hy+60)+'q8 90 -4 '+(200+i*4)+'M'+f(300-wy(hy+60,14+i*7))+' '+(hy+60)+'q-8 90 4 '+(200+i*4),1.6,G);
  fr='<path d="'+sm([[300,hy-20],[300+W*.42,hy+2],[300+wy(hy+60,-12),hy+58],[300+wy(hy+128,2),hy+134],[300+wy(hy+96,15),hy+90],[300+wy(hy+20,30),hy+12],[300+wy(top+60,28),top+50],[300+W*.62,top-10],[300,top-32],[300-W*.62,top-10],[300-wy(top+60,28),top+50],[300-wy(hy+20,30),hy+12],[300-wy(hy+96,15),hy+90],[300-wy(hy+128,2),hy+134],[300-wy(hy+60,-12),hy+58],[300-W*.42,hy+2]],true)+'" fill="'+K+'"/>'+ln('M300 '+(top-26)+'V'+(hy-20),2,'#8b7a6c');for(i=1;i<7;i++)fr+=ln('M'+(300+i*3)+' '+(top-22)+'Q'+f(300+W*.16*i)+' '+(hy-60)+' '+f(300+W*.17*i+4)+' '+f(hy-14+i*i*1.6)+'M'+(300-i*3)+' '+(top-22)+'Q'+f(300-W*.16*i)+' '+(hy-60)+' '+f(300-W*.17*i-4)+' '+f(hy-14+i*i*1.6),1.7,G)}
 else if(h==='mij'){fr='<path d="'+sm(cap(12,34),false)+'L'+pt([[300-wy(hy+90,2),hy+90],[300-wy(hy+70,-10),hy+40],[300-W*.74,hy+22],[300-W*.6,hy-2],[300-W*.42,hy+10],[300-W*.24,hy-6],[300-W*.08,hy+8],[300+W*.12,hy-7],[300+W*.3,hy+9],[300+W*.46,hy-4],[300+W*.66,hy+14],[300+W*.8,hy+18],[300+wy(hy+70,-10),hy+42],[300+wy(hy+90,2),hy+90]]).slice(1)+'Z" fill="'+K+'"/>';for(i=-7;i<=7;i++)fr+=ln('M'+f(300+i*W*.115)+' '+f(hy-16-(7-Math.abs(i))*3)+'q'+f(-i*1.5+8)+' -40 '+f(-i*5+20)+' -72',1.8,G)}
 else if(h==='kuse'){q=[];for(i=0;i<=15;i++){var an=Math.PI*(1.06*i/15-.03),rx=wy(hy-20,24),ry=hy-top+44;q.push([300+Math.cos(an)*rx,hy+20-Math.sin(an)*ry])}fr=q.map(function(z,i){return'<circle cx="'+f(z[0])+'" cy="'+f(z[1])+'" r="'+(i%2?33:38)+'" fill="'+K+'"/>'}).join('')+'<path d="'+shape(4,18,28)+'" fill="'+K+'"/>'+q.map(function(z,i){return ln('M'+f(z[0]-14)+' '+f(z[1]+4)+'a14 14 0 1 1 18 12a8 8 0 1 1 -6 -12',2,G)}).join('');for(i=-3;i<=3;i++)fr+='<circle cx="'+f(300+i*W*.27)+'" cy="'+f(hy-20+Math.abs(i)*5)+'" r="25" fill="'+K+'"/>'+ln('M'+f(300+i*W*.27-10)+' '+f(hy-22+Math.abs(i)*5)+'a10 10 0 1 1 14 9',2,G);for(i=-2;i<=2;i++)fr+=ln('M'+f(300+i*W*.3-10)+' '+f(top+54+Math.abs(i)*12)+'a12 12 0 1 1 15 10',2,G)}
 else if(h==='maru'){var ci='h'+(++N);fr='<clipPath id="'+ci+'"><path d="'+facePath(k)+'"/></clipPath><path clip-path="url(#'+ci+')" d="M0 0H600V'+(hy+100)+'L'+sm(hl(2).reverse(),false).slice(1)+'L0 '+(hy+100)+'Z" fill="#8E9AA0" opacity=".38"/>'}
 else{fr='<path d="'+sm(cap(12,22),false)+'L'+sm([[300-wy(hy+90,8),hy+90],[300-wy(hy+30,-4),hy+26],[300-W*.5,hy+2],[300,hy-4],[300+W*.5,hy+2],[300+wy(hy+30,-4),hy+26],[300+wy(hy+90,8),hy+90]],false).slice(1)+'Z" fill="#24508E"/>';var dots='';for(var y=top+4;y<hy-6;y+=30)for(var x=-6;x<=6;x++){var px=300+x*34+((y-top)%60<30?17:0);if(Math.abs(px-300)<half(k,Math.max(y,top+26))-6)dots+='<circle cx="'+f(px)+'" cy="'+f(y)+'" r="7" fill="#fff"/>'}fr+=dots+'<path d="'+sm([[300-W*.98,hy+20],[300-W*.5,hy-8],[300,hy-14],[300+W*.5,hy-8],[300+W*.98,hy+20],[300+W*.92,hy+2],[300+W*.5,hy-28],[300,hy-34],[300-W*.5,hy-28],[300-W*.92,hy+2]],true)+'" fill="#1B3F73"/>'+'<path d="'+sm([[300+W*.7,hy-30],[300+W*.98,hy-62],[300+W*1.12,hy-36],[300+W*.9,hy-16],[300+W*1.16,hy-2],[300+W*.98,hy+20],[300+W*.72,hy-4]],true)+'" fill="#24508E" stroke="#fff" stroke-width="3"/>'}
 return{b:back,f:fr}}
window.KA={brow:brow,eye:eye,nose:nose,mouth:mouth,ear:ear,hair:hair,F:F,HAIR:HAIR,half:half,facePath:facePath,chin:chin,sm:sm,sm2:sm2,br:br,ink:ink,ln:ln,K:K,P:P,R:R,rng:rng,f:f};
})();
