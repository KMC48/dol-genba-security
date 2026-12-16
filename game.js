const $=id=>document.getElementById(id);
const VENUES=[
 {name:'地下ライブハウス',full:'下北・地下ライブハウス',tag:'LIVE HOUSE',level:'★☆☆☆',capacity:'キャパ 300',interval:1.6,life:10},
 {name:'野外フェス',full:'青空サマーフェス',tag:'OPEN AIR',level:'★★☆☆',capacity:'キャパ 5,000',interval:1.25,life:9},
 {name:'ドーム公演',full:'ネオンシティドーム',tag:'DOME',level:'★★★☆',capacity:'キャパ 50,000',interval:1.02,life:8},
 {name:'超満員スタジアム',full:'国立級・グランドスタジアム',tag:'STADIUM',level:'★★★★',capacity:'キャパ 70,000',interval:.85,life:7.5}
];
const GROUPS=[
 {name:'彗星ピクセルズ',tag:'投げサイリウム多発',color:'#9ce6ff',weights:[8,8,12,47,10,15],line:'飛ばすのは気持ちだけ！',brief:'サイリウム投げに警戒。次々と現れる投げ手を止めろ。',voices:['その流れ星、客席発。','推しに届けるのは声援で！','サビで光るのは、ペンライトだけでいい。']},
 {name:'爆音シュガー',tag:'モッシュ・リフト多発',color:'#ff889a',weights:[25,35,10,8,7,15],line:'沸くのはOK！ 押すのはNG！',brief:'モッシュとリフトに警戒。荒れるフロアを駆け抜けろ。',voices:['肩車席は販売してません！','フロアが揺れる。人まで飛ぶな！','その熱量、コールに回して！']},
 {name:'放課後ルミナリンク',tag:'爆光サイリウム多発',color:'#ffcb7a',weights:[8,8,47,12,10,15],line:'光量で愛を証明しない！',brief:'過剰な光害に警戒。推しより眩しいオタクを見つけろ。',voices:['そこだけ昼公演になってる！','推しより目立つな、その光！','その光量、照明さんも二度見。']},
 {name:'純情アンコール',tag:'不当な最前管理多発',color:'#d8acff',weights:[12,8,8,10,47,15],line:'最前列は私有地じゃない！',brief:'不当な最前管理に警戒。勝手な場所取りから最前列を守れ。',voices:['その仕切り、誰の許可？','整理番号より強い権力、ありません！','そこ、あなたの指定席ではありません。']},
 // Hidden lineup: appears after S-rank clears on all four regular lineups.
 {name:'アニマルプラネット',tag:'現場はまるで動物園状態',color:'#9be56d',hidden:true,spawnRate:3.6,weights:[17,17,17,17,17,15],line:'ここはライブ会場。動物園じゃない！',brief:'現場はまるで動物園状態！ あらゆる厄介オタクが他の現場の3倍の勢いで押し寄せ、所構わず暴れ回る。檻はない。頼れるのは君の指先だけだ。',voices:['ここは動物園じゃない、ライブ会場だ！','檻がない！ 警備で囲め！','野生の厄介、群れで出現！']},
 // Added after the hidden lineup so saved records keyed by index stay put; the menu lists it before the hidden one.
 // shoutLead seconds before flood.at one thrower appears and shouts flood.shout (speech bubble + sound);
 // at flood.at a burst of throwers appears; from then on every new offender is a throw (TYPES[3]).
 // Not part of the hidden-lineup unlock condition, so players who already unlocked it keep it.
 {name:'夜明けレイズ',tag:'一定時間が経過すると、サイリウム投げ大量発生',color:'#8fb6ff',noUnlock:true,flood:{at:20,type:3,burst:8,spawnRate:2.2,shout:'イエッタイガー！',shoutLead:1.2},weights:[18,18,18,10,18,15],line:'夜明けに降るのは、光だけでいい！',brief:'一定時間が経過すると、夜明けとともにサイリウム投げが大量発生！ そこから先に現れる厄介オタクは全員サイリウム投げ。降りそそぐ光の雨からステージを守り抜け。',voices:['夜明け前が、いちばん危ない。','空から降るのは朝日だけ！','夜が明けても、投げさせない！']}
];
const TYPES=[
 {name:'リフト',short:'リフト',mark:'↑',color:'#ff8499',sprite:4,quote:'肩車席は販売してません！'},
 {name:'モッシュ',short:'モッシュ',mark:'↔',color:'#ffa778',sprite:4,quote:'押し合い禁止。推し合い歓迎。'},
 {name:'光害',short:'光害',mark:'光',color:'#ffe275',sprite:5,quote:'その光、ステージまで届いてます。'},
 {name:'サイリウム投げ',short:'投げ',mark:'投',color:'#9ce6ff',sprite:2,quote:'飛ばすのは気持ちだけ！'},
 {name:'不当な最前管理',short:'最前管理',mark:'占',color:'#d8acff',sprite:8,quote:'最前列は私有地じゃない！'},
 {name:'ステージ乱入',short:'乱入',mark:'駆',color:'#ffad66',sprite:6,quote:'ステージに上がれるのは出演者だけ！'},
 {name:'繋がりオタク',short:'繋がり',mark:'♥',color:'#ffd86e',sprite:9,quote:'そのハート、明らかに相互通信！'}
];
const RARE_MISS_PENALTY=1000;
const RARE_LIFETIME=4;
const LATE_ARRIVAL_GRACE=3;
const CROPS=[[73,137,210,473],[337,147,287,470],[632,78,280,537],[947,99,290,517],[39,637,273,453],[314,672,320,500],[659,712,279,461],[948,670,289,506]];
const portraits=new Image(),venues=new Image(),guards=new Image(),blondFans=new Image(),blackShirtFan=new Image();portraits.src='characters.png';venues.src='venues.png';guards.src='security-sprites.png';blondFans.src='blond-fans.png';blackShirtFan.src='black-shirt-fan.png';
const blackShirtThrow=new Image(),blackShirtMosh=new Image(),blackShirtInvasion=new Image();blackShirtThrow.src='black-shirt-throw.png';blackShirtMosh.src='black-shirt-mosh.png';blackShirtInvasion.src='black-shirt-invasion.png';
const BLACK_ACTION_SPRITES={11:{image:blackShirtThrow,crop:[177, 101, 980, 1080]},12:{image:blackShirtMosh,crop:[173, 138, 920, 1052]},13:{image:blackShirtInvasion,crop:[198, 96, 865, 1072]}};
const BLACK_SHIRT_CROP=[258,72,794,1128];
// Hidden lineup アニマルプラネット: cat, rabbit, panda, fox, lion (left to right on stage).
const animalIdols=new Image();animalIdols.src='animal-planet-idols.png';
const ANIMAL_IDOL_SPRITES={14:{image:animalIdols,crop:[58,335,202,398]},15:{image:animalIdols,crop:[357,287,239,444]},16:{image:animalIdols,crop:[675,350,192,382]},17:{image:animalIdols,crop:[946,320,227,411]},18:{image:animalIdols,crop:[1262,341,218,392]}};
// One shared scale keeps body sizes equal; the rabbit's ears simply stand taller.
const ANIMAL_IDOL_BODY=400;
// UI portraits use the existing artwork; action variants share the same black-shirt face.
// The black-T crop reaches the chest so the white sheep mark peeks in at the bottom.
const FACE_CROPS={2:[portraits,685,160,188,188],4:[portraits,97,687,170,170],5:[portraits,390,748,180,180],6:[portraits,678,716,180,180],8:[blondFans,275,12,240,240],9:[blondFans,1054,3,240,240],10:[blackShirtFan,432,118,536,536]};
const FACE_NAMES={2:'ピンクT',4:'紫T',5:'オレンジT',6:'緑T',8:'金髪マッシュ',9:'金髪',10:'黒T'};
const CROWD_COLORS=['#ff91ba','#8cdfff','#d0f78c','#d4aeff'];
const RANKS={S:{title:'伝説の現場守護神',alt:'誇らしげに立つIDOL SECURITYの警備員2人'},A:{title:'頼れる現場リーダー',alt:'金髪の最前管理オタクを連行する警備員2人'},B:{title:'普通の警備員',alt:'普通の表情で立つ警備員2人'},C:{title:'半人前の警備員',alt:'サイリウム投げオタクに詰められ、半泣きの警備員2人'},D:{title:'アイドル現場 出禁',alt:'跪く警備員2人と、大きな赤い出禁の文字'}};
const BLOND_FAN_CROPS=[[42,18,718,987],[943,10,473,996]];
const GUARD_CROPS=[[239,148,484,824],[885,182,359,789]];
// Feet sit on the venue artwork's raised deck, ahead of the rear backdrop and behind the lip.
const STAGE_LAYOUT=[
 {feet:.250,lip:.273,idolHeight:50},
 {feet:.303,lip:.325,idolHeight:50},
 {feet:.315,lip:.339,idolHeight:50},
 {feet:.331,lip:.353,idolHeight:50}
];
const canvas=$('game'),ctx=canvas.getContext('2d'),preview=$('preview'),pctx=preview.getContext('2d');
let chosenVenue=0,chosenGroup=0,mode='title',titleChoice=0,state=null,lastFrame=0,assetReady=false,assetError=false;
let audioOn=false,audioCtx=null,musicBeat=0,musicClock=0;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let bests={};try{bests=JSON.parse(localStorage.getItem('nexus-genba-records-v1')||'{}')}catch{}
if(!bests||typeof bests!=='object'||Array.isArray(bests))bests={};
// Keep legacy S achievements; A-or-S clears now unlock the hidden lineup.
const REGULAR_GROUPS=GROUPS.map((g,i)=>i).filter(i=>!GROUPS[i].hidden);
const S_CLEAR_KEY='dol-genba-s-clears-v1';
const QUALIFYING_CLEAR_KEY='dol-genba-a-or-s-clears-v1';
function loadClears(key){try{const saved=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(saved)?[...new Set(saved.filter(i=>REGULAR_GROUPS.includes(i)))]:[]}catch{return []}}
let sClears=loadClears(S_CLEAR_KEY);
let qualifyingClears=[...new Set([...sClears,...loadClears(QUALIFYING_CLEAR_KEY)])];
// Release default for static Web and bundled native apps. Only serve.mjs --debug-unlock
// replaces this declaration in its HTTP response; it never modifies this source file.
const DEBUG_UNLOCK=false;
const UNLOCK_GROUPS=REGULAR_GROUPS.filter(i=>!GROUPS[i].noUnlock);
const hiddenUnlocked=()=>DEBUG_UNLOCK||UNLOCK_GROUPS.every(i=>qualifyingClears.includes(i));
// Menu order: regular lineups first, the hidden lineup last.
const MENU_GROUPS=[...REGULAR_GROUPS,...GROUPS.map((g,i)=>i).filter(i=>GROUPS[i].hidden)];
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const bestKey=()=>`${chosenVenue}-${chosenGroup}`;
function setText(id,v){$(id).textContent=v}
function buildMenu(){
 $('venues').innerHTML=VENUES.map((v,i)=>`<button class="venue-card" data-venue="${i}" aria-pressed="${i===chosenVenue}"><span class="card-meta"><span>${v.tag}</span><strong>${v.level}</strong></span><b>${v.name}</b></button>`).join('');
 if(GROUPS[chosenGroup].hidden&&!hiddenUnlocked())chosenGroup=0;
 $('groups').innerHTML=MENU_GROUPS.map(i=>[GROUPS[i],i]).map(([g,i])=>g.hidden&&!hiddenUnlocked()
  ?`<button class="group-card is-locked" data-group="${i}" aria-pressed="false" disabled aria-label="隠しアイドル：全アイドルA評価以上で出演"><span class="group-color"></span><b>？？？</b><small>全アイドルA評価以上で出演</small></button>`
  :`<button class="group-card${g.hidden?' is-hidden':''}" data-group="${i}" aria-pressed="${i===chosenGroup}" style="--group-color:${g.color}"><span class="group-color"></span><b>${g.name}</b><small>${g.tag}</small></button>`).join('');
 document.querySelectorAll('[data-venue]').forEach(b=>b.onclick=()=>{chosenVenue=Number(b.dataset.venue);buildMenu();tone(420,.06)});
 document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{chosenGroup=Number(b.dataset.group);buildMenu();tone(520,.06)});
 // Keep the load-failure notice visible when the menu is rebuilt after the title screen.
 setText('missionBrief',assetError?'画像を読み込めませんでした。ページを再読み込みしてください。':GROUPS[chosenGroup].brief);setText('sceneName',VENUES[chosenVenue].full);
 const best=bests[bestKey()];setText('bestLine',best?`この現場のBEST：${best.count}人 / ${Number(best.score).toLocaleString()} pt`:`${VENUES[chosenVenue].capacity} / 60秒タイムアタック`);
}
const legend=TYPES.map(t=>`<div class="legend-row"><span class="legend-mark" style="--mark-color:${t.color}">${t.mark}</span><span>${t.name}</span></div>`).join('');
$('offenseLegend').innerHTML=legend;$('manualLegend').innerHTML=legend;buildMenu();
function tone(freq,duration=.1,type='square',volume=.035,delay=0){
 if(!audioOn||!audioCtx)return;try{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,audioCtx.currentTime+delay);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+delay+duration);o.connect(g);g.connect(audioCtx.destination);o.start(audioCtx.currentTime+delay);o.stop(audioCtx.currentTime+delay+duration)}catch{}
}
function soundSuccess(){tone(600,.07);tone(900,.09,'square',.025,.065)}
// A rising call for the 夜明けレイズ shout (no recorded voice; synthesized like the other sounds).
function shoutSound(){[[523,.07],[659,.07],[784,.08],[1047,.34]].forEach(([f,d],i)=>tone(f,d,'sawtooth',.05,i*.085))}
function music(dt){if(!audioOn||!audioCtx)return;musicClock-=dt;if(musicClock>0)return;musicClock=.19;const melody=[523,659,784,659,880,784,659,587,523,659,784,1047,988,784,659,587];tone(melody[musicBeat%16],.12,'square',.011);if(musicBeat%2===0)tone([131,131,175,196][Math.floor(musicBeat/4)%4],.15,'triangle',.032);musicBeat++}
function setSound(on){audioOn=on;if(audioOn){const AC=window.AudioContext||window.webkitAudioContext;if(!AC){audioOn=false;setText('soundBtn','音 非対応');return}audioCtx??=new AC();audioCtx.resume().catch(()=>{})}else{audioCtx?.suspend().catch(()=>{})}setText('soundBtn',audioOn?'音 ON':'音 OFF');$('soundBtn').setAttribute('aria-label',audioOn?'サウンドをオフにする':'サウンドをオンにする')}
$('soundBtn').onclick=()=>{setSound(!audioOn);tone(660,.08)};
// Title screen: the first tap doubles as the user gesture iOS needs before audio can play.
function updateTitleCursor(){$('titleSound').classList.toggle('selected',titleChoice===0);$('titleMute').classList.toggle('selected',titleChoice===1)}
function leaveTitle(withSound){if(mode!=='title')return;setSound(withSound);mode='menu';document.body.classList.remove('on-title');$('title').classList.add('hidden');$('menu').classList.remove('hidden');buildMenu();window.scrollTo({top:0,behavior:'instant'});tone(523,.08);tone(784,.08,'square',.035,.08);tone(1047,.16,'square',.035,.16)}
function updateTitleBest(){const top=Object.values(bests).filter(b=>b&&Number.isFinite(Number(b.score))).sort((a,b)=>b.score-a.score)[0];setText('titleBest',top?`HI-SCORE ${Number(top.score).toLocaleString()} pt`:'60びょうの げんばしょうぶ')}
updateTitleBest();
$('titleSound').onclick=()=>leaveTitle(true);$('titleMute').onclick=()=>leaveTitle(false);
[['titleSound',0],['titleMute',1]].forEach(([id,i])=>{$(id).addEventListener('pointerenter',()=>{titleChoice=i;updateTitleCursor()});$(id).addEventListener('focus',()=>{titleChoice=i;updateTitleCursor()})});
function weightedType(){if(state?.flooded)return GROUPS[chosenGroup].flood.type;const weights=GROUPS[chosenGroup].weights;let n=rand(0,weights.reduce((a,b)=>a+b,0));for(let i=0;i<weights.length;i++){n-=weights[i];if(n<0)return i}return weights.length-1}
function stageY(venue=chosenVenue){return 720*STAGE_LAYOUT[venue].feet}
function frontRowY(venue=chosenVenue){return 720*STAGE_LAYOUT[venue].lip+106}
function idolPose(venue=chosenVenue,index=2,w=640,h=720){const layout=STAGE_LAYOUT[venue];return {x:w*(.29+index*.105),y:h*layout.feet,height:(layout.idolHeight+(index===2?8:0))*h/720}}
function allSlots(){const result=[],front=frontRowY();for(let r=0;r<4;r++)for(let c=0;c<4;c++)result.push({slot:r*4+c,x:128+c*128,y:front+r*(627-front)/3});return result}
function freeSlots(){return allSlots().filter(s=>!state.fans.some(f=>f.slot===s.slot&&f.status!=='gone'))}
function spawnFan(normal=false,type=null,entering=false,minSlot=0){
 const which=type??weightedType(),rare=!normal&&which===6;
 if(rare&&state.rareSpawned)return null;
 const life=rare?RARE_LIFETIME:which===5?7:VENUES[chosenVenue].life;
 const rowFilter=s=>s.slot>=minSlot&&(normal?s.slot>=4:which===4?s.slot<4:which===5?s.slot>=8:true);
 // Never put a front-row monopolizer in another row when the front is full.
 let pool=freeSlots().filter(rowFilter),crowded=false;
 if(!pool.length&&!rare){
  // No cap on offenders: once every spot is taken they squeeze in between others.
  if(normal)return null;
  pool=allSlots().filter(rowFilter);crowded=true;
 }
 const pos=rare?{slot:16,x:320,y:frontRowY()+56}:pool[Math.floor(rand(0,pool.length))];
 const used=state.fans.filter(f=>!f.normal&&f.status==='active').map(f=>f.key);let key=1;while(used.includes(key))key++;
 const sprite=normal?(Math.random()<.5?2:3):which!==4&&which!==6&&Math.random()<.35?({1:12,3:11,5:13}[which]??10):TYPES[which].sprite;
 const fan={...pos,x:pos.x+(rare?0:crowded?rand(-40,40):rand(-9,9)),y:pos.y+(rare?0:crowded?rand(-14,14):rand(-3,3)),id:state.nextId++,key:normal||rare?0:key,normal,type:which,sprite,age:0,life,phase:rand(0,Math.PI*2),status:'active',exit:0};
 if(normal){
  fan.homeX=fan.x;fan.homeY=fan.y;fan.crowdPhase=entering?'entering':'watching';fan.crowdClock=0;
  fan.stay=rand(9,17);fan.cheer=Math.floor(rand(0,3));fan.light=CROWD_COLORS[Math.floor(rand(0,CROWD_COLORS.length))];
  fan.aisleX=fan.homeX<320?-32:672;fan.walkDuration=rand(2,3);
  if(entering)fan.x=fan.aisleX;
 }
 if(!normal&&which===5){fan.startX=fan.x;fan.startY=fan.y;fan.targetX=640*(.29+Math.floor(rand(0,5))*.105);fan.targetY=stageY()+3}
 if(rare)state.rareSpawned=true;
 state.fans.push(fan);return fan;
}
function spawnScheduledFans(){
 const flood=GROUPS[chosenGroup].flood;
 if(flood&&state.shoutAt===null&&state.elapsed>=flood.at-flood.shoutLead){state.shoutAt=state.elapsed;const f=spawnFan(false,flood.type,false,8);state.callerId=f?f.id:null;setText('statusLine','客席から「'+flood.shout+'」の声…！');log('オタク',flood.shout);shoutSound()}
 if(flood&&!state.flooded&&state.elapsed>=flood.at){state.flooded=true;for(let i=0;i<flood.burst;i++)spawnFan(false,flood.type);state.spawnClock=Math.min(state.spawnClock,.3);announce('夜明け！ サイリウム投げ大量発生！',2.4);setText('statusLine','ここから先は全員サイリウム投げ！ 次々止めろ！');log('HQ','夜明けと同時に、客席からサイリウムの雨。投げ手を全員止めろ！');tone(659,.1);tone(880,.12,'square',.035,.1);tone(1175,.2,'square',.035,.22)}
 if(!state.invasionSeen&&state.elapsed>=8){const f=spawnFan(false,5);if(f){state.invasionSeen=true;log('HQ','ステージへ向かう人物を確認。登られる前に止めろ！')}}
 if(!state.rareSpawned&&state.elapsed>=state.rareAt){const f=spawnFan(false,6);if(f){announce('4秒勝負！ 繋がりオタク出現',1.4);setText('statusLine','残り4秒！ 確保で10倍得点、見逃すと1人脱退・−1,000点。');log('RARE','アイドルとハートの相互通信…！ 見逃すと1人脱退・−1,000点。');tone(1047,.15);tone(1319,.2,'square',.03,.15)}}
}
function resetGame(){
 // A new play starts now: time spent before it (a video ad, or menus while the app was backgrounded
 // and requestAnimationFrame was stopped) must not be consumed by the first frame.
 lastFrame=performance.now();
 state={remaining:60,elapsed:0,count:0,score:0,combo:0,maxCombo:0,lastEject:-100,missed:0,mistakes:0,charge:0,breakdown:TYPES.map(()=>0),faceBreakdown:TYPES.map(()=>({})),crowdClock:2.5,crowdTarget:5,rareAt:rand(24,36),rareSpawned:false,rarePoints:0,rarePenalty:0,idolDeparture:null,invasionSeen:false,fans:[],effects:[],nextId:1,guard:{x:320,y:672},queue:[],spawnClock:0,countdown:3,lastBeep:4,rush:false,rushCycle:0,announcement:0,logs:[],pulse:0,anim:0,hudClock:0,flooded:false,shoutAt:null,callerId:null};
 // 夜明けレイズ: after the flood every new offender is a throw, so the once-per-play connection fan comes before it.
 const flood=GROUPS[chosenGroup].flood;if(flood)state.rareAt=rand(10,flood.at-RARE_LIFETIME-1);
 for(let i=0;i<5;i++)spawnFan(true);
 mode='countdown';document.body.classList.add('playing');$('menu').classList.add('hidden');$('play').classList.remove('hidden');
 setText('playVenue',VENUES[chosenVenue].full);setText('playGroup',GROUPS[chosenGroup].name);setText('statusLine','赤いマークの違反者をタップ！');
 $('resultDialog').close();$('pauseDialog').close();$('countdown').classList.remove('hidden');$('combo').classList.add('hidden');$('announcement').classList.add('hidden');
 log('HQ','配置につきました。楽しい現場を守ります。');updateHud();window.scrollTo({top:0,behavior:'instant'});audioCtx?.resume().catch(()=>{});canvas.focus({preventScroll:true});
}
// Video ad before some plays (Android app only, never on the web). Per app launch the first FREE_PLAYS plays
// are ad-free; after that an ad is due once every EVERY_PLAYS plays (plays 3, 6, 9… with the defaults) and only
// when MIN_GAP_MS has passed since the last ad was shown, so quick retries are not interrupted.
// An ad that was not shown (not ready / failed) does not count, so the next play tries again.
// The ad must never block play: no plugin, not loaded, failed or a silent bridge all fall through to the game.
// false = original no-ad behavior (every play starts at once). The ad-free release is also tagged v1.6.0-no-ads.
const PRE_PLAY_AD_ENABLED=true,PRE_PLAY_AD_FREE_PLAYS=2,PRE_PLAY_AD_EVERY_PLAYS=3,PRE_PLAY_AD_MIN_GAP_MS=180000,PRE_PLAY_AD_TIMEOUT_MS=120000;
let playsThisLaunch=0,playsSinceAd=0,lastAdAt=null,prePlayAdBusy=false;
function prePlayAdDue(){return lastAdAt===null?playsThisLaunch>=PRE_PLAY_AD_FREE_PLAYS:playsSinceAd>=PRE_PLAY_AD_EVERY_PLAYS&&performance.now()-lastAdAt>=PRE_PLAY_AD_MIN_GAP_MS}
// iOS has no native ad plugin, so isPluginAvailable keeps iOS on the original no-ad path.
function nativeAds(){if(!PRE_PLAY_AD_ENABLED)return null;const cap=window.Capacitor;return cap?.isNativePlatform?.()&&cap.isPluginAvailable?.('UnityAdsBridge')!==false?cap.Plugins?.UnityAdsBridge:null}
function setStartBusy(busy){for(const id of ['startBtn','retryBtn'])$(id).disabled=busy}
// A bridge that stays silent for the whole timeout most likely showed the ad, so that counts as shown.
function showPrePlayAd(ads){return Promise.race([Promise.resolve().then(()=>ads.showInterstitial()).catch(()=>null),new Promise(done=>setTimeout(()=>done({shown:true,reason:'timeout'}),PRE_PLAY_AD_TIMEOUT_MS))])}
// The ad (or its end card) covers the WebView and the page reports hidden. Never start the 60 s play
// behind it — e.g. when the safety timeout fires while the player still looks at the end card.
function whenVisible(){return !document.hidden?Promise.resolve():new Promise(done=>{const on=()=>{if(document.hidden)return;document.removeEventListener('visibilitychange',on);done()};document.addEventListener('visibilitychange',on)})}
function startGame(){if(assetError){setText('missionBrief','画像を読み込めませんでした。ページを再読み込みしてください。');return}if(!assetReady){setText('missionBrief','現場を準備しています。少しお待ちください。');return}
 if(prePlayAdBusy)return;const ads=nativeAds();
 if(ads?.showInterstitial&&prePlayAdDue()){
  const from=mode;prePlayAdBusy=true;setStartBusy(true);
  showPrePlayAd(ads).then(r=>{if(r?.shown){lastAdAt=performance.now();playsSinceAd=0}}).then(whenVisible).finally(()=>{
   prePlayAdBusy=false;setStartBusy(false);if(mode!==from)return;playsThisLaunch++;playsSinceAd++;resetGame()});return}
 playsThisLaunch++;playsSinceAd++;resetGame()}
function beginPlay(){mode='playing';$('countdown').classList.add('hidden');spawnFan(false,3);spawnFan(false);if(chosenVenue>1)spawnFan(false);if(GROUPS[chosenGroup].spawnRate)for(let i=0;i<4;i++)spawnFan(false);state.spawnClock=1.7;announce('警備開始！ 違反者をタップ',2.2);tone(880,.2)}
function updateHud(){if(!state)return;setText('time',Math.ceil(state.remaining));$('time').insertAdjacentHTML('beforeend','<small>秒</small>');$('time').parentElement.classList.toggle('urgent',state.remaining<=10);setText('count',state.count);$('count').insertAdjacentHTML('beforeend','<small>人</small>');setText('score',(state.score<0?'−':'')+String(Math.abs(state.score)).padStart(5,'0'));setText('chargeText',Math.floor(state.charge)+'%');$('chargeFill').style.width=state.charge+'%';$('specialBtn').disabled=state.charge<100||mode!=='playing';$('specialBtn').querySelector('small').textContent=state.charge>=100?'READY!':'CHARGE';$('combo').classList.toggle('hidden',state.combo<2);setText('combo',`${state.combo} COMBO ×${(1+Math.min(state.combo-1,20)*.1).toFixed(1)}`)}
function log(who,line){if(!state)return;state.logs.unshift({who,line});state.logs=state.logs.slice(0,5);$('liveLog').innerHTML=state.logs.map(l=>`<div class="log-entry"><small>${l.who}</small>${l.line}</div>`).join('')}
function announce(text,duration=1.8){setText('announcement',text);$('announcement').classList.remove('hidden');state.announcement=duration}
function fx(x,y,text,color='#c5fa5f',big=false){state.effects.push({x,y,text,color,life:1.1,max:1.1,big});for(let i=0;i<7;i++)state.effects.push({x,y,vx:rand(-90,90),vy:rand(-150,15),color,life:rand(.3,.65),max:.65,particle:true})}
function chooseFan(f){
 if(mode!=='playing'||f.status!=='active')return;
 if(f.normal){state.score=Math.max(-state.rarePenalty,state.score-150);state.mistakes++;state.combo=0;fx(f.x,f.y-65,'誤認 −150','#ff7188');setText('statusLine','その人、普通に楽しんでます！');tone(160,.18,'sawtooth',.03);log('FAN','「えっ、普通に応援してただけです…」');updateHud();return}
 if(state.queue.includes(f.id))return;
 state.queue.push(f.id);setText('statusLine',`${TYPES[f.type].name}を確認。${state.queue.length>1?'順番に対応中！':'駆けつけます！'}`);tone(400,.035,'triangle',.025);
}
function eject(f,special=false){
 if(f.status!=='active'||f.normal)return;
 if(state.elapsed-state.lastEject>5)state.combo=0;
 const people=f.type===1?2:1;let points=0;
 for(let i=0;i<people;i++){state.combo++;points+=Math.round((f.type===6?1000:100)*(1+Math.min(state.combo-1,20)*.1))}
 state.maxCombo=Math.max(state.maxCombo,state.combo);state.lastEject=state.elapsed;state.count+=people;state.breakdown[f.type]+=people;state.score+=points;
 // A mosh pair contains the green-shirt partner and the selected appearance: one each.
 for(const sprite of f.type===1?[6,f.sprite]:[f.sprite]){const face=sprite>=10?10:sprite;state.faceBreakdown[f.type][face]=(state.faceBreakdown[f.type][face]||0)+1}
 if(!special)state.charge=Math.min(100,state.charge+12.5*people);
 if(f.type===6){state.rarePoints=points;log('RARE',`繋がりオタク確保！ +${points.toLocaleString()}点`)}
 f.status='exiting';f.exit=0;state.queue=state.queue.filter(id=>id!==f.id);fx(f.x,f.y-78,`${people===2?'2人退場！':f.type===6?'繋がり確保！':'退場！'} +${points}`,f.type===6?'#ffd86e':special?'#9ce6ff':'#c5fa5f');
 soundSuccess();if(state.count%4===1)log('FLOOR',TYPES[f.type].quote);
 if(state.combo%10===0)announce(`${state.combo} COMBO！ 神速の現場対応`,1.5);
 if(state.charge===100){setText('statusLine','応援スタッフ到着！ 「一斉退場」が使えます。')}else setText('statusLine',state.combo>=3?`${state.combo}人連続で退場！ 次の違反者へ。`:'対応完了。次の違反者を探そう。');updateHud();
}
function special(){if(mode!=='playing'||state.charge<100)return;const targets=state.fans.filter(f=>!f.normal&&f.status==='active');if(!targets.length){setText('statusLine','いまは平和。違反者が出るまで温存しよう。');return}state.charge=0;state.pulse=1;const people=targets.reduce((n,f)=>n+(f.type===1?2:1),0);targets.forEach(f=>eject(f,true));announce(`一斉退場！ ${people}人まとめて対応`,2);log('DAICHI','「ここは任せろ。みんな、出口はこちらだ！」');tone(330,.15,'square',.04);tone(660,.25,'square',.03,.1);updateHud()}
function pause(){if(mode!=='playing'&&mode!=='countdown')return;state.previousMode=mode;mode='paused';$('pauseDialog').showModal();updateHud()}
function resume(){if(mode!=='paused')return;mode=state.previousMode||'playing';$('pauseDialog').close();lastFrame=performance.now();updateHud();canvas.focus({preventScroll:true})}
function goMenu(){mode='menu';document.body.classList.remove('playing');$('resultDialog').close();$('pauseDialog').close();$('play').classList.add('hidden');$('menu').classList.remove('hidden');buildMenu();window.scrollTo({top:0,behavior:'instant'})}
function goTitle(){
 // Leaving from pause/result abandons the mission without saving, same as goMenu.
 $('resultDialog').close();$('pauseDialog').close();
 mode='title';document.body.classList.remove('playing');document.body.classList.add('on-title');
 $('menu').classList.add('hidden');$('play').classList.add('hidden');$('title').classList.remove('hidden');
 titleChoice=audioOn?0:1;updateTitleCursor();updateTitleBest();
 window.scrollTo({top:0,behavior:'instant'});$(titleChoice===0?'titleSound':'titleMute').focus({preventScroll:true});
}
// Called only by Android's MainActivity. Never changes browser/iOS history.
// Modals take priority over their underlying screen; reuse the visible UI actions.
window.handleAndroidBack=()=>{
 if($('helpDialog').open){$('helpDialog').close();return 'handled'}
 if($('pauseDialog').open){resume();return 'handled'}
 if($('resultDialog').open){goMenu();return 'handled'}
 if(mode==='playing'||mode==='countdown'){pause();return 'handled'}
 if(mode==='result'){goMenu();return 'handled'}
 if(mode==='menu'){goTitle();return 'handled'}
 // Only the root screen may leave the foreground. Unknown/transitional states stay put.
 return mode==='title'?'background':'handled';
};
function evaluateRank({count,missed,mistakes,idolDeparture}){
 const total=count+missed,rate=total?count/total:0;
 const rank=total>0&&missed===0&&mistakes===0&&!idolDeparture?'S':rate>=.9&&mistakes<=2&&!idolDeparture?'A':rate>=.7&&mistakes<=5?'B':rate>=.4&&mistakes<=9?'C':'D';
 return {rank,rate,total,...RANKS[rank]};
}
function renderResultBreakdown(){
 const most=Math.max(...state.breakdown);
 $('resultBreakdown').innerHTML=TYPES.map((t,i)=>{
  const count=state.breakdown[i],faces=Object.entries(state.faceBreakdown[i]);
  if(!faces.length)faces.push([String(t.sprite),0]);
  const badge=i===6?(count?'確保！':'未確保'):count&&count===most?'最多退場':count?'退場完了':'退場なし';
  return `<li class="offender-card${count?'':' is-empty'}" style="--offense-color:${t.color}"><div class="offender-heading"><span class="offender-mark" aria-hidden="true">${t.mark}</span><h4>${t.name}</h4></div><div class="offender-total"><b>×${count}<small>人</small></b><span>${badge}</span></div><div class="offender-faces">${faces.map(([sprite,n])=>`<span class="offender-face"><canvas width="96" height="96" data-face="${sprite}" aria-hidden="true"></canvas><span>${FACE_NAMES[sprite]} ×${n}人</span></span>`).join('')}</div></li>`;
 }).join('');
 document.querySelectorAll('#resultBreakdown [data-face]').forEach(face=>{
  const c=face.getContext('2d'),[sheet,sx,sy,sw,sh]=FACE_CROPS[face.dataset.face];
  c.imageSmoothingEnabled=false;c.drawImage(sheet,sx,sy,sw,sh,0,0,96,96);
 });
}
function finish(){
 if(mode!=='playing')return;
 // Offenders keep arriving until the whistle. Anyone on the floor for 3s+ counts as missed;
 // later arrivals had no fair chance and are left out of the rank denominator.
 state.fans.forEach(f=>{if(f.normal||f.status!=='active')return;if(f.age>=LATE_ARRIVAL_GRACE)missFan(f);else f.status='gone'});mode='result';state.remaining=0;state.queue=[];updateHud();
 const result=evaluateRank(state);state.rank=result.rank;
 const wasUnlocked=hiddenUnlocked();
 if(result.rank==='S'&&!GROUPS[chosenGroup].hidden&&!sClears.includes(chosenGroup)){sClears.push(chosenGroup);try{localStorage.setItem(S_CLEAR_KEY,JSON.stringify(sClears))}catch{}}
 if(['A','S'].includes(result.rank)&&!GROUPS[chosenGroup].hidden&&!qualifyingClears.includes(chosenGroup)){qualifyingClears.push(chosenGroup);try{localStorage.setItem(QUALIFYING_CLEAR_KEY,JSON.stringify(qualifyingClears))}catch{}}
 $('unlockNote').classList.toggle('hidden',wasUnlocked||!hiddenUnlocked());
 setText('rank',result.rank);setText('rankTitle',result.title);$('resultDialog').dataset.rank=result.rank;$('resultImage').src=`rank-${result.rank.toLowerCase()}.png`;$('resultImage').alt=result.alt;
 setText('resultRate',`対応率 ${Math.floor(result.rate*1000)/10}%（${state.count} / ${result.total}人）`);
 setText('rankReason',{S:'見逃しゼロ・誤認ゼロ。完璧な現場対応！',A:'対応率90%以上・誤認2回以内・脱退なし',B:'対応率70%以上・誤認5回以内',C:'対応率40%以上・誤認9回以内',D:'対応率40%未満、または誤認10回以上'}[result.rank]);
 setText('resultMission',`${VENUES[chosenVenue].name} × ${GROUPS[chosenGroup].name}`);setText('resultCount',state.count);$('resultCount').insertAdjacentHTML('beforeend','<small>人</small>');setText('resultScore',state.score.toLocaleString());setText('resultCombo',state.maxCombo+'連');setText('resultMistakes',`${state.missed} / ${state.mistakes}`);
 setText('resultRare',state.rarePoints?`♥ 繋がりオタク確保：+${state.rarePoints.toLocaleString()}点`:state.rarePenalty?`♥ 見逃し：アイドル1人脱退 / −${state.rarePenalty.toLocaleString()}点`:'♥ 繋がりオタク：未対応');
 renderResultBreakdown();setText('resultQuote',state.idolDeparture?'「ひとり欠けたステージ。次は繋がりを見逃すな！」':state.mistakes===0?'「善良なオタクへの誤認ゼロ。アイドルも、オタクもありがとう！」':state.mistakes>3?'「次は、ルールを守っているオタクをよく見極めよう。」':'「今日も、アイドルのステージを守り抜いた！」');
 const prev=bests[bestKey()];const isBest=!prev||state.count>prev.count||(state.count===prev.count&&state.score>prev.score);$('newBest').classList.toggle('hidden',!isBest);if(isBest){bests[bestKey()]={count:state.count,score:state.score};try{localStorage.setItem('nexus-genba-records-v1',JSON.stringify(bests))}catch{}}
 $('shareFallback').hidden=true;setText('shareStatus','');$('shareText').value='';resultCard=null;
 $('resultDialog').showModal();$('resultDialog').focus({preventScroll:true});$('resultDialog').scrollTop=0;tone(523,.13);tone(659,.13,'square',.035,.14);tone(784,.3,'square',.035,.28);
 prepareResultCard();
}
// Always share the published game URL, never a localhost, native or debug-unlock URL.
const GAME_SHARE_URL='https://kmc48.github.io/dol-genba-security/';
let resultShareBusy=false;
function resultShareData(){
 if(mode!=='result'||!state)return null;
 return {title:'アイドル現場防衛戦｜現場報告',text:`厄介オタクを${state.count}人退場させた！\n${VENUES[chosenVenue].name} × ${GROUPS[chosenGroup].name}\n${state.rank}評価「${RANKS[state.rank].title}」 / ${state.score.toLocaleString('ja-JP')}点\n#アイドル現場防衛戦 #現場報告`,url:GAME_SHARE_URL};
}
function showShareFallback(data,message){
 $('shareText').value=`${data.text}\n${data.url}`;$('shareFallback').hidden=false;setText('shareStatus',message);
}
async function copyResultText(data=resultShareData(),message='結果をコピーしました。SNSに貼り付けて報告！'){
 if(!data)return;
 const current=state;
 try{
  if(!window.navigator?.clipboard?.writeText)throw new Error('Clipboard unavailable');
  await window.navigator.clipboard.writeText(`${data.text}\n${data.url}`);
  if(state===current&&mode==='result')setText('shareStatus',message);
 }catch{
  if(state!==current||mode!=='result')return;
  showShareFallback(data,'自動コピーが使えないため、下の報告文を選択してコピーしてください。');
  $('shareText').focus();$('shareText').select();
 }
}
async function shareResult(){
 const data=resultShareData();if(!data||resultShareBusy)return;
 const current=state;resultShareBusy=true;$('shareResultBtn').disabled=true;setText('shareStatus','');$('shareFallback').hidden=true;
 try{
  // Capacitor injects the installed plugin's JS bridge into the bundled WebView.
  const cap=window.Capacitor,nativeShare=cap?.isNativePlatform?.()?cap.Plugins?.Share:null;
  // Attach the result card when it is already made: the share must start inside the tap on iOS Safari.
  const card=resultCard?.state===current?resultCard:null;
  // PCs copy the report instead: the Windows share window can hang with an image attached.
  if(!nativeShare&&isDesktop()){await copyResultText(data,'報告文をコピーしました。SNSに貼り付けて、画像は「結果画像を保存」から添付しよう！');return}
  if(nativeShare?.share){
   let files;try{const fs=nativeFilesystem();if(card&&fs)files=[await writeNativeCard(fs,card)]}catch{}
   await nativeShare.share({...data,...(files?{files}:{}),dialogTitle:'現場の結果を報告'});
  }else if(card?.file&&window.navigator?.share&&window.navigator.canShare?.({...data,files:[card.file]}))await window.navigator.share({...data,files:[card.file]});
  else if(window.navigator?.share&&(!window.navigator.canShare||window.navigator.canShare(data)))await window.navigator.share(data);
  else{await copyResultText(data);return}
  // Resolving a share sheet does not prove that a social post was published.
  if(state===current&&mode==='result')setText('shareStatus','共有メニューを閉じました。おつかれさまでした！');
 }catch(error){
  if(state!==current||mode!=='result')return;
  if(isShareCancel(error))return;
  showShareFallback(data,'共有メニューを開けませんでした。報告文をコピーしてシェアできます。');
 }finally{resultShareBusy=false;$('shareResultBtn').disabled=false}
}
const isShareCancel=error=>error?.name==='AbortError'||/^Share cancel(?:ed|led)$/i.test(error?.message||'');
// Result card: the rank illustration and the numbers in one 1080x1350 PNG for posting on social media.
// It is made as soon as the report opens, so sharing and saving can start inside the tap.
const CARD_W=1080,CARD_H=1350,CARD_FONT=size=>`${size}px DotGothic16, monospace`;
let resultCard=null,resultSaveBusy=false;
const isAppleTouch=()=>{const n=window.navigator||{};return /iPad|iPhone|iPod/.test(n.userAgent||'')||(n.platform==='MacIntel'&&n.maxTouchPoints>1)};
// Windows/Mac/Linux/ChromeOS with a mouse. Touch-first devices (phones, tablets, iPad desktop mode) are not desktops.
const isDesktop=()=>{const ua=window.navigator?.userAgent||'';return /Windows NT|Macintosh|X11|CrOS/.test(ua)&&!/Android|Mobile/.test(ua)&&!isAppleTouch()&&!window.matchMedia?.('(pointer:coarse)').matches};
function nativeFilesystem(){
 const cap=window.Capacitor;if(!cap?.isNativePlatform?.())return null;
 const fs=cap.Plugins?.Filesystem;return fs?.writeFile&&(!cap.isPluginAvailable||cap.isPluginAvailable('Filesystem'))?fs:null;
}
function fitFont(c,text,size,maxWidth){
 c.font=CARD_FONT(size);while(size>16&&c.measureText(text).width>maxWidth){size-=2;c.font=CARD_FONT(size)}
}
function drawResultCard(c,img){
 const rank=state.rank,rankColor={D:'#ff526b',C:'#f0ab73'}[rank]||'#c5fa5f',lime='#c5fa5f',muted='#a0aab5';
 c.fillStyle='#0b1016';c.fillRect(0,0,CARD_W,CARD_H);c.textBaseline='alphabetic';
 c.fillStyle=lime;c.beginPath();c.moveTo(48,46);c.lineTo(86,46);c.lineTo(86,82);c.lineTo(67,96);c.lineTo(48,82);c.closePath();c.fill();
 c.fillStyle='#f1f4ef';c.textAlign='left';c.font=CARD_FONT(42);c.fillText('アイドル現場防衛戦',106,86);
 c.fillStyle=lime;c.textAlign='right';c.font=CARD_FONT(24);c.fillText('MISSION REPORT',CARD_W-48,84);
 c.fillStyle=muted;c.textAlign='left';fitFont(c,`${VENUES[chosenVenue].name} × ${GROUPS[chosenGroup].name}`,30,CARD_W-96);c.fillText(`${VENUES[chosenVenue].name} × ${GROUPS[chosenGroup].name}`,48,152);
 c.fillStyle='#5a6871';c.fillRect(44,176,992,664);c.imageSmoothingEnabled=true;c.drawImage(img,48,180,984,656);
 c.fillStyle=rankColor;c.font=CARD_FONT(150);c.fillText(rank,52,1012);
 c.fillStyle='#f1f4ef';fitFont(c,RANKS[rank].title,52,CARD_W-250);c.fillText(RANKS[rank].title,210,940);
 c.fillStyle=muted;c.font=CARD_FONT(28);c.fillText($('resultRate').textContent,212,994);
 c.fillStyle='#1d2b22';c.fillRect(48,1040,CARD_W-96,150);c.strokeStyle='#4f6542';c.lineWidth=3;c.strokeRect(49.5,1041.5,CARD_W-99,147);
 c.fillStyle='#f1f4ef';c.textAlign='center';c.font=CARD_FONT(28);c.fillText('退場させた厄介オタク',CARD_W/2,1086);
 const num=String(state.count);c.font=CARD_FONT(92);const nw=c.measureText(num).width;c.font=CARD_FONT(36);const uw=c.measureText('人').width,x0=(CARD_W-nw-12-uw)/2;
 c.textAlign='left';c.fillStyle=lime;c.font=CARD_FONT(92);c.fillText(num,x0,1172);c.font=CARD_FONT(36);c.fillText('人',x0+nw+12,1170);
 c.textAlign='center';c.fillStyle='#f1f4ef';fitFont(c,`SCORE ${state.score.toLocaleString('ja-JP')}　最大コンボ ${state.maxCombo}連　見逃し/誤認 ${state.missed}/${state.mistakes}`,28,CARD_W-96);
 c.fillText(`SCORE ${state.score.toLocaleString('ja-JP')}　最大コンボ ${state.maxCombo}連　見逃し/誤認 ${state.missed}/${state.mistakes}`,CARD_W/2,1240);
 c.fillStyle='#2b3540';c.fillRect(48,1268,CARD_W-96,2);
 c.textAlign='left';c.fillStyle=lime;c.font=CARD_FONT(32);c.fillText('#アイドル現場防衛戦',48,1320);
 c.textAlign='right';c.fillStyle=muted;c.font=CARD_FONT(22);c.fillText(GAME_SHARE_URL.replace(/^https:\/\//,'').replace(/\/$/,''),CARD_W-48,1318);
}
function resultCardName(){
 const d=new Date(),p=n=>String(n).padStart(2,'0');
 return `idol-genba-${state.rank}-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.png`;
}
async function prepareResultCard(){
 const current=state;if(mode!=='result'||!current)return null;
 try{
  const img=$('resultImage');
  await Promise.all([img.decode?img.decode():null,document.fonts?.load?.(CARD_FONT(42))]);
  if(state!==current||mode!=='result')return null;
  const canvas=document.createElement('canvas');canvas.width=CARD_W;canvas.height=CARD_H;drawResultCard(canvas.getContext('2d'),img);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('toBlob failed')),'image/png'));
  if(state!==current||mode!=='result')return null;
  const name=resultCardName();
  resultCard={state:current,blob,name,file:typeof File==='function'?new File([blob],name,{type:'image/png'}):null};
  return resultCard;
 }catch{return null}
}
async function writeNativeCard(fs,card){
 const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=()=>reject(r.error);r.readAsDataURL(card.blob)});
 const {uri}=await fs.writeFile({path:card.name,data,directory:'CACHE'});return uri;
}
function downloadCard(card){
 const url=URL.createObjectURL(card.blob),a=document.createElement('a');a.href=url;a.download=card.name;a.hidden=true;
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
}
async function saveResultImage(){
 if(mode!=='result'||!state||resultSaveBusy)return;
 const current=state,done=msg=>{if(state===current&&mode==='result')setText('shareStatus',msg)};
 resultSaveBusy=true;$('saveResultBtn').disabled=true;setText('shareStatus','');
 try{
  const card=resultCard?.state===current?resultCard:await prepareResultCard();
  if(!card)throw new Error('Result card unavailable');
  const cap=window.Capacitor;
  if(cap?.isNativePlatform?.()){
   const fs=nativeFilesystem();if(!fs||!cap.Plugins?.Share?.share)throw new Error('Native save unavailable');
   await cap.Plugins.Share.share({files:[await writeNativeCard(fs,card)],dialogTitle:'結果画像を保存'});
   done(cap.getPlatform?.()==='ios'?'「画像を保存」を選ぶと写真に保存できます。':'保存先や投稿するSNSを選んでください。');
  }else if(isAppleTouch()&&card.file&&window.navigator?.share&&window.navigator.canShare?.({files:[card.file]})){
   // iPhone/iPad: the share sheet's 「画像を保存」 puts the card straight into Photos.
   await window.navigator.share({files:[card.file]});
   done('保存できたら、SNSに投稿して報告しよう！');
  }else{
   downloadCard(card);done('結果画像を保存しました！');
  }
 }catch(error){
  if(state!==current||mode!=='result'||isShareCancel(error))return;
  setText('shareStatus','画像を保存できませんでした。この画面をスクリーンショットで保存してください。');
 }finally{resultSaveBusy=false;$('saveResultBtn').disabled=false}
}
function missConnection(){
 if(state.idolDeparture)return;
 state.rarePenalty=RARE_MISS_PENALTY;state.score-=RARE_MISS_PENALTY;
 state.idolDeparture={index:2,at:state.elapsed};
 announce('アイドル1人脱退… −1,000点',3.5);
 setText('statusLine','繋がりを見逃し、アイドルが1人脱退。−1,000点。');
 log('STAGE','繋がりオタクを見逃した…中央のメンバーが脱退。残り4人で公演続行。');
 const idol=idolPose();fx(idol.x,idol.y-idol.height-10,'脱退…','#ff7188');
 tone(330,.15,'triangle',.04);tone(220,.3,'triangle',.04,.16);updateHud();
}
function missFan(f){
 if(f.normal||f.status!=='active')return;
 f.status='gone';state.missed+=f.type===1?2:1;state.combo=0;state.queue=state.queue.filter(id=>id!==f.id);
 fx(f.x,f.y-50,f.type===5?'乱入を許した！':f.type===6?'繋がりを見逃した…':'見逃し…','#ffa1a1');
 if(f.type===6)missConnection();else{setText('statusLine',f.type===5?'ステージに上がられた！ 移動中に止めよう。':'対応が遅れた！ 赤いマークを優先しよう。');tone(210,.06,'triangle',.02)}
}
function idolPresence(index){
 const departure=mode!=='menu'&&state?.idolDeparture;
 if(!departure||departure.index!==index)return {visible:true,alpha:1,offset:0};
 const progress=clamp((state.elapsed-departure.at)/1.6,0,1);
 return {visible:progress<1,alpha:1-progress,offset:reduced?0:progress*42};
}
function updateCrowdFan(f,dt){
 f.crowdClock+=dt;
 if(f.crowdPhase==='watching'){
  // Small steps stay inside the reserved spot; never run toward the stage or collide.
  f.x=f.homeX+(reduced?0:Math.sin(f.crowdClock*.8+f.phase)*8);f.y=f.homeY;
  if(f.crowdClock>=f.stay){f.crowdPhase='leaving';f.crowdClock=0;f.walkFromX=f.x}
 }else{
  const p=clamp(f.crowdClock/f.walkDuration,0,1),arrival=f.crowdPhase==='entering';
  f.x=arrival?f.aisleX+(f.homeX-f.aisleX)*p:f.walkFromX+(f.aisleX-f.walkFromX)*p;
  f.y=f.homeY;
  if(p===1){if(arrival){f.crowdPhase='watching';f.crowdClock=0}else f.status='gone'}
 }
}
function updateCrowd(dt){
 state.crowdClock-=dt;if(state.crowdClock>0)return;
 state.crowdClock=rand(2.4,4);
 // A chorus brings a few fans in. Keep four free slots for the actual targets.
 state.crowdTarget=state.rush?6:3+Math.floor(rand(0,3));
 const audience=state.fans.filter(f=>f.normal&&f.status==='active');
 if(audience.length<state.crowdTarget&&freeSlots().length>4&&state.remaining>4)spawnFan(true,null,true);
 else if(audience.length>state.crowdTarget){const leaving=audience.find(f=>f.crowdPhase==='watching'&&f.crowdClock>4);if(leaving){leaving.crowdPhase='leaving';leaving.crowdClock=0;leaving.walkFromX=leaving.x}}
}
function update(dt){
 if(mode!=='countdown'&&mode!=='playing')return;
 state.anim+=dt;
 if(mode==='countdown'){state.countdown-=dt;let num=Math.ceil(state.countdown);setText('countdown',num>0?num:'GO!');if(num!==state.lastBeep&&num>0){state.lastBeep=num;tone(440,.06)}if(state.countdown<=0)beginPlay();return}
 if(mode!=='playing')return;
 state.elapsed+=dt;state.remaining=Math.max(0,60-state.elapsed);music(dt);spawnScheduledFans();
 const rushNow=(state.elapsed>=15&&state.elapsed<21)||(state.elapsed>=32&&state.elapsed<38)||state.elapsed>=50;
 if(rushNow&&!state.rush){state.rush=true;state.spawnClock=.1;announce(state.elapsed>=50?'ラストサビ！ 最後まで守り抜け！':'サビ突入！ 厄介ラッシュ！',2);log('STAGE',GROUPS[chosenGroup].voices[state.rushCycle%3]);state.rushCycle++}else if(!rushNow)state.rush=false;
 state.spawnClock-=dt;
 if(state.spawnClock<=0){spawnFan(false);state.spawnClock=VENUES[chosenVenue].interval*(state.rush?.55:1)*rand(.85,1.15)/(state.flooded?GROUPS[chosenGroup].flood.spawnRate:GROUPS[chosenGroup].spawnRate||1)}
 for(const f of state.fans){
  f.age+=dt;
  if(f.status==='exiting'){f.exit+=dt;f.x+=(f.x<320?-330:330)*dt;if(f.exit>.85)f.status='gone';continue}
  if(f.normal){updateCrowdFan(f,dt);continue}
  if(!f.normal&&f.type===5){const p=clamp(f.age/f.life,0,1);f.x=f.startX+(f.targetX-f.startX)*p;f.y=f.startY+(f.targetY-f.startY)*p}
  if(!f.normal&&f.status==='active'&&f.age>=f.life)missFan(f);
 }

 state.fans=state.fans.filter(f=>f.status!=='gone');
 updateCrowd(dt);
 state.queue=state.queue.filter(id=>state.fans.some(f=>f.id===id&&f.status==='active'));
 const target=state.fans.find(f=>f.id===state.queue[0]);if(target){const tx=target.x,ty=target.y+13,dx=tx-state.guard.x,dy=ty-state.guard.y,dist=Math.hypot(dx,dy),step=1100*dt;if(dist<=step+8){state.guard.x=tx;state.guard.y=ty;eject(target)}else{state.guard.x+=dx/dist*step;state.guard.y+=dy/dist*step}}
 if(state.combo&&state.elapsed-state.lastEject>5)state.combo=0;
 for(const e of state.effects){e.life-=dt;if(e.particle){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=170*dt}else e.y-=25*dt}state.effects=state.effects.filter(e=>e.life>0);
 state.pulse=Math.max(0,state.pulse-dt);if(state.announcement>0){state.announcement-=dt;if(state.announcement<=0)$('announcement').classList.add('hidden')}
 state.hudClock-=dt;if(state.hudClock<=0){updateHud();state.hudClock=.1}if(state.remaining<=0)finish();
}
function drawSprite(c,index,x,y,h=82,flip=false,alpha=1,squash=1){
 const action=BLACK_ACTION_SPRITES[index]||ANIMAL_IDOL_SPRITES[index];
 const sheet=action? action.image:index===10?blackShirtFan:index<2?guards:index>=8?blondFans:portraits,crop=action?action.crop:index===10?BLACK_SHIRT_CROP:index<2?GUARD_CROPS[index]:index>=8?BLOND_FAN_CROPS[index-8]:CROPS[index];
 if(!sheet.complete||!sheet.naturalWidth)return;const [sx,sy,sw,sh]=crop;const w=h*sw/sh;c.save();c.globalAlpha=alpha;c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);c.drawImage(sheet,sx,sy,sw,sh,Math.round(-w/2),-h*squash,w,h*squash);c.restore();
}
function pixelText(c,text,x,y,color='#fff',size=18,align='center'){c.font=`bold ${size}px "DotGothic16", monospace`;c.textAlign=align;if(color!=='#0b2012'){c.fillStyle='#06101be6';c.fillText(text,x+2,y+2)}c.fillStyle=color;c.fillText(text,x,y)}
function drawVenue(c,w,h,time,venueIndex=chosenVenue){
 c.imageSmoothingEnabled=false;c.fillStyle='#111722';c.fillRect(0,0,w,h);
 if(venues.complete&&venues.naturalWidth){const tile=venues.width/2;c.drawImage(venues,(venueIndex%2)*tile,Math.floor(venueIndex/2)*tile,tile,tile,0,0,w,h)}
 c.fillStyle='#04081520';c.fillRect(0,h*.35,w,h*.65);
 for(let i=0;i<5;i++){const presence=idolPresence(i);if(!presence.visible)continue;const p=idolPose(venueIndex,i,w,h);p.x+=presence.offset*w/640;c.save();c.globalAlpha=presence.alpha;c.fillStyle='#08101b70';c.beginPath();c.ellipse(p.x,p.y+1,10*h/720,3*h/720,0,0,Math.PI*2);c.fill();const sway=reduced?0:Math.sin(time*5+i*.8)*1.5;if(GROUPS[chosenGroup].hidden){const sprite=14+i;drawSprite(c,sprite,p.x+sway,p.y,p.height*ANIMAL_IDOL_SPRITES[sprite].crop[3]/ANIMAL_IDOL_BODY,false,.98*presence.alpha)}else drawSprite(c,7,p.x+sway,p.y,p.height,i%2===1,.98*presence.alpha);c.restore()}
 // Audience members are drawn only by drawFan; no decorative miniature crowd.
}
// A synchronized approach / body contact / recoil cycle, shared by both mosh participants.
function moshPose(f,time){const p=((time*1.25+f.phase) % 1+1)%1;let gap;if(p<.38)gap=42-26*p/.38;else if(p<.51)gap=16;else gap=16+26*(p-.51)/.49;return {gap,impact:p>=.38&&p<.55,lean:gap<22?.18:.08}}
function drawMosh(c,f,x,y,time){
 const pose=moshPose(f,time),gap=f.status==='exiting'?25:pose.gap;
 for(const side of [-1,1]){c.save();c.translate(x+side*gap,y+(reduced?0:Math.abs(Math.sin(time*12))*3));c.rotate(-side*pose.lean);drawSprite(c,side<0?6:f.sprite,0,0,80,side>0);c.restore()}
 if(f.status==='active'&&pose.impact){
  c.strokeStyle='#ffe7a6';c.lineWidth=3;
  for(let i=0;i<6;i++){const a=i*Math.PI/3;c.beginPath();c.moveTo(x+Math.cos(a)*9,y-39+Math.sin(a)*9);c.lineTo(x+Math.cos(a)*19,y-39+Math.sin(a)*19);c.stroke()}
  pixelText(c,'ドン！',x,y-77,'#ffcf83',15)
 }
}
function fanLabel(f){return {x:f.x,y:f.y-(f.type===0?126:94),width:f.type===6?178:f.type===1?126:f.type===4?110:98}}
function drawConnection(c,f,time){
 const idol=idolPose(),ix=idol.x,iy=idol.y-idol.height*.65,fx=f.x,fy=f.y-71;
 c.save();c.strokeStyle='#ff94c755';c.lineWidth=2;c.setLineDash([3,7]);c.beginPath();c.moveTo(fx,fy);c.quadraticCurveTo(ix-48,(fy+iy)/2,ix,iy);c.stroke();c.setLineDash([]);
 for(let i=0;i<4;i++){let p=reduced?(i+.5)/4:(time*.5+i*.25)%1;const fromFan=i%2===0,q=fromFan?p:1-p;const x=fx+(ix-fx)*q+(fromFan?-1:1)*Math.sin(q*Math.PI)*25,y=fy+(iy-fy)*q;pixelText(c,'♥',x,y,fromFan?'#ff79b6':'#ffd86e',21)}
 pixelText(c,'♥',ix,iy-25,'#ff9dc7',24);pixelText(c,'相互♥',fx+38,fy+12,'#ffd86e',14);c.restore();
}
function drawNormalFan(c,f,time){
 const walking=f.crowdPhase!=='watching',speed=walking?11:state.rush?7:4;
 const beat=reduced?0:Math.sin(time*speed+f.phase),bob=walking?Math.abs(beat)*2:f.cheer===0?Math.max(0,beat)*(state.rush?5:3):0;
 c.save();c.globalAlpha=.88*clamp((f.x+32)/65,0,1)*clamp((672-f.x)/65,0,1);
 c.fillStyle='#0004';c.beginPath();c.ellipse(f.x,f.y+1,22,6,0,0,Math.PI*2);c.fill();
 c.translate(f.x,f.y-bob);c.rotate(beat*(walking?.035:f.cheer===1?.055:.025));
 drawSprite(c,f.sprite,0,0,72,false,1,1+beat*.012);
 // A held penlight moves with the hand/body; no flying projectile or orange glare.
 c.strokeStyle=f.light;c.lineWidth=2;
 if(!walking){c.beginPath();c.arc(-13,-65,8,-2.6+beat*.2,-.8+beat*.2);c.stroke()}
 c.restore();
 if(!walking&&Math.sin(time*.7+f.phase)>.985)pixelText(c,['推し最高！','ハイ！ ハイ！','楽しい！'][f.cheer],f.x,f.y-82,'#bed4dc',12);
}
function drawFanLabel(c,f){
 const t=TYPES[f.type],queued=state.queue.includes(f.id),{x,y,width}=fanLabel(f);
 c.fillStyle=queued?'#c5fa5f':f.type===6?'#ffd86e':'#de4164';c.fillRect(x-width/2,y-21,width,27);pixelText(c,`${f.key} ${t.short}${f.type===1?' ×2':f.type===6?' ♥'+Math.max(0,Math.ceil(f.life-f.age))+'秒':''}`,x,y-1,queued||f.type===6?'#0b2012':'#fff',16);
 const rem=1-f.age/f.life;c.fillStyle='#120d19';c.fillRect(x-width/2,y+8,width,4);c.fillStyle=rem<.3?'#ff6788':t.color;c.fillRect(x-width/2,y+8,width*rem,4);
}
function drawFan(c,f,time){
 if(f.normal){drawNormalFan(c,f,time);return}
 const normal=f.normal,t=TYPES[f.type],queued=state.queue.includes(f.id);const sway=reduced||f.type===1?0:Math.sin(time*5+f.phase)*2;let x=f.x+sway,y=f.y;
 const alpha=f.status==='exiting'?Math.max(0,1-f.exit*.9):normal?.82:1;
 c.save();c.globalAlpha=alpha;c.fillStyle='#0005';c.beginPath();c.ellipse(x,y+1,f.type===1&&!normal?63:25,7,0,0,Math.PI*2);c.fill();
 if(!normal&&f.status==='active'){
   const urgent=f.age/f.life>.7;c.strokeStyle=queued?'#c5fa5f':urgent?'#ff4c70':f.type===6?'#ffd86e':'#f36f91';c.lineWidth=3;c.beginPath();c.ellipse(x,y+1,f.type===1?68:34,11,0,0,Math.PI*2);c.stroke();
   if(f.type===0){drawSprite(c,6,x,y,64,false,1);y-=40+Math.sin(time*4+f.phase)*3}

   if(f.type===2){c.fillStyle='#ffe58c'+(reduced?'28':Math.sin(time*7)>.0?'36':'20');c.beginPath();c.arc(x,y-46,50,0,Math.PI*2);c.fill()}
   if(f.type===3){const p=(time*1.6+f.phase)%1;const px=x+(f.sprite===11?32:0)+Math.sin(f.phase)*65*p,py=y-(f.sprite===11?72:55)-p*160;c.save();c.translate(px,py);c.rotate(p*6);c.fillStyle='#9ce6ff';c.fillRect(-3,-14,6,28);c.fillStyle='#fff';c.fillRect(-1,-12,2,23);c.restore()}
   if(f.type===4){c.fillStyle='#b689e766';c.fillRect(x-48,y-10,96,14);c.strokeStyle='#d8acff';c.setLineDash([8,5]);c.strokeRect(x-47,y-24,94,34);c.setLineDash([])}
 }
 if(!normal&&f.type===1)drawMosh(c,f,x,y,time);
 else{if(!normal&&f.type===5){c.strokeStyle='#ffad6699';c.lineWidth=3;c.beginPath();c.moveTo(x-8,y+6);c.lineTo(x-8,y+21);c.moveTo(x+8,y+4);c.lineTo(x+8,y+17);c.stroke()}
 drawSprite(c,f.sprite,x,y,normal?72:84,!normal&&f.type===5&&f.sprite===13&&f.targetX<f.startX,1,reduced?1:1+Math.sin(time*(f.type===5?17:7)+f.phase)*.025)}
 if(!normal&&f.sprite===10&&(f.type===2||f.type===3)){
  // Keep the offense readable when the same additional outfit is reused.
  c.save();c.translate(x-19,y-57);const sticks=f.type===2?5:1;
  for(let i=0;i<sticks;i++){c.save();c.rotate((i-(sticks-1)/2)*.3);c.fillStyle=f.type===2?'#ffca41':'#ff80bc';c.fillRect(-3,-23,6,24);c.fillStyle='#fff4ce';c.fillRect(-1,-22,2,19);c.restore()}c.restore();
 }
 c.restore();
}
// Speech bubble over the otaku who shouts right before the 夜明けレイズ flood.
function drawShout(c){
 const flood=GROUPS[chosenGroup].flood;if(!flood||state.shoutAt===null)return;const t=state.elapsed-state.shoutAt;if(t>2.4)return;
 const f=state.fans.find(f=>f.id===state.callerId);if(!f||f.status==='gone')return;
 const w=224,h=46,lab=fanLabel(f),x=clamp(f.x,w/2+8,640-w/2-8),y=Math.max(h+8,lab.y-36),pop=reduced?1:Math.min(1,.55+t*5),shake=reduced||t>.6?0:Math.sin(t*60)*2;
 c.save();c.globalAlpha=t>2?Math.max(0,(2.4-t)/.4):1;c.translate(x+shake,y);c.scale(pop,pop);
 c.fillStyle='#fff';c.strokeStyle='#0b1016';c.lineWidth=3;c.fillRect(-w/2,-h,w,h);c.strokeRect(-w/2,-h,w,h);
 const tx=clamp(f.x-x,-w/2+18,w/2-18);c.beginPath();c.moveTo(tx-9,-1);c.lineTo(tx,14);c.lineTo(tx+9,-1);c.closePath();c.fill();c.beginPath();c.moveTo(tx-9,0);c.lineTo(tx,14);c.lineTo(tx+9,0);c.stroke();
 pixelText(c,flood.shout,0,-14,'#0b2012',25);c.restore();
}
function drawGame(){
 if(!state)return;const time=state.anim;ctx.clearRect(0,0,640,720);drawVenue(ctx,640,720,time);
 pixelText(ctx,GROUPS[chosenGroup].name,320,chosenVenue===0?105:chosenVenue===1?133:150,GROUPS[chosenGroup].color,17);
 ctx.fillStyle='#081018bd';ctx.fillRect(0,685,640,35);pixelText(ctx,'EXIT',47,708,'#b9f969',17);pixelText(ctx,state.idolDeparture?'公演続行：残り4人 / 1人脱退':'IDOL SECURITY',320,708,state.idolDeparture?'#ffadbb':'#c3ced6',13);pixelText(ctx,'EXIT',593,708,'#b9f969',17);
 if(state.queue.length){ctx.strokeStyle='#c5fa5f88';ctx.lineWidth=2;ctx.setLineDash([7,8]);ctx.beginPath();ctx.moveTo(state.guard.x,state.guard.y);state.queue.forEach(id=>{const f=state.fans.find(f=>f.id===id);if(f)ctx.lineTo(f.x,f.y)});ctx.stroke();ctx.setLineDash([])}
 for(const f of state.fans)if(!f.normal&&f.type===6&&f.status==='active')drawConnection(ctx,f,time);
 const sorted=[...state.fans].sort((a,b)=>a.y-b.y);let guardDrawn=false;
 const guard=()=>{ctx.strokeStyle='#c5fa5f';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(state.guard.x,state.guard.y+2,26,9,0,0,Math.PI*2);ctx.stroke();drawSprite(ctx,0,state.guard.x,state.guard.y,94,false,1,state.queue.length&&!reduced?1+Math.sin(time*20)*.04:1);pixelText(ctx,'YOU',state.guard.x,state.guard.y-99,'#c5fa5f',13)};
 for(const f of sorted){if(!guardDrawn&&f.y>state.guard.y){guard();guardDrawn=true}drawFan(ctx,f,time)}if(!guardDrawn)guard();
 // Moving audience members must never cover an offense marker.
 for(const f of sorted)if(!f.normal&&f.status==='active')drawFanLabel(ctx,f);
 drawShout(ctx);
 if(state.pulse>0){ctx.strokeStyle=`rgba(197,250,95,${state.pulse})`;ctx.lineWidth=8;ctx.beginPath();ctx.arc(state.guard.x,state.guard.y,(1-state.pulse)*1100,0,Math.PI*2);ctx.stroke();drawSprite(ctx,1,90+(1-state.pulse)*400,650,100);drawSprite(ctx,1,550-(1-state.pulse)*400,425,94)}
 for(const e of state.effects){ctx.save();ctx.globalAlpha=Math.min(1,e.life/e.max*2);if(e.particle){ctx.fillStyle=e.color;ctx.fillRect(e.x,e.y,5,5)}else pixelText(ctx,e.text,e.x,e.y,e.color,22);ctx.restore()}
}
function drawPreview(time){
 drawVenue(pctx,640,430,time);const fanPositions=[[105,258,2],[177,300,3],[270,263,2],[396,282,5],[490,250,3],[549,322,6],[116,385,3],[436,391,2],[327,347,4]];
 for(const [x,y,s] of fanPositions)drawSprite(pctx,s,x,y+(!reduced?Math.sin(time*3+x)*2:0),s===5?79:70,false,.94);
 drawSprite(pctx,0,245,401,115);drawSprite(pctx,1,358,406,116);
 pctx.fillStyle='#e24c72';pctx.fillRect(371,178,65,24);pixelText(pctx,'光害！',404,196,'#fff',16);
}
function frame(now){
 // Consume all foreground time in small simulation steps; low FPS must not extend a mission.
 let elapsed=Math.max(0,(now-lastFrame)/1000);lastFrame=now;
 if(mode!=='menu'&&mode!=='title'){
  while(elapsed>0&&(mode==='playing'||mode==='countdown')){const dt=Math.min(.05,elapsed);update(dt);elapsed-=dt}
  drawGame();
 }
 requestAnimationFrame(frame);
}
canvas.addEventListener('pointerdown',e=>{
 if(mode!=='playing')return;e.preventDefault();const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*640,y=(e.clientY-r.top)/r.height*720;
 const labelHit=state.fans.find(f=>{const box=fanLabel(f);return !f.normal&&f.status==='active'&&Math.abs(x-box.x)<=box.width/2+3&&y>=box.y-24&&y<=box.y+12});
 if(labelHit){chooseFan(labelHit);return}
 const candidates=state.fans.filter(f=>f.status==='active'&&Math.abs(x-f.x)<=(!f.normal&&f.type===1?76:55)&&y>=f.y-(f.normal?75:f.type===0?123:86)&&y<=f.y+17).sort((a,b)=>{const da=Math.hypot(x-a.x,(y-(a.y-42))*.65),db=Math.hypot(x-b.x,(y-(b.y-42))*.65);return Number(a.normal)-Number(b.normal)||da-db});
 if(candidates[0])chooseFan(candidates[0]);
});
document.addEventListener('keydown',e=>{
 if(e.repeat||$('helpDialog').open)return;
 if(mode==='title'){if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();titleChoice=1-titleChoice;updateTitleCursor();tone(440,.05)}else if(e.key==='Enter'||e.code==='Space'){e.preventDefault();leaveTitle(titleChoice===0)}return}
 if(e.key==='Escape'){if(mode==='playing'||mode==='countdown'){e.preventDefault();pause()}return}
 if(mode!=='playing')return;
 if(e.code==='Space'){e.preventDefault();special()}
 if(/^[0-9]$/.test(e.key)){const f=state.fans.find(f=>!f.normal&&f.key===Number(e.key)&&f.status==='active');if(f)chooseFan(f)}
});
// Arena zoom (wide screens): hide the side columns and fit the arena to the screen height. Remembered per device.
const ZOOM_EXPAND='<path d="M3 3h6M3 3v6M3 3l6 6M21 3h-6M21 3v6M21 3l-6 6M3 21h6M3 21v-6M3 21l6-6M21 21h-6M21 21v-6M21 21l-6-6"/>',ZOOM_SHRINK='<path d="M9 9H3M9 9V3M9 9 3 3M15 9h6M15 9V3M15 9l6-6M9 15H3M9 15v6M9 15l-6 6M15 15h6M15 15v6M15 15l6 6"/>';
function setArenaZoom(on){document.body.classList.toggle('arena-zoom',on);const b=$('zoomBtn');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'会場の拡大を戻す':'会場を拡大する');b.title=on?'元に戻す':'拡大';const svg=b.querySelector('svg');if(svg)svg.innerHTML=on?ZOOM_SHRINK:ZOOM_EXPAND;try{localStorage.setItem('dolgenba-arena-zoom',on?'1':'0')}catch{}}
{let z=false;try{z=localStorage.getItem('dolgenba-arena-zoom')==='1'}catch{}if(z)setArenaZoom(true)}
$('startBtn').onclick=startGame;$('retryBtn').onclick=startGame;$('selectBtn').onclick=goMenu;$('backBtn').onclick=goMenu;$('pauseTitleBtn').onclick=goTitle;$('resultTitleBtn').onclick=goTitle;$('menuTitleBtn').onclick=goTitle;$('zoomBtn').onclick=()=>setArenaZoom(!document.body.classList.contains('arena-zoom'));$('pauseBtn').onclick=pause;$('resumeBtn').onclick=resume;$('specialBtn').onclick=special;
// Header logo: go to the title without reloading; during a mission it only pauses so a stray tap never ends the run.
$('brandLink').addEventListener('click',e=>{e.preventDefault();if(mode==='playing'||mode==='countdown')pause();else if(mode!=='title')goTitle()});
$('pauseDialog').addEventListener('cancel',e=>{e.preventDefault();resume()});$('resultDialog').addEventListener('cancel',e=>{e.preventDefault();goMenu()});
$('shareResultBtn').onclick=shareResult;$('copyResultBtn').onclick=()=>copyResultText();$('saveResultBtn').onclick=saveResultImage;
// In the app, saving needs the Filesystem plugin; without it the button would do nothing.
if(window.Capacitor?.isNativePlatform?.()&&!nativeFilesystem())$('saveResultBtn').hidden=true;
let helpPaused=false;
$('helpBtn').onclick=()=>{helpPaused=mode==='playing'||mode==='countdown';if(helpPaused){state.previousMode=mode;mode='paused'}$('helpDialog').showModal()};
$('helpDialog').addEventListener('close',()=>{if(helpPaused&&mode==='paused'){mode=state.previousMode;lastFrame=performance.now();updateHud()}helpPaused=false});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(mode==='playing'||mode==='countdown'))pause()});
Promise.all([portraits,venues,guards,blondFans,blackShirtFan,blackShirtThrow,blackShirtMosh,blackShirtInvasion,animalIdols].map(img=>new Promise((resolve,reject)=>{if(img.complete&&img.naturalWidth)resolve();else{img.onload=resolve;img.onerror=reject}}))).then(()=>{assetReady=true}).catch(()=>{assetError=true;$('startBtn').disabled=true;setText('missionBrief','画像を読み込めませんでした。ページを再読み込みしてください。')});
requestAnimationFrame(frame);
// Browser-native agent controls share the same state and actions as the visible controls.
if(document.modelContext?.registerTool){
 const lifecycle=new AbortController();
 const register=tool=>{try{Promise.resolve(document.modelContext.registerTool(tool,{signal:lifecycle.signal})).catch(()=>{})}catch{}};
 register({name:'get_mission_status',title:'現場の状態を確認',description:'Read the selected venue, lineup, current game phase and current score. Does not change the game.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,untrustedContentHint:false},execute:()=>({phase:mode,venue:chosenVenue,lineup:chosenGroup,remaining:state?.remaining??60,ejected:state?.count??0,score:state?.score??0})});
 register({name:'configure_mission',title:'現場を選ぶ',description:'Select one of four venues and four fictional idol groups on the mission-selection screen. Does not start play. Indices 0–3 follow the visible order.',inputSchema:{type:'object',properties:{venue:{type:'integer',minimum:0,maximum:3},lineup:{type:'integer',minimum:0,maximum:3}},required:['venue','lineup'],additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:false},execute:input=>{if(mode!=='menu'&&mode!=='title')throw new Error('Return to mission selection before configuring.');if(!input||!Number.isInteger(input.venue)||!Number.isInteger(input.lineup)||input.venue<0||input.venue>3||input.lineup<0||input.lineup>3)throw new Error('venue and lineup must be integers from 0 to 3.');chosenVenue=input.venue;chosenGroup=input.lineup;buildMenu();return {venue:VENUES[chosenVenue].name,lineup:GROUPS[chosenGroup].name}}});
 window.addEventListener('pagehide',()=>lifecycle.abort(),{once:true});
}
