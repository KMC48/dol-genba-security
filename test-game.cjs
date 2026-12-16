const fs=require('fs');
const vm=require('vm');
const assert=require('assert');
const createCanvas=()=>({getContext:()=>new Proxy({}, {get:()=>()=>{}})});
const loadImage=async()=>({complete:true,naturalWidth:1254,width:1254,height:1254});
const images=[];
const base=__dirname+'/';
const canvas=createCanvas(640,720),preview=createCanvas(640,430);
class El{constructor(id){this.id=id;this.style={};this.dataset={};this.textContent='';this.innerHTML='';this.open=false;this.disabled=false;this.listeners={};this.classList={add(){},remove(){},toggle(){}};this.parentElement=this;this.child=null}addEventListener(k,f){this.listeners[k]=f}setAttribute(){}querySelector(){return this.child??=new El('child')}insertAdjacentHTML(){}showModal(){this.open=true}close(){const was=this.open;this.open=false;if(was&&this.listeners.close)this.listeners.close()}focus(){}getBoundingClientRect(){return{x:0,y:0,left:0,top:0,width:640,height:720}}}
const els={};const getEl=id=>els[id]??=new El(id);getEl('game').getContext=()=>canvas.getContext('2d');getEl('preview').getContext=()=>preview.getContext('2d');
const registry={};const storage={};
const context={console,Math,Number,JSON,Error,Promise,AbortController,performance:{now:()=>0},Image:function(){return images.shift()},document:{getElementById:getEl,querySelectorAll:()=>[],addEventListener(){},body:new El('body'),modelContext:{registerTool(t){registry[t.name]=t}}},window:{matchMedia:()=>({matches:false}),scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>storage[k]??null,setItem:(k,v)=>storage[k]=v},requestAnimationFrame(){}};
(async()=>{
for(const p of ['characters.png','venues.png','security-sprites.png','blond-fans.png','black-shirt-fan.png','black-shirt-throw.png','black-shirt-mosh.png','black-shirt-invasion.png','animal-planet-idols.png']){const im=await loadImage(base+p);Object.defineProperty(im,'src',{set(){}});images.push(im)}
vm.createContext(context);
vm.runInContext(fs.readFileSync(base+'game.js','utf8')+'\nglobalThis.test={startGame,resetGame,beginPlay,update,chooseFan,eject,special,pause,resume,goMenu,spawnFan,drawGame,drawPreview,moshPose,spawnScheduledFans,updateCrowdFan,frontRowY,stageY,idolPose,idolPresence,missConnection,missFan,evaluateRank,finish,getState:()=>state,getMode:()=>mode,setConfig:(v,g)=>{chosenVenue=v;chosenGroup=g},setReady:()=>assetReady=true,venues:VENUES,groups:GROUPS};',context);

const t=context.test;t.setReady();
// Manual copy stays explicit; the formula follows the full rank explanation.
const manualHtml=fs.readFileSync(base+'index.html','utf8');
assert.match(manualHtml, /id="helpBtn"[^>]*aria-label="現場の守り方"[^>]*>現場の守り方💡<\/button>/);
assert.match(manualHtml, /id="menuTitleBtn"[\s\S]*?<p class="mission-intro">現場を荒らす厄介なオタクを<br><span>タップして退場させろ！<\/span><\/p>\s*<div class="mission-heading">/);
const uiCss=fs.readFileSync(base+'style.css','utf8');
assert(!uiCss.includes('Noto Sans JP')&&!uiCss.includes('Noto+Sans+JP'),'UI uses one pixel font');
assert(!/fonts\.googleapis|fonts\.gstatic|@import/.test(uiCss),'Font is bundled, not fetched');
assert.match(uiCss,/@font-face\{font-family:'DotGothic16';src:url\('fonts\/DotGothic16-Regular\.woff2'\)/,'DotGothic16 is loaded from the bundled file');
assert(fs.existsSync(base+'fonts/DotGothic16-Regular.woff2')&&fs.existsSync(base+'fonts/OFL-DotGothic16.txt'),'Bundled font ships with its license');
for(const declaration of uiCss.replace(/@font-face\{[^}]*\}/g,'').matchAll(/font(?:-family)?:([^;}]+)/g))assert(declaration[1]==='inherit'||declaration[1].includes('var(--pixel)'),`unexpected font: ${declaration[0]}`);
assert(manualHtml.includes('<b>S評価は見逃し・誤認ともにゼロの場合に。</b>'));
assert(manualHtml.includes('条件を満たす最上位のランクになります。<small class="rank-formula">※対応率＝退場人数÷出現人数</small>'));
// Every venue renders a background and five idols, but no miniature fans.
context.recordedVenueDraws=[];
vm.runInContext(`{
 const c=new Proxy({}, {get:(_,key)=>key==='drawImage'?(...args)=>recordedVenueDraws.push(args):()=>{}});
 for(const group of [0,4])for(let venue=0;venue<4;venue++){
  chosenGroup=group;drawVenue(c,640,720,1,venue);
 }
 chosenGroup=0;
}`,context);
assert.equal(context.recordedVenueDraws.length,8*6,'venue background plus five idols only');
assert(context.recordedVenueDraws.every(args=>args[8]!==22),'no 22px decorative audience sprites');
assert.equal(Object.keys(registry).length,2);
assert.equal(registry.configure_mission.execute({venue:2,lineup:1}).venue,'ドーム公演');
assert.throws(()=>registry.configure_mission.execute({venue:4,lineup:1}));
assert.equal(registry.get_mission_status.execute().venue,2);
t.startGame();assert.equal(t.getMode(),'countdown');assert.throws(()=>registry.configure_mission.execute({venue:1,lineup:1}));
for(let i=0;i<66;i++)t.update(.05);assert.equal(t.getMode(),'playing');
let s=t.getState();const target=s.fans.find(f=>!f.normal);t.chooseFan(target);for(let i=0;i<30;i++)t.update(.05);assert(s.count>=1,'tap queues and moves guard to eject');
const good=s.fans.find(f=>f.normal);s.score=500;const combo=s.combo;t.chooseFan(good);assert.equal(s.score,350);assert.equal(s.mistakes,1);assert.equal(s.combo,0);
t.pause();const elapsed=s.elapsed;t.update(2);assert.equal(s.elapsed,elapsed);t.resume();assert.equal(t.getMode(),'playing');
s.charge=100;for(let i=0;i<4;i++)t.spawnFan(false);const before=s.count,targets=s.fans.filter(f=>!f.normal&&f.status==='active').reduce((n,f)=>n+(f.type===1?2:1),0),normals=s.fans.filter(f=>f.normal).length;t.special();assert.equal(s.count,before+targets);assert.equal(s.charge,0);assert.equal(s.fans.filter(f=>f.normal&&f.status==='active').length,normals);
for(let i=0;i<1200&&t.getMode()==='playing';i++)t.update(.05);assert.equal(t.getMode(),'result');assert.equal(s.remaining,0);assert(getEl('resultDialog').open);assert(storage['nexus-genba-records-v1']);
t.startGame();assert.equal(t.getState().count,0);assert.equal(t.getState().remaining,60);t.goMenu();assert.equal(t.getMode(),'menu');
// Hidden lineup stays locked ("？？？") until every regular lineup has an A-or-S clear.
assert(getEl('groups').innerHTML.includes('？？？')&&getEl('groups').innerHTML.includes('全アイドルA評価以上で出演'));
assert(!getEl('groups').innerHTML.includes('アニマルプラネット'));
const bottomNote=fs.readFileSync(base+'index.html','utf8');assert(bottomNote.includes('違反者はタップで退場。善良なオタクを退場させてはならない。'));assert(!bottomNote.includes('架空の警備会社・アイドルによるフィクション'));assert(bottomNote.includes('退場させたオタク一覧'));
const runs=[];
for(let venue=0;venue<4;venue++){for(let group=0;group<4;group++){
 t.setConfig(venue,group);t.resetGame();t.beginPlay();s=t.getState();let maxLive=0;const rareIds=new Set();
 for(let i=0;i<1220&&t.getMode()==='playing';i++){for(const f of s.fans)if(!f.normal&&f.status==='active')t.chooseFan(f);if(s.charge>=100)t.special();t.update(.05);s.fans.filter(f=>!f.normal&&f.type===6).forEach(f=>rareIds.add(f.id));maxLive=Math.max(maxLive,s.fans.filter(f=>!f.normal&&f.status==='active').length)}
 assert.equal(t.getMode(),'result');assert.equal(rareIds.size,1,'exactly one rare per mission');assert.equal(s.breakdown[6],1);assert(s.rarePoints>=1000&&s.rarePoints<=3000);assert(s.breakdown[5]>0);assert(s.count>25);assert.equal(s.mistakes,0);assert.equal(s.missed,0);assert.equal(s.rank,'S','perfect play can earn S in all 16 missions');assert.equal(s.breakdown.reduce((a,b)=>a+b,0),s.count);assert(s.queue.length===0);for(let type=0;type<7;type++)assert.equal(Object.values(s.faceBreakdown[type]).reduce((a,b)=>a+b,0),s.breakdown[type],'face totals match category totals in every venue/group');runs.push({venue,group,ejected:s.count,score:s.score,missed:s.missed,maxLive});t.goMenu();
}}
// Targeted regression checks for collision, moving invaders and once-only rare lifecycle.
t.setConfig(0,0);t.resetGame();t.beginPlay();s=t.getState();s.fans=[];s.spawnClock=100;
const m=t.spawnFan(false,1);m.x=240;m.y=460;m.phase=0;
assert(t.moshPose(m,0).gap>t.moshPose(m,.35).gap,'participants approach actual body contact');assert(t.moshPose(m,.35).impact);assert(t.moshPose(m,.7).gap>t.moshPose(m,.35).gap,'participants recoil');
getEl('game').listeners.pointerdown({clientX:m.x+65,clientY:m.y-40,preventDefault(){}});assert(s.queue.includes(m.id),'either mosh participant is tappable');
for(let i=0;i<25;i++)t.update(.05);assert.equal(s.count,2);assert.equal(s.breakdown[1],2);assert.equal(s.score,210);assert.equal(s.charge,25);
const runner=t.spawnFan(false,5),fromY=runner.y;t.update(1);assert(runner.y<fromY,'invader runs toward stage');t.chooseFan(runner);for(let i=0;i<30;i++)t.update(.05);assert.equal(s.breakdown[5],1,'moving target can be intercepted');
const rare=t.spawnFan(false,6);assert(rare);assert.equal(t.spawnFan(false,6),null);s.combo=0;s.lastEject=-100;const scoreBefore=s.score;t.eject(rare);assert.equal(s.score-scoreBefore,1000);assert.equal(s.rarePoints,1000);s.elapsed=35;t.spawnScheduledFans();assert.equal(s.fans.filter(f=>f.type===6).length,1,'no respawn after capture');
t.resetGame();t.beginPlay();s=t.getState();s.fans=[];s.spawnClock=100;
const r=t.spawnFan(false,6);s.combo=20;s.lastEject=s.elapsed;t.eject(r);assert.equal(s.rarePoints,3000,'rare receives maximum combo bonus');
// Even a saturated arena must still emit its one reserved rare target, then never repeat after escape.
t.resetGame();t.beginPlay();s=t.getState();s.fans=[];while(t.spawnFan(true)){};s.elapsed=37;t.spawnScheduledFans();assert(s.rareSpawned);assert.equal(s.fans.filter(f=>f.type===6&&!f.normal).length,1);const rare2=s.fans.find(f=>f.type===6&&!f.normal);rare2.age=rare2.life;t.update(.05);assert.equal(rare2.status,'gone');s.elapsed=49;t.spawnScheduledFans();assert.equal(s.fans.filter(f=>f.type===6&&!f.normal).length,0,'escaped rare does not respawn');
t.resetGame();t.beginPlay();s=t.getState();assert.equal(s.rareSpawned,false,'retry resets rare schedule');
// A missed connection removes only its idol and deducts exactly 1,000 once.
t.setConfig(0,0);t.resetGame();t.beginPlay();s=t.getState();s.fans=[];s.spawnClock=100;
const escaped=t.spawnFan(false,6);assert.equal(escaped.life,4);assert(escaped.life<Math.min(...t.venues.map(v=>v.life)));s.score=200;t.update(3.95);assert.equal(s.rarePenalty,0);assert.equal(escaped.status,'active');t.update(.1);
assert.equal(s.score,-800);assert.equal(s.rarePenalty,1000);assert.equal(s.idolDeparture.index,2);assert.equal(s.missed,1);
assert.equal(getEl('score').textContent,'−00800','negative HUD sign precedes zero padding');
t.missConnection();assert.equal(s.score,-800,'departure penalty applies only once');
t.pause();const departureTime=s.elapsed;t.update(2);assert.equal(s.elapsed,departureTime);t.resume();
t.update(1.7);assert(!t.idolPresence(2).visible);assert.equal([0,1,2,3,4].filter(i=>t.idolPresence(i).visible).length,4);
const ordinary=t.spawnFan(true);t.chooseFan(ordinary);assert.equal(s.score,-950,'misidentification cannot increase a negative score');
t.finish();assert(getEl('resultRare').textContent.includes('1人脱退'));assert(getEl('resultRare').textContent.includes('1,000'));assert.equal(getEl('resultScore').textContent,'-950');
t.resetGame();t.beginPlay();s=t.getState();s.fans=[];s.spawnClock=100;assert.equal(s.idolDeparture,null);assert.equal(s.rarePenalty,0);assert([0,1,2,3,4].every(i=>t.idolPresence(i).visible));
const captured=t.spawnFan(false,6);t.eject(captured,true);t.update(11);assert.equal(s.idolDeparture,null);assert.equal(s.rarePenalty,0);assert.equal(s.rarePoints,1000,'special capture protects the idol');
// Ordinary missed offenses do not remove an idol or apply the connection penalty.
t.resetGame();t.beginPlay();s=t.getState();s.fans=[];s.spawnClock=100;const ordinaryMiss=t.spawnFan(false,4);ordinaryMiss.age=ordinaryMiss.life;t.update(.05);assert.equal(s.rarePenalty,0);assert.equal(s.idolDeparture,null);
// Front-row occupancy must never fall back to a rear-row slot, in any venue.
for(let v=0;v<4;v++){
 t.setConfig(v,3);t.resetGame();s=t.getState();s.fans=[];
 for(let i=0;i<4;i++){const f=t.spawnFan(false,4);assert(f&&f.slot<4);assert(Math.abs(f.y-t.frontRowY())<=3)}
 // No cap: a fifth monopolizer squeezes into the full front row, never a rear row.
 const squeezed=t.spawnFan(false,4);assert(squeezed&&squeezed.slot<4,'full front row still accepts offenders');assert(Math.abs(squeezed.y-t.frontRowY())<=14);s.fans.pop();
 const freedSlot=s.fans[1].slot;s.fans[1].status='gone';const replacement=t.spawnFan(false,4);assert.equal(replacement.slot,freedSlot,'free spots are used before squeezing in');
 const pose=t.idolPose(v);assert.equal(pose.y,t.stageY(v));assert(pose.height>43);assert(pose.y<t.frontRowY(v)-84,'idols remain on stage above the audience');
}
t.setConfig(0,0);t.resetGame();t.beginPlay();s=t.getState();
// Rank boundary cases and result-image mapping, independent of venue spawn volume.
const rankCases=[
 [1,0,0,false,'S'],[89,1,0,false,'A'],[90,10,2,false,'A'],[89,11,0,false,'B'],
 [90,10,3,false,'B'],[100,0,1,false,'A'],[90,10,0,true,'B'],
 [70,30,5,false,'B'],[69,31,0,false,'C'],[80,20,6,false,'C'],
 [40,60,9,false,'C'],[39,61,0,false,'D'],[100,0,10,false,'D'],[0,0,0,false,'D']
];
for(const [count,missed,mistakes,idolDeparture,rank] of rankCases){
 assert.equal(t.evaluateRank({count,missed,mistakes,idolDeparture}).rank,rank);
 t.resetGame();t.beginPlay();s=t.getState();Object.assign(s,{fans:[],count,missed,mistakes,idolDeparture});t.finish();
 assert.equal(getEl('rank').textContent,rank);assert.equal(getEl('resultImage').src,`rank-${rank.toLowerCase()}.png`);assert(getEl('resultImage').alt.length>0);
}
// Final unresolved targets on the floor for 3s+ count as misses, including two mosh participants and the rare penalty.
// Arrivals in the last 3 seconds are excluded from the rank denominator.
t.resetGame();t.beginPlay();s=t.getState();s.fans=[];s.count=100;
{const mosh=t.spawnFan(false,1),rare=t.spawnFan(false,6),late=t.spawnFan(false,0);mosh.age=3;rare.age=3;late.age=2.9;}t.finish();assert.equal(s.missed,3);assert.equal(s.rarePenalty,1000);assert.equal(s.rank,'B');
t.finish();assert.equal(s.missed,3);assert.equal(s.rarePenalty,1000,'finish is idempotent');
// Offenders keep arriving until the whistle, with no cap on how many are on the floor.
for(let v=0;v<4;v++){
 t.setConfig(v,0);t.resetGame();t.beginPlay();s=t.getState();s.fans=[];s.remaining=.5;
 for(const type of [0,1,2,3,5]){const f=t.spawnFan(false,type);assert(f,'spawns in the final second');}
 s.fans=[];for(let i=0;i<40;i++)assert(t.spawnFan(false,i%4),'no simultaneous-offender cap');
}
// Additional black T-shirt appearance coexists with every eligible original; blond roles and good fans stay distinct.
t.setConfig(0,0);t.resetGame();t.beginPlay();s=t.getState();
for(const type of [0,1,2,3,4,5,6]){
 const appearances=new Set();
 for(let i=0;i<120;i++){s.fans=[];s.rareSpawned=false;appearances.add(t.spawnFan(false,type).sprite)}
 if(type===4||type===6){assert.equal(appearances.size,1);assert(appearances.has(type===4?8:9))}
 else {assert(appearances.has(({1:12,3:11,5:13}[type]??10)));assert.equal(appearances.size,2,'original and new fan both remain')}
}
s.fans=[];for(let i=0;i<8;i++){const f=t.spawnFan(true);assert(f.sprite===2||f.sprite===3)}
t.resetGame();t.beginPlay();s=t.getState();
// Result portraits count captured people, including both mosh participants, exactly once.
t.setConfig(0,0);t.resetGame();t.beginPlay();s=t.getState();s.fans=[];
const pink=t.spawnFan(false,3);pink.sprite=2;t.eject(pink);t.eject(pink);
const black=t.spawnFan(false,3);black.sprite=11;t.eject(black,true);
const pair=t.spawnFan(false,1);pair.sprite=12;t.eject(pair);
assert.equal(s.count,4);assert.equal(s.faceBreakdown[3][2],1);assert.equal(s.faceBreakdown[3][10],1);
assert.equal(s.breakdown[1],2);assert.equal(s.faceBreakdown[1][6],1);assert.equal(s.faceBreakdown[1][10],1);
const unhandled=t.spawnFan(false,2);t.missFan(unhandled);assert.equal(s.breakdown[2],0);
t.finish();const roster=getEl('resultBreakdown').innerHTML;
assert.equal((roster.match(/class="offender-card/g)||[]).length,7);
assert(roster.includes('ピンクT ×1人'));assert(roster.includes('黒T ×1人'));assert(roster.includes('緑T ×1人'));
assert(roster.includes('未確保'));assert(roster.includes('is-empty'));
t.resetGame();assert(t.getState().faceBreakdown.every(row=>Object.keys(row).length===0));
// General audience enters and leaves without affecting score, missed count, or idol status.
t.beginPlay();s=t.getState();s.fans=s.fans.filter(f=>f.normal);s.spawnClock=1000;s.rareSpawned=true;s.invasionSeen=true;
const originalIds=new Set(s.fans.map(f=>f.id)),seenIds=new Set(originalIds);let enteringSeen=false,leavingSeen=false,maxAudience=0;
const still=s.fans[0],oldX=still.x;t.update(.1);assert.notEqual(still.x,oldX,'spectators take small steps');
t.pause();const frozen=JSON.stringify(s);t.update(2);assert.equal(JSON.stringify(s),frozen,'pause freezes audience positions, timers, and animation');t.resume();
for(let step=0;step<1200&&t.getMode()==='playing';step++){
 const next=s.elapsed+.05;s.rush=(next>=15&&next<21)||(next>=32&&next<38)||next>=50;
 t.update(.05);maxAudience=Math.max(maxAudience,s.fans.length);
 for(const fan of s.fans){seenIds.add(fan.id);enteringSeen ||= fan.crowdPhase==='entering';leavingSeen ||= fan.crowdPhase==='leaving';assert(fan.normal);assert(fan.slot>=4&&fan.slot<16);}
 assert.equal(new Set(s.fans.map(f=>f.slot)).size,s.fans.length,'each audience member reserves its own slot');
}
assert(enteringSeen&&leavingSeen);assert(seenIds.size>originalIds.size);assert(maxAudience<=6);
assert.equal(s.score,0);assert.equal(s.count,0);assert.equal(s.missed,0);assert.equal(s.mistakes,0);assert.equal(s.idolDeparture,null);
assert(s.faceBreakdown.every(row=>Object.keys(row).length===0));
// Crowded-floor input: a moving general fan must not intercept a valid offender body tap.
t.resetGame();t.beginPlay();s=t.getState();s.fans=[];
const offender=t.spawnFan(false,3),bystander=t.spawnFan(true);bystander.x=offender.x;bystander.y=offender.y;
getEl('game').listeners.pointerdown({clientX:offender.x,clientY:offender.y-40,preventDefault(){}});
assert(s.queue.includes(offender.id));assert.equal(s.mistakes,0);
s.fans=[bystander];getEl('game').listeners.pointerdown({clientX:bystander.x,clientY:bystander.y-40,preventDefault(){}});assert.equal(s.mistakes,1,'ordinary fan alone still triggers misidentification');
t.resetGame();t.beginPlay();s=t.getState();
// Render actual gameplay code at contact and approach phases.
s.fans=[];s.spawnClock=100;const mm=t.spawnFan(false,1);mm.x=170;mm.y=475;mm.phase=0;const rr=t.spawnFan(false,6);const vv=t.spawnFan(false,5);vv.x=490;vv.y=345;
s.anim=.35;t.drawGame();
s.anim=0;t.drawGame();
// Perfect play earned S on all four regular lineups: the hidden lineup is now unlocked and persisted.
assert.deepEqual(JSON.parse(storage['dol-genba-s-clears-v1']).sort(),[0,1,2,3]);
t.goMenu();assert(getEl('groups').innerHTML.includes('アニマルプラネット'));assert(!getEl('groups').innerHTML.includes('？？？'));
// アニマルプラネット: at least three times as many offenders as the regular lineups at every venue.
const animalRuns=[];
for(let venue=0;venue<4;venue++){
 const offenders=group=>{t.setConfig(venue,group);t.resetGame();t.beginPlay();const st=t.getState();const seen=new Set();
  for(let i=0;i<1220&&t.getMode()==='playing';i++){st.fans.forEach(f=>{if(!f.normal&&f.type!==6)seen.add(f.id)});t.update(.05)}
  t.goMenu();return seen.size};
 const regular=[0,1,2,3].map(offenders).reduce((a,b)=>a+b,0)/4,animal=offenders(4);
 animalRuns.push({venue,regular,animal});
 assert(animal>=regular*3,`animal planet x3 at venue ${venue}: ${animal} vs ${regular}`);
}
t.setConfig(0,4);t.goMenu();assert(getEl('missionBrief').textContent.includes('動物園状態'));t.setConfig(0,0);
// 夜明けレイズ (GROUPS[5]): listed before the hidden lineup; from 20 s every new offender is a throw.
{const html=getEl('groups').innerHTML;assert(html.includes('夜明けレイズ')&&html.indexOf('夜明けレイズ')<html.indexOf('アニマルプラネット'))}
const dawnRuns=[];
for(let venue=0;venue<4;venue++){
 t.setConfig(venue,5);t.resetGame();t.beginPlay();const st=t.getState();let shouts=0;const preIds=new Set(),preTypes=new Set(),post=new Map(),rareIds=new Set();let rareAt=null;
 st.fans.filter(f=>!f.normal).forEach(f=>{preIds.add(f.id);preTypes.add(f.type)});
 for(let i=0;i<1220&&t.getMode()==='playing';i++){
  const wasFlooded=st.flooded,wasShout=st.shoutAt;t.update(.05);
  if(st.flooded&&!wasFlooded){assert(st.elapsed>=20&&st.elapsed<20.1,'flood starts at 20 s');assert(st.shoutAt!==null&&st.shoutAt<st.elapsed,'the shout comes before the flood')}
  if(st.shoutAt!==null&&wasShout===null){
   assert(st.shoutAt>=18.8&&st.shoutAt<18.9,`shout 1.2 s before the flood: ${st.shoutAt}`);assert(!st.flooded,'no flood yet at the shout');
   const caller=st.fans.find(f=>f.id===st.callerId);assert(caller&&caller.type===3&&!caller.normal,'the shouting otaku is a glowstick thrower');
   assert(caller.slot>=8,'the caller stands in the back half so the bubble stays visible');{const line=getEl('statusLine').textContent;assert(line.includes('イエッタイガー！')||/対応が遅れた|ステージに上がられた|繋がりを見逃し/.test(line),`shout status: ${line}`)}s.anim=0;t.drawGame();shouts++}

  for(const f of st.fans){if(f.normal||preIds.has(f.id)||post.has(f.id))continue;if(f.type===6){rareIds.add(f.id);rareAt=st.elapsed;preIds.add(f.id);continue}if(!st.flooded){preIds.add(f.id);preTypes.add(f.type)}else post.set(f.id,f.type)}
 }
 assert.equal(t.getMode(),'result');assert.equal(rareIds.size,1,'connection fan still appears once');assert(rareAt<20,'connection fan comes before the flood');
 assert(preTypes.size>=3,`mixed offenders before 20 s at venue ${venue}`);
 assert.equal(shouts,1,'exactly one shout per play');
 assert(post.size>=25,`many throwers after the flood at venue ${venue}: ${post.size}`);
 assert([...post.values()].every(type=>type===3),'only throws after the flood');
 dawnRuns.push({venue,throwsAfterFlood:post.size,typesBefore:preTypes.size});t.goMenu();
}
// Perfect play on 夜明けレイズ can still reach S, and the lineup does not change the hidden-lineup unlock.
t.setConfig(3,5);t.resetGame();t.beginPlay();s=t.getState();
for(let i=0;i<1220&&t.getMode()==='playing';i++){for(const f of s.fans)if(!f.normal&&f.status==='active')t.chooseFan(f);if(s.charge>=100)t.special();t.update(.05)}
assert.equal(s.rank,'S','perfect play on 夜明けレイズ earns S');assert.equal(s.missed,0);t.goMenu();t.setConfig(0,0);
console.log(JSON.stringify({checks:'PASS',animal:animalRuns,dawn:dawnRuns,missions:runs,note:'Logic checks only; not browser or native-device validation'},null,2));

})().catch(e=>{console.error(e);process.exit(1)});

// Keep Back regressions in the existing npm test / Android CI entry point.
require('./test-android-back.cjs');
require('./test-sharing.cjs');
