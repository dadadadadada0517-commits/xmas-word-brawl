// ============ 像素角色繪製（全部用程式畫，附洛克人風格黑外框） ============
'use strict';

function hexRGB(h){h=h.replace('#','');return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];}

function outline(src,col){
  col=col||'#120a1a';
  const w=src.width+2,h=src.height+2;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.drawImage(src,1,1);
  const d=g.getImageData(0,0,w,h),a=d.data;
  const al=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++)al[i]=a[i*4+3]>40?1:0;
  const [R,G,B]=hexRGB(col);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;if(al[i])continue;
    if((x>0&&al[i-1])||(x<w-1&&al[i+1])||(y>0&&al[i-w])||(y<h-1&&al[i+w])){a[i*4]=R;a[i*4+1]=G;a[i*4+2]=B;a[i*4+3]=255;}
  }
  g.putImageData(d,0,0);return c;
}

function mk(w,h,fn,ol){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');
  const P={g,
    r(x,y,w,h,c){if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);},
    p(x,y,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),1,1);},
    e(cx,cy,rx,ry,c){g.fillStyle=c;for(let y=-ry;y<=ry;y++){const ww=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+.5)*(ry+.5)))));g.fillRect(Math.round(cx-ww),Math.round(cy+y),ww*2+1,1);}},
    box(x,y,w,h,c){this.r(x,y,w,1,c);this.r(x,y+h-1,w,1,c);this.r(x,y,1,h,c);this.r(x+w-1,y,1,h,c);},
    line(x0,y0,x1,y1,c){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++)this.p(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c);},
    tri(x,y,w,h,c,up){for(let i=0;i<h;i++){const ww=Math.max(1,Math.round(w*(up?(i+1)/h:(h-i)/h)));this.r(x+(w-ww)/2,y+i,ww,1,c);}},
  };
  fn(P);
  return ol===false?c:outline(c);
}

// 動畫影格：0 待機 1 待機呼吸 2 走A 3 走B 4 攻擊
const FR=[{bob:0,walk:0,atk:0},{bob:1,walk:0,atk:0},{bob:0,walk:1,atk:0},{bob:1,walk:-1,atk:0},{bob:0,walk:0,atk:1}];
function frames(w,h,draw){return FR.map(f=>mk(w,h,P=>draw(P,f)));}

const SK='#f6caa4',SKD='#dba07a',SKH='#ffe2c6';

// ---------- 人類 Q 版（30x48） ----------
function hum(o){
  return (P,f)=>{
    const g=P.g;g.save();g.translate(0,6);
    const b=f.bob,sk=o.skin||SK,skd=o.skinD||SKD;
    if(o.back)o.back(P,b,f);
    // 腿
    let l1=10,l2=16,lift=0;
    if(f.walk===1){l1=8;l2=18;}
    if(f.walk===-1){l1=11;l2=15;lift=1;}
    if(o.skirt==='long'){
      P.r(l1,39,5,3,o.shoes);P.r(l2,39-lift,5,3,o.shoes);P.p(l1+1,39,'#ff8a8a');P.p(l2+1,39-lift,'#ff8a8a');
    }else{
      const legC=o.skirt==='puffy'?sk:o.pants, legD=o.skirt==='puffy'?skd:(o.pantsD||o.pants);
      P.r(l1,34,4,6,legC);P.r(l1+3,34,1,6,legD);
      P.r(l2,34-lift,4,6,legC);P.r(l2+3,34-lift,1,6,legD);
      if(o.stripe&&!o.skirt){P.r(l1,34,1,6,o.stripe);P.r(l2+3,34-lift,1,6,o.stripe);}
      P.r(l1-1,39,5,3,o.shoes);P.r(l2,39-lift,5,3,o.shoes);
      if(o.shoeL){P.r(l1-1,39,5,1,o.shoeL);P.r(l2,39-lift,5,1,o.shoeL);}
      if(o.shoeS){P.r(l1,40,3,1,o.shoeS);P.r(l2+1,40-lift,3,1,o.shoeS);}
    }
    // 後手
    const ay=24+b;
    if(o.backItem)o.backItem(P,b);
    P.r(6,ay,3,3,o.sleeve||o.shirt);P.r(6,ay+3,3,5,o.longSleeve?o.shirt:sk);P.r(6,ay+7,3,1,o.longSleeve?sk:skd);
    // 身體
    P.r(9,23+b,12,11-b,o.shirt);P.r(19,23+b,2,11-b,o.shirtD);P.r(9,23+b,1,11-b,o.shirtL||o.shirt);
    if(o.belt)P.r(9,32,12,2,o.belt),P.p(15,32,'#c0c0c8'),P.p(15,33,'#c0c0c8');
    if(o.skirt==='long'){
      for(let i=0;i<9;i++){const ww=12+Math.round(i*1.1);P.r(15-ww/2,31+i,ww,1,i%3===2?o.shirtD:o.shirt);}
      P.r(18,31,1,9,o.shirtD);
    }
    if(o.skirt==='puffy'){
      for(let i=0;i<9;i++){const ww=14+Math.round(Math.sin(i/8*Math.PI)*4)+i;P.r(15-ww/2,29+i,ww,1,o.skirtC);}
      P.r(5,33,20,1,o.ribbon);P.r(5,37,21,1,o.ribbon);P.r(7,30,1,6,'#ffffff');
      P.r(13,29,4,2,o.ribbon);P.p(12,30,o.ribbon);P.p(17,30,o.ribbon);
      P.p(9,35,'#f08ab0');P.p(21,35,'#f08ab0');P.p(14,36,'#f08ab0');
    }
    if(o.collar)o.collar(P,b);
    if(o.logo)o.logo(P,b);
    // 頭
    if(o.backHair)o.backHair(P,b);
    P.e(15,16+b,7,7,sk);P.r(18,10+b,3,12,skd);P.e(13,16+b,5,6,sk);P.r(12,11+b,3,2,SKH);
    P.r(14,22+b,3,1,skd);
    // 臉
    const ey=16+b;
    P.r(11,ey,2,3,'#2b1b17');P.r(17,ey,2,3,'#2b1b17');P.p(11,ey,'#ffffff');P.p(17,ey,'#ffffff');
    P.r(9,ey+3,2,1,o.blush||'#f2a2a0');P.r(19,ey+3,2,1,o.blush||'#f2a2a0');
    P.r(14,20+b,3,1,o.mouth||'#b0564a');if(o.smile){P.p(13,19+b,o.mouth||'#b0564a');P.p(17,19+b,o.mouth||'#b0564a');}
    P.r(8,15+b,1,4,skd);
    if(o.mole)P.p(12,ey+4,'#5a3a2a');
    if(o.hair)o.hair(P,b);
    if(o.glasses){const c=o.glasses;P.box(10,ey-1,4,4,c);P.box(16,ey-1,4,4,c);P.r(14,ey,2,1,c);P.r(8,ey,2,1,c);}
    if(o.sunglasses){P.r(10,ey-1,4,4,'#5c3a40');P.r(16,ey-1,4,4,'#5c3a40');P.p(11,ey,'#a87078');P.p(17,ey,'#a87078');P.r(10,ey-1,10,1,'#d8b048');P.r(8,ey,2,1,'#d8b048');}
    if(o.top)o.top(P,b);
    // 前手
    if(f.atk){
      P.r(21,ay+1,3,3,o.sleeve||o.shirt);P.r(24,ay+1,o.longSleeve?2:0,3,o.shirt);
      P.r(o.longSleeve?26:24,ay+1,o.longSleeve?3:5,3,sk);P.r(28,ay+1,2,3,skd);P.r(24,ay+3,5,1,skd);
    }else{
      P.r(21,ay,3,3,o.sleeve||o.shirt);P.r(21,ay+3,3,5,o.longSleeve?o.shirt:sk);P.r(21,ay+7,3,1,o.longSleeve?sk:skd);
      P.r(23,ay,1,8,o.longSleeve?o.shirtD:skd);
    }
    if(o.cuff){P.r(6,ay+2,3,1,o.cuff);if(f.atk)P.r(21,ay+3,3,1,o.cuff);else P.r(21,ay+2,3,1,o.cuff);}
    g.restore();
  };
}

// 髮型
function hairShort(col,hl){return (P,b)=>{
  P.e(15,10+b,8,4,col);P.r(7,9+b,2,9,col);P.r(21,10+b,2,6,col);
  P.r(9,12+b,4,3,col);P.r(13,12+b,2,2,col);P.r(15,12+b,6,3,col);P.p(10,15+b,col);P.p(18,15+b,col);P.p(20,15+b,col);
  P.r(11,7+b,5,1,hl);P.r(9,8+b,2,1,hl);P.r(17,8+b,2,1,hl);
};}
function hairMop(col,hl){return (P,b)=>{
  P.e(15,10+b,9,5,col);P.r(6,9+b,3,11,col);P.r(21,9+b,3,10,col);
  P.r(9,12+b,12,3,col);P.p(9,15+b,col);P.p(12,15+b,col);P.r(15,15+b,2,1,col);P.p(19,15+b,col);P.r(20,15+b,2,2,col);
  P.r(10,7+b,6,1,hl);P.r(17,8+b,3,1,hl);P.p(7,12+b,hl);
};}
function hairNeat(col,hl){return (P,b)=>{
  P.e(15,10+b,8,4,col);P.r(7,9+b,2,7,col);P.r(21,9+b,2,6,col);
  P.r(9,12+b,3,2,col);P.r(12,12+b,9,1,col);P.r(16,13+b,5,1,col);
  P.r(12,7+b,6,1,hl);P.p(11,8+b,hl);
};}
function hairGray(){return (P,b)=>{
  const c='#4a4c56',h='#9a9ca8';
  P.e(15,10+b,8,4,c);P.r(7,9+b,2,8,c);P.r(21,10+b,2,6,c);
  P.r(9,12+b,12,2,c);P.p(10,14+b,c);P.p(14,14+b,c);P.p(19,14+b,c);
  P.r(10,7+b,2,1,h);P.r(14,7+b,2,1,h);P.r(18,8+b,2,1,h);P.p(8,11+b,h);P.p(12,12+b,h);P.p(17,12+b,h);P.p(21,12+b,h);
};}
function hairPony(col,hl){return {
  back:(P,b)=>{P.r(3,10+b,4,4,col);P.r(2,13+b,4,8,col);P.r(3,21+b,3,3,col);P.p(4,24+b,col);P.r(5,10+b,2,2,'#3040a0');P.r(3,14+b,1,6,hl);},
  hair:(P,b)=>{
    P.e(15,10+b,8,4,col);P.r(7,9+b,2,10,col);P.r(21,10+b,2,8,col);
    P.r(9,12+b,12,2,col);P.r(9,14+b,1,2,col);P.r(11,14+b,2,1,col);P.r(15,14+b,1,1,col);P.r(18,14+b,2,1,col);P.p(20,15+b,col);
    P.r(11,7+b,5,1,hl);P.r(17,8+b,2,1,hl);
  }};}
function hairBob(){return {
  backHair:(P,b)=>{P.r(6,10+b,18,14,'#16141c');},
  hair:(P,b)=>{const c='#1c1a24',h='#4a4660';
    P.e(15,10+b,9,5,c);P.r(6,10+b,3,13,c);P.r(21,10+b,3,13,c);P.r(9,12+b,12,3,c);
    P.r(11,7+b,5,1,h);P.p(7,13+b,h);P.p(22,15+b,h);
  },
  top:(P,b)=>{const r='#e0202c',d='#a81420',l='#ff6a6a';
    P.r(7,8+b,16,2,r);
    P.tri(5,0+b,8,8,r,true);P.r(5,1+b,8,6,r);P.r(17,1+b,8,6,r);P.r(6,0+b,6,1,r);P.r(18,0+b,6,1,r);
    P.r(13,2+b,4,4,d);P.r(6,1+b,3,1,l);P.r(18,1+b,3,1,l);P.r(9,6+b,3,1,d);P.r(19,6+b,3,1,d);
  }};}
function hairBunny(){return {
  backHair:(P,b)=>{const c='#5a3222',h='#7a4a32';P.e(15,17+b,9,9,c);P.r(6,20+b,4,8,c);P.r(20,20+b,4,8,c);P.p(7,28+b,c);P.p(22,28+b,c);P.r(6,22+b,1,4,h);},
  hair:(P,b)=>{const c='#5a3222',h='#8a5a3a';
    P.e(15,10+b,9,5,c);P.r(6,10+b,3,12,c);P.r(21,10+b,3,11,c);
    P.r(9,12+b,12,3,c);P.p(9,15+b,c);P.p(13,15+b,c);P.p(16,15+b,c);P.p(20,15+b,c);
    P.r(11,7+b,4,1,h);P.p(7,14+b,h);P.p(22,17+b,h);
  },
  top:(P,b)=>{const w='#ffffff',pk='#f6a8c0',g='#e8e0e6';
    P.r(8,-4+b,4,12,w);P.r(18,-5+b,4,13,w);P.r(9,-3+b,2,8,pk);P.r(19,-4+b,2,9,pk);P.r(11,-4+b,1,10,g);P.r(21,-5+b,1,11,g);
    P.r(7,7+b,16,2,w);P.r(7,8+b,16,1,g);
  }};}

// 角色列表
const SPR={};
function buildSprites(){
  // 山頂小政（男）
  SPR.blue=frames(30,48,hum({shirt:'#2350e0',shirtD:'#1636a8',shirtL:'#4a74ff',pants:'#2a56e8',pantsD:'#1a3aaa',stripe:'#ffffff',shoes:'#cfc0a4',shoeL:'#e8dcc8',shoeS:'#a89878',
    collar:(P,b)=>{P.r(11,23+b,8,1,'#ffffff');P.r(11,24+b,8,1,'#2350e0');P.r(12,25+b,6,1,'#ffffff');},
    cuff:'#ffffff',logo:(P,b)=>{P.r(10,27+b,4,1,'#ffffff');P.p(11,26+b,'#ffffff');P.p(13,28+b,'#ffffff');},
    hair:hairShort('#1c1a20','#4a4656')}));
  // 山頂小薇（女，黑框眼鏡、馬尾、左眼下美人痣）
  const pony=hairPony('#221a1c','#54404a');
  SPR.red=frames(30,48,hum({shirt:'#e0242e',shirtD:'#a8161e',shirtL:'#ff5058',pants:'#e0242e',pantsD:'#a8161e',shoes:'#ffffff',shoeL:'#ffffff',shoeS:'#c8c8d0',
    collar:(P,b)=>{P.r(11,23+b,8,1,'#ffffff');P.r(12,24+b,6,1,'#ffffff');},cuff:'#ffffff',
    logo:(P,b)=>{P.r(10,27+b,3,1,'#ffffff');P.p(11,26+b,'#ffffff');},
    back:pony.back,hair:pony.hair,glasses:'#141414',mole:true,smile:true,blush:'#f59aa0'}));
  // 總務主任・棒球伯（黃色棒球衣，洛克人風）
  SPR.coach=frames(30,48,hum({shirt:'#f8bc18',shirtD:'#d4940a',shirtL:'#ffd860',pants:'#5c6068',pantsD:'#44474e',shoes:'#22222a',shoeL:'#40404a',belt:'#1a1a1a',
    collar:(P,b)=>{P.r(11,23+b,2,3,'#1c2a5c');P.r(17,23+b,2,3,'#1c2a5c');P.p(13,25+b,'#ffffff');P.p(16,25+b,'#ffffff');P.r(13,26+b,4,1,'#1c2a5c');P.p(15,28+b,'#ffe9a0');P.p(15,30+b,'#ffe9a0');},
    cuff:'#1c2a5c',logo:(P,b)=>{P.r(10,29+b,2,2,'#1c2a5c');P.r(13,29+b,2,2,'#1c2a5c');P.r(16,29+b,3,2,'#1c2a5c');},
    backItem:(P,b)=>{const w='#d8a060',d='#9a6a30',l='#f4c888';
      for(let i=0;i<14;i++){const x=Math.round(7-i*0.45),y=31+b-i,t=i>7?3:2;P.r(x-1,y,t,1,w);P.p(x-1,y,l);P.p(x+t-2,y,d);}
      P.r(6,30+b,3,2,'#3a2a1a');P.r(5,32+b,5,1,d);},
    hair:hairGray(),sunglasses:true}));
  // 紅衣主任（紅色 POLO，比心）
  SPR.chief=frames(30,48,hum({shirt:'#dc1e28',shirtD:'#a8121a',shirtL:'#ff4a52',pants:'#1e1e24',pantsD:'#101014',shoes:'#141414',shoeL:'#36363e',belt:'#0e0e10',
    collar:(P,b)=>{P.r(11,23+b,3,2,'#b0141c');P.r(16,23+b,3,2,'#b0141c');P.r(14,24+b,2,4,'#b0141c');P.p(15,26+b,'#ffffff');P.r(9,24+b,2,1,'#ffffff');P.r(19,24+b,2,1,'#ffffff');P.r(20,27+b,1,5,'#7a2aa8');P.r(9,27+b,1,5,'#7a2aa8');},
    logo:(P,b)=>{P.p(17,27+b,'#ffffff');P.p(18,27+b,'#ffffff');P.r(17,28+b,2,1,'#ffffff');},
    hair:hairNeat('#141218','#3e3a48'),glasses:'#3a3a44'}));
  // 提示老師（S__86179843：藍T、黑框眼鏡、蓬鬆黑髮）
  SPR.hint=frames(30,48,hum({shirt:'#3c72a2',shirtD:'#2a5680',shirtL:'#5a90c0',pants:'#1c1c22',pantsD:'#0e0e12',shoes:'#1c2a5c',shoeL:'#ffffff',shoeS:'#e03040',
    collar:(P,b)=>{P.r(12,23+b,6,1,'#2a5680');},hair:hairMop('#141216','#3a3640'),glasses:'#4a4a52',smile:true}));
  // 長耳族老師（白色洋裝、復活節籃）
  const bun=hairBunny();
  SPR.bunny=frames(30,48,hum({shirt:'#fdf4f8',shirtD:'#e6d6e0',shirtL:'#ffffff',skirt:'puffy',skirtC:'#fff8fb',ribbon:'#f6a0bc',shoes:'#fffaf0',shoeL:'#ffffff',sleeve:'#ffffff',
    collar:(P,b)=>{P.r(11,23+b,8,1,'#f6a0bc');P.r(13,24+b,4,2,'#f6a0bc');P.p(12,25+b,'#f6a0bc');P.p(17,25+b,'#f6a0bc');P.r(10,26+b,1,5,'#f6a0bc');P.r(19,26+b,1,5,'#f6a0bc');},
    backItem:(P,b)=>{const w='#b07a40',d='#7a4e22';P.r(1,33,8,5,w);P.r(1,35,8,1,d);P.r(1,37,8,1,d);P.box(2,28,6,6,d);P.p(2,32,'#ff9ac0');P.p(4,32,'#9ad8ff');P.p(6,32,'#fff08a');P.p(3,31,'#a8f0a8');},
    backHair:bun.backHair,hair:bun.hair,top:bun.top,smile:true,blush:'#f6a0a8'}));
  // 豪鬼主任（黑長裙、紅蝴蝶結、掃把）
  const bob=hairBob();
  SPR.witch=frames(30,48,hum({shirt:'#22202a',shirtD:'#121018',shirtL:'#3a3644',skirt:'long',shoes:'#e02a34',longSleeve:true,
    collar:(P,b)=>{P.r(12,23+b,6,3,'#141218');P.r(13,23+b,4,1,SK);},
    backItem:(P,b)=>{P.line(2,41,13,21,'#b08850');P.line(3,41,14,21,'#8a6430');P.r(0,36,6,6,'#c8a060');P.r(0,38,6,1,'#9a7840');P.p(1,41,'#9a7840');P.p(4,41,'#9a7840');P.r(2,36,3,1,'#6a4a20');},
    backHair:bob.backHair,hair:bob.hair,top:bob.top,smile:true,mouth:'#d0404a'}));

  // ---------- 吉祥物英雄 ----------
  const cape=(P,b,x,y,w,h)=>{P.r(x,y+b,w,h,'#c0141e');P.r(x,y+b,2,h,'#8a0c14');P.r(x+w-2,y+b,2,h,'#8a0c14');for(let i=0;i<w;i+=3)P.p(x+i,y+b+h,'#c0141e');};
  const stubLegs=(P,f,c,d,y)=>{let a=9,bb=17,l=0;if(f.walk===1){a=7;bb=19;}if(f.walk===-1){a=10;bb=16;l=1;}
    P.r(a,y,5,6,c);P.r(a+4,y,1,6,d);P.r(bb,y-l,5,6,c);P.r(bb+4,y-l,1,6,d);P.e(a+2,y+7,4,2,c);P.e(bb+3,y+7-l,4,2,c);P.r(a-1,y+8,8,1,d);P.r(bb,y+8-l,8,1,d);};
  const stubArms=(P,f,b,c,d,y)=>{P.r(3,y+b,4,7,c);P.r(3,y+6+b,4,2,d);
    if(f.atk){P.r(23,y+1+b,7,4,c);P.r(23,y+4+b,7,1,d);}else{P.r(23,y+b,4,7,c);P.r(26,y+b,1,7,d);}};

  // 月餅英雄
  SPR.moon=frames(32,50,(P,f)=>{const b=f.bob;
    cape(P,b,6,20,20,18);stubLegs(P,f,'#f0a838','#c8842a',38);stubArms(P,f,b,'#f0a838','#c8842a',26);
    P.e(16,22+b,13,13,'#a85418');P.e(16,22+b,12,12,'#d07a28');
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2;P.r(16+Math.cos(a)*12-1,22+b+Math.sin(a)*12-1,2,2,'#e8963a');}
    P.e(16,22+b,10,10,'#f6b440');P.e(16,22+b,8,8,'#dc922c');P.e(16,22+b,7,7,'#f6b440');
    P.r(10,14+b,3,1,'#dc922c');P.r(19,14+b,3,1,'#dc922c');P.r(10,30+b,3,1,'#dc922c');P.r(19,30+b,3,1,'#dc922c');
    P.r(12,19+b,2,2,'#1a1010');P.r(19,19+b,2,2,'#1a1010');P.p(12,19+b,'#888');P.p(19,19+b,'#888');P.r(15,22+b,3,1,'#1a1010');
    // 月字
    P.r(14,25+b,5,1,'#b86a1c');P.r(14,25+b,1,5,'#b86a1c');P.r(18,25+b,1,5,'#b86a1c');P.r(15,27+b,3,1,'#b86a1c');P.r(15,29+b,3,1,'#b86a1c');P.p(13,29+b,'#b86a1c');
    P.r(9,16+b,2,2,'#ffd87a');
  });
  // 針筒英雄
  SPR.syringe=frames(32,50,(P,f)=>{const b=f.bob;
    cape(P,b,5,14,22,24);stubLegs(P,f,'#f4f4f8','#c8ccd8',40);stubArms(P,f,b,'#f4f4f8','#c8ccd8',18);
    P.r(15,0+b,2,7,'#b8bcc8');P.p(15,0+b,'#ffffff');P.r(16,1+b,1,6,'#80848e');
    P.tri(11,6+b,10,4,'#2a8ae0',true);P.r(11,9+b,10,2,'#2a8ae0');P.r(12,8+b,2,2,'#7ac0ff');
    P.r(6,11+b,20,2,'#ffffff');P.r(6,12+b,20,1,'#d8dce8');
    P.r(8,13+b,16,24,'#ffffff');P.r(21,13+b,3,24,'#d8dce8');P.r(15,13+b,1,24,'#eceef4');
    P.r(10,22+b,11,13,'#9ae6e6');P.r(10,22+b,1,13,'#c4f4f4');
    for(let i=0;i<6;i++){P.r(11,23+b+i*2,i%2?3:6,1,'#1a1a22');}
    P.r(11,16+b,2,2,'#1a1a22');P.r(19,16+b,2,2,'#1a1a22');P.p(11,16+b,'#888');P.r(15,19+b,3,1,'#1a1a22');
    P.r(7,37,18,2,'#ffffff');P.r(7,38,18,1,'#d8dce8');P.r(13,39,6,2,'#e8eaf0');
    P.r(6,14+b,2,2,'#e02030');P.r(24,14+b,2,2,'#e02030');
  });
  // 中央山脈超人
  SPR.mountain=frames(32,50,(P,f)=>{const b=f.bob;
    cape(P,b,5,20,22,18);stubLegs(P,f,'#f6f0e2','#cfc6b0',38);stubArms(P,f,b,'#f6f0e2','#cfc6b0',22);
    P.tri(5,2+b,10,10,'#8e9098',true);P.tri(11,0+b,10,12,'#a0a2aa',true);P.tri(18,3+b,10,9,'#8e9098',true);
    P.tri(12,0+b,8,3,'#e0e2ea',true);P.tri(6,2+b,8,3,'#d0d2da',true);P.tri(19,3+b,8,3,'#d0d2da',true);
    P.r(6,10+b,20,28-b,'#2c6a34');P.e(16,36,10,3,'#2c6a34');
    const bands=['#3e8a44','#2c6a34','#4a9a4c','#24582c'];
    for(let k=0;k<4;k++){const y0=10+b+k*7;for(let x=6;x<26;x++){const h=Math.abs(((x+k*3)%8)-4);P.r(x,y0+h,1,3,bands[k]);}}
    P.r(6,10+b,2,28,'#245a2c');P.r(24,10+b,2,28,'#1e4c24');
    P.r(11,15+b,2,2,'#101010');P.r(19,15+b,2,2,'#101010');P.p(11,15+b,'#999');P.r(15,18+b,3,1,'#101010');
    // 山字
    const w='#f4eedc';P.r(11,24+b,1,6,w);P.r(15,22+b,2,8,w);P.r(20,24+b,1,6,w);P.r(11,29+b,10,1,w);
    P.r(6,21+b,2,2,'#e02030');P.r(24,21+b,2,2,'#e02030');
  });

  // ---------- 敵方怪人（40x54） ----------
  function monster(o){return (P,f)=>{const b=f.bob,A=o.armor,AD=o.armorD,T=o.trim,F=o.fur,FD=o.furD;
    let a=10,c2=23,l=0;if(f.walk===1){a=8;c2=25;}if(f.walk===-1){a=11;c2=22;l=1;}
    if(o.tail)o.tail(P,b);
    // 腿
    P.r(a,40,8,8,F);P.r(a+6,40,2,8,FD);P.r(c2,40-l,8,8,F);P.r(c2+6,40-l,2,8,FD);
    P.r(a,41,8,4,A);P.r(a,41,8,1,T);P.r(a,44,8,1,T);P.r(c2,41-l,8,4,A);P.r(c2,41-l,8,1,T);P.r(c2,44-l,8,1,T);
    P.e(a+3,49,6,3,F);P.e(c2+4,49-l,6,3,F);for(let i=0;i<3;i++){P.r(a-2+i*4,51,2,2,o.claw);P.r(c2-1+i*4,51-l,2,2,o.claw);}
    // 後手
    P.r(3,29+b,7,10,F);P.r(3,29+b,7,4,A);P.r(3,29+b,7,1,T);P.r(3,32+b,7,1,T);P.e(6,40+b,4,3,F);P.p(3,42+b,o.claw);P.p(6,43+b,o.claw);P.p(9,42+b,o.claw);
    // 身體
    P.e(20,36+b,12,8,F);P.r(9,26+b,22,12,A);P.r(26,26+b,5,12,AD);P.r(9,26+b,22,1,T);P.r(9,37+b,22,2,T);
    P.r(8,24+b,7,5,A);P.r(25,24+b,8,5,AD);P.r(8,24+b,7,1,T);P.r(25,24+b,8,1,T);
    for(let i=0;i<5;i++){P.p(11+i*4,28+b,'#d8d0c0');}P.p(13,38+b,'#d8d0c0');P.p(20,38+b,'#e8e0d0');P.p(27,38+b,'#d8d0c0');
    if(o.chest)o.chest(P,b);
    // 頭
    o.head(P,b);
    // 前手
    if(f.atk){P.r(30,29+b,9,7,F);P.r(30,29+b,6,7,A);P.r(30,29+b,1,7,T);P.r(35,29+b,1,7,T);P.p(39,30+b,o.claw);P.p(39,33+b,o.claw);P.r(37,35+b,2,1,FD);}
    else{P.r(30,29+b,7,10,F);P.r(30,29+b,7,4,A);P.r(30,29+b,7,1,T);P.r(30,32+b,7,1,T);P.e(33,40+b,4,3,F);P.p(31,42+b,o.claw);P.p(34,43+b,o.claw);P.p(36,42+b,o.claw);}
  };}
  const angryEyes=(P,b,x1,x2,y,brow)=>{
    P.r(x1,y+b,4,3,'#f6a018');P.r(x2,y+b,4,3,'#f6a018');P.r(x1+2,y+b,2,2,'#1a0a00');P.r(x2+1,y+b,2,2,'#1a0a00');P.p(x1,y+b,'#ffe08a');P.p(x2,y+b,'#ffe08a');
    P.line(x1-1,y-3+b,x1+4,y-1+b,brow);P.line(x1-1,y-2+b,x1+4,y+b,brow);P.line(x2+4,y-3+b,x2-1,y-1+b,brow);P.line(x2+4,y-2+b,x2-1,y+b,brow);};
  // 病毒怪人
  SPR.virus=frames(40,54,monster({fur:'#6e8a2a',furD:'#56701c',armor:'#8e8c94',armorD:'#64626c',trim:'#7a38a8',claw:'#3a1a4a',
    chest:(P,b)=>{P.e(20,31+b,3,3,'#6a2a8a');P.e(20,31+b,2,2,'#9a5ac0');for(let i=0;i<8;i++){const a=i/8*Math.PI*2;P.p(20+Math.cos(a)*5,31+b+Math.sin(a)*5,'#9a5ac0');}},
    head:(P,b)=>{for(let i=0;i<9;i++){const a=-Math.PI+i/8*Math.PI;const x=20+Math.cos(a)*14,y=14+b+Math.sin(a)*12;P.line(20+Math.cos(a)*9,14+b+Math.sin(a)*8,x,y,'#56701c');P.e(x,y,2,2,'#7a2a8a');P.p(x-1,y-1,'#b070d0');}
      P.e(20,15+b,10,9,'#6e8a2a');P.e(18,13+b,7,6,'#7e9a34');for(let i=0;i<14;i++)P.p(12+(i*7)%17,8+b+(i*5)%14,'#58741e');
      angryEyes(P,b,13,23,13,'#5a2080');P.r(13,19+b,14,4,'#3a0a10');for(let i=0;i<5;i++){P.tri(13+i*3,19+b,3,2,'#f4ecd8',false);P.tri(14+i*3,21+b,2,2,'#f4ecd8',true);}
    }}));
  // 裝甲犀牛
  SPR.rhino=frames(40,54,monster({fur:'#7a7a82',furD:'#5c5c64',armor:'#4a4448',armorD:'#34302f',trim:'#8a1a22',claw:'#2a2a30',
    tail:(P,b)=>{P.r(1,34+b,3,6,'#5c5c64');},
    chest:(P,b)=>{P.r(13,30+b,9,3,'#e8dcc0');P.tri(21,28+b,5,7,'#e8dcc0',false);P.r(21,28+b,1,7,'#e8dcc0');P.r(13,30+b,9,1,'#fff4dc');},
    head:(P,b)=>{P.tri(9,2+b,5,6,'#7a7a82',true);P.tri(27,2+b,5,6,'#7a7a82',true);P.p(11,5+b,'#d89aa0');P.p(29,5+b,'#d89aa0');
      P.e(20,14+b,11,10,'#7a7a82');P.e(18,12+b,8,6,'#8a8a92');P.e(24,19+b,8,5,'#6c6c74');
      for(let i=0;i<12;i++)P.p(11+(i*5)%18,7+b+(i*3)%12,'#62626a');
      angryEyes(P,b,12,22,11,'#3a3a40');
      P.tri(25,3+b,7,14,'#e8dcc0',true);P.r(27,4+b,2,10,'#fff4dc');P.r(30,10+b,1,7,'#c8b898');
      P.r(15,20+b,12,3,'#2a1018');P.tri(16,20+b,3,3,'#f4ecd8',false);P.tri(23,20+b,3,3,'#f4ecd8',false);P.p(20,22+b,'#f4ecd8');
    }}));
  // 颱風怪人
  SPR.typhoon=frames(40,54,monster({fur:'#7e828e',furD:'#626674',armor:'#4c4a50',armorD:'#363438',trim:'#2c3c6c',claw:'#2a2a34',
    tail:(P,b)=>{P.e(3,38+b,3,3,'#9ea2ae');P.p(3,38+b,'#5a6888');},
    chest:(P,b)=>{const s='#d8dce4';P.e(19,31+b,4,4,s);P.e(19,31+b,2,2,'#4c4a50');P.p(19,31+b,s);P.r(14,27+b,6,1,s);P.r(20,35+b,6,1,s);},
    head:(P,b)=>{const g1='#8a8e9a',g2='#6e7280',g3='#a8acb8';
      [[10,15,6],[30,15,6],[14,9,6],[26,9,6],[20,6,7],[20,15,10],[12,20,5],[28,20,5]].forEach(([x,y,r],i)=>P.e(x,y+b,r,r-1,i%2?g1:g2));
      P.e(20,3+b,5,3,g3);P.e(24,0+b,3,2,g3);P.e(20,6+b,4,2,'#5a6888');P.e(19,6+b,2,1,g3);
      for(let i=0;i<14;i++)P.p(8+(i*7)%25,5+b+(i*5)%17,g3);
      angryEyes(P,b,13,23,13,'#3c4060');P.r(15,20+b,10,2,'#2a2a34');P.tri(15,19+b,3,4,'#f0e8d8',false);P.tri(22,19+b,3,4,'#f0e8d8',false);
    }}));

  // ---------- 敵方支援 ----------
  // 小小犀牛戰鬥員（24x34）
  SPR.minion=frames(24,34,(P,f)=>{const b=f.bob,K='#26262c',KD='#18181c',W='#f4f0ea';
    let a=6,c=13,l=0;if(f.walk===1){a=4;c=15;}if(f.walk===-1){a=7;c=12;l=1;}
    P.r(a,24,5,7,K);P.r(c,24-l,5,7,K);P.r(a-1,30,6,3,KD);P.r(c,30-l,6,3,KD);
    P.r(2,16+b,4,6,K);P.e(3,22+b,2,2,KD);
    P.r(6,15+b,12,10,K);P.r(15,15+b,3,10,KD);P.r(6,23,12,1,KD);
    // 走れ
    P.r(7,17+b,4,1,W);P.r(8,16+b,1,4,W);P.r(7,20+b,4,1,W);P.p(10,19+b,W);P.r(12,17+b,1,4,W);P.r(13,17+b,2,1,W);P.r(14,18+b,1,3,W);P.p(15,20+b,W);
    P.tri(3,0+b,4,5,'#9a9aa2',true);P.tri(17,0+b,4,5,'#9a9aa2',true);P.p(5,3+b,'#d0d0d8');P.p(18,3+b,'#d0d0d8');
    P.e(12,9+b,7,7,K);P.tri(10,0+b,4,4,'#a0a0a8',true);P.p(12,1+b,'#d8d8e0');
    P.e(12,10+b,5,5,W);P.e(12,10+b,3,3,SK);P.r(10,9+b,1,2,'#2a1a1a');P.r(14,9+b,1,2,'#2a1a1a');P.r(11,12+b,3,1,'#b0564a');
    for(let i=0;i<5;i++)P.p(7+i*2.5,5+b+(i%2),'#8a8a8a');
    if(f.atk){P.r(18,17+b,6,4,K);P.e(22,19+b,2,2,KD);}else{P.r(18,16+b,4,6,K);P.e(20,22+b,2,2,KD);}
  });
  // 怪獸社長（32x64）
  SPR.president=frames(32,64,(P,f)=>{const b=f.bob,K='#16161a',KD='#242428',KL='#34343a',W='#ececec';
    P.r(10,52,5,10,'#0e0e10');P.r(18,52,5,10,'#0e0e10');P.r(9,60,7,4,'#0a0a0c');P.r(17,60,7,4,'#0a0a0c');P.r(10,60,2,1,'#3a3a40');P.r(18,60,2,1,'#3a3a40');
    for(let i=0;i<34;i++){const ww=16+Math.round(i*0.3);P.r(16-ww/2,18+i+(i<4?b:0),ww,1,K);}
    P.r(16,22+b,1,30,'#0c0c0e');P.r(22,20,3,32,KD);P.r(7,20,2,32,KL);
    P.r(4,22+b,4,20,K);P.r(25,22+b,4,20,KD);P.r(4,41+b,4,4,'#0a0a0c');P.r(25,41+b,4,4,'#0a0a0c');
    // 怪獸社長 字
    const gl=(x,y)=>{P.r(x,y+b,4,1,W);P.r(x+1,y+b,1,4,W);P.r(x,y+2+b,4,1,W);P.p(x+3,y+3+b,W);P.p(x,y+4+b,W);};
    gl(9,24);gl(17,24);gl(9,31);gl(17,31);
    P.e(16,10+b,9,10,K);P.tri(9,0+b,14,6,K,true);P.r(10,14+b,12,8,K);P.r(11,20+b,10,4,KD);
    P.e(16,12+b,6,6,'#000000');P.r(12,11+b,2,1,W);P.r(19,11+b,2,1,W);P.p(13,11+b,'#ffffff');P.p(19,11+b,'#ffffff');
    P.r(9,5+b,2,10,KL);
  });

  // ---------- 我方支援 ----------
  // 小紅豆（26x30）
  SPR.bean=frames(26,30,(P,f)=>{const b=f.bob,R='#e05a68',RD='#c03a4a',RL='#f28090';
    let l=0;if(f.walk)l=f.walk;
    P.r(7,23,4,4,R);P.r(15,23-Math.abs(l),4,4,R);P.e(8,27,3,2,R);P.e(17,27-Math.abs(l),3,2,R);
    P.r(1,9+b,4,6,R);P.e(3,9+b,2,2,R);P.r(21,9+b,4,6,R);P.e(23,9+b,2,2,R);
    P.e(13,15+b,9,10,R);P.e(16,17+b,6,7,R);P.r(19,10+b,2,12,RD);P.e(10,11+b,4,4,RL);
    P.r(7,15+b,1,5,'#f6e8e0');
    P.e(10,13+b,2,2,'#2a1210');P.e(16,13+b,2,2,'#2a1210');P.p(9,12+b,'#fff');P.p(15,12+b,'#fff');
    P.r(7,16+b,2,1,'#d03040');P.r(18,16+b,2,1,'#d03040');P.r(12,16+b,3,1,'#5a1a10');P.p(11,15+b,'#5a1a10');P.p(15,15+b,'#5a1a10');
    P.e(16,3+b,3,2,'#5aa040');P.e(20,2+b,3,2,'#4a8a34');P.p(15,2+b,'#8ad070');P.r(14,5+b,1,2,'#4a8a34');
  });
  // 巨型貓咪（72x80，坐姿賓士貓）
  SPR.cat=frames(72,80,(P,f)=>{const K='#17171c',KL='#2c2c36',W='#f4f4f0',b=f.bob;
    P.r(48,64,18,6,K);P.e(62,62,6,4,K);P.e(66,58,4,4,K);
    P.e(36,58,22,20,K);P.e(30,52,10,14,KL);
    P.e(36,48,9,14,W);P.tri(31,58,10,16,W,false);
    P.r(24,60,8,16,K);P.r(40,60,8,16,K);P.e(27,76,6,3,W);P.e(44,76,6,3,W);P.p(25,77,'#d0d0d0');P.p(28,77,'#d0d0d0');P.p(42,77,'#d0d0d0');P.p(45,77,'#d0d0d0');
    if(f.atk){P.r(48,30+b,8,18,K);P.e(54,28+b,7,5,W);P.p(50,24+b,'#f2a0b0');P.p(54,23+b,'#f2a0b0');P.p(58,24+b,'#f2a0b0');}
    P.tri(16,2+b,12,18,K,true);P.tri(44,2+b,12,18,K,true);P.tri(19,7+b,6,11,'#8a4a5a',true);P.tri(47,7+b,6,11,'#8a4a5a',true);
    P.e(36,26+b,19,16,K);P.e(30,20+b,10,8,KL);
    P.e(26,24+b,5,4,'#cce050');P.e(46,24+b,5,4,'#cce050');P.r(26,20+b,2,9,'#101008');P.r(46,20+b,2,9,'#101008');P.p(24,22+b,'#ffffff');P.p(44,22+b,'#ffffff');
    P.e(36,33+b,6,5,W);P.r(34,30+b,4,2,'#2a2a2a');P.p(35,34+b,'#2a2a2a');P.p(37,34+b,'#2a2a2a');P.p(36,33+b,'#2a2a2a');
    for(let i=0;i<3;i++){P.line(28,32+b+i*2,14,30+b+i*3,'#d8d8d8');P.line(44,32+b+i*2,58,30+b+i*3,'#d8d8d8');}
  });
  // 紅綠燈機器人（64x92），light 參數另外做
  function robot(light){return (P,f)=>{const G='#2f5c38',GD='#224430',GL='#4a7a52',M='#d6ccae',MD='#a89c80',J='#6a6a72',b=f.bob;
    // 披風
    P.r(4,22+b,56,52,'#b8121c');P.r(4,22+b,4,52,'#860a12');P.r(56,22+b,4,52,'#860a12');for(let i=0;i<56;i+=4)P.r(4+i,74+b,2,2,'#b8121c');
    // 腿
    [14,36].forEach((x,k)=>{const l=(f.walk&&k===1)?2:0;P.r(x,70-l,12,10,M);P.r(x+9,70-l,3,10,MD);P.r(x+3,74-l,6,2,J);P.r(x-3,80-l,18,10,M);P.r(x-3,88-l,18,3,'#3a3a40');P.r(x+11,80-l,4,10,MD);for(let i=0;i<4;i++)P.p(x-1+i*4,83-l,'#8a8070');});
    // 手
    P.r(0,26+b,8,24,M);P.r(0,26+b,8,3,J);P.r(0,36+b,8,2,J);P.r(6,26+b,2,24,MD);P.r(0,48+b,9,7,'#8a8a92');P.r(1,55+b,2,3,'#6a6a72');P.r(5,55+b,2,3,'#6a6a72');
    P.r(56,26+b,8,24,M);P.r(56,26+b,8,3,J);P.r(56,36+b,8,2,J);P.r(62,26+b,2,24,MD);P.r(55,48+b,9,7,'#8a8a92');P.r(57,55+b,2,3,'#6a6a72');P.r(61,55+b,2,3,'#6a6a72');
    // 機身
    P.r(10,2+b,44,68,G);P.r(12,0+b,40,2,G);P.r(48,2+b,6,68,GD);P.r(10,2+b,3,68,GL);
    for(let y=6;y<68;y+=10){P.p(14,y+b,'#9ab08a');P.p(50,y+b,'#7a9070');}P.r(10,20+b,44,1,GD);
    P.e(22,10+b,4,4,'#101014');P.e(42,10+b,4,4,'#101014');P.p(21,8+b,'#9a9aa8');P.p(41,8+b,'#9a9aa8');P.r(28,15+b,8,2,'#101014');
    const cols=[['#ff2a2a','#7a1a1a','#ffb0a0'],['#ffcc20','#7a6010','#fff0a0'],['#2aee4a','#14602a','#b0ffc0']];
    cols.forEach((c,i)=>{const y=31+i*14+b,on=light===4||light===i+1;P.e(32,y-1,10,3,GD);P.e(32,y,8,7,'#1a2a1e');P.e(32,y,7,6,on?c[0]:c[1]);if(on){P.e(30,y-2,3,2,c[2]);}P.r(22,y-8,20,2,GD);});
    P.r(10,27+b,4,4,'#c8202a');P.r(50,27+b,4,4,'#c8202a');P.p(11,28+b,'#ff8080');P.p(51,28+b,'#ff8080');
  };}
  SPR.robot=frames(64,92,robot(0));
  SPR.robotL=[1,2,3,4].map(l=>mk(64,92,P=>robot(l)(P,FR[0])));
  // 小貨車（84x46，側面朝右）
  SPR.truck=[0,1].map(k=>mk(84,46,P=>{
    P.r(4,2,52,4,'#4a5a48');P.r(3,5,54,2,'#3a4838');
    P.r(4,7,52,24,'#ece2c6');P.r(4,7,2,24,'#c8bc9e');P.r(54,7,2,24,'#c8bc9e');for(let x=10;x<54;x+=8)P.r(x,7,1,24,'#ddd2b4');
    // 海報：棒球伯頭像與字
    P.e(17,14,4,4,'#4a4c56');P.e(17,16,4,4,SK);P.r(14,15,7,2,'#5c3a40');P.r(11,21,13,8,'#f8bc18');P.r(14,21,7,2,'#1c2a5c');
    P.r(28,10,4,4,'#2a3a7c');P.r(33,10,4,4,'#2a3a7c');P.r(38,10,4,4,'#2a3a7c');P.r(43,10,4,4,'#2a3a7c');
    for(let i=0;i<5;i++)P.r(28+i*4,17,3,3,'#c02030');for(let i=0;i<5;i++)P.r(28+i*4,23,3,3,'#c02030');
    P.r(2,31,58,5,'#2e4f9a');P.r(2,31,58,1,'#4a6ac0');
    P.r(58,10,20,26,'#2e4f9a');P.r(62,7,14,4,'#2e4f9a');P.r(76,14,5,22,'#2e4f9a');P.r(58,10,2,26,'#4a6ac0');
    P.r(62,12,14,10,'#bcd8e8');P.r(63,13,4,6,'#ffffff');P.r(74,12,2,10,'#8ab0c8');P.r(66,24,6,1,'#1e3a7a');
    P.r(80,26,3,4,'#f0a020');P.r(79,30,4,3,'#e8e8e8');P.r(56,36,28,3,'#3a3a42');P.r(0,36,24,3,'#3a3a42');P.r(24,37,32,2,'#555560');
    [18,68].forEach(x=>{P.e(x,39,7,6,'#1c1c22');P.e(x,39,4,4,'#a0a0aa');P.p(x,39,'#40404a');
      if(k){P.p(x-2,37,'#40404a');P.p(x+2,41,'#40404a');}else{P.p(x+2,37,'#40404a');P.p(x-2,41,'#40404a');}});
  }));
}

// 白色受擊閃光版
const _flash=new WeakMap();
function flashOf(c){let f=_flash.get(c);if(f)return f;f=document.createElement('canvas');f.width=c.width;f.height=c.height;const g=f.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ffffff';g.fillRect(0,0,f.width,f.height);_flash.set(c,f);return f;}
const _tint=new Map();
function tintOf(c,col){const k=col;let m=_tint.get(c);if(!m){m={};_tint.set(c,m);}if(m[k])return m[k];const f=document.createElement('canvas');f.width=c.width;f.height=c.height;const g=f.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,f.width,f.height);m[k]=f;return f;}

// 放大到 UI 用的圖片
function spriteURL(c,scale){const s=document.createElement('canvas');s.width=c.width*scale;s.height=c.height*scale;const g=s.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,s.width,s.height);return s.toDataURL();}
