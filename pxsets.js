// ============ 像素逐格動作：載入 px_sprites.js 的影格，整理成每個角色的動作組 ============
'use strict';
const PXI={},SETS={};
const IW=i=>i.lw||i.width, IH=i=>i.lh||i.height;
function loadPX(){
  if(typeof PXS==='undefined')return Promise.resolve();
  return Promise.all(Object.entries(PXS).map(([n,[w,h,u]])=>new Promise(res=>{
    const im=new Image();im.onload=()=>{im.lw=w;im.lh=h;PXI[n]=im;res();};im.onerror=()=>res();im.src=u;})));
}
const seq=(...n)=>n.flat().map(k=>PXI[k]).filter(Boolean);
const rng=(p,a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push(p+i);return o;};

function buildSets(){
  // 先放程式畫的版本當備援（沒有像素圖時才會用到）
  for(const k in SPR){const a=SPR[k];if(Array.isArray(a)&&a.length===5)SETS[k]={idle:[a[0],a[1]],walk:[a[2],a[3]],shoot:[a[4]],melee:[a[4]]};}
  SETS.truck={idle:SPR.truck||[]};
  const put=(k,o)=>{if(o.idle&&o.idle.length)SETS[k]=o;};
  const fighter=k=>({idle:seq(k+'_stand'),walk:seq(rng(k+'_r',0,3)),shoot:seq(k+'_shoot'),melee:seq(k+'_punch'),hurt:seq(k+'_hurt'),win:seq(k+'_win'),wave:seq(k+'_wave')});
  // 我方英雄
  ['blue','red','moon','syringe'].forEach(k=>put(k,fighter(k)));
  put('chief',fighter('principal'));
  put('bunny',{idle:seq('bn_stand'),walk:seq(rng('bn_w',0,7)),shoot:seq('bn_t1','bn_t2','bn_t3'),melee:seq('bn_t4'),hurt:seq('bn_hurt'),win:seq('bn_c6'),wave:seq('bn_c7')});
  put('mountain',{idle:seq('mt_stand'),walk:seq(rng('mt_w',0,7)),shoot:seq('mt_lift','mt_wind','mt_t4'),melee:seq('mt_t4'),hurt:seq('mt_hurt'),win:seq('mt_a2')});
  // 敵方
  put('witch',{idle:seq('wp_stand'),walk:seq('wp_run0','wp_run1','wp_run2','wp_run1'),shoot:seq('wp_shoot'),melee:seq('wp_charge'),hurt:seq('wp_hurt'),win:seq('wp_win'),dash:seq('wp_dash')});
  put('virus',{idle:seq('vb_idle0','vb_idle1'),walk:seq(rng('vb_walk',0,3)),shoot:seq('vb_spit'),melee:seq('vb_crouch','vb_jump'),hurt:seq('vb_hurt'),win:seq('vb_puff')});
  put('rhino',{idle:seq('vr_idle'),walk:seq(rng('vr_run',0,3)),shoot:seq('vr_idle'),melee:seq('vr_run1'),hurt:seq('vr_ko'),dash:seq(rng('vr_run',0,3))});
  put('typhoon',{idle:seq('vt_fly0','vt_fly1'),walk:seq('vt_fly0','vt_fly1'),shoot:seq('vt_blow'),melee:seq('vt_blow'),hurt:seq('vt_ko'),win:seq('vt_laugh')});
  put('minion',{idle:seq('g_salute'),walk:seq(rng('g_run',0,3)),shoot:seq('g_punch0','g_punch1'),melee:seq('g_punch0','g_punch1'),hurt:seq('g_ko')});
  put('president',{idle:seq('sh_stand','sh_idle'),cast:seq('sh_summon','sh_cast0','sh_cast1','sh_castbig','sh_cast2')});
  // 我方支援
  put('coach',{idle:seq('c_idle'),walk:seq(rng('c_w',0,3)),raise:seq('c_raise0','c_raise1'),shoot:seq('c_point'),point:seq('c_point'),hurt:seq('c_hurt'),wave:seq('c_wave'),cheer:seq('c_cheer'),thumb:seq('c_thumb'),kneel:seq('c_kneel')});
  put('hint',{idle:seq('ht_stand'),wave:seq('ht_wave'),idea:seq('ht_idea'),point:seq('ht_point'),thumb:seq('ht_thumb')});
  put('bean',{idle:seq('be_stand'),walk:seq(rng('be_w',0,7)),cheer:seq('be_a6'),hop:seq('be_a2','be_a3')});
  put('cat',{idle:seq('ct_sit'),meow:seq('ct_meow'),crouch:seq('ct_crouch'),leap:seq('ct_leap'),swipe:seq('ct_swipe')});
  put('robot',{idle:seq('rb_idle'),fire:seq('rb_fire')});
  put('editor',{idle:seq('ed_idle0','ed_idle1'),walk:seq('ed_r0','ed_r1','ed_r2','ed_r1'),sad:seq('ed_stagger','ed_kneel'),hurt:seq('ed_hurt'),cheer:seq('ed_cheer')});
  put('truck',{idle:seq('truck'),pxLeft:true});
}
const HAS_PX=k=>SETS[k]&&SETS[k].idle&&SETS[k].idle[0]&&SETS[k].idle[0].lw;
// 依角色狀態挑一格
function pickFrame(set,e){
  if(e.hurtT>0&&set.hurt&&set.hurt.length)return set.hurt[0];
  if(e.winT>0&&set.win&&set.win.length)return set.win[0];
  if(e.atkT>0){const a=(e.atkKind==='melee'&&set.melee&&set.melee.length)?set.melee:(set.shoot&&set.shoot.length?set.shoot:set.idle);
    const d=e.atkDur||.2;return a[Math.max(0,Math.min(a.length-1,Math.floor((d-e.atkT)/d*a.length)))];}
  if(e.dash>0&&set.dash&&set.dash.length)return set.dash[Math.floor(e.anim*14)%set.dash.length];
  if(e.moving){const w=set.walk&&set.walk.length?set.walk:set.idle;return w[Math.floor(e.anim*(w.length>4?14:9))%w.length];}
  return set.idle[Math.floor(e.anim/.5)%set.idle.length];
}
const frameAt=(set,key,t,fps)=>{const a=(set[key]&&set[key].length)?set[key]:set.idle;return a[Math.floor(t*(fps||8))%a.length];};
// UI 用的圖片網址
function iconURL(key,frame){
  const s=SETS[key];if(!s)return '';const a=(s[frame]&&s[frame].length)?s[frame]:s.idle;const im=a&&a[0];if(!im)return '';
  return im.lw?im.src:spriteURL(im,3);
}
