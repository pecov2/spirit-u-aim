/* 数秘術の計算 (画面とは切りはなした、計算だけ) */
(function(root){
'use strict';
var MS=[11,22,33];
function S(n){return String(n).split('').reduce(function(a,b){return a+ +b},0)}
/* R: 一けたか、残す数になるまで足す。p は通った数 */
function R(n,keep){keep=keep||MS;var p=[n];while(n>9&&keep.indexOf(n)<0){n=S(n);p.push(n)}return {v:n,p:p}}
function r1(n){while(n>9)n=S(n);return n}
function pad(n){return (n<10?'0':'')+n}
function days(y,m){return [31,(y%4===0&&y%100!==0)||y%400===0?29:28,31,30,31,30,31,31,30,31,30,31][m-1]}
/* A=全部の数字を足す / B=年・月・日を別々に縮めてから足す / C=数のまま足す */
function lp(y,m,d,way){
 if(way==='B'){var a=R(y),b=R(m),c=R(d),t=a.v+b.v+c.v,q=R(t);return {v:q.v,sum:t,p:q.p,parts:[a,b,c]}}
 if(way==='C'){var s=y+m+d,z=R(s);return {v:z.v,sum:s,p:z.p}}
 var ds=(String(y)+pad(m)+pad(d)).split('').map(Number),u=ds.reduce(function(a,b){return a+b},0),x=R(u);return {v:x.v,sum:u,p:x.p,digits:ds}
}
function bday(d){return R(d,[11,22])}
function att(m,d){return R(S(m)+S(d))}
/* その年・月・日の数。いつも一けたまで。at='jan'(1月1日で替わる) / 'bd'(誕生日で替わる) */
function pyRaw(m,d,y){return r1(m)+r1(d)+r1(y)}
function py(m,d,y){return r1(pyRaw(m,d,y))}
function pyAt(m,d,Y,M,D,at){return at==='bd'&&(M<m||(M===m&&D<d))?py(m,d,Y-1):py(m,d,Y)}
function pm(p,M){return r1(p+M)}
function pd(q,D){return r1(q+D)}
/* 四つの山(ピナクル)と、四つの宿題(チャレンジ) */
function hills(y,m,d,L){var M=R(m).v,D=R(d).v,Y=R(y).v,a=R(M+D).v,b=R(D+Y).v,c=R(a+b).v,e=R(M+Y).v,m1=r1(m),d1=r1(d),y1=r1(y),c1=Math.abs(m1-d1),c2=Math.abs(d1-y1),end=36-r1(L);
 return [{n:a,c:c1,from:0,to:end},{n:b,c:c2,from:end+1,to:end+9},{n:c,c:Math.abs(c1-c2),from:end+10,to:end+18},{n:e,c:Math.abs(m1-y1),from:end+19,to:null}]}
/* 名前 */
var TB={P:'AJS BKT CLU DMV ENW FOX GPY HQZ IR'.split(' '),C:['AIJQY','BKR','CGLS','DMT','EHNX','UVW','OZ','FP']};
var VAL={P:{},C:{}};['P','C'].forEach(function(k){TB[k].forEach(function(s,i){s.split('').forEach(function(c){VAL[k][c]=i+1})})});
function vow(w,i,yv){var c=w[i];if('AIUEO'.indexOf(c)>=0)return true;return c==='Y'&&!!yv&&!/[AIUEO]/.test(w[i+1]||'')&&!/[AIUEO]/.test(w[i-1]||'')}
/* words: ['YAMADA','HANAKO'] kind: all|v|c opt:{tb,sep,yv} */
function name(words,kind,opt){opt=opt||{};var tb=VAL[opt.tb||'P'],ws=words.filter(Boolean).map(function(w){return w.split('').map(function(c,i){return {c:c,n:tb[c],v:vow(w,i,opt.yv)}}).filter(function(x){return kind==='all'||(kind==='v')===x.v})}).filter(function(w){return w.length});
 if(!ws.length)return null;
 var sums=ws.map(function(w){return w.reduce(function(a,x){return a+x.n},0)}),t,red=null;
 if(opt.sep&&ws.length>1){red=sums.map(function(s){return R(s)});t=red.reduce(function(a,x){return a+x.v},0)}else t=sums.reduce(function(a,b){return a+b},0);
 var q=R(t);return {v:q.v,sum:t,p:q.p,sums:sums,red:red,ws:ws}}
function tray(words,tb){var c=[0,0,0,0,0,0,0,0,0,0];words.join('').split('').forEach(function(x){c[VAL[tb||'P'][x]]++});return c}
/* 生年月日の升目 */
function grid(y,m,d){var c=[0,0,0,0,0,0,0,0,0,0];(''+y+m+d).split('').forEach(function(x){c[+x]++});return c}
/* その期間に生まれた日のうち、どの数が何日あるか */
function dist(y0,y1,way){var o={},n=0,y,m,d,k;for(y=y0;y<=y1;y++)for(m=1;m<=12;m++)for(d=1;d<=days(y,m);d++){k=lp(y,m,d,way).v;o[k]=(o[k]||0)+1;n++}o.n=n;return o}
var X={S:S,R:R,r1:r1,pad:pad,days:days,lp:lp,bday:bday,att:att,py:py,pyRaw:pyRaw,pyAt:pyAt,pm:pm,pd:pd,hills:hills,VAL:VAL,TB:TB,name:name,tray:tray,grid:grid,dist:dist,MS:MS,vow:vow};
root.NC=X;if(typeof module!=='undefined')module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
