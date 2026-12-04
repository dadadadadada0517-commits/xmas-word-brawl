// ============ 聖誕英語大亂鬥：主程式 ============
'use strict';
const W=480,H=270,FY0=120,FY1=190,X0=16,X1=464,ROUND_TIME=40;
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];

const DIFF={
  easy:{qTime:0,need:3,foes:1,name:'簡單',grade:'低年級',hp:.8,atk:1.25,cd:1.6,react:.55,minEvery:9,minMax:2,minSpd:62,presP:.07,hints:3,opts:3,dashEvery:6},
  mid:{qTime:10,need:4,foes:2,name:'中等',grade:'中年級',hp:1,atk:1.05,cd:1.3,react:.35,minEvery:6.5,minMax:2,minSpd:74,presP:.16,hints:2,opts:3,dashEvery:4.8},
  hard:{qTime:6,need:5,foes:3,name:'困難',grade:'高年級',hp:1.1,atk:1.05,cd:1.05,react:.18,minEvery:4.2,minMax:2,minSpd:88,presP:.3,hints:1,opts:4,dashEvery:3.8},
};

const HEROES=[
  {id:'blue',name:'山頂小政',spr:'blue',hp:100,spd:68,melee:12,beam:{type:'laser',dmg:8,cd:.45,col:'#4aa8ff',col2:'#e0f4ff'},desc:'均衡型男生。藍色電漿三連發，又快又準！'},
  {id:'red',name:'山頂小薇',spr:'red',hp:92,spd:74,melee:10,beam:{type:'shot',kind:'heart',dmg:9,cd:.36,spd:270,col:'#ff5a8a'},desc:'速度最快的女生。扇形愛心三連射！'},
  {id:'moon',name:'月餅英雄',spr:'moon',hp:130,spd:54,melee:14,beam:{type:'shot',kind:'disc',dmg:12,cd:.6,spd:220,col:'#f6b440',pierce:true},desc:'耐打型。旋轉月餅迴力鏢，去回都會打到！'},
  {id:'syringe',name:'針筒英雄',spr:'syringe',hp:95,spd:64,melee:11,beam:{type:'shot',kind:'needle',dmg:6,cd:.22,spd:380,col:'#9ae6e6'},desc:'狙擊型。疫苗針射最遠、可穿透，打中還會讓敵人變慢！'},
  {id:'mountain',name:'中央山脈超人',spr:'mountain',hp:145,spd:50,melee:17,beam:{type:'shot',kind:'rock',dmg:15,cd:1.7,spd:190,col:'#9a9ca8'},desc:'力量型。慢慢舉起超大巨石丟出去，落地震動全場、範圍攻擊！'},
  {id:'bunny',name:'長耳族老師',spr:'bunny',hp:100,spd:66,melee:11,beam:{type:'shot',kind:'egg',dmg:10,cd:.45,spd:230,col:'#ffd0e8',splash:true},desc:'彈跳彩蛋！打中會爆開，再彈到下一個敵人（最多 3 個）！'},
  {id:'chief',name:'校長',spr:'chief',hp:115,spd:60,melee:13,beam:{type:'laser',dmg:10,cd:.55,col:'#ff3a5a',col2:'#ffe0ea',heart:true},desc:'雷射眼！雙眼射出雷射，一整排的敵人都會被打到！'},
];
// 隱藏夥伴：贏過一場就解鎖
const SECRET_WITCH={id:'witch',name:'豪鬼主任',spr:'witch',hp:105,spd:66,melee:10,beam:{type:'shot',kind:'star',dmg:10,cd:.42,spd:240,col:'#ffe04a'},desc:'隱藏夥伴！追蹤魔法星星會自己找敵人。只是腰不太好…'};
const witchUnlocked=()=>true; // 一開始就能選，連點五次加入
const ENEMIES=[
  {id:'virus',name:'病毒怪人',spr:'virus',hp:230,spd:46,ai:'spread',melee:10,range:110,beam:{kind:'spore',dmg:7,spd:150,col:'#a060d0'},lines:['病毒擴散～嘿嘿嘿！','你逃不掉的！','咳咳！感冒光線！']},
  {id:'rhino',name:'裝甲犀牛',spr:'rhino',hp:270,spd:44,ai:'dash',melee:13,range:40,beam:{kind:'horn',dmg:8,spd:210,col:'#e8dcc0'},lines:['衝撞！衝撞！','誰都擋不住我！','走廊是我的跑道！']},
  {id:'typhoon',name:'颱風怪人',spr:'typhoon',hp:250,spd:44,ai:'tornado',melee:11,range:130,beam:{kind:'tornado',dmg:12,spd:95,col:'#c8ccd4'},lines:['颱風來囉～','把你吹飛！','呼呼呼～']},
  {id:'witch',name:'豪鬼主任',spr:'witch',hp:210,spd:62,ai:'magic',melee:9,range:120,beam:{kind:'star',dmg:8,spd:220,col:'#ffe04a'},lines:['作業交了嗎？','上課不准吵！','魔法星星，發射！']},
];
const SUPS=[
  {id:'cat',name:'巨型貓咪',cost:1,cd:7,spr:'cat',tag:'範圍撲擊',desc:'跳出來撲向一個敵人，落地範圍內全部打到'},
  {id:'editor',name:'山頂小編',cost:1,cd:7,spr:'editor',tag:'衝撞一排',desc:'哭著衝過整個場地，撞飛同一排的敵人'},
  {id:'bean',name:'小紅豆',cost:1,cd:6,spr:'bean',tag:'全隊補血',desc:'幫我方三位英雄各補 25% 血量'},
  {id:'truck',name:'棒球伯',cost:2,cd:8,spr:'coach',tag:'貨車輾過',desc:'叫小貨車衝過一排，傷害很高（小心撞到自己人）'},
  {id:'robot',name:'號誌機器人',cost:4,cd:14,spr:'robot',tag:'全場大招',desc:'最強支援！紅黃綠燈雷射打全場所有敵人'},
];
const MINION_LINES=['我最愛走廊奔跑了！','走廊衝刺～！','跑起來就停不下來！','老師說不能跑…可是好好玩！','衝啊衝啊～'];
const PRES_LINES=['怪人們，變大吧！','社長命令：全力進攻！','哼哼…讓你見識社長的力量！'];

// ---------- 畫布與縮放 ----------
const cv=$('cv'),ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
const RES=cv.width/W; // 畫布用 2 倍解析度，像素角色細節更清楚
let SCALE=1;
function fit(){SCALE=Math.min(innerWidth/960,innerHeight/540);$('stage').style.transform='scale('+SCALE+')';}
addEventListener('resize',fit);fit();
function toLocal(e){const r=$('stage').getBoundingClientRect();return {x:(e.clientX-r.left)/SCALE,y:(e.clientY-r.top)/SCALE};}

// ---------- 背景（聖誕夜校園，預先繪製） ----------
let BG;
function buildBG(){
  BG=document.createElement('canvas');BG.width=W;BG.height=H;const g=BG.getContext('2d');
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0);};
  const sky=['#0c1030','#10163c','#141c48','#1a2356','#212b64','#2a3472'];
  for(let i=0;i<6;i++)R(0,i*16,W,16,sky[i]);
  for(let i=0;i<60;i++){const x=(i*97)%W,y=(i*53)%80;R(x,y,1,1,i%5?'#8a94c8':'#ffffff');}
  g.fillStyle='#fff6d0';g.beginPath();g.arc(400,26,12,0,7);g.fill();g.fillStyle='#2a3472';g.beginPath();g.arc(406,22,10,0,7);g.fill();
  // 遠山
  for(let x=0;x<W;x++){const h=8+Math.sin(x*.03)*5+Math.sin(x*.011)*7;R(x,88-h,1,h+10,'#1c2450');}
  // 校舍
  R(90,46,300,70,'#d8c49a');R(90,46,300,4,'#b8a47a');R(84,38,312,10,'#8a2a2a');R(84,46,312,2,'#5a1a1a');
  for(let i=0;i<9;i++)for(let j=0;j<2;j++){const x=104+i*32,y=58+j*26;R(x,y,20,16,'#3a2a20');R(x+1,y+1,18,14,(i+j)%3?'#ffe08a':'#ffc860');R(x+9,y+1,2,14,'#7a5a30');R(x+1,y+7,18,2,'#7a5a30');}
  R(226,84,28,32,'#5a3a24');R(228,86,24,30,'#7a4a2a');R(239,86,2,30,'#5a3a24');
  // 花圈與燈串
  [[150,92],[330,92]].forEach(([x,y])=>{g.fillStyle='#1e7a34';g.beginPath();g.arc(x,y,8,0,7);g.fill();g.fillStyle='#d8c49a';g.beginPath();g.arc(x,y,4,0,7);g.fill();R(x-2,y+6,4,3,'#e0202c');});
  const lc=['#ff4a4a','#4aff7a','#ffe04a','#4ab0ff'];
  for(let x=88;x<392;x+=6){const y=48+Math.round(Math.sin((x-88)/300*Math.PI*6)*2+2);R(x,y,2,2,lc[(x/6)%4|0]);}
  // 大聖誕樹
  const tree=(cx,base,s)=>{R(cx-3*s,base-6*s,6*s,8*s,'#5a3a20');
    for(let k=0;k<4;k++){const top=base-(18+k*14)*s,wd=(36-k*7)*s;for(let i=0;i<16*s;i++){const ww=wd*(i/(16*s));R(cx-ww/2,top+i,ww,1,i%4===0?'#1a6a2c':'#227a34');}}
    g.fillStyle='#ffe04a';R(cx-2*s,base-68*s,4*s,4*s,'#ffe04a');R(cx-1*s,base-70*s,2*s,8*s,'#ffe04a');R(cx-4*s,base-67*s,8*s,2*s,'#ffe04a');
    for(let i=0;i<14;i++){const yy=base-10*s-((i*13)%52)*s,ww=(36-((base-yy)/s-10)/2)*s*0.4;R(cx+((i*7)%9-4)*ww/4,yy,2,2,lc[i%4]);}
  };
  tree(46,128,1.4);tree(440,124,1);
  // 圍牆、雪堆
  R(0,112,W,18,'#7a5a42');for(let x=0;x<W;x+=12)R(x,112,2,18,'#5e4432');R(0,112,W,2,'#9a7a5a');
  for(let x=0;x<W;x+=3){const h=3+Math.round(Math.sin(x*.07)*2+Math.sin(x*.19)*1.5);R(x,110-h+2,3,h,'#eef4ff');}
  // 地板：透視磁磚（雪白校園廣場）
  const d=g.getImageData(0,0,W,H),a=d.data;
  for(let y=130;y<H;y++){const u=1800/(y-96);const row=Math.floor(u/9);
    for(let x=0;x<W;x++){const xw=(x-240)*u/60;const ck=(Math.floor(xw/2.2)+row)&1;
      let c=ck?[214,224,240]:[190,204,228];if(y<134)c=[170,186,214];
      const i=(y*W+x)*4;a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2];a[i+3]=255;}}
  g.putImageData(d,0,0);
  for(let i=0;i<40;i++){R((i*131)%W,140+(i*37)%120,3,1,'#ffffff');}
  R(0,130,W,2,'#8a9ab8');
}

// ---------- 小像素字（傷害數字） ----------
const DIG={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001111','+':'000010111010000'};
function drawNum(str,x,y,col,s){s=s||2;const w=str.length*4*s;let ox=Math.round(x-w/2);
  for(const ch of str){const m=DIG[ch];if(!m){ox+=4*s;continue;}
    for(let i=0;i<15;i++)if(m[i]==='1'){const px=ox+(i%3)*s,py=Math.round(y)+Math.floor(i/3)*s;ctx.fillStyle='#000';ctx.fillRect(px-1,py-1,s+2,s+2);}
    for(let i=0;i<15;i++)if(m[i]==='1'){ctx.fillStyle=col;ctx.fillRect(ox+(i%3)*s,Math.round(y)+Math.floor(i/3)*s,s,s);}
    ox+=4*s;}}

// ---------- 狀態 ----------
let MODE='title',SEL={hero:null,partners:[],diff:'easy'},B=null,lastT=0;
const KEYS={};

// ---------- 開場、選角 ----------
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));MODE=id;}
const heroById=id=>id==='witch'?SECRET_WITCH:HEROES.find(h=>h.id===id);
const ROLE={blue:'均衡型・雷射',red:'速度型・愛心彈',moon:'耐打型・穿透月餅',syringe:'連射型・疫苗針',mountain:'力量型・巨石砲',bunny:'範圍型・爆炸彩蛋',chief:'穩重型・比心雷射',
  virus:'散射・病毒孢子',rhino:'衝撞・犀牛角',typhoon:'追蹤・龍捲風',witch:'瞬移・魔法星星'};
let titleTimer=null;
function setupMenus(){
  // 標題：左右大頭像輪播＋角色跑馬燈
  const strip=$('titleStrip'),all=[...HEROES.map(h=>h.spr),...ENEMIES.map(e=>e.spr),'coach','bean','cat','robot','hint','president','minion'];
  for(let k=0;k<2;k++)all.forEach(s=>{const i=new Image();i.src=portraitURL(s);strip.appendChild(i);});
  let ti=0;const rollTitle=()=>{const h=HEROES[ti%HEROES.length],e=ENEMIES[ti%ENEMIES.length];ti++;
    $('tpLimg').src=portraitURL(h.spr);$('tnLb').textContent=h.name;$('tnLs').textContent=ROLE[h.id]||'';
    $('tpRimg').src=portraitURL(e.spr);$('tnRb').textContent=e.name;$('tnRs').textContent=ROLE[e.id]||'';};
  rollTitle();titleTimer=setInterval(()=>{if(MODE==='title')rollTitle();},2600);
  const go=()=>{if(MODE!=='title')return;AUDIO.play('click');show('select');refreshSel();AUDIO.bgm('select');};
  $('startBtn').onclick=go;addEventListener('keydown',e=>{if(MODE==='title'&&!e.repeat)go();});$('title').addEventListener('pointerdown',e=>{if(e.target.id!=='muteBtn')go();});
  // 選角：格鬥遊戲式名單
  const grid=$('rosterGrid');
  const order=['blue','red','moon','syringe','mountain','bunny','chief'];
  order.forEach(id=>{const h=heroById(id);const d=document.createElement('div');d.className='rc'+(id==='blue'?' boy':id==='red'?' girl':'');d.dataset.id=id;
    d.innerHTML=`<img src="${portraitURL(h.spr)}"><div class="nm">${h.name}</div>`;
    d.onclick=()=>pickHero(id);grid.appendChild(d);});
  const wc=document.createElement('div');wc.className='rc';wc.id='witchCard';wc.dataset.id='witch';wc.onclick=()=>{if(!witchUnlocked()){AUDIO.play('wrong');flashInfo('隱藏角色！贏一場比賽就能解鎖喔～');return;}if(SEL.partners.includes('witch')){pickHero('witch');return;}witchTap();};grid.appendChild(wc);
  $('cfYes').onclick=()=>{$('confirm').classList.remove('on');AUDIO.play('summon');if(SEL.partners.length>=2)SEL.partners.shift();SEL.partners.push('witch');refreshSel();flashInfo('豪鬼主任：「哼…好吧，我的老腰就借你們用一次！」');};
  $('cfNo').onclick=()=>{$('confirm').classList.remove('on');AUDIO.play('click');flashInfo('豪鬼主任：「哼，不選我也好，我的腰正好休息。」');};
  const rnd=document.createElement('div');rnd.className='rc';rnd.innerHTML='<div style="height:68px;display:flex;align-items:center;justify-content:center;font-family:Lilita One;font-size:44px;color:#c8d0ff">?</div><div class="nm">隨機夥伴</div>';
  rnd.onclick=()=>{const pool=order.filter(x=>x!==SEL.hero&&!SEL.partners.includes(x));if(!SEL.hero)return;while(SEL.partners.length<2&&pool.length)SEL.partners.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);AUDIO.play('click');refreshSel();};
  grid.appendChild(rnd);
  document.querySelectorAll('.dbtn').forEach(b=>b.onclick=()=>{SEL.diff=b.dataset.d;AUDIO.play('click');refreshSel();});
  $('backBtn').onclick=()=>{AUDIO.play('click');show('title');AUDIO.bgm('title');};
  $('goBtn').onclick=()=>{if(SEL.partners.length<2)return;AUDIO.play('charge');const r=$('ready');r.style.display='block';setTimeout(()=>{r.style.display='none';startVS();},900);};
  $('againBtn').onclick=()=>{AUDIO.play('click');startVS();};
  $('menuBtn').onclick=()=>{AUDIO.play('click');show('select');refreshSel();AUDIO.bgm('select');};
  $('muteBtn').onclick=e=>{e.stopPropagation();AUDIO.setMuted(!AUDIO.muted);$('muteBtn').textContent=AUDIO.muted?'🔇':'🔊';};
  // 支援：左下鍵帽
  const bar=$('supBar'),keys={cat:'Z',editor:'X',bean:'C',truck:'V',robot:'B'};
  SUPS.forEach(s=>{const b=document.createElement('button');b.className='sup';b.id='sup_'+s.id;
    const icon=`<img src="${iconURL(s.spr,'idle')}">`;
    b.innerHTML=`<div class="cap"><span class="key">${keys[s.id]}</span><span class="c">${'★'.repeat(s.cost)}</span>${icon}<div class="cd"></div></div><div class="n">${s.name}</div><div class="tg">${s.tag}</div><div class="tip"><b>${s.name}</b>（${s.cost} 顆星）<br>${s.desc}</div>`;
    b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();useSupport(s.id);};bar.appendChild(b);});
  $('hintImg').src=portraitURL('hint');
  $('hintBtn').onpointerdown=e=>{e.preventDefault();useHint();};
}
// 第一個選男生／女生當隊長，接著選兩位夥伴；再點一次可取消
function pickHero(id){
  AUDIO.play('click');
  if(id===SEL.hero){SEL.hero=null;SEL.partners=[];}
  else if(SEL.partners.includes(id))SEL.partners=SEL.partners.filter(x=>x!==id);
  else if(!SEL.hero){if(id==='blue'||id==='red')SEL.hero=id;else{flashInfo('隊長要先選男生（山頂小政）或女生（山頂小薇）喔！');return;}}
  else if(SEL.partners.length<2)SEL.partners.push(id);
  else{SEL.partners.shift();SEL.partners.push(id);}
  refreshSel();
  if(id===SEL.hero||SEL.partners.includes(id))pickSay(id,id===SEL.hero);
}
// 每選一個角色，他都會跳出來講一句話
const PICK_LINES={
  blue:{lead:['隊長交給我！大家跟我衝！','山頂小政，出發！英文我最拿手！'],mate:['好，我來幫忙！']},
  red:{lead:['隊長是我？眼鏡擦亮了，走吧！','山頂小薇準備完畢！速度第一！'],mate:['我來支援，跑最快的就是我！']},
  moon:{mate:['月餅英雄來了！中秋過了也很能打！','圓圓的身體，硬硬的拳頭！','聖誕節也可以吃月餅吧？']},
  syringe:{mate:['打針時間到！病毒退散！','乖，不會痛的～我負責遠程狙擊！','記得要勤洗手喔！']},
  mountain:{mate:['中央山脈超人，屹立不搖！','我有三千公尺高，交給我！','巨石準備好了！']},
  bunny:{mate:['長耳族老師來了～同學們上課囉！','我的長耳朵什麼都聽得到喔～','彩蛋準備好了！一起加油！']},
  chief:{mate:['校長來了！不過…計畫還沒寫完…','比心！校長愛大家！等一下還要開會…','這場打完要寫成果報告…好啦出發！']},
};
function pickSay(id,lead){
  const L=PICK_LINES[id];if(!L)return;const h=heroById(id);
  const arr=(lead&&L.lead)||L.mate||L.lead;const text=pick(arr);
  const box=$('confirm');$('cfImg').src=portraitURL(h.spr);box.querySelector('.q').textContent=text;
  box.querySelector('.s').textContent=h.name+(lead?' 成為隊長！':' 加入隊伍！');
  box.querySelector('.bb').style.display='none';box.style.pointerEvents='none';box.style.background='rgba(5,8,24,.35)';box.classList.remove('on');void box.offsetWidth;box.classList.add('on');
  clearTimeout(box._t);box._t=setTimeout(()=>box.classList.remove('on'),1500);
}
// 豪鬼主任要連點五次才肯加入，每次講的話都不一樣
const WITCH_TAPS=['我考卷還沒改完…','這題不是教過了？','我計畫還在寫…','我好想吃雞排…','好啦，就幫你吧！'];
let witchTaps=0;
function witchTap(){
  if(!SEL.hero){flashInfo('隊長要先選男生（山頂小政）或女生（山頂小薇）喔！');return;}
  const i=Math.min(witchTaps,WITCH_TAPS.length-1);witchTaps++;
  const box=$('confirm');$('cfImg').src=portraitURL('witch');box.querySelector('.q').textContent=WITCH_TAPS[i];
  box.querySelector('.s').textContent=i<WITCH_TAPS.length-1?'':'豪鬼主任加入隊伍！';
  box.querySelector('.bb').style.display='none';box.style.pointerEvents='none';box.style.background='rgba(5,8,24,.35)';box.classList.remove('on');void box.offsetWidth;box.classList.add('on');
  AUDIO.play(i<WITCH_TAPS.length-1?'click':'summon');
  clearTimeout(box._t);box._t=setTimeout(()=>box.classList.remove('on'),i<WITCH_TAPS.length-1?1300:1800);
  if(i===WITCH_TAPS.length-1){witchTaps=0;if(SEL.partners.length>=2)SEL.partners.shift();SEL.partners.push('witch');refreshSel();}
}
function askWitch(){
  if(!SEL.hero){flashInfo('隊長要先選男生（山頂小政）或女生（山頂小薇）喔！');return;}
  AUDIO.play('hint');$('cfImg').src=portraitURL('witch');$('confirm').classList.add('on');
}
function flashInfo(t){const el=$('heroInfo');el.textContent=t;el.style.color='#ffd23f';clearTimeout(el._t);el._t=setTimeout(()=>{el.style.color='';refreshSel();},1600);}
function refreshSel(){
  document.querySelectorAll('#rosterGrid .rc[data-id]').forEach(c=>{const id=c.dataset.id;c.classList.toggle('lead',id===SEL.hero);c.classList.toggle('pick',SEL.partners.includes(id));
    const old=c.querySelector('.badge');if(old)old.remove();
    if(id===SEL.hero||SEL.partners.includes(id)){const b=document.createElement('div');b.className='badge'+(id===SEL.hero?'':' p');b.textContent=id===SEL.hero?'隊長':'夥伴'+(SEL.partners.indexOf(id)+1);c.appendChild(b);}});
  const wc=$('witchCard');if(wc){const un=witchUnlocked();wc.classList.toggle('locked',!un);
    wc.innerHTML=un?`<img src="${portraitURL('witch')}"><div class="nm">豪鬼主任</div><div class="secret">隱藏</div>`:'<div class="lk">🔒</div><div class="nm">？？？</div><div class="secret">贏一場解鎖</div>';
    if(SEL.partners.includes('witch')){const b=document.createElement('div');b.className='badge p';b.textContent='夥伴'+(SEL.partners.indexOf('witch')+1);wc.appendChild(b);wc.classList.add('pick');}else wc.classList.remove('pick');}
  const lead=SEL.hero?heroById(SEL.hero):null;
  $('p1Img').src=lead?portraitURL(lead.spr):'';$('p1Img').style.visibility=lead?'visible':'hidden';
  $('p1Name').innerHTML=lead?`${lead.name}<span class="tag">${SEL.hero==='blue'?'男生':'女生'}</span>`:'請選隊長';
  $('p1Desc').textContent=lead?lead.desc:'先點「山頂小政」或「山頂小薇」';
  const sl=$('p1Slots');sl.innerHTML='';[0,1].forEach(i=>{const id=SEL.partners[i];const d=document.createElement('div');d.className='sl'+(id?' f':'');d.innerHTML=id?`<img src="${portraitURL(heroById(id).spr)}">`:'夥伴'+(i+1);sl.appendChild(d);});
  document.querySelectorAll('.dbtn').forEach(b=>b.classList.toggle('sel',b.dataset.d===SEL.diff));
  const d=DIFF[SEL.diff];$('modeDiff').textContent=d.name;$('cpuDiffName').textContent=d.name;
  $('cpuDesc').innerHTML=`${d.foes} 個怪人＋2 個小怪<br>${d.grade}單字・要答對 ${d.need} 題才能打倒怪人`;
  $('goBtn').disabled=!(SEL.hero&&SEL.partners.length===2);
  $('heroInfo').textContent=SEL.hero&&SEL.partners.length===2?'隊伍完成！按「出發！」開始戰鬥':(SEL.hero?`再選 ${2-SEL.partners.length} 位夥伴`:'先選隊長：男生或女生');
}
function startVS(){
  show('vs');const team=[SEL.hero,...SEL.partners].map(heroById),n=DIFF[SEL.diff].foes;
  $('vsLimg').src=portraitURL(team[0].spr);$('vsLnm').textContent=team[0].name+' 隊';
  const L=$('vsLteam');L.innerHTML='';team.forEach(h=>{const d=document.createElement('div');d.innerHTML=`<img src="${portraitURL(h.spr)}"><span>${h.name}</span>`;L.appendChild(d);});
  $('vsMsg').textContent='電腦正在挑選對手…';$('vsRteam').innerHTML='';
  const pool=ENEMIES.filter(e=>!team.some(h=>h.spr===e.spr)).sort(()=>Math.random()-.5),foes=pool.slice(0,n);
  let k=0;const spin=setInterval(()=>{const e=ENEMIES[k++%ENEMIES.length];$('vsRimg').src=portraitURL(e.spr);$('vsRnm').textContent=e.name;AUDIO.play('click',.4);
    if(k>14){clearInterval(spin);$('vsRimg').src=portraitURL(foes[0].spr);$('vsRnm').textContent=foes.map(f=>f.name).join('・');
      const R=$('vsRteam');[...foes,{name:'小小犀牛戰鬥員 x2',spr:'minion'}].forEach(f=>{const d=document.createElement('div');d.innerHTML=`<img src="${portraitURL(f.spr)}"><span>${f.name}</span>`;R.appendChild(d);});
      $('vsMsg').textContent='電腦選擇了：'+foes.map(f=>f.name).join('、')+'！';AUDIO.play('charge');
      setTimeout(()=>startMatch(team,foes),1600);}},100);
}

// ---------- 戰鬥 ----------
function newEnt(kind,def,sprKey,x,y,face,base){
  return {kind,def,set:SETS[sprKey],x,y,winT:0,atkDur:.2,atkKind:'shoot',z:0,vz:0,vx:0,vy:0,kb:0,face,hp:def.hp,maxhp:def.hp,cd:1,spc:3,mcd:0,atkT:0,hurtT:0,flash:0,inv:0,anim:Math.random()*2,moving:false,size:1,base:base||1,dead:false,think:0,jx:0,jy:0,tele:0,dash:0};
}
const battleTrack=()=>B&&B.diff==='hard'?'battle_hard':'battle';
function startMatch(team,e){
  const D=DIFF[SEL.diff];
  const foes=Array.isArray(e)?e:[e];
  B={diff:SEL.diff,D,team,heroDef:team[0],enemyDefs:foes,enemyDef:foes[0],round:1,wins:[0,0],results:[],stars:0,combo:0,stats:{ok:0,bad:0,words:new Set()},supCd:{}};
  show('battle');
  const card=(id,spr,name,who,foe)=>`<div class="card${foe?' foe':''}${who==='隊長'?' lead':''}" id="${id}"><img src="${portraitURL(spr)}"><span class="who">${who}</span><div class="nm">${name}</div><div class="hpb"><i id="${id}b"></i>${foe?Array.from({length:D.need-1},(_,k)=>`<span class="seg" style="left:${(k+1)/D.need*100}%"></span>`).join(''):''}</div><div class="num" id="${id}n"></div></div>`;
  $('leadNm').textContent=team[0].name;$('leadImg').dataset.m='';
  $('team').innerHTML=team.map((h,i)=>card('tm'+i,h.spr,h.name,i===0?'隊長':'夥伴',false)).join('');
  $('foes').innerHTML=foes.map((f,i)=>card('fo'+i,f.spr,f.name,'CPU',true)).join('');
  const sb=$('stageBanner');sb.classList.remove('on');void sb.offsetWidth;sb.classList.add('on');
  AUDIO.bgm(battleTrack());
  startRound();
}
function startRound(){
  const D=B.D;

  const pos=[[112,148],[76,178],[76,118]];
  B.heroes=B.team.map((d,i)=>{const e=newEnt('hero',Object.assign({},d,{hp:Math.round(d.hp*.75)}),d.spr,pos[i][0],pos[i][1],1,1);e.cd=rnd(.2,.8);e.slot=i;return e;});
  B.hero=B.heroes[0];
  const n=B.enemyDefs.length,bpos=n===1?[[372,148]]:n===2?[[364,124],[392,172]]:[[356,116],[402,148],[356,180]];
  B.bosses=B.enemyDefs.map((d,i)=>{const ed=Object.assign({},d,{hp:Math.round(d.hp*D.hp)});const b=newEnt('boss',ed,ed.spr,bpos[i][0],bpos[i][1],-1,1.12);b.spc=D.dashEvery+i*1.3;b.cd=1+i*.5;b.slot=i;return b;});
  B.boss=B.bosses[0];
  B.ents=[...B.heroes,...B.bosses];
  [[440,130],[440,172]].forEach(([x,y])=>{const m=newEnt('minion',{hp:30,melee:5,spd:B.D.minSpd},'minion',x,y,-1,.95);m.spc=rnd(.5,2);B.ents.push(m);});B.projs=[];B.lasers=[];B.parts=[];B.nums=[];B.sums=[];B.pres=null;
  B.meteors=[];B.need=D.need;B.segDone=0;B.time=ROUND_TIME;B.minT=D.minEvery*.7;B.presT=5;B.atkBuff=0;B.hintsLeft=D.hints;B.shake=0;B.flashA=0;B.flashC='#fff';
  B.phase='intro';B.phaseT=0;B.input={x:0,y:0,fire:false,melee:false};B.freeze=false;$('cv').classList.remove('lose');$('endCard').classList.remove('on');
  clearBubbles();clearDlg();B.lastWin=null;if(window.VFX)VFX.clear();
  AUDIO.bgm(battleTrack());
  banner('ROUND '+B.round,'準備開始！');B.chatT=4;enterLines();AUDIO.play('round_start');
  renderRounds();nextQ();
}
function banner(t,s,dur){const b=$('banner');b.innerHTML=t+(s?'<small>'+s+'</small>':'');b.style.display='block';clearTimeout(b._t);b._t=setTimeout(()=>b.style.display='none',dur||1100);}
function renderRounds(){const r=$('rounds');r.innerHTML='';for(let i=0;i<3;i++){const s=document.createElement('span');const res=B.results[i];if(res==='w')s.className='w';if(res==='l')s.className='l';r.appendChild(s);}}

// 回合結束字卡：主角大頭像＋標題
function endCard(win,title,sub){
  const c=$('endCard'),lead=B.team[0],mood=win===true?'cheer':win===false?'sad':'idle';
  $('ecImg').src=(typeof PORTRAITS!=='undefined'&&PORTRAITS[lead.spr+'_'+mood])||portraitURL(lead.spr);
  $('ecT').textContent=title;$('ecT').dataset.t=title;$('ecS').textContent=sub;
  c.className='on '+(win===true?'win':win===false?'lose':'win');void c.offsetWidth;
  clearTimeout(c._t);const tp=$('ecTap');tp.classList.remove('on');c._t=setTimeout(()=>tp.classList.add('on'),900);
}
// 回合結束後，點畫面或按 Enter／空白鍵才繼續
function tryContinue(){if(B&&B.waitNext&&performance.now()>=B.waitNext.at){AUDIO.play('click');B.waitNext.go();return true;}return false;}
addEventListener('pointerdown',e=>{if(MODE==='battle'&&B&&B.waitNext){if(e.target&&e.target.id==='muteBtn')return;tryContinue();e.preventDefault();e.stopPropagation();}},true);
addEventListener('keydown',e=>{if(MODE==='battle'&&B&&B.waitNext&&(e.code==='Enter'||e.code==='Space'||e.code==='NumpadEnter')){e.preventDefault();tryContinue();}},true);
function roundEnd(win,why){
  if(B.phase!=='fight')return;
  B.phase='end';B.phaseT=0;B.lastWin=win;coachSay(win===true?'cheer':win===false?'sad':'idle',win===true?'贏了！大家好厲害！':win===false?'沒關係，下一回合一定可以！':'平手！再來一次！',2600);
  if(win===true){B.wins[0]++;B.results.push('w');}else if(win===false){B.wins[1]++;B.results.push('l');}else B.results.push('d');
  renderRounds();
  AUDIO.play(why==='time'?'timeup':'ko');
  const lead=B.team[0];
  if(win===true){
    // 贏：全隊歡呼、彩帶金光、勝利字卡
    B.heroes.forEach(h=>{if(h.dead){h.dead=false;h.hp=1;}h.winT=99;h.hurtT=0;h.stunT=0;h.vx=h.vy=0;h.vz=140;});
    bossesAlive().forEach(b=>{b.hurtT=99;});
    for(let i=0;i<60;i++)B.parts.push({x:rnd(40,440),y:rnd(FY0,FY1),z:rnd(60,140),vx:rnd(-40,40),vy:0,vz:rnd(-20,40),life:2.4,max:2.4,col:pick(['#ffd23f','#ff4d7a','#38d6ff','#3fe07a','#ffffff']),sz:3,grav:40});
    heroesAlive().forEach(h=>fx('gold',h.x,h.y-40,{scale:.7}));
    AUDIO.play('win',.8);
    say(lead.spr,lead.name,lineFor(B.hero,'win')||'耶！我們贏了！');
    endCard(true,'勝利！',B.round>=1&&B.wins[0]>=2?'整場勝利！好厲害！':'這回合我們贏了！');
  }else if(win===false){
    // 輸：畫面定格、變灰，英雄維持被打中的動作
    B.freeze=true;$('cv').classList.add('lose');
    B.heroes.forEach(h=>{h.koShow=h.dead;h.dead=false;h.hurtT=99;h.flash=0;h.vx=h.vy=0;});
    bossesAlive().forEach(b=>b.winT=99);
    AUDIO.play('lose',.8);
    say(lead.spr,lead.name,lineFor(B.hero,'lose')||'嗚…輸了…');
    endCard(false,why==='time'?'時間到…':'輸了…',B.wins[1]>=2?'下次多答對幾題就能贏！':'下一回合再加油！');
  }else endCard(null,'平手！','再來一回合！');
  // 停在勝利／輸了的畫面，按一下才繼續
  const last=B.wins[0]>=2||B.wins[1]>=2||B.round>=5;$('ecTap').textContent=last?'▶ 點一下看結果':'▶ 點一下進入下一回合';
  B.waitNext={at:performance.now()+900,go:()=>{if(!B||MODE!=='battle')return;B.waitNext=null;$('endCard').classList.remove('on');if(last){matchEnd();return;}B.round++;startRound();}};
}
function matchEnd(){
  const win=B.wins[0]>B.wins[1];const newUnlock=false;if(win){try{localStorage.setItem('xmasWitch','1');}catch(e){}}
  $('cv').classList.remove('lose');$('endCard').classList.remove('on');show('result');clearBubbles();clearDlg();if(window.VFX)VFX.clear();
  AUDIO.bgm(win?'victory':'defeat');AUDIO.play(win?'win':'lose');
  $('resTitle').innerHTML=win?'<div class="t3d gold" data-t="勝利！">勝利！</div><div class="t3sub">VICTORY</div>':'<div class="t3d blue" data-t="再接再厲！">再接再厲！</div><div class="t3sub">TRY AGAIN</div>';
  const s=B.stats,tot=s.ok+s.bad,acc=tot?Math.round(s.ok/tot*100):0;
  $('resBody').innerHTML=`${B.team.map(h=>h.name).join('・')} VS ${B.enemyDefs.map(e=>e.name).join('・')}（${B.D.name}・${B.D.grade}）<br>回合比分 ${B.wins[0]} : ${B.wins[1]}<br>答對 ${s.ok} 題　答錯 ${s.bad} 題　正確率 ${acc}%${newUnlock?'<div style="color:#ffd23f;font-size:22px;margin-top:6px">🔓 隱藏夥伴「豪鬼主任」解鎖了！</div>':''}<div id="resWords">這次學會的單字：${[...s.words].join('、')||'（下次多答幾題吧！）'}</div>`;
}

// ---------- 題目 ----------
function nextQ(){
  const list=WORDS[B.diff];B.recent=B.recent||[];
  let w;do{w=pick(list);}while(B.recent.includes(w[0])&&B.recent.length<list.length-2);
  B.recent.push(w[0]);if(B.recent.length>8)B.recent.shift();
  const n=B.D.opts,opts=[w];
  while(opts.length<n){const o=pick(list);if(!opts.includes(o))opts.push(o);}
  opts.sort(()=>Math.random()-.5);
  B.q={w,opts,answered:false,tries:0,lock:0,hinted:false,tLeft:B.D.qTime};let qb=$('qbar');if(!qb){qb=document.createElement('div');qb.id='qbar';qb.innerHTML='<i></i>';$('quiz').appendChild(qb);}qb.style.display=B.D.qTime?'block':'none';
  const qt=$('qText');
  qt.innerHTML=(w[2]?`<span class="emo">${w[2]}</span>`:'')+`<span class="zh">${w[1]}</span><span class="lv">${B.D.grade}｜選出正確的英文</span>`;
  const box=$('opts');box.innerHTML='';[qt,box].forEach(el=>{el.classList.remove('qin');void el.offsetWidth;el.classList.add('qin');});
  opts.forEach((o,i)=>{const b=document.createElement('button');b.className='opt';b.innerHTML='<span class="k">'+(i+1)+'</span>'+o[0];
    b.style.fontSize=(o[0].length>11?17:o[0].length>8?20:n>3?23:27)+'px';
    b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();answer(i);};box.appendChild(b);});
  $('combo').textContent=B.combo>=2?'連續答對 x'+B.combo:'';
}
function answer(i){
  const q=B.q;if(!q||q.answered||q.lock>0)return;
  const btn=$('opts').children[i];if(!btn||btn.classList.contains('bad'))return;
  const o=q.opts[i];
  if(o===q.w){
    q.answered=true;btn.classList.add('good');AUDIO.play('correct');setTimeout(()=>AUDIO.play('star',.5),120);setTimeout(()=>AUDIO.word(o[0]),380);quizFx(true,btn);
    coachSay(B.combo>=2?'cheer':'happy',B.combo>=2?'連續 '+(B.combo+1)+' 題答對！太強了！':pick(['答對了！好棒！','沒錯！就是 '+o[0]+'！','太厲害了！必殺技發射！']),1900);
    B.stats.ok++;B.stats.words.add(o[0]);
    if(q.tries===0){B.combo++;addStar(1);powerShot(1);if(B.combo%3===0){addStar(1);say(B.hero.def.spr,B.hero.def.name,'連續答對 '+B.combo+' 題！多一顆星！');}else bubble(B.hero,o[0]+'！全隊必殺！');}
    else{powerShot(.5);bubble(B.hero,o[0]+'！記住了！');}
    heroesAlive().forEach(h=>{spawnSparkle(h.x,h.y-30,'#ffe04a',8);const v=Math.round(h.maxhp*(q.tries===0?.1:.05));h.hp=Math.min(h.maxhp,h.hp+v);B.nums.push({x:h.x,y:h.y-40,val:'+'+v,col:'#7dff9a',life:.8});});
    setTimeout(()=>{if(B&&B.q===q)nextQ();},750);
  }else{
    q.tries++;B.combo=0;B.stats.bad++;btn.classList.add('bad');AUDIO.play('wrong');q.lock=.8;quizFx(false);coachSay('worried',pick(['哎呀…不是這個，再想想！','差一點！再看一次中文！','別緊張，還有機會！']),1900);
    if(B.hero&&B.phase==='fight'){heroesAlive().forEach(h=>h.stunT=.7);bubble(B.hero,'啊…答錯了，再想想！');}
    $('combo').textContent='';
  }
}
function addStar(n){B.stars=Math.min(6,B.stars+n);AUDIO.play('star',.6);}
function useHint(){
  if(!B||MODE!=='battle')return;const q=B.q;
  if(!q||q.answered||q.hinted)return;
  if(B.hintsLeft<=0){say('hint','提示老師','提示用完了喔！相信自己，你一定想得出來！');return;}
  B.hintsLeft--;q.hinted=true;AUDIO.play('hint');coachSay('happy','謝謝老師！我知道是哪個了！',2200);
  const idx=q.opts.indexOf(q.w);$('opts').children[idx].classList.add('hint');
  const w=q.w[0];say('hint','提示老師',`「${q.w[1]}」的英文是 ${w[0].toUpperCase()} 開頭、共 ${w.replace(/ /g,'').length} 個字母，就是發亮的那個！`,3);
}

// ---------- 支援 ----------
function useSupport(id){
  if(!B||B.phase!=='fight')return;
  const s=SUPS.find(x=>x.id===id);if(B.stars<s.cost||(B.supCd[id]||0)>0)return;
  if(id!=='atk'&&B.sums.some(m=>m.type===id))return;
  B.stars-=s.cost;B.supCd[id]=s.cd;AUDIO.play('summon');
  const h=B.hero,bo=B.boss;
  if(id==='editor'){const ens=enemies(),tg=ens.length?pick(ens):null,lane=clamp(tg?tg.y:(FY0+FY1)/2,FY0+18,FY1);B.sums.push({type:'editor',t:0,x:X0-20,y:lane,face:1,hitSet:new Set(),phase:'sad'});say('editor','山頂小編',pick(['嗚嗚…雖然我是壯漢，不是撞漢啊！','為什麼又是我…好啦，我撞！','我是壯漢…不是撞漢啦～！']),2.4);return;}
  if(id==='bean')B.sums.push({type:'bean',t:0,x:clamp(h.x-60,X0,X1),y:h.y+2,healed:false});
  if(id==='cat'){const ens=enemies(),tg=pick(ens),sx=clamp(h.x-26,X0+30,X1-30),sy=clamp(h.y+12,136,FY1);B.sums.push({type:'cat',t:0,x:sx,y:sy,z:0,sx:0,sy:0,tgt:tg,tx:tg?tg.x:sx+120,ty:tg?tg.y:sy,hit:false,face:tg&&tg.x<sx?-1:1});}
  if(id==='truck')B.sums.push({type:'truck',t:0,x:-20,y:FY0+6,tx:0,lane:0,hitSet:new Set(),sorry:false,started:false});
  if(id==='robot')B.sums.push({type:'robot',t:0,x:240,y:FY1-6,z:220,fired:false,landed:false});
}
function updateSums(dt){
  const h=lowestHero()||B.hero;
  for(const m of B.sums){m.t+=dt;
    if(m.type==='bean'){
      if(m.t<.8){m.x+=(h.x-26-m.x)*dt*4;m.y+=(h.y+2-m.y)*dt*4;m.z=Math.abs(Math.sin(m.t*12))*6;}
      else{m.z=0;if(!m.healed){m.healed=true;AUDIO.play('heal');say('bean','小紅豆','補血囉！大家加油～！');heroesAlive().forEach(x=>{fx('healfield',x.x,x.y);fx('heal',x.x,ezTop(x));const v=Math.round(x.maxhp*.25);x.hp=Math.min(x.maxhp,x.hp+v);B.nums.push({x:x.x,y:x.y-50,val:'+'+v,col:'#7dff9a',life:1});for(let i=0;i<6;i++)B.parts.push({x:x.x+rnd(-14,14),y:x.y,z:rnd(10,40),vx:0,vy:0,vz:rnd(20,50),life:1,max:1,col:'#ff6a8a',type:'heart',grav:0});});}}
      if(m.t>2.2)m.done=true;
    }
    if(m.type==='cat'){
      if(m.t===dt||!m.said){m.said=true;say('cat','巨型貓咪','喵嗚～！看我的超級飛撲！');AUDIO.play('cat');}
      if(m.t<.6){m.alpha=Math.min(1,m.t/.15);m.z=m.t<.25?Math.sin(m.t/.25*Math.PI)*22:0;if(m.t<.05)fx('puff',m.x,m.y-10,{scale:1.2});} // 砰！跳出來
      else if(m.t<1.15){const k=(m.t-.6)/.55;if(!m.sx){m.sx=m.x;m.sy=m.y;let tg=m.tgt;if(!tg||tg.dead){const ens=enemies();tg=ens.length?pick(ens):null;}if(tg){m.tx=tg.x;m.ty=Math.max(tg.y,128);}m.face=m.tx>=m.sx?1:-1;}
        m.x=m.sx+(m.tx-m.sx)*k;m.y=m.sy+(m.ty-m.sy)*k;m.z=Math.sin(k*Math.PI)*90;m.alpha=1;}
      else{m.z=0;if(!m.hit){m.hit=true;B.shake=10;AUDIO.play('crash');ring(m.x,m.y,'#ffffff');ring(m.x,m.y,'#ffd23f');fx('shock',m.x,m.y,{scale:1.2});fx('puff',m.x,m.y-10,{scale:1.4});fx('ink',m.x,m.y-20,{scale:.8});
          enemies().forEach(e=>{const d=Math.hypot(e.x-m.x,(e.y-m.y)*1.6);if(d<56){hurt(e,d<26?42:30,m.x,230);e.vz=100;}});}
        if(m.t>1.9)m.alpha=Math.max(0,1-(m.t-1.9)/.6);if(m.t>2.5)m.done=true;}
    }
    if(m.type==='editor'){
      if(m.t<.9){m.x+=(X0+30-m.x)*Math.min(1,dt*6);if(Math.random()<.3)B.parts.push({x:m.x+4,y:m.y,z:40,vx:rnd(-20,20),vy:0,vz:rnd(10,40),life:.6,max:.6,col:'#7fd0ff',sz:2,grav:160});} // 站著哭
      else{if(m.phase!=='run'){m.phase='run';AUDIO.play('charge',.7);fx('dust',m.x,m.y-6,{scale:1.2});}
        m.x+=330*dt;
        if(Math.random()<.6)B.parts.push({x:m.x-6,y:m.y,z:rnd(34,44),vx:rnd(-80,-30),vy:rnd(-8,8),vz:rnd(10,40),life:.5,max:.5,col:'#9ad8ff',sz:2,grav:140}); // 一路飆淚
        if(Math.random()<.4)B.parts.push({x:m.x-10,y:m.y,z:2,vx:-50,vy:0,vz:10,life:.35,max:.35,col:'#d8dce8',sz:3,grav:0});
        enemies().forEach(e=>{if(!m.hitSet.has(e)&&Math.abs(e.y-m.y)<18&&Math.abs(e.x-m.x)<20){m.hitSet.add(e);hurt(e,32,m.x-10,360);e.vz=130;B.shake=Math.max(B.shake,6);AUDIO.play('crash',.6);fx('burst',e.x,ezTop(e),{scale:.6});if(m.hitSet.size===1)bubble(m,pick(['對不起！對不起！','嗚哇——讓開！','撞到了…嗚嗚']),'');}});
        if(m.x>X1+40)m.done=true;}
    }
    if(m.type==='editor'){const S=SETS.editor,s=ds(m.y)*SUM_SCALE.editor;shadow(m.x,m.y,10);const img=m.phase==='run'?frameAt(S,'walk',m.t,13):frameAt(S,'sad',m.t,2);drawSprite(img,m.x,m.y,0,s,1);
    if(m.phase!=='run'){const top=m.y-IH(S.idle[0])*s;ctx.fillStyle='#9ad8ff';for(let i=0;i<2;i++){const k=(m.t*2+i*.5)%1;ctx.fillRect(Math.round(m.x+6+i*4),Math.round(top+14+k*10),2,3);}}}
  if(m.type==='truck'){
      if(m.t<.8)m.x+=60*dt;
      if(m.t>.3&&!m.said){m.said=true;say('coach','總務主任・棒球伯','小貨車，衝啊！大家閃開～！');}
      if(m.t>1&&!m.started){m.started=true;m.lane=clamp((nearestBoss({x:W,y:(FY0+FY1)/2})||B.boss).y+rnd(-6,6),FY0+6,FY1);m.tx=W+90;AUDIO.play('truck');}
      if(m.started){m.tx-=380*dt;
        const hitBox=t=>Math.abs(t.y-m.lane)<15&&Math.abs(t.x-m.tx)<48;
        enemies().forEach(e=>{if(!m.hitSet.has(e)&&hitBox(e)){m.hitSet.add(e);m.hits=(m.hits||0)+1;fx('explode',e.x,ezTop(e),{scale:.8});hurt(e,34,e.x+1,320);e.vz=120;B.shake=5;AUDIO.play('crash',.7);}});
        heroesAlive().forEach(x=>{if(!m.hitSet.has(x)&&hitBox(x)){m.hitSet.add(x);x.inv=0;hurt(x,8,x.x+1,200);x.vz=100;if(!m.sorry){m.sorry=true;m.sorryT=m.t;setTimeout(()=>{if(B)say('coach','總務主任・棒球伯','啊！抱歉抱歉！撞到自己人了…');AUDIO.play('sorry');},150);}}});
        if(m.tx<-90&&m.t>2){if(!m.endT)m.endT=m.t;if(m.t-m.endT>1.2){m.leaving=true;m.x-=70*dt;if(m.x<-30)m.done=true;}}
      }
    }
    if(m.type==='robot'){
      if(!m.landed){m.z=Math.max(0,m.z-520*dt);if(m.z===0){m.landed=true;B.shake=10;AUDIO.play('crash');ring(m.x,m.y,'#ffe04a');say('robot','號誌機器人','紅燈、黃燈、綠燈…號誌全開！全範圍攻擊！');AUDIO.play('robot_charge');}}
      if(m.t>2.1&&!m.fired){m.fired=true;B.flashA=.9;B.flashC='#fff8d0';B.shake=12;AUDIO.play('robot_beam');fx('shock',m.x,m.y,{scale:2});enemies().forEach(e=>{fx('thunder',e.x,ezTop(e),{opts:{color:pick(['#ff3a3a','#ffd020','#3aff5a'])}});});
        enemies().forEach(e=>hurt(e,62,m.x,260));}
      if(m.t>3.3){m.z+=300*dt;if(m.z>260)m.done=true;}
    }
  }
  B.sums=B.sums.filter(m=>!m.done);
}

// ---------- 戰鬥邏輯 ----------
const enemies=()=>B.ents.filter(e=>e.kind!=='hero'&&!e.dead);
const ds=y=>clamp(0.86+0.28*(y-FY0)/(FY1-FY0),.72,1.25);
const heroesAlive=()=>B.heroes.filter(h=>!h.dead);
const bossesAlive=()=>B.bosses.filter(b=>!b.dead);
const nearestBoss=e=>{let b=null,d=1e9;bossesAlive().forEach(o=>{const v=Math.abs(o.x-e.x)+Math.abs(o.y-e.y)*2;if(v<d){d=v;b=o;}});return b;};
const nearestHero=e=>{let b=null,d=1e9;heroesAlive().forEach(h=>{const v=Math.abs(h.x-e.x)+Math.abs(h.y-e.y)*2;if(v<d){d=v;b=h;}});return b;};
const lowestHero=()=>heroesAlive().sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];
const scl=e=>e.base*e.size*ds(e.y)*.95;
const heroAtk=()=>B.atkBuff>0?1.6:1;
const enAtk=()=>B.D.atk*(B.pres?1.4:1)*[1,.72,.45][B.enemyDefs.length-1];

// ---------- 打擊感 ----------
function impact(t,w,dir,top,src){
  B.hitstop=Math.max(B.hitstop||0,src==='power'?.16:.03+.035*w);        // 打中瞬間停頓一下
  B.shake=Math.max(B.shake,2+2.6*w);                                     // 震動跟傷害成正比
  t.squash=.2;t.squashDir=dir;                                           // 被打的人往後擠扁
  t.kb=(t.kb||0)+dir*(40+45*w);if(w>1.3&&t.kind!=='boss')t.vz=Math.max(t.vz||0,60+40*w);
  const hz=top*.55;
  B.parts.push({x:t.x,y:t.y,z:hz,vx:0,vy:0,vz:0,life:.16,max:.16,type:'spark',dir,w,col:t.kind==='hero'?'#ff5a6a':src==='power'?'#ffe36a':'#ffffff',grav:0});
  B.parts.push({x:t.x,y:t.y,z:hz,vx:0,vy:0,vz:0,life:.1,max:.1,type:'flashball',w,grav:0});
  for(let i=0;i<4+Math.round(w*4);i++){const a=rnd(-1,1)*.9;B.parts.push({x:t.x,y:t.y,z:hz,vx:dir*Math.cos(a)*rnd(90,200),vy:rnd(-20,20),vz:Math.sin(a)*rnd(60,160)+40,life:.32,max:.32,col:pick(['#fff','#ffe04a','#ffb03a']),sz:2,grav:380,type:'streak'});}
  B.parts.push({x:t.x,y:t.y,z:1,vx:0,vy:0,vz:0,life:.3,max:.3,col:'rgba(220,220,235,.9)',type:'ring',grav:0});
  if(w>1.6){B.flashA=Math.max(B.flashA,.14);B.flashC=t.kind==='hero'?'#ff3050':'#ffffff';}
  if(t.kind==='hero'){const v=document.getElementById('screenFlash');if(v){v.className='';void v.offsetWidth;v.className='bad';}}
}
function hurt(t,dmg,fromX,kb,src){
  if(t.dead||B.phase!=='fight')return;
  if(t.kind==='hero'){if(t.inv>0)return;t.inv=.35;}
  if(src!=='power')dmg=Math.max(1,Math.round(dmg));
  if(t.kind==='boss'&&src!=='power'){const floor=t.maxhp*(1-Math.min(B.need,B.segDone+.85)/B.need);dmg=Math.min(dmg,Math.max(0,Math.floor(t.hp-floor)));
    if(dmg<=0){t.flash=.06;if(Math.random()<.25)B.parts.push({x:t.x,y:t.y,z:IH(t.set.idle[0])*scl(t)*.5,vx:0,vy:0,vz:0,life:.3,max:.3,col:'#9ad8ff',type:'ring',grav:0});return;}}t.hp-=dmg;t.flash=.1;t.hurtT=.22;t.kb=(kb||60)*(t.x>=fromX?1:-1)*.6;
  const top=IH(t.set.idle[0])*scl(t),w=src==='power'?2.6:clamp(dmg/12,.45,2.4),dir=t.x>=fromX?1:-1;
  impact(t,w,dir,top,src);
  B.nums.push({x:t.x+rnd(-4,4),y:t.y-top-4,val:String(Math.max(1,Math.round(dmg))),big:src==='power'||w>1.5,col:t.kind==='hero'?'#ff7070':w>1.5?'#ffb03a':'#ffffff',life:.9,age:0,vx:dir*rnd(15,35)});
  for(let i=0;i<6;i++)B.parts.push({x:t.x,y:t.y,z:top*.55,vx:rnd(-80,80),vy:rnd(-10,10),vz:rnd(20,90),life:.35,max:.35,col:i%2?'#fff':'#ffe04a',sz:2,grav:200});
  AUDIO.play(t.kind==='hero'?'hurt':'hit',.6);if(src!=='power'&&Math.random()<.45)fx(t.kind==='hero'?'hitRed':'burst',t.x,ezTop(t,.55),{scale:.7});
  if(t.hp<=0){t.hp=0;
    if(t.kind==='minion'){t.dead=true;poof(t.x,t.y);}
    else if(t.kind==='boss'&&(src==='power'||B.segDone>=B.need)){t.dead=true;poof(t.x,t.y);fx('explode',t.x,ezTop(t));fx('shock',t.x,t.y);fx('ink',t.x,ezTop(t,.6));B.shake=10;say(t.def.spr,t.def.name,pick(['怎…怎麼可能…','可惡，被英文打敗了…','我還會回來的！']));if(!bossesAlive().length)roundEnd(true,'ko');}
    else if(t.kind==='hero'){t.dead=true;poof(t.x,t.y);say(t.def.spr,t.def.name,'我…我先休息一下…大家加油！');if(!heroesAlive().length)roundEnd(false,'ko');}
  }
}
// 00gamedevs 3D 特效（沒有 WebGL 或沒載入時自動略過）
function fx(name,x,y,o){try{return window.VFX&&!(B&&B.lowFx)?VFX.spawn(name,x,y,o):null;}catch(e){return null;}}
const ezTop=(e,k)=>e.y-(e.z||0)-IH(e.set.idle[0])*scl(e)*(k==null?.5:k);
function poof(x,y){fx('puff',x,y-10);for(let i=0;i<16;i++)B.parts.push({x,y,z:rnd(4,30),vx:rnd(-60,60),vy:rnd(-10,10),vz:rnd(10,60),life:.6,max:.6,col:i%3?'#e8e8f0':'#a8a8b8',sz:3,grav:40});}
function ring(x,y,col){B.parts.push({x,y,z:0,vx:0,vy:0,vz:0,life:.5,max:.5,col,type:'ring',grav:0});}
function spawnSparkle(x,y,col,n){for(let i=0;i<n;i++)B.parts.push({x:x+rnd(-12,12),y:y+30,z:rnd(0,30),vx:rnd(-30,30),vy:0,vz:rnd(20,70),life:.7,max:.7,col,sz:2,grav:60});}

// ---------- 英雄招牌攻擊 ----------
const HERO_CD={blue:2.6,red:2.4,moon:2.8,syringe:3,mountain:3.2,bunny:2.8,chief:2.8,witch:2.6};
const ATK_NAME={blue:'電漿三連發！',red:'愛心散射！',moon:'月餅迴力鏢！',syringe:'疫苗狙擊！',mountain:'山崩巨石！',bunny:'彈跳彩蛋！',chief:'雷射眼！',witch:'魔法星星！'};
const ATK_COL={blue:'#4aa8ff',red:'#ff5a8a',moon:'#ffb21a',syringe:'#38d6ff',mountain:'#c8b898',bunny:'#ff9ac0',chief:'#ff2a4a',witch:'#ffe04a'};
// 招式名稱：在角色頭上跳出大字
function callout(e,text){if(!text||!B)return;(B.callouts||(B.callouts=[])).push({e,text,col:ATK_COL[e.def.id]||'#fff',t:0});}
function drawCallouts(dt){
  if(!B.callouts)return;ctx.save();ctx.textAlign='center';ctx.font="900 11px 'Noto Sans TC',sans-serif";ctx.lineJoin='round';
  for(const c of B.callouts){const e=c.e,k=Math.min(1,c.t/.12),a=c.t>.9?Math.max(0,1-(c.t-.9)/.3):1,y=e.y-(e.z||0)-IH(e.set.idle[0])*scl(e)-22-c.t*8,sc=.6+.4*k+(k<1?0:Math.max(0,.15-(c.t-.12))*1.5);
    ctx.globalAlpha=a;ctx.save();ctx.translate(e.x,y);ctx.scale(sc,sc);ctx.lineWidth=4;ctx.strokeStyle='#050818';ctx.strokeText(c.text,0,0);ctx.fillStyle=c.col;ctx.fillText(c.text,0,0);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillText(c.text,0,-1);ctx.restore();}
  ctx.restore();ctx.globalAlpha=1;
}
function shotP(e,o){const p=Object.assign({team:'p',vy:0,life:2.2,r:6,hitSet:new Set(),spin:0},o);B.projs.push(p);return p;}
function heroSpecial(e,b,s,z,mx){
  const dmg=b.dmg*heroAtk()*.9,id=e.def.id,face=e.face;callout(e,ATK_NAME[id]||'');
  if(id==='blue'){ // 山頂小政：藍色電漿三連發
    for(let i=0;i<3;i++)setTimeout(()=>{if(!B||e.dead||B.phase!=='fight')return;const p=shotP(e,{x:e.x+face*IW(e.set.idle[0])*s*.4,y:e.y,z,vx:face*190,dmg:dmg*.8,kind:'plasma',col:'#4aa8ff',life:3,r:9});p.vfx=fx('bolt',p.x,p.y-p.z,{follow:{get x(){return p.x},get y(){return p.y-p.z},get dead(){return p.life<=0}},dir:face,opts:{color:'#4aa8ff',size:.55}});AUDIO.play('shot',.35);},i*220);
    return true;}
  if(id==='red'){ // 山頂小薇：扇形愛心三連射
    [-40,0,40].forEach(vy=>shotP(e,{x:mx,y:e.y,z,vx:face*190,vy,dmg:dmg*.5,kind:'heart',col:'#ff5a8a',life:3,r:9,big2:2.2}));AUDIO.play('shot',.4);return true;}
  if(id==='moon'){ // 月餅英雄：旋轉月餅迴力鏢
    shotP(e,{x:mx,y:e.y,z,vx:face*230,dmg:dmg*.8,kind:'boomer',vx:face*230,col:'#f6b440',life:4,r:14,owner:e,out:0,pierce:true});AUDIO.play('shot',.4);return true;}
  if(id==='syringe'){ // 針筒英雄：疫苗狙擊，穿透＋緩速
    e.atkT=e.atkDur=.32;const p=shotP(e,{x:mx,y:e.y,z,vx:face*520,dmg:dmg*1.3,kind:'needle',vx:face*300,col:'#9ae6e6',pierce:true,slow:true,life:2,r:9,big2:2.3,trail:true});
    for(let i=0;i<6;i++)B.parts.push({x:mx,y:e.y,z,vx:-face*rnd(30,90),vy:rnd(-10,10),vz:rnd(-10,10),life:.3,max:.3,col:'#c8ffff',sz:2,grav:0});AUDIO.play('beam',.35);return true;}
  if(id==='bunny'){ // 長耳族老師：彈跳彩蛋
    const t=nearestBoss(e)||enemies()[0];if(!t)return true;eggTo(e.x+face*8,e.y,IH(e.set.idle[0])*s*.7,t,dmg*.9,3,new Set());AUDIO.play('shot',.4);return true;}
  if(id==='chief'){ // 校長：雷射眼
    e.atkT=e.atkDur=1.05;e.lockT=1.05;const ey=IH(e.set.idle[0])*s*.82,ex=e.x+face*IW(e.set.idle[0])*s*.12;B.lasers.push({owner:e,x0:ex,x1:ex,y:e.y,z:ey,eyes:true,glow:true,col:'#ff2a4a',life:.3,max:.3});
    const hit=enemies().filter(t=>(t.x-e.x)*face>0&&Math.abs(t.y-e.y)<16);
    const far=hit.length?Math.max(...hit.map(t=>Math.abs(t.x-e.x)))+20:260;
    B.lasers.push({owner:e,len:far,x0:ex,x1:ex+face*far,y:e.y,z:ey,eyes:true,col:'#ff2a4a',col2:'#fff0f0',life:.75,max:.75,delay:.3});
    setTimeout(()=>{if(!B||B.phase!=='fight')return;hit.forEach(t=>{if(t.dead)return;hurt(t,dmg*.9,e.x,90);fx('hitRed',t.x,ezTop(t),{scale:.8});fx('burst',t.x,ezTop(t),{scale:.5,opts:{color:'#ff2a4a'}});});B.shake=Math.max(B.shake,3);AUDIO.play('beam',.6);},300);
    for(let i=0;i<5;i++)B.parts.push({x:ex+face*rnd(10,far),y:e.y,z:ey+rnd(-4,8),vx:0,vy:0,vz:rnd(10,30),life:.7,max:.7,col:'#ff9ab8',type:'heart',grav:0});
    AUDIO.play('beam',.55);return true;}
  if(id==='witch'){ // 豪鬼主任：追蹤魔法星星
    for(let i=0;i<2;i++){const t=pick(enemies());if(!t)break;const p=shotP(e,{x:mx,y:e.y,z,vx:face*110,vy:(i?-1:1)*50,dmg:dmg*.65,kind:'star',col:'#ffe04a',seek:t,life:3.5,r:9,big2:2.2});p.vfx=fx('bolt',p.x,p.y-p.z,{follow:{get x(){return p.x},get y(){return p.y-p.z},get dead(){return p.life<=0}},dir:face,opts:{color:'#ffe04a',size:.45}});}
    AUDIO.play('shot',.4);return true;}
  return false;
}
// 彩蛋：拋物線飛到目標，爆開後彈到下一個敵人
function eggTo(x,y,z,t,dmg,left,done){B.projs.push({team:'p',kind:'egg2',big2:2.2,x,y,sx:x,sy:y,h0:z,z,tgt:t,tx:t.x,ty:t.y,t:0,dur:.62,dmg,left,done,life:3,r:6,hitSet:new Set(),spin:0,vx:t.x>=x?1:-1,vy:0});}
function fire(e){
  const b=e.def.beam,s=scl(e),z=IH(e.set.idle[0])*s*.55,mx=e.x+e.face*IW(e.set.idle[0])*s*.4;
  e.atkT=e.atkDur=(e.set.shoot&&e.set.shoot.length>2)?.32:.2;e.atkKind='shoot';
  if(e.kind==='hero'&&b.kind==='rock'){e.atkT=e.atkDur=1.05;e.atkKind='shoot';e.throwT=.7;e.throwTgt=nearestBoss(e)||enemies()[0];callout(e,ATK_NAME.mountain);AUDIO.play('charge',.45);return;}
  if(e.kind==='hero'&&heroSpecial(e,b,s,z,mx))return;
  if(e.kind==='hero'){
    const dmg=b.dmg*heroAtk()*.45;
    if(b.type==='laser'){
      let best=null,bd=1e9;enemies().forEach(t=>{const dx=(t.x-e.x)*e.face;if(dx>0&&Math.abs(t.y-e.y)<13&&dx<bd){bd=dx;best=t;}});
      const x1=best?best.x:(e.face>0?W+20:-20);
      B.lasers.push({x0:mx,x1,y:e.y,z,col:b.col,col2:b.col2,heart:b.heart,life:.14,max:.14});
      if(best)hurt(best,dmg,e.x,50);AUDIO.play('beam',.5);
    }else{
      B.projs.push({team:'p',x:mx,y:e.y,z,vx:e.face*b.spd,vy:0,dmg,kind:b.kind,col:b.col,life:2.2,r:6,pierce:b.pierce,splash:b.splash,hitSet:new Set(),spin:0});
      AUDIO.play('shot',.45);
    }
  }else{
    const dmg=b.dmg*enAtk();
    const mk=(vy,extra)=>B.projs.push(Object.assign({team:'e',x:mx,y:e.y,z,vx:e.face*b.spd,vy,dmg,kind:b.kind,col:b.col,life:3,r:b.kind==='tornado'?10:6,hitSet:new Set(),spin:0},extra||{}));
    if(e.def.ai==='spread'){mk(-28);mk(0);mk(28);}
    else if(e.def.ai==='tornado'){mk(0,{life:4.5,home:true});}
    else if(e.def.ai==='magic'){mk(0);setTimeout(()=>{if(B&&!e.dead&&B.phase==='fight')mk(0,{x:e.x+e.face*14*s});},180);}
    else mk(0);
    AUDIO.play('shot',.35);

  }
}
function melee(e){
  const s=scl(e),dmg=(e.kind==='hero'?e.def.melee*heroAtk()*.45:e.def.melee*enAtk());
  e.atkT=.24;e.atkDur=.24;e.atkKind='melee';
  const targets=e.kind==='hero'?enemies():heroesAlive();
  let any=false;
  targets.forEach(t=>{const dx=(t.x-e.x)*e.face;if(dx>-6&&dx<34*s&&Math.abs(t.y-e.y)<15){hurt(t,dmg,e.x,150);any=true;}});
  B.parts.push({x:e.x+e.face*18*s,y:e.y,z:20*s,vx:0,vy:0,vz:0,life:.15,max:.15,col:e.kind==='hero'?'#ffffff':'#ff8a8a',type:'slash',face:e.face,grav:0});
  AUDIO.play('melee',.6);
}

// ---------- 角色個性 AI：到處跑、低血量退後、會閃躲 ----------
// pref：喜歡保持的距離　roam：亂跑的機率　brave：血量低到多少開始退後　dodge：閃躲機率　wiggle：走位左右晃的幅度
const PERSONA={
  blue:    {pref:100,roam:.35,brave:.30,dodge:.55,wiggle:.6,name:'均衡'},
  red:     {pref:115,roam:.55,brave:.40,dodge:.85,wiggle:.9,name:'靈活'},
  moon:    {pref:44, roam:.20,brave:.15,dodge:.25,wiggle:.3,name:'坦克'},
  syringe: {pref:160,roam:.40,brave:.50,dodge:.70,wiggle:.7,name:'狙擊'},
  mountain:{pref:36, roam:.15,brave:.12,dodge:.20,wiggle:.2,name:'莽撞'},
  bunny:   {pref:120,roam:.80,brave:.40,dodge:.60,wiggle:1, name:'愛亂跑'},
  chief:   {pref:105,roam:.30,brave:.30,dodge:.50,wiggle:.5,name:'穩重'},
  virus:   {pref:120,roam:.45,brave:.25,dodge:.35,wiggle:.7,name:'陰險'},
  rhino:   {pref:40, roam:.20,brave:.10,dodge:.15,wiggle:.2,name:'暴衝'},
  typhoon: {pref:140,roam:.70,brave:.30,dodge:.45,wiggle:1, name:'飄忽'},
  witch:   {pref:130,roam:.50,brave:.35,dodge:.75,wiggle:.8,name:'狡猾'},
  minion:  {pref:14, roam:.55,brave:0,  dodge:.30,wiggle:.8,name:'亂衝'},
};
const persona=e=>PERSONA[e.kind==='minion'?'minion':e.def.spr]||PERSONA.blue;
const RETREAT_LINES={hero:['撐不住了，先退後！','我先躲一下…','掩護我！'],boss:['可惡…先撤退！','哼，等我一下！'],minion:['哇啊，好痛！']};
function pickTarget(e,foes){
  let t=null,nd=1e9;
  foes.forEach(o=>{let d=Math.abs(o.x-e.x)+Math.abs(o.y-e.y)*1.6;
    if(e.kind==='hero'){if(e.slot===0&&o.kind==='boss')d*=.5;if(e.slot>0&&o.kind==='minion')d*=.6;}
    else d*=.7+.6*(o.hp/o.maxhp); // 敵人喜歡欺負血少的英雄
    if(e.tgt===o)d*=.75; // 不要一直換目標
    if(d<nd){nd=d;t=o;}});
  e.tgt=t;return t;
}
// home：-1 我方在左邊、1 敵方在右邊
function brain(e,dt,foes,allies,home,spdMul){
  const P=persona(e),t=pickTarget(e,foes);
  if(!t){e.vx=e.vy=0;e.moving=false;return null;}
  const hpR=e.hp/e.maxhp;
  // 低血量 → 退到後方
  if(e.mode!=='retreat'&&hpR<P.brave+.12&&P.brave>0){e.mode='retreat';e.retreatT=rnd(3,5);if(Math.random()<.6)bubble(e,lineFor(e,'lose')||pick(RETREAT_LINES[e.kind]),e.kind==='hero'?'':'enemy');}
  if(e.mode==='retreat'){e.retreatT-=dt;if(e.retreatT<=0&&hpR>P.brave)e.mode='fight';if(e.retreatT<-6)e.mode='fight';}
  // 想一想下一步
  e.think-=dt;
  if(e.think<=0){e.think=rnd(.5,1.3);e.orbit=rnd(-1,1)*P.wiggle;
    if(e.mode!=='retreat'&&Math.random()<P.roam*.45)e.wp={x:rnd(X0+24,X1-24),y:rnd(FY0+8,FY1-6),t:rnd(.8,1.8)};}
  let tx,ty,urgent=false;
  if(e.mode==='retreat'){
    tx=home<0?X0+22:X1-22;ty=clamp(e.y+(e.y-t.y)*.9+rnd(-6,6),FY0+6,FY1-4);
    if(Math.abs(e.x-tx)<30&&e.cd<.3)ty=t.y; // 退到後方還是會找機會開槍
  }else if(e.wp){tx=e.wp.x;ty=e.wp.y;e.wp.t-=dt;if(e.wp.t<=0||Math.hypot(tx-e.x,ty-e.y)<6)e.wp=null;}
  else{
    const pref=P.pref*(hpR<.5?1.25:1),ang=(e.orbit||0)+Math.sin(e.anim*1.7+e.x*.01)*.35*P.wiggle;
    tx=t.x-(t.x>=e.x?1:-1)*pref*Math.cos(ang);ty=t.y+pref*Math.sin(ang)*.55;
    if(e.cd<.35||P.pref<60)ty=t.y; // 快要出手時對準同一排
  }
  // 閃躲飛來的攻擊
  if(e.dodgeT>0)e.dodgeT-=dt;
  else{
    const enemyTeam=e.kind==='hero'?'e':'p';
    for(const p of B.projs){if(p.team!==enemyTeam||p.target)continue;
      const dx=p.x-e.x;if(Math.abs(p.y-e.y)<15&&Math.sign(p.vx)===-Math.sign(dx)&&Math.abs(dx)<110){
        p.roll=p.roll||new Map();if(!p.roll.has(e))p.roll.set(e,Math.random()<P.dodge);
        if(p.roll.get(e)){e.dodgeT=.32;e.dodgeDir=e.y<(FY0+FY1)/2?1:-1;if(Math.random()<.5)e.dodgeDir*=-1;if(e.y+e.dodgeDir*30<FY0||e.y+e.dodgeDir*30>FY1)e.dodgeDir*=-1;break;}}}
    // 躲犀牛衝撞
    if(e.kind==='hero')B.bosses.forEach(b=>{if(!b.dead&&b.tele>0&&Math.abs(b.y-e.y)<18&&Math.random()<P.dodge*dt*6){e.dodgeT=.45;e.dodgeDir=e.y<(FY0+FY1)/2?1:-1;}});
  }
  if(e.dodgeT>0){tx=e.x;ty=e.y+e.dodgeDir*40;urgent=true;}
  tx=clamp(tx,X0+8,X1-8);ty=clamp(ty,FY0,FY1);
  let mx=tx-e.x,my=ty-e.y;
  allies.forEach(o=>{if(o===e||o.dead)return;const ox=e.x-o.x,oy=e.y-o.y,d=Math.hypot(ox,oy*1.6);if(d<24&&d>0){mx+=ox/d*28;my+=oy/d*28;}});
  if(e.slowT>0)e.slowT-=dt;
  const len=Math.hypot(mx,my),sp=e.def.spd*(spdMul||1)*(urgent?1.8:1)*(e.mode==='retreat'?1.15:1)*(e.slowT>0?.45:1);
  if(len>4){e.vx=mx/len*sp;e.vy=my/len*sp*.75;e.moving=true;}else{e.vx=e.vy=0;e.moving=false;}
  if(Math.abs(t.x-e.x)>4)e.face=t.x>=e.x?1:-1;
  return t;
}
// 英雄自動戰鬥：玩家只負責答題
// 巨石：拋物線飛過去，落地震動畫面、範圍傷害
function launchBoulder(e){
  let t=e.throwTgt;if(!t||t.dead){const ens=enemies();t=ens.length?ens.reduce((a,o)=>Math.abs(o.x-e.x)+Math.abs(o.y-e.y)<Math.abs(a.x-e.x)+Math.abs(a.y-e.y)?o:a):null;}
  if(!t)return;const s=scl(e),h0=IH(e.set.idle[0])*s*.95;
  B.projs.push({team:'p',kind:'boulder',x:e.x,y:e.y,sx:e.x,sy:e.y,tx:t.x+rnd(-6,6),ty:t.y+rnd(-4,4),z:h0,h0,t:0,dur:.75,life:3,r:16,dmg:e.def.beam.dmg*heroAtk()*1.15,hitSet:new Set(),spin:0,vx:t.x>=e.x?1:-1,vy:0});
  AUDIO.play('melee',.8);
}
function boulderLand(p){
  B.shake=Math.max(B.shake,11);B.flashA=.18;B.flashC='#ffe0b0';AUDIO.play('crash',.9);
  fx('explode',p.x,p.y-6,{scale:.9});fx('shock',p.x,p.y,{scale:1.3});fx('puff',p.x,p.y-8,{scale:1.6});ring(p.x,p.y,'#d8c8a8');ring(p.x,p.y,'#ffffff');
  for(let i=0;i<18;i++)B.parts.push({x:p.x+rnd(-10,10),y:p.y+rnd(-4,4),z:rnd(2,10),vx:rnd(-110,110),vy:rnd(-30,30),vz:rnd(60,150),life:.8,max:.8,col:pick(['#8a8c96','#b8bac4','#5a5c66','#c8b898']),sz:3,grav:320});
  enemies().forEach(o=>{const d=Math.hypot(o.x-p.x,(o.y-p.y)*1.6);if(d<50){hurt(o,p.dmg*(d<22?1:.7),p.x,240);o.vz=110;}});
}
function updateHero(e,dt){
  if(e.lockT>0){e.lockT-=dt;e.vx=e.vy=0;e.moving=false;return;}
  if(e.throwT>0){e.throwT-=dt;e.vx=e.vy=0;e.moving=false;if(e.throwT<=0)launchBoulder(e);return;}
  if(e.stunT>0){e.stunT-=dt;e.vx=e.vy=0;e.moving=false;return;}
  const t=brain(e,dt,enemies(),B.heroes,-1,.85);if(!t)return;
  const s=scl(e),dx=Math.abs(t.x-e.x),dy=Math.abs(t.y-e.y);
  e.cd-=dt;e.mcd-=dt;
  if(dx<34*s&&dy<14&&e.mcd<=0){melee(e);e.mcd=.75;}
  else if(dy<12&&e.cd<=0){fire(e);e.cd=(HERO_CD[e.def.id]||2.6)*rnd(.9,1.1);}
}
// 答對：英雄發出追蹤魔王的必殺光球
function powerShot(k){
  const bs=bossesAlive(),team=heroesAlive();if(!bs.length||!team.length||B.phase!=='fight')return;
  B.segDone=Math.min(B.need,B.segDone+k);
  // 每位怪人都扣掉同樣比例；英雄輪流對每位怪人發射光球
  const shots=[],cnt=Math.max(bs.length,team.length);
  for(let j=0;j<cnt;j++)shots.push({e:team[j%team.length],t:bs[j%bs.length]});
  bs.forEach(t=>{const target=B.segDone>=B.need?0:t.maxhp*(1-B.segDone/B.need),mine=shots.filter(o=>o.t===t);const per=Math.max(.5,t.hp-target)/mine.length;mine.forEach((o,i)=>o.dmg=per+(target===0&&i===mine.length-1?5:0));});
  shots.forEach((o,i)=>{const e=o.e,t=o.t,s=scl(e);e.stunT=0;e.face=t.x>=e.x?1:-1;e.atkT=e.atkDur=.32;e.atkKind='shoot';
    setTimeout(()=>{if(!B||t.dead)return;const src=e.dead?team.find(x=>!x.dead)||e:e;B.projs.push({team:'p',x:src.x+src.face*IW(src.set.idle[0])*s*.4,y:src.y,z:IH(src.set.idle[0])*s*.55,vx:src.face*200,vy:0,dmg:o.dmg,kind:'power',col:src.def.beam.col,life:3,r:10,target:t,hitSet:new Set(),spin:0,big:k>=1});const pp=B.projs[B.projs.length-1];pp.vfx=fx('power',pp.x,pp.y-pp.z,{follow:{get x(){return pp.x},get y(){return pp.y-pp.z},get dead(){return pp.life<=0}},dir:src.face,opts:{color:src.def.beam.col}});AUDIO.play('beam',.6);},i*110);
  });
}
function updateBoss(e,dt){
  const h=nearestHero(e),D=B.D,s=scl(e);if(!h){e.vx=e.vy=0;e.moving=false;return;}
  if(e.dash>0){e.dash-=dt;e.vx=e.face*290;e.vy=0;e.moving=true;e.atkT=.1;
    heroesAlive().forEach(x=>{if(!(e.dashHits||(e.dashHits=new Set())).has(x)&&Math.abs(x.y-e.y)<15&&Math.abs(x.x-e.x)<26*s){e.dashHits.add(x);hurt(x,15*enAtk(),e.x,240);}});
    if(e.x<X0+4||e.x>X1-4)e.dash=0;
    if(Math.random()<.5)B.parts.push({x:e.x-e.face*10,y:e.y,z:2,vx:-e.face*40,vy:0,vz:20,life:.3,max:.3,col:'#d8d8e0',sz:3,grav:0});
    return;}
  if(e.tele>0){e.tele-=dt;e.vx=e.vy=0;e.moving=false;if(e.tele<=0){e.dash=.6;e.dashHits=new Set();AUDIO.play('charge');}return;}
  const t=brain(e,dt,heroesAlive(),B.bosses,1,B.pres?1.25:1)||h;
  const dx=t.x-e.x,dy=t.y-e.y;
  e.cd-=dt;e.spc-=dt;
  if(e.def.ai==='dash'&&e.mode!=='retreat'&&e.spc<=0&&Math.abs(dy)<18&&Math.abs(dx)>50){e.spc=D.dashEvery;e.tele=.65;e.face=dx>=0?1:-1;say('rhino','裝甲犀牛','衝啊啊啊！！看我的犀牛衝撞！');return;}
  if(e.def.ai==='magic'&&e.spc<=0&&(Math.abs(dx)<60||e.mode==='retreat')){e.spc=6;poof(e.x,e.y);
    if(e.mode==='retreat'){e.x=X1-24;e.y=rnd(FY0+8,FY1-8);}else{e.x=clamp(t.x+(t.x<240?1:-1)*150,X0+20,X1-20);e.y=clamp(t.y+rnd(-20,20),FY0,FY1);}
    poof(e.x,e.y);bubble(e,'瞬間移動魔法！','boss');}
  if(e.cd<=0&&Math.abs(dy)<14&&e.hurtT<=0){
    if(Math.abs(dx)<36*s)melee(e);else if(Math.abs(dx)<320)fire(e);
    e.cd=D.cd*rnd(.8,1.2);}
}
function updateMinion(e,dt){
  const D=B.D;
  e.spc-=dt;if(e.spc<=0){e.spc=rnd(2.5,4);e.burst=.7;}
  if(e.burst>0)e.burst-=dt;
  const t=brain(e,dt,heroesAlive(),B.ents.filter(o=>o.kind==='minion'),1,(e.burst>0?1.9:1)*(B.pres?1.2:1));if(!t)return;
  const dx=t.x-e.x,dy=t.y-e.y;
  e.mcd-=dt;
  if(Math.abs(dx)<16*scl(e)&&Math.abs(dy)<10&&e.mcd<=0){e.mcd=1.1;e.atkT=.24;e.atkDur=.24;e.atkKind='melee';hurt(t,5*enAtk(),e.x,120);}
}

function update(dt){
  if(!B)return;
  if(B.hitstop>0){B.hitstop-=dt;B.shake=Math.max(0,B.shake-dt*20);for(const p of B.parts)if(p.type==='spark'||p.type==='flashball')p.life-=dt;return;}
  B.phaseT+=dt;
  if(B.phase==='intro'&&B.phaseT>1.2&&!B.fightShown){B.fightShown=true;banner('FIGHT!','',700);}
  if(B.phase==='intro'&&B.phaseT>1.9){B.phase='fight';B.fightShown=false;}
  chatterTick(dt);
  if(B.q&&B.q.lock>0)B.q.lock-=dt;
  if(B.phase==='fight'&&B.q&&!B.q.answered&&B.D.qTime){B.q.tLeft-=dt;const qi=document.querySelector('#qbar i');if(qi){qi.style.width=Math.max(0,B.q.tLeft/B.D.qTime*100)+'%';qi.style.background=B.q.tLeft<2?'#ff4d7a':'#ffd23f';}
    if(B.q.tLeft<=0){B.q.answered=true;B.combo=0;B.stats.bad++;AUDIO.play('wrong');quizFx(false);coachSay('worried','來不及了…下一題要快一點！',1800);heroesAlive().forEach(h=>h.stunT=.6);bubble(B.hero,'來不及了！下一題快一點！');const qq=B.q;setTimeout(()=>{if(B&&B.q===qq)nextQ();},400);}}
  for(const k in B.supCd)B.supCd[k]=Math.max(0,B.supCd[k]-dt);
  const fight=B.phase==='fight';
  if(fight){
    B.time-=dt;if(B.time<=0){B.time=0;const a=B.heroes.reduce((s,h)=>s+Math.max(0,h.hp),0)/B.heroes.reduce((s,h)=>s+h.maxhp,0),b=B.boss.hp/B.boss.maxhp;roundEnd(!bossesAlive().length,'time');}
    if(B.atkBuff>0)B.atkBuff-=dt;
    // 小兵
    B.minT-=dt*(B.pres?1.6:1);
    if(B.minT<=0){B.minT=B.D.minEvery*rnd(.8,1.2);
      if(B.ents.filter(e=>e.kind==='minion'&&!e.dead).length<B.D.minMax){
        const m=newEnt('minion',{hp:30,melee:5,spd:B.D.minSpd},'minion',X1+10,rnd(FY0+4,FY1),-1,.95);m.spc=rnd(.5,2);m.spc=rnd(.5,2);
        B.ents.push(m);AUDIO.play('minion',.5);if(Math.random()<.5)bubble(m,lineFor(m,'enter'),'enemy');}}
    // 怪獸社長
    if(B.meteors&&B.meteors.length){for(const m of B.meteors){m.t-=dt;
        if(!m.spawned&&m.t<=.75){m.spawned=true;if(m.big)fx('meteor',m.x,m.y-20,{scale:.55});}
        if(!m.hit&&m.t<=0){m.hit=true;{ring(m.x,m.y,'#ff8a3a');ring(m.x,m.y,'#fff0c0');B.flashA=Math.max(B.flashA,.08);B.flashC='#ff8a3a';for(let i=0;i<10;i++)B.parts.push({x:m.x,y:m.y,z:4,vx:rnd(-70,70),vy:rnd(-15,15),vz:rnd(40,110),life:.5,max:.5,col:pick(['#ffb03a','#ff5a1a','#5a4a5a']),sz:3,grav:260});}B.shake=Math.max(B.shake,6);AUDIO.play('crash',.35);
          heroesAlive().forEach(h=>{if(Math.hypot(h.x-m.x,(h.y-m.y)*1.6)<34)hurt(h,9*enAtk(),m.x,150);});}}
      B.meteors=B.meteors.filter(m=>!m.hit);}    if(B.pres){const p=B.pres;p.t-=dt;
      // 絕招：怪獸流星雨（全畫面）
      if(!p.cast&&p.t<5){p.cast=true;p.anim=0;say('president','怪獸社長','絕招！怪獸流星雨——！');B.flashA=.6;B.flashC='#2a0040';AUDIO.play('president');B.shake=6;
        B.meteors=[];const hs=heroesAlive();for(let i=0;i<14;i++){const h=i%2===0&&hs.length?pick(hs):null;B.meteors.push({x:h?clamp(h.x+rnd(-34,34),X0,X1):rnd(30,450),y:h?clamp(h.y+rnd(-14,14),FY0,FY1):rnd(FY0,FY1),t:.9+i*.13,big:false});}}
      if(p.t<=0&&!p.leaving){p.leaving=true;p.t=99;bubble(p,'今天就到這裡…撤退！','boss');setTimeout(()=>{if(B&&B.pres===p){B.pres=null;if(B.phase==='fight')AUDIO.bgm(battleTrack());}},600);}}
    else{B.presT-=dt;if(B.presT<=0){B.presT=5;if(Math.random()<B.D.presP){
      {const px=rnd(300,440);fx('gate',px,FY0+36,{scale:.7});}
      B.pres={kind:'pres',set:SETS.president,x:rnd(300,440),y:FY0+36,z:0,face:-1,t:8,anim:0,base:1.05,size:1,alpha:0};
      AUDIO.play('president');AUDIO.bgm('boss');say('president','怪獸社長',pick(PRES_LINES));B.flashA=.5;B.flashC='#6a20a0';}}}
  }
  // 實體
  if(B.freeze){if(window.VFX)VFX.update(dt*.15);return;}
  for(const e of B.ents){if(e.dead)continue;
    e.anim+=dt;e.flash-=dt;e.winT-=dt;if(e.squash>0)e.squash-=dt;e.hurtT-=dt;e.atkT-=dt;e.inv-=dt;
    if(fight&&e.hurtT<=0){if(e.kind==='hero')updateHero(e,dt);else if(e.kind==='boss')updateBoss(e,dt);else updateMinion(e,dt);}
    else if(!fight){e.vx=e.vy=0;e.moving=false;}
    else{e.vx=e.vy=0;}
    e.x+=(e.vx+e.kb)*dt;e.y+=e.vy*dt;e.kb*=Math.pow(.02,dt);if(Math.abs(e.kb)<2)e.kb=0;
    if(e.z>0||e.vz){e.vz-=420*dt;e.z+=e.vz*dt;if(e.z<=0){e.z=0;e.vz=0;}}
    if(e.kind!=='minion'||(e.x>X0&&e.x<X1))e.x=clamp(e.x,X0,X1);
    e.y=clamp(e.y,Math.max(FY0,40+IH(e.set.idle[0])*scl(e)),FY1);
    const ts=(e.kind!=='hero'&&B.pres)?1.35:1;e.size+=(ts-e.size)*Math.min(1,dt*4);
  }
  if(B.pres){B.pres.anim+=dt;B.pres.alpha=B.pres.leaving?Math.max(0,B.pres.alpha-dt*2):Math.min(1,B.pres.alpha+dt*2);}
  B.ents=B.ents.filter(e=>!e.dead||e.kind!=='minion');
  // 子彈
  for(const p of B.projs){
    p.life-=dt;p.spin+=dt;
    if(p.target){const t=p.target;if(t.dead||!fight){p.life=0;continue;}const tz=IH(t.set.idle[0])*scl(t)*.5,dx=t.x-p.x,dy=t.y-p.y,dz=tz-p.z,d=Math.hypot(dx,dy,dz)||1,v=Math.min(420,200+p.spin*400);
      p.x+=dx/d*v*dt;p.y+=dy/d*v*dt;p.z+=dz/d*v*dt;p.vx=dx;
      if(Math.random()<.8)B.parts.push({x:p.x,y:p.y,z:p.z,vx:rnd(-20,20),vy:0,vz:rnd(-20,20),life:.3,max:.3,col:p.col,sz:3,grav:0});
      if(d<12){fx('hitStar',t.x,ezTop(t));fx('burst',t.x,ezTop(t),{opts:{color:p.col}});if(p.vfx&&window.VFX)VFX.hit(p.vfx);hurt(t,p.dmg,p.x,200,'power');if(!t.dead){t.hurtT=Math.max(t.hurtT,1.1);t.dash=0;t.tele=0;}ring(t.x,t.y,p.col);ring(t.x,t.y,'#ffffff');B.shake=p.big?7:4;B.flashA=p.big?.25:.1;B.flashC=p.col;p.life=0;}
      continue;}
    if(p.kind==='boulder'){p.t+=dt;const k=Math.min(1,p.t/p.dur);p.x=p.sx+(p.tx-p.sx)*k;p.y=p.sy+(p.ty-p.sy)*k;p.z=p.h0*(1-k)+Math.sin(k*Math.PI)*70;
      if(k>=1){p.z=0;p.life=0;if(fight)boulderLand(p);}continue;}
    if(p.kind==='egg2'){p.t+=dt;if(p.tgt&&!p.tgt.dead){p.tx=p.tgt.x;p.ty=p.tgt.y;}const k=Math.min(1,p.t/p.dur);p.x=p.sx+(p.tx-p.sx)*k;p.y=p.sy+(p.ty-p.sy)*k;p.z=p.h0*(1-k)+Math.sin(k*Math.PI)*70+12*k;
      if(k>=1){p.life=0;if(!fight)continue;const t=p.tgt;fx('burst',p.x,p.y-12,{scale:.7,opts:{color:pick(['#ff9ac0','#9ad8ff','#fff08a','#a8f0a8'])}});ring(p.x,p.y,'#ffd0e8');
        for(let i=0;i<10;i++)B.parts.push({x:p.x,y:p.y,z:12,vx:rnd(-80,80),vy:rnd(-10,10),vz:rnd(20,80),life:.5,max:.5,col:pick(['#ff9ac0','#9ad8ff','#fff08a','#a8f0a8']),sz:2,grav:180});
        if(t&&!t.dead){hurt(t,p.dmg,p.x,90);p.done.add(t);}
        enemies().forEach(o=>{if(o!==t&&Math.hypot(o.x-p.x,(o.y-p.y)*1.6)<26)hurt(o,p.dmg*.5,p.x,60);});
        if(p.left>1){const nx=enemies().filter(o=>!p.done.has(o)&&Math.hypot(o.x-p.x,o.y-p.y)<170).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(nx)eggTo(p.x,p.y,12,nx,p.dmg*.85,p.left-1,p.done);}}
      continue;}
    if(p.kind==='boomer'){p.out+=dt;const o=p.owner;
      if(p.out>1&&!p.back){p.back=true;p.hitSet=new Set();}
      if(p.back&&o&&!o.dead){const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy)||1;p.vx=dx/d*220;p.vy=dy/d*220;if(d<14){p.life=0;continue;}}
      else if(!p.back&&p.out>.7)p.vx*=Math.pow(.2,dt);}
    if(p.seek){const t=p.seek;if(t.dead){const ens=enemies();p.seek=ens.length?pick(ens):null;}else{const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1;p.vx+=(dx/d*170-p.vx)*Math.min(1,dt*4);p.vy+=(dy/d*170-p.vy)*Math.min(1,dt*4);}}
    if(p.home){const th=nearestHero(p);if(th){const dy=th.y-p.y;p.vy=clamp(dy*1.2,-40,40);}}
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.y<FY0-4||p.y>FY1+6||p.x<-30||p.x>W+30)p.life=0;
    if(!fight)continue;
    const targets=p.team==='p'?enemies():heroesAlive();
    for(const t of targets){if(p.hitSet.has(t))continue;
      const s=scl(t);
      if(Math.abs(t.y-p.y)<12&&Math.abs(t.x-p.x)<9*s+p.r){
        p.hitSet.add(t);hurt(t,p.dmg,p.x,p.kind==='rock'?120:60);if(p.slow&&!t.dead){t.slowT=2;fx('heal',t.x,ezTop(t),{scale:.5});}if(p.kind==='plasma'){fx('burst',t.x,ezTop(t),{scale:.5,opts:{color:'#4aa8ff'}});if(p.vfx&&window.VFX)VFX.hit(p.vfx);}
        if(p.splash){ring(p.x,p.y,'#ffd0e8');enemies().forEach(o=>{if(o!==t&&Math.abs(o.x-p.x)<34&&Math.abs(o.y-p.y)<20)hurt(o,p.dmg*.6,p.x,80);});for(let i=0;i<8;i++)B.parts.push({x:p.x,y:p.y,z:p.z,vx:rnd(-70,70),vy:0,vz:rnd(0,60),life:.4,max:.4,col:pick(['#ff9ac0','#9ad8ff','#fff08a','#a8f0a8']),sz:2,grav:150});}
        if(!p.pierce){p.life=0;break;}
      }}
  }
  B.projs=B.projs.filter(p=>p.life>0);
  if(B.callouts){B.callouts.forEach(c=>c.t+=dt);B.callouts=B.callouts.filter(c=>c.t<1.2&&!c.e.dead);}
  for(const l of B.lasers){if(l.delay>0){l.delay-=dt;continue;}l.life-=dt;}B.lasers=B.lasers.filter(l=>l.life>0);
  for(const p of B.parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=(p.grav||0)*dt;if(p.z<0&&p.type!=='ring'){p.z=0;p.vz*=-.3;p.vx*=.7;}}
  B.parts=B.parts.filter(p=>p.life>0);
  for(const n of B.nums){n.life-=dt;n.age=(n.age||0)+dt;n.y-=(n.age<.15?4:22)*dt;if(n.vx){n.x+=n.vx*dt;n.vx*=.9;}}B.nums=B.nums.filter(n=>n.life>0);
  updateSums(dt);
  if(window.VFX)VFX.update(dt);
  B.shake=Math.max(0,B.shake-dt*30);B.flashA=Math.max(0,B.flashA-dt*2.5);
}

// ---------- 繪製 ----------
const snow=[...Array(70)].map(()=>({x:Math.random()*W,y:Math.random()*H,s:rnd(8,22),w:rnd(0,6)}));
function frameOf(e){
  if(e.atkT>0)return 4;
  if(e.moving)return (Math.floor(e.anim/.14)%2)?3:2;
  return (Math.floor(e.anim/.5)%2);
}
function drawSprite(img,x,y,z,s,face,opt){
  let w=IW(img)*s,h=IH(img)*s;if(opt&&opt.sq>0){const k=opt.sq/.2;w*=1+.28*k;h*=1-.2*k;x+=(opt.sqDir||0)*3*k;}
  ctx.save();if(opt&&opt.alpha!=null)ctx.globalAlpha=opt.alpha;
  ctx.translate(Math.round(x),Math.round(y-z));if(face<0)ctx.scale(-1,1);
  if(opt&&opt.aura){ctx.globalAlpha*=.55;ctx.drawImage(tintOf(img,opt.aura),Math.round(-w/2-2),Math.round(-h-2),Math.round(w+4),Math.round(h+3));ctx.globalAlpha=opt.alpha!=null?opt.alpha:1;}
  ctx.drawImage(opt&&opt.flash?flashOf(img):img,Math.round(-w/2),Math.round(-h),Math.round(w),Math.round(h));
  ctx.restore();
}
function shadow(x,y,rx){ctx.fillStyle='rgba(20,20,60,.28)';ctx.beginPath();ctx.ellipse(Math.round(x),Math.round(y),rx,Math.max(2,rx*.28),0,0,7);ctx.fill();}
function pxHeart(x,y,c,s){s=s||1;const m=['01010','11111','11111','01110','00100'];ctx.fillStyle=c;for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(m[j][i]==='1')ctx.fillRect(Math.round(x+(i-2)*s),Math.round(y+(j-2)*s),s,s);}
function pxStar(x,y,c){ctx.fillStyle=c;ctx.fillRect(x-1,y-4,3,9);ctx.fillRect(x-4,y-1,9,3);ctx.fillRect(x-2,y-2,5,5);ctx.fillStyle='#fff';ctx.fillRect(x,y-1,1,1);}

function drawProj(p){
  if(p.big2&&!p.scaled){p.scaled=true;const k=p.big2,x=p.x,y=p.y-p.z;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-x,-y);if(p.trail){ctx.globalAlpha=.6;ctx.fillStyle=p.col;ctx.fillRect(x-(p.vx>0?18:-4),y-1,14,2);ctx.globalAlpha=1;}drawProj(p);ctx.restore();p.scaled=false;return;}
  if(p.vfx&&(p.kind==='power'||p.kind==='plasma'))return;
  if(p.kind==='boomer'){const x=p.x,y=p.y-p.z;ctx.save();ctx.translate(x,y);ctx.rotate(p.spin*18);ctx.imageSmoothingEnabled=true;ctx.fillStyle='#5a2a08';ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.fillStyle='#d07a28';ctx.beginPath();ctx.arc(0,0,8.5,0,7);ctx.fill();ctx.fillStyle='#f6b440';ctx.beginPath();ctx.arc(0,0,6,0,7);ctx.fill();ctx.fillStyle='#b86a1c';ctx.fillRect(-3,-1,6,2);ctx.fillRect(-1,-3,2,6);ctx.restore();ctx.imageSmoothingEnabled=false;ctx.fillStyle='rgba(246,180,64,.35)';ctx.beginPath();ctx.arc(x-(p.vx>0?8:-8),y,6,0,7);ctx.fill();return;}
  if(p.kind==='egg2'){shadow(p.x,p.y,4);}
  if(p.kind==='boulder'){const R=p.r,x=p.x,y=p.y-p.z,sh=1-Math.min(.6,p.z/160);
    ctx.fillStyle='rgba(20,20,50,.35)';ctx.beginPath();ctx.ellipse(p.x,p.y,R*sh,R*.38*sh,0,0,7);ctx.fill();
    ctx.save();ctx.translate(x,y);ctx.rotate(p.spin*7*(p.vx||1));ctx.imageSmoothingEnabled=true;
    const g=ctx.createRadialGradient(-R*.35,-R*.4,R*.15,0,0,R);g.addColorStop(0,'#d8dae2');g.addColorStop(.45,'#8a8c96');g.addColorStop(1,'#3a3c46');
    ctx.fillStyle='#14141c';ctx.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,rr=(R+1.5)*(.86+.14*Math.sin(i*2.7));ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.fill();
    ctx.fillStyle=g;ctx.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,rr=R*(.86+.14*Math.sin(i*2.7));ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.fill();
    ctx.strokeStyle='rgba(30,30,40,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-R*.4,-R*.1);ctx.lineTo(R*.05,R*.15);ctx.lineTo(R*.35,-R*.25);ctx.moveTo(-R*.1,R*.45);ctx.lineTo(R*.2,R*.2);ctx.stroke();
    ctx.fillStyle='rgba(120,170,90,.8)';ctx.beginPath();ctx.ellipse(-R*.2,-R*.62,R*.32,R*.14,-.3,0,7);ctx.fill(); // 山頂的小草
    ctx.restore();ctx.imageSmoothingEnabled=false;return;}
  const x=Math.round(p.x),y=Math.round(p.y-p.z);
  shadow(p.x,p.y,4);
  switch(p.kind){
    case 'heart':pxHeart(x,y,'#000',2);pxHeart(x,y,'#ff5a8a',1.6);pxHeart(x-1,y-1,'#ffc0d8',1);break;
    case 'disc':{ctx.fillStyle='#a85418';ctx.beginPath();ctx.ellipse(x,y,7,7*Math.abs(Math.cos(p.spin*14))+1,0,0,7);ctx.fill();ctx.fillStyle='#f6b440';ctx.beginPath();ctx.ellipse(x,y,5,5*Math.abs(Math.cos(p.spin*14))+.5,0,0,7);ctx.fill();break;}
    case 'needle':ctx.fillStyle='#000';ctx.fillRect(x-7,y-2,15,4);ctx.fillStyle='#d8dce8';ctx.fillRect(x-6,y-1,10,2);ctx.fillStyle='#2a8ae0';ctx.fillRect(x-6,y-1,3,2);ctx.fillStyle='#9ae6e6';ctx.fillRect(x+(p.vx>0?4:-7),y-1,3,1);break;
    case 'rock':ctx.fillStyle='#1a1a20';ctx.fillRect(x-6,y-5,12,10);ctx.fillStyle='#8a8c96';ctx.fillRect(x-5,y-4,10,8);ctx.fillStyle='#b8bac4';ctx.fillRect(x-4,y-3,4,3);ctx.fillStyle='#5a5c66';ctx.fillRect(x+1,y+1,3,2);break;
    case 'plasma':ctx.fillStyle='#1a4a9a';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();ctx.fillStyle='#7fd0ff';ctx.beginPath();ctx.arc(x,y,3.5,0,7);ctx.fill();break;
    case 'egg2':case 'egg':ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x,y,5,6,p.spin*8,0,7);ctx.fill();ctx.fillStyle='#ffe0ee';ctx.beginPath();ctx.ellipse(x,y,4,5,p.spin*8,0,7);ctx.fill();ctx.fillStyle='#8ad0ff';ctx.fillRect(x-4,y-1,8,2);ctx.fillStyle='#ffe04a';ctx.fillRect(x-2,y+2,4,1);break;
    case 'spore':ctx.fillStyle='#000';ctx.fillRect(x-5,y-5,10,10);ctx.fillStyle='#8a3ab8';ctx.fillRect(x-4,y-4,8,8);ctx.fillStyle='#c080f0';ctx.fillRect(x-2,y-3,3,3);ctx.fillStyle='#6e8a2a';ctx.fillRect(x-6,y-1,2,2);ctx.fillRect(x+4,y-1,2,2);ctx.fillRect(x-1,y-6,2,2);ctx.fillRect(x-1,y+4,2,2);break;
    case 'horn':ctx.fillStyle='#000';ctx.beginPath();const d=p.vx>0?1:-1;ctx.moveTo(x+9*d,y);ctx.lineTo(x-6*d,y-5);ctx.lineTo(x-6*d,y+5);ctx.fill();ctx.fillStyle='#e8dcc0';ctx.beginPath();ctx.moveTo(x+7*d,y);ctx.lineTo(x-5*d,y-3);ctx.lineTo(x-5*d,y+3);ctx.fill();break;
    case 'tornado':for(let i=0;i<6;i++){const w=4+i*2.2,o=Math.sin(p.spin*14+i)*3;ctx.fillStyle=i%2?'#9ea2ae':'#d0d4dc';ctx.fillRect(Math.round(x-w/2+o),y+6-i*4,Math.round(w),3);}ctx.fillStyle='#5a6888';ctx.fillRect(x-1+Math.round(Math.sin(p.spin*14)*3),y-14,3,2);break;
    case 'spray':for(let i=0;i<9;i++){const o=(i*37+Math.floor(p.spin*30))%7;ctx.fillStyle=i%3?'#bff7c2':'#5ad06a';ctx.fillRect(x-(p.vx>0?i*1.6:-i*1.6)-1,y-4+o-((i*5)%3),3,3);}ctx.fillStyle='#ffffff';ctx.fillRect(x-1,y-1,2,2);break;
    case 'water':{const d=p.vx>0?1:-1;ctx.fillStyle='#1a4a8a';ctx.beginPath();ctx.ellipse(x,y,8,5,0,0,7);ctx.fill();ctx.fillStyle='#6ac8ff';ctx.beginPath();ctx.ellipse(x,y,7,4,0,0,7);ctx.fill();ctx.fillStyle='#d8f4ff';ctx.fillRect(x+d*2,y-2,3,2);for(let i=1;i<4;i++){ctx.fillStyle='#9ad8ff';ctx.fillRect(x-d*(6+i*4),y-1+((i+Math.floor(p.spin*20))%3)-1,2,2);}break;}
    case 'power':{const r=(p.big?9:6)+Math.sin(p.spin*30)*1.5;ctx.globalAlpha=.45;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(x,y,r+5,0,7);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(x,y,r*.5,0,7);ctx.fill();break;}
    case 'star':pxStar(x,y,'#000');pxStar(x,y,'#ffe04a');ctx.fillStyle='rgba(255,240,120,.5)';ctx.fillRect(x-(p.vx>0?14:-4),y,10,1);break;
  }
}
function drawLaser(l){
  const a=l.life/l.max,x0=Math.min(l.x0,l.x1),x1=Math.max(l.x0,l.x1),y=Math.round(l.y-l.z);
  if(l.eyes&&l.owner){const o=l.owner,im=(o.set.shoot&&o.set.shoot[0])||o.set.idle[0],sc=scl(o),w=IW(im)*sc,h=IH(im)*sc,ey=o.y-(o.z||0)-h*.715;
    const eyesX=[.03,.16].map(f=>o.x+o.face*w*f);
    ctx.imageSmoothingEnabled=true;ctx.globalAlpha=Math.min(1,a*1.6);
    if(l.glow){eyesX.forEach(ex=>{const r=2.5+4*(1-a);ctx.fillStyle='rgba(255,60,90,.55)';ctx.beginPath();ctx.arc(ex,ey,r+3,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex,ey,r*.6,0,7);ctx.fill();});ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
    if(l.delay>0){ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
    const L=(l.len||260)*(.35+.65*Math.min(1,(l.max-l.life)/.12)); // 光束從眼睛快速延伸出去
    eyesX.forEach((ex,i)=>{const yy=ey+(i?.6:-.6),x2=ex+o.face*L,xa=Math.min(ex,x2),xb=Math.max(ex,x2),wd=2.2+2.6*a;
      ctx.fillStyle='rgba(255,40,80,.33)';ctx.fillRect(xa,yy-wd*1.8,xb-xa,wd*3.6);ctx.fillStyle=l.col;ctx.fillRect(xa,yy-wd/2,xb-xa,wd);ctx.fillStyle='#fff';ctx.fillRect(xa,yy-.5,xb-xa,1);
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex,yy,2.4,0,7);ctx.fill();ctx.fillStyle='rgba(255,90,120,.6)';ctx.beginPath();ctx.arc(ex,yy,4.5,0,7);ctx.fill();});
    ctx.fillStyle='rgba(255,220,230,.8)';ctx.beginPath();ctx.arc(eyesX[1]+o.face*L,ey,5+3*a,0,7);ctx.fill();
    ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
  if(l.eyes){ctx.imageSmoothingEnabled=true;ctx.globalAlpha=Math.min(1,a*1.6);
    if(l.glow){[-2,2].forEach(o=>{const r=3+5*(1-a);ctx.fillStyle='rgba(255,60,90,.5)';ctx.beginPath();ctx.arc(l.x0,y+o,r+3,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(l.x0,y+o,r*.6,0,7);ctx.fill();});ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
    if(l.delay>0){ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
    [-2.5,2.5].forEach(o=>{const yy=y+o,w=2.6+3*a;ctx.fillStyle='rgba(255,40,80,.35)';ctx.fillRect(x0,yy-w*1.8,x1-x0,w*3.6);ctx.fillStyle=l.col;ctx.fillRect(x0,yy-w/2,x1-x0,w);ctx.fillStyle='#fff';ctx.fillRect(x0,yy-.5,x1-x0,1);
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(l.x0,yy,2.6,0,7);ctx.fill();});
    ctx.fillStyle='rgba(255,220,230,.8)';ctx.beginPath();ctx.arc(l.x1,y,5+3*a,0,7);ctx.fill();
    ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
  ctx.globalAlpha=a;ctx.fillStyle=l.col;ctx.fillRect(x0,y-4,x1-x0,8);ctx.fillStyle=l.col2;ctx.fillRect(x0,y-1,x1-x0,3);
  ctx.fillStyle='#fff';ctx.fillRect(l.x0-4,y-5,8,10);
  if(l.heart)for(let x=x0+8;x<x1;x+=18)pxHeart(x,y-7,'#ff9ab8',1);
  ctx.globalAlpha=1;ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(l.x1-5,y-6,10,12);
}
function drawPart(p){
  const a=Math.max(0,p.life/p.max),x=Math.round(p.x),y=Math.round(p.y-p.z);
  if(p.type==='spark'){const k=1-a,R=(8+10*p.w)*(.4+k),n=8;ctx.save();ctx.translate(x,y);ctx.strokeStyle=p.col;ctx.lineCap='round';ctx.globalAlpha=Math.min(1,a*1.6);
    for(let i=0;i<n;i++){const ang=i/n*Math.PI*2+(i%2?.2:0),r0=R*.35,r1=R*(i%2?.75:1.15);ctx.lineWidth=(i%2?1.5:2.6)*(1-k*.5);ctx.beginPath();ctx.moveTo(Math.cos(ang)*r0,Math.sin(ang)*r0*.8);ctx.lineTo(Math.cos(ang)*r1,Math.sin(ang)*r1*.8);ctx.stroke();}
    ctx.restore();ctx.globalAlpha=1;return;}
  if(p.type==='flashball'){ctx.globalAlpha=a;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,4+5*p.w*(1-a*.3),0,7);ctx.fill();ctx.globalAlpha=1;return;}
  if(p.type==='streak'){ctx.globalAlpha=Math.min(1,a*1.4);ctx.strokeStyle=p.col;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-p.vx*.035,y+p.vz*.035);ctx.stroke();ctx.globalAlpha=1;return;}
  if(p.type==='heart'){ctx.globalAlpha=a;pxHeart(x,y,p.col,1);ctx.globalAlpha=1;return;}
  if(p.type==='ring'){const r=(1-a)*60+6;ctx.globalAlpha=a;ctx.strokeStyle=p.col;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,r,r*.35,0,0,7);ctx.stroke();ctx.globalAlpha=1;return;}
  if(p.type==='slash'){ctx.globalAlpha=a*1.4>1?1:a*1.4;ctx.strokeStyle=p.col;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,12,p.face>0?-1.2:Math.PI-0.6,p.face>0?0.6:Math.PI+1.2);ctx.stroke();ctx.globalAlpha=1;return;}
  ctx.globalAlpha=Math.min(1,a*1.5);ctx.fillStyle=p.col;const s=p.sz||2;ctx.fillRect(x-(s>>1),y-(s>>1),s,s);ctx.globalAlpha=1;
}
const SUM_SCALE={bean:1.25,cat:1.35,coach:1.3,robot:1.3,truck:1.35,editor:1.3};
function drawSum(m){
  if(m.type==='bean'){const S=SETS.bean,s=ds(m.y)*SUM_SCALE.bean;shadow(m.x,m.y,10);
    const img=m.t<.8?frameAt(S,'walk',m.t,14):frameAt(S,'cheer',m.t);
    drawSprite(img,m.x,m.y,m.z||0,s,1,{alpha:m.t>1.8?Math.max(0,1-(m.t-1.8)/.4):1});}
  if(m.type==='cat'){const S=SETS.cat,s=SUM_SCALE.cat*ds(m.y);shadow(m.x,m.y,30);ctx.strokeStyle='rgba(255,210,63,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(m.x,m.y,30,11,0,0,7);ctx.stroke();
    const img=m.t<.35?frameAt(S,'meow',0):m.t<.6?frameAt(S,'crouch',0):m.t<1.15?frameAt(S,'leap',0):m.t<1.7?frameAt(S,'swipe',0):frameAt(S,'meow',0);
    drawSprite(img,m.x,m.y,m.z,s,m.face||1,{alpha:m.alpha==null?0:m.alpha});}
  if(m.type==='editor'){const S=SETS.editor,s=ds(m.y)*SUM_SCALE.editor;shadow(m.x,m.y,10);const img=m.phase==='run'?frameAt(S,'walk',m.t,13):frameAt(S,'sad',m.t,2);drawSprite(img,m.x,m.y,0,s,1);
    if(m.phase!=='run'){const top=m.y-IH(S.idle[0])*s;ctx.fillStyle='#9ad8ff';for(let i=0;i<2;i++){const k=(m.t*2+i*.5)%1;ctx.fillRect(Math.round(m.x+6+i*4),Math.round(top+14+k*10),2,3);}}}
  if(m.type==='truck'){
    if(m.x>-30){const S=SETS.coach,s=ds(m.y)*SUM_SCALE.coach;shadow(m.x,m.y,8);let img,face=1;
      if(m.leaving){img=frameAt(S,'walk',m.t,10);face=-1;}
      else if(m.t<.8)img=frameAt(S,'walk',m.t,10);
      else if(!m.started)img=frameAt(S,'raise',m.t,6);
      else if(m.sorry&&m.t-m.sorryT<1.6)img=frameAt(S,'kneel',0);
      else if(m.tx>-90)img=frameAt(S,'point',0);
      else img=m.hits?frameAt(S,'cheer',0):frameAt(S,'thumb',0);
      drawSprite(img,m.x,m.y,0,s,face);}
    if(m.started&&m.tx>-100){const S=SETS.truck,s=ds(m.lane)*SUM_SCALE.truck;shadow(m.tx,m.lane,40);
      drawSprite(S.idle[0],m.tx,m.lane,Math.abs(Math.sin(m.t*30))>.8?1:0,s,S.pxLeft?1:-1);
      for(let i=0;i<2;i++)B.parts.push({x:m.tx+46,y:m.lane,z:rnd(1,6),vx:60,vy:0,vz:10,life:.3,max:.3,col:'#cfd4e0',sz:3,grav:0});}
  }
  if(m.type==='robot'){const S=SETS.robot,s=SUM_SCALE.robot*ds(m.y);shadow(m.x,m.y,m.z>0?Math.max(8,30-m.z/10):30);
    drawSprite(m.fired&&m.t<3.3?frameAt(S,'fire',0):S.idle[0],m.x,m.y,m.z,s,1);
  }
}
function drawRobotBeams(m){
  if(!(m.fired&&m.t<3.1))return;
  const S=SETS.robot,s=SUM_SCALE.robot*ds(m.y),h=IH(frameAt(S,'fire',0))*s,a=1-(m.t-2.1);
  ctx.globalAlpha=Math.max(0,a);
  [['#ff3a3a',.78],['#ffd020',.6],['#3aff5a',.45]].forEach(([c,f],i)=>{const ly=m.y-h*f,lx=m.x-h*.1;ctx.fillStyle=c;
    for(let k=-3;k<=3;k++){ctx.save();ctx.translate(lx,ly);ctx.rotate(k*.28+(i-1)*.08);ctx.fillRect(0,-3,520,6);ctx.rotate(Math.PI);ctx.fillRect(0,-3,520,6);ctx.restore();}
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(lx,ly,6,0,7);ctx.fill();});
  ctx.globalAlpha=1;
}
// ---------- 3D 攝影機：場地微微旋轉，地面透視投影 ----------
const CAM={cx:240,cy:150,sq:.72,th:0,zoom:1};
function camUpdate(t){const on=B&&MODE==='battle';CAM.th=on?Math.sin(t*.23)*.085+Math.sin(t*.61)*.02:0;CAM.zoom=on?1.04+Math.sin(t*.17)*.025:1;}
function PROJ(x,y){if(window.STAGE3D)return STAGE3D.proj(x,y);const dx=x-CAM.cx,dy=(y-CAM.cy)/CAM.sq,c=Math.cos(CAM.th),s=Math.sin(CAM.th);return {x:CAM.cx+(dx*c-dy*s)*CAM.zoom,y:CAM.cy+(dx*s+dy*c)*CAM.sq*CAM.zoom};}
window.PROJ=PROJ;
// 畫的時候暫時把世界座標換成畫面座標，畫完再換回來
function camSwap(on){
  if(on){B._sw=[];const add=(o,kx,ky)=>{if(!o||o[kx]==null)return;const p=PROJ(o[kx],o[ky]);B._sw.push([o,kx,ky,o[kx],o[ky]]);o[kx]=p.x;o[ky]=p.y;};
    B.ents.forEach(e=>add(e,'x','y'));B.sums.forEach(m=>{add(m,'x','y');if(m.type==='truck'&&m.started){const p=PROJ(m.tx,m.lane);B._sw.push([m,'tx','lane',m.tx,m.lane]);m.tx=p.x;m.lane=p.y;}});
    B.projs.forEach(p=>add(p,'x','y'));B.parts.forEach(p=>add(p,'x','y'));B.nums.forEach(n=>add(n,'x','y'));(B.meteors||[]).forEach(m=>add(m,'x','y'));if(B.pres)add(B.pres,'x','y');
    B.lasers.forEach(l=>{const a=PROJ(l.x0,l.y),b=PROJ(l.x1,l.y);B._sw.push([l,'x0','x1',l.x0,l.x1],[l,'y','y',l.y,l.y]);l.x0=a.x;l.x1=b.x;l.y=(a.y+b.y)/2;});
  }else{for(let i=B._sw.length-1;i>=0;i--){const [o,kx,ky,vx,vy]=B._sw[i];o[kx]=vx;o[ky]=vy;}B._sw=null;}
}
function render(){
  ctx.setTransform(RES,0,0,RES,0,0);ctx.imageSmoothingEnabled=false;
  if(B&&B.shake>0)ctx.translate(Math.round(rnd(-B.shake,B.shake)/2),Math.round(rnd(-B.shake,B.shake)/2));
  const t=performance.now()/1000;
  camUpdate(t);
  const st3=window.STAGE3D;if(st3)st3.render(t,!!(B&&MODE==='battle'));
  if(st3&&B&&MODE==='battle'){ctx.clearRect(-30,-30,W+60,H+60);}
  else if(BGIMG.complete&&BGIMG.naturalWidth){ctx.imageSmoothingEnabled=true;ctx.fillStyle='#0d1330';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(CAM.cx,CAM.cy);ctx.scale(CAM.zoom,CAM.zoom*CAM.sq);ctx.rotate(CAM.th);ctx.scale(1,1/CAM.sq);ctx.translate(-CAM.cx,-CAM.cy);ctx.drawImage(BGIMG,-42,-36,W+84,H+72);ctx.restore();
    if(MODE==='battle'&&FLOGO.complete&&FLOGO.naturalWidth){const fw=200,fh=fw*FLOGO.naturalHeight/FLOGO.naturalWidth,fy=(FY0+FY1)/2+4;ctx.save();ctx.translate(CAM.cx,CAM.cy);ctx.scale(CAM.zoom,CAM.zoom*CAM.sq);ctx.rotate(CAM.th);ctx.translate(-CAM.cx,-CAM.cy);ctx.globalAlpha=.82;ctx.drawImage(FLOGO,240-fw/2,CAM.cy+(fy-CAM.cy)/CAM.sq-fh/2,fw,fh);ctx.restore();ctx.globalAlpha=1;}ctx.fillStyle='rgba(8,10,30,.12)';ctx.fillRect(0,0,W,H);ctx.imageSmoothingEnabled=false;}else ctx.drawImage(BG,0,0);
  if(B&&MODE==='battle'){
    camSwap(true);window.MODE_BATTLE=true;
    const list=[];
    B.ents.forEach(e=>{if(!e.dead)list.push({y:e.y,f:()=>{const s=scl(e),rr=10*s*(e.kind==='boss'?1.5:e.kind==='minion'?.8:1);shadow(e.x,e.y,rr*.9);ctx.strokeStyle=e.kind==='hero'?(e===B.hero?'#38d6ff':'rgba(127,230,255,.75)'):'rgba(255,77,122,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(e.x,e.y,rr,rr*.38,0,0,7);ctx.stroke();
      let aura=null;if(e.kind!=='hero'&&B.pres)aura='#a040ff';if(e.kind==='hero'&&B.atkBuff>0)aura=Math.floor(t*8)%2?'#ffd23f':'#ff8a1a';if(e.tele>0)aura=Math.floor(t*16)%2?'#ff2020':null;
      drawSprite(pickFrame(e.set,e),e.x,e.y,e.z,s,e.face,{sq:e.squash>0?e.squash:0,sqDir:e.squashDir,flash:e.flash>0,aura,alpha:(e.inv>0&&e.kind==='hero'&&Math.floor(t*20)%2)?.5:1});
      if(e.kind!=='minion'){const lbl=e.kind==='hero'?(e===B.hero?'YOU':'P'+(e.slot+1)):'CPU '+(e.slot+1),top0=e.y-e.z-IH(e.set.idle[0])*s-16;ctx.font='bold 7px sans-serif';const tw=ctx.measureText(lbl).width+6;ctx.fillStyle=e.kind==='hero'?(e===B.hero?'#38d6ff':'#7fe6ff'):'#ff4d7a';ctx.fillRect(Math.round(e.x-tw/2),Math.round(top0),Math.round(tw),9);ctx.beginPath();ctx.moveTo(e.x-3,top0+9);ctx.lineTo(e.x+3,top0+9);ctx.lineTo(e.x,top0+12);ctx.fill();ctx.fillStyle=e.kind==='hero'?'#06203a':'#fff';ctx.fillText(lbl,Math.round(e.x-tw/2+3),Math.round(top0+7));}
      if(e.kind!=='hero'||B.heroes.length>1){const hw=e.kind==='boss'?30:18,top=e.y-e.z-IH(e.set.idle[0])*s-5;ctx.fillStyle='#000';ctx.fillRect(Math.round(e.x-hw/2)-1,Math.round(top)-1,hw+2,4);ctx.fillStyle=e.kind==='hero'?'#3fe07a':e.kind==='boss'?'#ff4a5a':'#ff9a4a';ctx.fillRect(Math.round(e.x-hw/2),Math.round(top),Math.max(0,Math.round(hw*e.hp/e.maxhp)),2);}
      if(e.stunT>0){for(let i=0;i<3;i++){const a=t*6+i*2.1;pxStar(Math.round(e.x+Math.cos(a)*9),Math.round(e.y-IH(e.set.idle[0])*s-4+Math.sin(a)*3),'#ffe04a');}}
      if(e.tele>0){ctx.fillStyle='#ff2020';ctx.font='bold 14px monospace';ctx.fillText('!',e.x-3,e.y-IH(e.set.idle[0])*s-6);}
    }});});
    if(B.pres){const p=B.pres;list.push({y:p.y,f:()=>{shadow(p.x,p.y,10);
      ctx.globalAlpha=p.alpha*.35;ctx.fillStyle='#6a20a0';ctx.beginPath();ctx.ellipse(p.x,p.y-42,32+Math.sin(t*6)*3,52,0,0,7);ctx.fill();ctx.globalAlpha=1;
      drawSprite(p.anim<1.4?frameAt(p.set,'cast',p.anim,4):frameAt(p.set,'idle',p.anim,2),p.x,p.y,0,ds(p.y)*1.2,-1,{alpha:p.alpha});
      ctx.fillStyle='#fff';ctx.fillRect(p.x-14,p.y-IH(p.set.idle[0])*1.2-8,28,4);ctx.fillStyle='#a040ff';ctx.fillRect(p.x-14,p.y-IH(p.set.idle[0])*1.2-8,Math.max(0,28*Math.min(1,p.t/8)),4);}});}
    B.sums.forEach(m=>list.push({y:m.type==='truck'&&m.started?Math.max(m.y,m.lane):m.y,f:()=>drawSum(m)}));
    if(B.meteors)B.meteors.forEach(m=>{const k=clamp(1-m.t/2.5,0,1);ctx.globalAlpha=.35+.5*k;ctx.strokeStyle='#ff2a50';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(m.x,m.y,34,34*.38,0,0,7);ctx.stroke();ctx.fillStyle='rgba(255,40,80,.18)';ctx.beginPath();ctx.ellipse(m.x,m.y,34*k,34*.38*k,0,0,7);ctx.fill();ctx.globalAlpha=1;});
    if(B.meteors)B.meteors.forEach(m=>{if(m.big||m.t>.75||m.t<=0)return;const k=1-m.t/.75,sx=m.x+70*(1-k),sy=m.y-210*(1-k);ctx.imageSmoothingEnabled=true;const g=ctx.createLinearGradient(sx+28,sy-84,sx,sy);g.addColorStop(0,'rgba(255,120,40,0)');g.addColorStop(1,'rgba(255,170,60,.85)');ctx.strokeStyle=g;ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx+28,sy-84);ctx.lineTo(sx,sy);ctx.stroke();ctx.fillStyle='rgba(255,120,40,.35)';ctx.beginPath();ctx.arc(sx,sy,10,0,7);ctx.fill();ctx.fillStyle='#ff8a2a';ctx.beginPath();ctx.arc(sx,sy,7,0,7);ctx.fill();ctx.fillStyle='#ffd27a';ctx.beginPath();ctx.arc(sx,sy,4.5,0,7);ctx.fill();ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.arc(sx-1,sy-1,2.2,0,7);ctx.fill();ctx.imageSmoothingEnabled=false;});
    if(window.VFX)VFX.draw(ctx,'back');
    list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
    B.sums.forEach(m=>{if(m.type==='robot')drawRobotBeams(m);});B.projs.forEach(drawProj);B.lasers.forEach(drawLaser);B.parts.forEach(drawPart);
    if(window.VFX)VFX.draw(ctx,'front');
    drawCallouts();
    B.nums.forEach(n=>{const a=n.age||0,pop=a<.1?1.8-a*8:1,base=n.big?3:2;ctx.globalAlpha=Math.min(1,n.life*2);drawNum(n.val,n.x,n.y-(a<.15?a*60:9),n.big?'#ffd23f':n.col,Math.max(1,Math.round(base*pop)));ctx.globalAlpha=1;});
    camSwap(false);window.MODE_BATTLE=false;
  }
  if(window.VFX&&!(B&&MODE==='battle'))VFX.blank();
  {const vl=document.getElementById('vfxLayer');if(vl){const sh=B&&B.shake>0&&MODE==='battle'?B.shake:0;vl.style.transform=sh?'translate('+rnd(-sh,sh)+'px,'+rnd(-sh,sh)+'px)':'';}}
  // 雪
  ctx.fillStyle='#ffffff';
  for(const f of snow){f.y+=f.s/60;f.x+=Math.sin(t+f.w)*.2;if(f.y>H){f.y=-2;f.x=Math.random()*W;}ctx.fillRect(Math.round(f.x),Math.round(f.y),f.s>16?2:1,f.s>16?2:1);}
  if(B&&B.flashA>0){ctx.globalAlpha=B.flashA;ctx.fillStyle=B.flashC;ctx.fillRect(-10,-10,W+20,H+20);ctx.globalAlpha=1;}
}

// ---------- 2.5D 戰場背景 ----------
const FLOGO=new Image();FLOGO.src='floor_logo.webp';
const BGIMG=new Image();BGIMG.src='bg_school.jpg';BGIMG.onerror=()=>{BGIMG.onerror=null;BGIMG.src='bg_top.jpg';};//BGIMG.onerror=()=>{BGIMG.onerror=null;BGIMG.src='bg_arena.jpg';};

// ---------- 戰鬥對話框（有頭像） ----------
const PORTRAIT_KEY={chief:'principal',president:'shacho'};
const FOES=['virus','rhino','typhoon','witch','president','minion'];
function portraitURL(k){const p=typeof PORTRAITS!=='undefined'&&PORTRAITS[PORTRAIT_KEY[k]||k];return p||iconURL(k,'idle');}
const DLG={on:false,text:'',shown:0,life:0};
function say(who,name,text,dur){
  const el=$('dlg');DLG.on=true;DLG.text=text;DLG.shown=0;DLG.life=dur||2.6;
  $('dlgImg').src=portraitURL(who);$('dlgName').textContent=name;$('dlgTx').textContent='';
  el.classList.toggle('foe',FOES.includes(who));el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
}
function dlgTick(){
  if(!DLG.on)return;DLG.life-=1/60;
  if(DLG.shown<DLG.text.length){DLG.shown=Math.min(DLG.text.length,DLG.shown+1.2);$('dlgTx').textContent=DLG.text.slice(0,Math.floor(DLG.shown));}
  if(DLG.life<=0){DLG.on=false;$('dlg').classList.remove('on');}
}
function clearDlg(){DLG.on=false;$('dlg').classList.remove('on');}

// ---------- 提示老師：依戰況換表情、說話 ----------
const COACH={mood:'',until:0,tipT:0,tip:0};
const COACH_TIPS=['看清楚中文，選出對的英文！','答對就能放全隊必殺技！','不會的話，可以找老師求救！','連續答對會多拿一顆星！','星星可以叫支援角色來幫忙！'];
function coachFace(m){
  const pt=$('leadPt'),btn=$('hintBtn');if(!pt)return;
  ['idle','happy','worried','urge','cheer','sad'].forEach(k=>pt.classList.toggle('m-'+k,k===m));
  if(btn)btn.classList.toggle('m-urge',m==='urge'&&B&&B.hintsLeft>0);
  const lead=B&&B.team?B.team[0].spr:'blue';
  const url=(typeof PORTRAITS!=='undefined'&&PORTRAITS[lead+'_'+m])||portraitURL(lead);
  const img=$('leadImg');if(img&&img.dataset.m!==lead+m){img.src=url;img.dataset.m=lead+m;}
  const hi=$('hintImg');if(hi){const hu=(typeof PORTRAITS!=='undefined'&&PORTRAITS['hint_'+(m==='urge'?'urge':'idle')])||portraitURL('hint');if(hi.dataset.m!==hu){hi.src=hu;hi.dataset.m=hu;}}
}
function coachSay(m,text,dur){
  COACH.mood=m;COACH.until=performance.now()+(dur||2000)*1;
  coachFace(m);const el=$('coachTalk');if(!el)return;el.textContent=text;el.className=m;el.style.opacity=1;
}
// 沒有事件時，依戰況決定表情
function coachTick(){
  if(!B||MODE!=='battle')return;
  if(performance.now()<COACH.until)return;
  const team=B.heroes,avg=team.reduce((s,h)=>s+Math.max(0,h.hp)/h.maxhp,0)/team.length,left=Math.max(0,Math.ceil(B.need-B.segDone-1e-6));
  let m='idle',txt='';
  if(B.phase!=='fight'){m=B.lastWin===true?'cheer':B.lastWin===false?'sad':'idle';txt=B.lastWin===true?'贏了！大家好厲害！':B.lastWin===false?'沒關係，下一回合再加油！':'準備好了嗎？要開始囉！';}
  else if(avg<.38||(left>0&&B.time<12)){m='urge';txt=B.hintsLeft>0?'快撐不住了！快按老師求救提示！':'快點！一定要答對！';}
  else if(B.q&&B.D.qTime&&!B.q.answered&&B.q.tLeft<2.5){m='worried';txt='時間快到了！快選！';}
  else if(avg<.6){m='worried';txt='大家撐住！趕快答對題目！';}
  else{m='idle';if(performance.now()>COACH.tipT){COACH.tip=(COACH.tip+1)%COACH_TIPS.length;COACH.tipT=performance.now()+6000;}txt=COACH_TIPS[COACH.tip];}
  if(COACH.mood!==m||$('coachTalk').textContent!==txt){COACH.mood=m;coachFace(m);const el=$('coachTalk');el.textContent=txt;el.className=m;el.style.opacity=1;}
}
// 題目框特效
function quizFx(good,btn){
  const pt=$('leadPt');if(pt){pt.classList.remove('fxGood','fxBad');void pt.offsetWidth;pt.classList.add(good?'fxGood':'fxBad');
    const r=pt.getBoundingClientRect(),st=$('stage').getBoundingClientRect(),px=(r.left+r.width/2-st.left)/SCALE,py=(r.top+r.height*.35-st.top)/SCALE;
    if(good){for(let i=0;i<10;i++){const s=document.createElement('span');s.className='qfx';s.textContent=pick(['⭐','✨','💛','🌟']);const a=-Math.PI*(.15+.7*Math.random()),d=50+Math.random()*60;s.style.left=px+'px';s.style.top=py+'px';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',(Math.sin(a)*d)+'px');s.style.setProperty('--r',(Math.random()*360)+'deg');$('battle').appendChild(s);setTimeout(()=>s.remove(),850);}}
    else{const s=document.createElement('span');s.className='sweat';s.textContent='💦';s.style.left=(px+18)+'px';s.style.top=(py-30)+'px';$('battle').appendChild(s);setTimeout(()=>s.remove(),850);}}
  const q=$('quiz');q.classList.remove('flashGood','flashBad');void q.offsetWidth;q.classList.add(good?'flashGood':'flashBad');
  const sf=$('screenFlash');sf.className='';void sf.offsetWidth;sf.className=good?'good':'bad';
  if(good&&btn){const r=btn.getBoundingClientRect(),st=$('stage').getBoundingClientRect(),cx=(r.left+r.width/2-st.left)/SCALE,cy=(r.top+r.height/2-st.top)/SCALE;
    for(let i=0;i<14;i++){const s=document.createElement('span');s.className='qfx';s.textContent=pick(['⭐','✨','🌟','❄️','🎉']);
      const a=Math.random()*Math.PI*2,d=60+Math.random()*90;s.style.left=cx+'px';s.style.top=cy+'px';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',(Math.sin(a)*d-40)+'px');s.style.setProperty('--r',(Math.random()*360)+'deg');
      $('battle').appendChild(s);setTimeout(()=>s.remove(),850);}}
}

// ---------- 角色碎碎念：依戰況（平常／快贏／快輸）輪流講話 ----------
const lineKey=e=>e.kind==='minion'?'minion':(e.kind==='hero'&&e.def.spr==='witch')?'witchHero':e.def.spr;
function lineFor(e,kind){const L=LINES[lineKey(e)];return L&&L[kind]&&L[kind].length?pick(L[kind]):null;}
function teamState(side){ // side: 'hero' or 'foe'，回傳 win / lose / idle
  const hp=B.heroes.reduce((s,h)=>s+Math.max(0,h.hp)/h.maxhp,0)/B.heroes.length;
  const left=Math.max(0,B.need-B.segDone),nearWin=left<=1,nearLose=hp<.35||B.time<10&&left>1;
  if(side==='hero')return nearWin?'win':nearLose?'lose':'idle';
  return nearLose?'win':nearWin?'lose':'idle';
}
function chatterTick(dt){
  if(!B||B.phase!=='fight')return;
  B.chatT=(B.chatT==null?2.5:B.chatT)-dt;if(B.chatT>0)return;
  B.chatT=rnd(2.2,3.6);
  const pool=B.ents.filter(e=>!e.dead&&(e.kind!=='minion'||Math.random()<.4));if(!pool.length)return;
  const e=pick(pool),st=teamState(e.kind==='hero'?'hero':'foe');
  // 低血量的角色優先講「快輸」的話
  const kind=e.hp/e.maxhp<.35?'lose':st;
  const t=lineFor(e,kind)||lineFor(e,'idle');if(t)bubble(e,t,e.kind==='hero'?'':e.kind==='boss'?'boss':'enemy');
}
function enterLines(){
  const all=[...B.heroes,...B.bosses];
  all.forEach((e,i)=>setTimeout(()=>{if(B&&!e.dead){const t=lineFor(e,'enter');if(t)bubble(e,t,e.kind==='hero'?'':'boss');}},250+i*420));
}

// ---------- HUD ----------
function hud(){
  if(!B||MODE!=='battle')return;
  const setCard=(id,e)=>{const bar=$(id+'b');if(!bar)return;bar.style.width=(Math.max(0,e.hp)/e.maxhp*100)+'%';$(id+'n').textContent=e.dead?'K.O.':Math.ceil(e.hp)+' / '+e.maxhp;$(id).classList.toggle('ko',e.dead);};
  B.heroes.forEach((h,i)=>setCard('tm'+i,h));B.bosses.forEach((b,i)=>setCard('fo'+i,b));
  const left=Math.max(0,Math.ceil(B.need-B.segDone-1e-6));$('needBox').innerHTML=left>0?`再答對 <b>${left}</b> 題打倒怪人！`:'怪人倒下了！';
  $('roundLbl').textContent='ROUND '+B.round;
  dlgTick();coachTick();{const qb=$('qbar');if(qb)qb.classList.toggle('low',!!(B.q&&B.D.qTime&&!B.q.answered&&B.q.tLeft<2));}{const q=B.q,hb=$('hintBtn');if(hb&&q){q.age=(q.age||0)+1/60;const stuck=B.phase==='fight'&&!q.answered&&!q.hinted&&B.hintsLeft>0&&(q.tries>=1||q.age>7||(B.D.qTime&&q.tLeft<3)||B.time<12);hb.classList.toggle('nudge',stuck);}}
  const tm=Math.ceil(B.time);$('timer').textContent=tm;$('timer').classList.toggle('low',tm<=10);
  $('stars').innerHTML='支援星星 <i>'+'★'.repeat(B.stars)+'</i><s>'+'★'.repeat(6-B.stars)+'</s>';
  SUPS.forEach(s=>{const el=$('sup_'+s.id),cd=B.supCd[s.id]||0,busy=s.id!=='atk'&&B.sums.some(m=>m.type===s.id);
    const ok=B.stars>=s.cost&&cd<=0&&!busy&&B.phase==='fight';el.disabled=!ok;el.classList.toggle('ok',ok);if(ok&&!el._wasOk)(B.supQ||(B.supQ=[])).push(el);if(!ok){el.classList.remove('hint');if(B.supQ)B.supQ=B.supQ.filter(x=>x!==el);}el._wasOk=ok;
    el.querySelector('.cd').style.height=(cd>0?cd/s.cd*100:0)+'%';});
  {const now=performance.now();if(B.supQ&&B.supQ.length&&now>(B.supHintUntil||0)){const el=B.supQ.shift();document.querySelectorAll('.sup.hint').forEach(x=>x.classList.remove('hint'));el.classList.add('hint');B.supHintUntil=now+2600;setTimeout(()=>el.classList.remove('hint'),2500);}}
  $('buffs').innerHTML=B.atkBuff>0?'<span>💪 攻擊UP '+Math.ceil(B.atkBuff)+'</span>':'';
  $('enemyBuff').style.display=B.pres?'block':'none';
  $('hintN').textContent='求救提示 x'+B.hintsLeft;$('hintBtn').disabled=B.hintsLeft<=0;
  // 對話泡泡位置
  for(const bb of BUBS){bb.life-=1/60;const e=bb.ent;
    let top=e.set?IH(e.set.idle[0])*(e.base||1)*(e.size||1)*ds(e.y)*(e.kind&&e.kind!=='pres'?1.3:1):40;if(e.kind==='pres')top=IH(e.set.idle[0])*1.2*ds(e.y);
    const pp=(B&&MODE==='battle')?PROJ(e.x,e.y):{x:e.x,y:e.y};bb.el.style.left=(pp.x*2)+'px';bb.el.style.top=((pp.y-(e.z||0)-top)*2-4)+'px';
    if(bb.life<=0||(e.dead))bb.el.remove();}
  for(let i=BUBS.length-1;i>=0;i--)if(BUBS[i].life<=0||BUBS[i].ent.dead)BUBS.splice(i,1);
}
const BUBS=[];
function bubble(ent,text,cls){
  for(let i=BUBS.length-1;i>=0;i--)if(BUBS[i].ent===ent){BUBS[i].el.remove();BUBS.splice(i,1);}
  if(!ent.set&&ent.type){const m={bean:'bean',cat:'cat',truck:'coach',robot:'robot',editor:'editor'}[ent.type];ent.set=SETS[m];ent.base=SUM_SCALE[m];}
  const el=document.createElement('div');el.className='bub '+(cls||'');el.textContent=text;$('bubbles').appendChild(el);
  BUBS.push({el,ent,life:2.2});
}
function clearBubbles(){BUBS.forEach(b=>b.el.remove());BUBS.length=0;}

// ---------- 輸入 ----------
function setupInput(){
  // 英雄自動戰鬥，只保留答題與支援的鍵盤快捷鍵
  addEventListener('keydown',e=>{KEYS[e.code]=true;
    if(MODE==='battle'&&B){const n={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Numpad1:0,Numpad2:1,Numpad3:2,Numpad4:3}[e.code];if(n!=null)answer(n);if(e.code==='KeyH')useHint();
      const sm={KeyZ:'cat',KeyX:'editor',KeyC:'bean',KeyV:'truck',KeyB:'robot'}[e.code];if(sm)useSupport(sm);}
    if(e.code==='Space')e.preventDefault();});
  addEventListener('keyup',e=>{KEYS[e.code]=false;});
  addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=false;});
  document.addEventListener('contextmenu',e=>e.preventDefault());
  // 第一次互動後才能播音樂
  const first=()=>{if(MODE==='title')AUDIO.bgm('title');removeEventListener('pointerdown',first);};
  addEventListener('pointerdown',first);
}

// ---------- 主迴圈 ----------
function loop(ts){
  const dt=Math.min(.05,(ts-lastT)/1000||0);lastT=ts;
  if(!document.hidden&&MODE==='battle')update(dt);
  render();hud();
  requestAnimationFrame(loop);
}

buildSprites();buildBG();AUDIO.init();setupInput();
if(window.LOADER)LOADER.progress(96);
loadPX().then(()=>{buildSets();setupMenus();refreshSel();requestAnimationFrame(loop);
  // 背景圖都載好再讓讀取畫面顯示「點一下開始」
  const imgs=[BGIMG,FLOGO];Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.addEventListener('load',r);i.addEventListener('error',r);setTimeout(r,8000);}))).then(()=>{if(window.LOADER)LOADER.ready();});});
