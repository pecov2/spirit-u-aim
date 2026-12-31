/* かな → ローマ字。p=旅券のヘボン式(のばす音は書かない) / h=OH / u=かなのとおり */
(function(root){
'use strict';
var T={},put=function(k,r){k.split(' ').forEach(function(x,i){T[x]=r.split(' ')[i]})};
put('あ い う え お か き く け こ さ し す せ そ た ち つ て と な に ぬ ね の は ひ ふ へ ほ ま み む め も や ゆ よ ら り る れ ろ わ ゐ ゑ を','A I U E O KA KI KU KE KO SA SHI SU SE SO TA CHI TSU TE TO NA NI NU NE NO HA HI FU HE HO MA MI MU ME MO YA YU YO RA RI RU RE RO WA I E O');
put('が ぎ ぐ げ ご ざ じ ず ぜ ぞ だ ぢ づ で ど ば び ぶ べ ぼ ぱ ぴ ぷ ぺ ぽ ゔ','GA GI GU GE GO ZA JI ZU ZE ZO DA JI ZU DE DO BA BI BU BE BO PA PI PU PE PO BU');
put('ぁ ぃ ぅ ぇ ぉ ゃ ゅ ょ','A I U E O YA YU YO');
[['き','KY'],['に','NY'],['ひ','HY'],['み','MY'],['り','RY'],['ぎ','GY'],['び','BY'],['ぴ','PY'],['し','SH'],['ち','CH'],['じ','J'],['ぢ','J']].forEach(function(q){put(q[0]+'ゃ '+q[0]+'ゅ '+q[0]+'ょ',q[1]+'A '+q[1]+'U '+q[1]+'O')});
put('しぇ ちぇ てぃ にぃ にぇ ふぁ ふぃ ふぇ ふぉ じぇ でぃ でゅ うぃ うぇ うぉ ゔぁ ゔぃ ゔぇ ゔぉ','SHIE CHIE TEI NII NIE FUA FUI FUE FUO JIE DEI DEYU UI UE UO BUA BUI BUE BUO');
function hira(s){return s.replace(/[ァ-ヶ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-96)})}
/* 漢字の切れ目で、のばす音にならない終わりかた(松浦・井上・広岡・堀之内など) */
var KEEP=/(?:うら|うえ|のうち|おか)$/;
function kana(s,mode){s=hira(s.normalize('NFKC')).replace(/[ーｰ\-\s・]/g,function(c){return c==='ー'||c==='ｰ'?'ー':''});
 var u=[],i=0,bad='';while(i<s.length){var two=s.substr(i,2),c=s[i];if(two.length===2&&T[two]){u.push([two,T[two]]);i+=2;continue}
  if(c==='ん'||c==='っ'||c==='ー')u.push([c,c]);else if(T[c])u.push([c,T[c]]);else bad+=c;i++}
 var k=KEEP.exec(s),keepAt=k?u.length-k[0].length:-1;if(k&&k[0]==='のうち')keepAt++;
 var o='',long=false,j;for(j=0;j<u.length;j++){var q=u[j][0],r=u[j][1],nx=u[j+1];
  if(q==='ー'){if(/[AIUEO]$/.test(o)){long=true;if(mode==='u')o+=o[o.length-1];else if(mode==='h'&&/O$/.test(o))o+='H'}continue}
  if(q==='ん'){r=mode!=='u'&&nx&&/^[BMP]/.test(nx[1])?'M':'N';o+=r;continue}
  if(q==='っ'){if(nx&&/^[A-Z]/.test(nx[1])&&!/^[AIUEO]/.test(nx[1]))o+=/^CH/.test(nx[1])?'T':nx[1][0];continue}
  if((q==='う'||q==='お')&&j!==keepAt&&/[OU]$/.test(o)&&!u[j]._l){var pv=o[o.length-1],isL=(pv==='O'&&(q==='う'||q==='お'))||(pv==='U'&&q==='う');
   if(isL&&!(u[j-1]&&u[j-1]._l)){long=true;u[j]._l=true;
    if(mode==='u'){o+=r;continue}
    if(mode==='h'){if(pv==='O')o+='H';continue}
    if(q==='お'&&j===u.length-1){o+='O';}
    continue}}
  o+=r}
 return {r:o,long:long,bad:bad}}
function latin(s){var b='';s=s.normalize('NFKC').replace(/ß/g,'SS').replace(/[Ææ]/g,'AE').replace(/[Œœ]/g,'OE').replace(/[Øø]/g,'O').replace(/[Łł]/g,'L').replace(/[Đđ]/g,'D').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
 var r=s.replace(/[^A-Z]/g,function(c){if(!/[\s'’.\-,・]/.test(c))b+=c;return ''});return {r:r,bad:b}}
/* 入力ひとつを読む: {r, long, kind, bad} */
function read(s,mode){s=(s||'').trim();if(!s)return {r:'',kind:''};
 if(/[\u3400-\u9fff々〆]/.test(s))return {r:'',kind:'kanji'};
 if(/[ぁ-ゖァ-ヺｦ-ﾟ]/.test(s)){if(/[A-Za-zＡ-Ｚａ-ｚ]/.test(s))return {r:'',kind:'mix'};var k=kana(s,mode||'p');return {r:k.r,long:k.long,bad:k.bad,kind:'kana'}}
 var l=latin(s);return {r:l.r,bad:l.bad,kind:l.r?'latin':'none'}}
var X={read:read,kana:kana,latin:latin};root.NR=X;if(typeof module!=='undefined')module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
