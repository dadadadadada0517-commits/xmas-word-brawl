// ============ 音效／音樂載入 ============
// 音效一律用 ElevenLabs 生成、音樂一律用 Suno 生成。
// 把下載的檔案依「音效與音樂清單.md」的檔名放進 audio/sfx 與 audio/music；
// 缺少的檔案會自動靜音略過，不會讓遊戲壞掉。
'use strict';
const AUDIO={
  muted:false,
  sfxList:['beam','shot','melee','hit','hurt','correct','wrong','star','summon','heal','cat','truck','crash','sorry',
    'robot_charge','robot_beam','minion','president','round_start','ko','timeup','click','hint','charge','win','lose'],
  musicList:['title','select','battle','battle_hard','boss','victory','defeat'],
  // 還沒下載的曲目，先用這裡的替代曲（見「音樂_Suno提示詞.md」）
  musicFallback:{select:'title',battle_hard:'battle',boss:'battle',defeat:'title'},
  sfx:{},music:{},cur:null,curName:'',
  init(){
    this.unlock();this.loadBuffers();
    try{if(window.speechSynthesis){speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{this._v=undefined;};}}catch(e){}
    this.sfxList.forEach(n=>{const a=new Audio();a.preload='auto';a.src='sfx_'+n+'.mp3';a.onerror=()=>{a._bad=true;};this.sfx[n]=a;});
    // 只預先下載標題音樂，其他曲子要播的時候才下載（網路版開得比較快）
    this.musicList.forEach(n=>{const a=new Audio();a.preload=n==='title'?'auto':'none';a.loop=!(n==='victory'||n==='defeat');a.src='music_'+n+'.mp3';a.onerror=()=>{a._bad=true;};this.music[n]=a;});
  },
  // 音效改用 Web Audio：不會像 <audio> 一樣超過瀏覽器播放器上限而沒聲音
  ctx:null,buf:{},
  loadBuffers(){
    try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;this.ctx=new AC();}catch(e){return;}
    this.sfxList.forEach(n=>{fetch('sfx_'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>this.ctx.decodeAudioData(b)).then(d=>{this.buf[n]=d;}).catch(()=>{});});
  },
  play(n,vol){
    if(this.muted)return;const v=vol==null?0.8:vol;
    if(this.ctx&&this.buf[n]){try{if(this.ctx.state==='suspended')this.ctx.resume();const s=this.ctx.createBufferSource(),g=this.ctx.createGain();g.gain.value=v;s.buffer=this.buf[n];s.connect(g).connect(this.ctx.destination);s.start();}catch(e){}return;}
    const now=performance.now();if(now-(this._last||0)<40)return;this._last=now; // 備援：限制同時播放數
    const a=this.sfx[n];if(!a||a._bad)return;
    try{a.currentTime=0;a.volume=v;a.play().catch(()=>{});}catch(e){}
  },
  bgm(n){
    if(this.curName===n&&this.cur&&!this.cur.paused)return;
    if(this.cur){try{this.cur.pause();}catch(e){}}
    this.curName=n;let a=this.music[n];const fb=this.musicFallback[n];if((!a||a._bad||a.error)&&fb&&this.music[fb]&&!this.music[fb]._bad){a=this.music[fb];}this.cur=a||null;
    if(!a||a._bad||this.muted)return;
    try{a.currentTime=0;a.volume=0.45;a.play().catch(()=>{this.blocked=true;});}catch(e){}
  },
  // 瀏覽器要等使用者第一次點擊／按鍵才准播放：在最前面攔截，補播被擋下的音樂
  unlock(){
    const go=()=>{
      if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();
      if(this.muted)return;
      if(!this.curName)this.bgm(typeof MODE!=='undefined'&&MODE==='battle'?'battle':'title');
      else if(this.blocked&&this.cur&&this.cur.paused&&!this.cur._bad){this.cur.play().then(()=>{this.blocked=false;}).catch(()=>{});}
    };
    ['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,go,true));
  },
  stopBgm(){if(this.cur){try{this.cur.pause();}catch(e){}}this.curName='';},
  setMuted(m){this.muted=m;if(m){if(this.cur)try{this.cur.pause();}catch(e){}}else if(this.curName){const n=this.curName;this.curName='';this.bgm(n);}},
  // 單字發音：優先用 word_<單字>.mp3（可用 ElevenLabs 生成），沒有就用瀏覽器內建語音
  word(w){
    if(this.muted)return;
    const f='word_'+w.toLowerCase().replace(/\s+/g,'_')+'.mp3';
    const a=new Audio(f);let done=false;
    // 唸單字時把背景音樂壓低，唸完再恢復，讓單字聽得清楚
    const duck=()=>{if(this.cur){this.cur.volume=0.08;}clearTimeout(this._duckT);};
    const undo=()=>{clearTimeout(this._duckT);this._duckT=setTimeout(()=>{if(this.cur)this.cur.volume=0.45;},250);};
    a.oncanplaythrough=()=>{if(done)return;done=true;a.volume=1;duck();a.onended=undo;
      // 用 Web Audio 放大 2 倍
      try{if(this.ctx){const src=this.ctx.createMediaElementSource(a),g=this.ctx.createGain();g.gain.value=2;src.connect(g).connect(this.ctx.destination);}}catch(e){}
      a.play().catch(undo);};
    a.onerror=()=>{if(done)return;done=true;
      try{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(w);u.lang='en-US';u.rate=0.85;u.pitch=1.05;u.volume=1;const v=this.bestVoice();if(v)u.voice=v;
        u.onstart=duck;u.onend=undo;u.onerror=undo;speechSynthesis.cancel();duck();this._duckT=setTimeout(undo,3000);speechSynthesis.speak(u);}catch(e){undo();}};
  },
  // 挑最自然的英文人聲：Edge 的 Natural（神經網路）聲音 > Google > 其他
  bestVoice(){
    if(this._v!==undefined)return this._v;
    const vs=(window.speechSynthesis&&speechSynthesis.getVoices())||[];if(!vs.length)return null;
    const en=vs.filter(v=>/^en(-|_)/i.test(v.lang));
    const score=v=>(/natural|neural/i.test(v.name)?100:0)+(/online/i.test(v.name)?20:0)+(/google/i.test(v.name)?40:0)+(/aria|jenny|ana|emma|ava|samantha/i.test(v.name)?15:0)+(/en-us/i.test(v.lang)?5:0)-(/zira|david|mark/i.test(v.name)?30:0);
    en.sort((a,b)=>score(b)-score(a));this._v=en[0]||null;return this._v;
  },
};
