/* 夜空の壺を描く (c) Myon */
(function(){'use strict';
var T=Math.PI/180,C1='#DB7639',BL='#17120F',CR='#F7EAD3',RD='#932F29';
var MW=[[0,1],[0,0],[1,0],[1,.72],[.36,.72],[.36,.4],[.64,.4]]; // 雷文のひとつ分
function band(g,P,d0,d1,n,ph){ // 赤緯 d0(上)〜d1(下)に雷文
 g.beginPath();for(var i=0;i<n;i++){var f=0;for(var k=0;k<MW.length;k++){var l=(i+MW[k][0]*.86+.07)*360/n+ph,p=P(l,d1+(d0-d1)*(1-MW[k][1]));if(!p){f=0;continue}if(f)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);f=1}}g.stroke()}
/* o:{ra0(度),R,cx,cy,found(任意),names,W,H,own} */
function pot(g,o){var R=o.R,cx=o.cx,cy=o.cy,SQ=1.05,W=o.W,H=o.H,q=o.ra0*T,cq=Math.cos(q),sq=Math.sin(q),M=[sq,-cq,0,0,0,1,cq,sq,0],i,k;
 function P(x,y,z){if(z<0){var m=Math.sqrt(Math.max(0,1-y*y));x=(x<0?-1:1)*m}return[cx+R*x,cy-SQ*R*y]}
 function Q(l,d){var c=Math.cos(d*T),a=(l)*T+q*1,z=c*Math.cos(a);if(z<-.02)return null;return[cx-R*c*Math.sin(a)*-1,cy-SQ*R*Math.sin(d*T)]}
 // 影
 var top=cy-SQ*R*.962,bot=cy+SQ*R*.93;
 // 台
 var sw=R*.36,sb=R*.74,hb=o.base||H;g.save();
 var gr=g.createLinearGradient(cx-sb,0,cx+sb,0);gr.addColorStop(0,'#0A0706');gr.addColorStop(.3,'#3A302A');gr.addColorStop(.42,'#1B1512');gr.addColorStop(1,'#070504');
 g.fillStyle=gr;g.beginPath();g.moveTo(cx-sw*.86,bot-R*.06);g.bezierCurveTo(cx-sw*.72,bot+(hb-bot)*.35,cx-sw*.9,bot+(hb-bot)*.62,cx-sb,hb);g.lineTo(cx+sb,hb);g.bezierCurveTo(cx+sw*.9,bot+(hb-bot)*.62,cx+sw*.72,bot+(hb-bot)*.35,cx+sw*.86,bot-R*.06);g.closePath();g.fill();g.clip();
 var h=hb-bot;if(h>20){[[.16,.03],[.24,.012],[.82,.012],[.88,.05]].forEach(function(b){g.fillStyle=C1;g.fillRect(cx-sb,bot+h*b[0],sb*2,Math.max(1.5,h*b[1]))});g.strokeStyle=C1;g.lineWidth=Math.max(1,R*.007);for(i=-9;i<10;i++){var tx=cx+i*sw*.2;g.beginPath();g.moveTo(tx*.9+cx*.1,bot+h*.3);g.quadraticCurveTo(tx*.85+cx*.15,bot+h*.5,tx+(i*sw*.1),bot+h*.76);g.stroke()}}
 g.restore();
 // 胴
 g.save();g.beginPath();g.ellipse(cx,cy,R,R*SQ,0,0,7);g.fillStyle=BL;g.fill();g.clip();
 var found=o.found,ids=found?SO.ALL.filter(function(id){return id==='Arg'?(found.Car||found.Pup||found.Vel):found[id]}):SO.ALL;
 var gl=o.gl&&o.gl(o.ra0,R*2*(o.dpr||1));if(gl)g.drawImage(gl,cx-R,cy-R*SQ,R*2,R*2*SQ);else{SO.ren(g,{M:M,P:P,sc:R,mw:Math.max(.45,R/560),mwc:'rgba(247,234,211,.36)',fig:1,ids:ids,zc:-.42,stars:0});
 SO.ren(g,{M:M,P:function(x,y,z){return z<0?null:P(x,y,z)},sc:R,mag:found?5:3.4,sm:R/(found?82:110),ss:1});}
 if(o.own&&o.own.length){g.strokeStyle='#FFFBF2';g.lineWidth=Math.max(1.2,R*.006);o.own.forEach(function(w){w.l.forEach(function(s){var a=vp(M,s[0]),b=vp(M,s[1]);if(a[2]>0&&b[2]>0){var A=P(a[0],a[1],a[2]),B=P(b[0],b[1],b[2]);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()}})})}
 function vp(M,i){var V=SO.V;return SO.ap(M,[V[i*3],V[i*3+1],V[i*3+2]])}
 // 名前(ギリシャ文字)
 if(o.names){g.font='700 '+Math.max(9,R*.036)+'px "GFS Neohellenic",serif';g.textAlign='center';g.textBaseline='middle';var bx=[],w0=R*.021;ids.map(function(id){return[SO.ap(M,SO.cen(id).v)[2],id]}).sort(function(a,b){return b[0]-a[0]}).forEach(function(e){var id=e[1],n=o.names[id]||'',jn=SD.NM[id]||(id==='Arg'?'アルゴ':'');if(!n&&R<230)return;var c=SO.ap(M,SO.cen(id).v);if(c[2]<(R<230?.7:.5))return;var v=c;if(v[2]<.35||v[1]>.86||v[1]<-.74)return;var p=P(v[0],v[1],v[2]),yt=1e9,yb=-1e9;SO.cen(id).st.forEach(function(k){var a=vp(M,k);if(a[2]>0){var y=P(a[0],a[1],a[2])[1];yt=Math.min(yt,y);yb=Math.max(yb,y)}});if(yb>yt&&yb-yt<R*.2)p=[p[0],yb+R*.055];var hw=Math.max(n.length*w0*.62,jn.length*R*.016);if(bx.some(function(b){return Math.abs(b[0]-p[0])<b[2]+hw&&Math.abs(b[1]-p[1])<R*.074}))return;bx.push([p[0],p[1],hw]);g.globalAlpha=Math.min(1,(c[2]-(R<230?.7:.5))*8);g.lineWidth=R*.012;g.strokeStyle=BL;g.lineJoin='round';g.strokeText(n,p[0],p[1]);g.fillStyle=CR;g.fillText(n,p[0],p[1]);if(R>150){var f0=g.font;g.font='700 '+Math.max(9.5,R*.03)+'px "Zen Kaku Gothic New",sans-serif';g.strokeText(jn,p[0],p[1]+(n?R*.038+2:0));g.fillStyle='#FFE3A8';g.fillText(jn,p[0],p[1]+(n?R*.038+2:0));g.font=f0}});g.globalAlpha=1}
 // 下の帯
 if(!gl){var zone=function(d0,d1,c){var y0=cy-SQ*R*Math.sin(d0*T),y1=cy-SQ*R*Math.sin(d1*T);g.fillStyle=c;g.fillRect(cx-R,y0,R*2,y1-y0)}
 zone(-54,-90,BL);zone(-54,-55,C1);zone(-56,-63.5,C1);g.strokeStyle=BL;g.lineWidth=Math.max(1.2,R*.011);g.lineJoin='miter';band(g,Q,-57,-62.6,30,0);zone(-64.6,-66,C1);
 // 肩の舌の形
 zone(90,61.4,BL);zone(61.4,60.4,C1);for(i=0;i<40;i++){var a0=i*9,p0=[],e=[[1,62.4],[1,69],[2.2,71.4],[5.8,71.4],[7,69],[7,62.4]];for(k=0;k<6;k++){var z=Q(a0+e[k][0],e[k][1]);if(z)p0.push(z)}if(p0.length>3){g.fillStyle=i%2?RD:C1;g.beginPath();p0.forEach(function(p,j){j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.fill()}}
 }
 // つや
 gr=g.createRadialGradient(cx-R*.34,cy-R*.42,R*.05,cx-R*.1,cy-R*.1,R*1.25);gr.addColorStop(0,'rgba(255,240,215,.17)');gr.addColorStop(.34,'rgba(255,240,215,.03)');gr.addColorStop(.62,'rgba(10,5,3,.10)');gr.addColorStop(.82,'rgba(10,5,3,.5)');gr.addColorStop(1,'rgba(5,2,1,.86)');g.fillStyle=gr;g.fillRect(cx-R,cy-R*SQ,R*2,R*2*SQ);
 g.globalAlpha=.13;g.fillStyle='#FFF6E6';g.beginPath();g.ellipse(cx-R*.62,cy-R*.4,R*.035,R*.3,.5,0,7);g.fill();g.beginPath();g.ellipse(cx+R*.86,cy+R*.05,R*.014,R*.34,-.06,0,7);g.fill();g.globalAlpha=1;
 g.restore();
 // 口
 var rw=R*.6,rh=R*.135;top-=R*.02;g.fillStyle='#0C0807';g.beginPath();g.moveTo(cx-R*.36,top+R*.05);g.quadraticCurveTo(cx-R*.33,top-R*.02,cx-R*.42,top-R*.06);g.lineTo(cx+R*.42,top-R*.06);g.quadraticCurveTo(cx+R*.33,top-R*.02,cx+R*.36,top+R*.05);g.fill();
 gr=g.createLinearGradient(cx-rw,0,cx+rw,0);gr.addColorStop(0,'#090605');gr.addColorStop(.28,'#40352E');gr.addColorStop(.4,'#1E1814');gr.addColorStop(1,'#060403');g.fillStyle=gr;rr(g,cx-rw,top-rh,rw*2,rh,rh*.42);g.fill();
 g.save();rr(g,cx-rw,top-rh,rw*2,rh,rh*.42);g.clip();g.fillStyle=C1;g.fillRect(cx-rw,top-rh*.82,rw*2,rh*.62);g.strokeStyle=BL;g.fillStyle=BL;g.lineWidth=Math.max(1,R*.007);
 g.beginPath();for(i=0;i<=60;i++){var A=-90+i*3,x=cx+rw*Math.sin(A*T),y=top-rh*.51+Math.sin((A+o.ra0*.6)*T*14)*rh*.1;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
 for(i=0;i<28;i++){var B=((i*360/28+o.ra0*.6)%360+360)%360;if(B>180)B-=360;if(Math.abs(B)>86)continue;var X=cx+rw*Math.sin(-B*T),Y=top-rh*(i%2?.66:.36),s=Math.cos(B*T);g.beginPath();g.ellipse(X,Y,rh*.13*s,rh*.12,0,0,7);g.fill()}
 gr=g.createLinearGradient(cx-rw,0,cx+rw,0);gr.addColorStop(0,'rgba(8,4,3,.75)');gr.addColorStop(.3,'rgba(255,240,220,.12)');gr.addColorStop(.6,'rgba(8,4,3,.05)');gr.addColorStop(1,'rgba(8,4,3,.8)');g.fillStyle=gr;g.fillRect(cx-rw,top-rh,rw*2,rh);g.restore();
 g.fillStyle='#2A211C';g.beginPath();g.ellipse(cx,top-rh+1,rw*.985,R*.018,0,0,7);g.fill();
 return{inv:function(X,Y){var x=(X-cx)/R,y=-(Y-cy)/R/SQ,r=x*x+y*y;if(r>1)return null;var z=Math.sqrt(1-r),v=[M[0]*x+M[3]*y+M[6]*z,M[1]*x+M[4]*y+M[7]*z,M[2]*x+M[5]*y+M[8]*z];return[((Math.atan2(v[1],v[0])/T)%360+360)%360,Math.asin(Math.max(-1,Math.min(1,v[2])))/T]}}}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
window.POT=pot;
})();
