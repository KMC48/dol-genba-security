const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const source=fs.readFileSync(path.join(__dirname,'game.js'),'utf8');
function load(navigator={},Capacitor,extra={}){
 const ids=new Set([...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1])),els=new Map();
 const element=()=>({textContent:'',value:'',hidden:false,disabled:false,dataset:{},style:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},insertAdjacentHTML(){},focus(){},select(){this.selected=true},showModal(){this.open=true},close(){this.open=false},getContext(){return new Proxy({},{get:()=>()=>{}})}});
 const el=id=>{assert(ids.has(id),`actual HTML contains #${id}`);if(!els.has(id)){const node=element();node.parentElement=node;node.querySelector=()=>node;els.set(id,node)}return els.get(id)};
 const sandbox=vm.createContext({console,URLSearchParams,window:{navigator,Capacitor,matchMedia:()=>({matches:false}),scrollTo(){},addEventListener(){}},document:{getElementById:el,querySelectorAll:()=>[],addEventListener(){},body:element(),...extra.document},...extra.globals,Image:class{constructor(){this.complete=true;this.naturalWidth=1536}},localStorage:{getItem(){return null},setItem(){}},performance:{now:()=>0},requestAnimationFrame(){}});
 vm.runInContext(source+'\nglobalThis.qa={shareResult,saveResultImage,prepareResultCard,getCard:()=>resultCard,copyResultText,resultShareData,resetGame,beginPlay,finish,goMenu,eject,spawnFan,getState:()=>state,setConfig:(v,g)=>{chosenVenue=v;chosenGroup=g}};',sandbox);
 const qa=sandbox.qa;
 const finish=(count=66,score=19800)=>{qa.resetGame();qa.beginPlay();Object.assign(qa.getState(),{fans:[],count,score,missed:0,mistakes:1});qa.finish()};
 finish();return {qa,el,finish,navigator};
}
test('share button is between the ejected count and roster, with pixel font and selectable fallback',()=>{
 assert.match(html,/id="resultCount"[\s\S]*id="shareResultBtn"[\s\S]*結果を報告\(シェア\)[\s\S]*class="result-roster"/);
 const css=fs.readFileSync(path.join(__dirname,'style.css'),'utf8');
 assert.match(css,/\.result-share-button\{[^}]*var\(--pixel\)/);
 assert.match(css,/\.share-fallback textarea\{[^}]*user-select:text/);
});
test('web share uses the displayed result and canonical URL; no automatic share on finish',async()=>{
 const calls=[];const {qa,el}=load({share:async d=>calls.push(d)});
 assert.equal(calls.length,0);await el('shareResultBtn').onclick();
 assert.equal(calls.length,1);assert.equal(calls[0].url,'https://kmc48.github.io/dol-genba-security/');
 assert.match(calls[0].text,/^厄介オタクを66人退場させた！/);assert.match(calls[0].text,/地下ライブハウス × 彗星ピクセルズ/);
 assert.match(calls[0].text,/A評価「頼れる現場リーダー」 \/ 19,800点/);assert.match(calls[0].text,/#アイドル現場防衛戦/);
 assert(!calls[0].text.includes('undefined'));assert.equal(qa.getState().count,66);assert.equal(el('shareResultBtn').disabled,false);
});
test('native Share bridge takes precedence over browser APIs on iOS and Android',async()=>{
 for(const platform of ['ios','android']){
  const calls=[];const {qa}=load({share:()=>assert.fail('must use native')},{isNativePlatform:()=>true,getPlatform:()=>platform,Plugins:{Share:{share:async data=>calls.push(data)}}});
  await qa.shareResult();assert.equal(calls.length,1);assert.equal(calls[0].dialogTitle,'現場の結果を報告');assert.match(calls[0].text,/66人/);
 }
});
test('web and native cancellation do not copy, show error or alter the result',async()=>{
 for(const error of [Object.assign(new Error('Canceled'),{name:'AbortError'}),new Error('Share canceled')]){
  const {qa,el}=load({share:async()=>{throw error},clipboard:{writeText:()=>assert.fail('cancel must not copy')}});
  const before=JSON.stringify(qa.getState());await qa.shareResult();assert.equal(JSON.stringify(qa.getState()),before);
  assert.equal(el('shareStatus').textContent,'');assert.equal(el('shareFallback').hidden,true);assert.equal(el('shareResultBtn').disabled,false);
 }
});
test('unsupported sharing copies text and URL, including zero/negative/hidden-group results',async()=>{
 const texts=[];const h=load({share:()=>assert.fail('canShare=false'),canShare:()=>false,clipboard:{writeText:async t=>texts.push(t)}});
 h.qa.setConfig(3,4);h.finish(0,-1000);await h.qa.shareResult();
 assert.match(texts[0],/^厄介オタクを0人退場させた！/);assert.match(texts[0],/超満員スタジアム × アニマルプラネット/);assert.match(texts[0],/-1,000点/);
 assert(texts[0].endsWith('https://kmc48.github.io/dol-genba-security/'));assert.match(h.el('shareStatus').textContent,/コピーしました/);
});
test('missing or rejected clipboard reveals a manually selectable report',async()=>{
 for(const nav of [{},{clipboard:{writeText:async()=>{throw new Error('denied')}}}]){
  const h=load(nav);await h.qa.shareResult();assert.equal(h.el('shareFallback').hidden,false);assert(h.el('shareText').selected);assert.match(h.el('shareText').value,/66人/);
  const copies=[];nav.clipboard={writeText:async text=>copies.push(text)};await h.el('copyResultBtn').onclick();assert.equal(copies.length,1);
 }
});
test('non-cancel errors offer fallback, without automatically copying after failure',async()=>{
 const h=load({share:async()=>{throw new Error('denied')},clipboard:{writeText:()=>assert.fail('explicit copy only')}});
 await h.qa.shareResult();assert.equal(h.el('shareFallback').hidden,false);assert.match(h.el('shareStatus').textContent,/開けませんでした/);
});
test('double taps share once; retry resets feedback and next run shares fresh numbers',async()=>{
 let resolve;const calls=[];const h=load({share:data=>{calls.push(data);return new Promise(r=>resolve=r)}});
 const pending=h.qa.shareResult();assert(h.el('shareResultBtn').disabled);await h.qa.shareResult();assert.equal(calls.length,1);resolve();await pending;
 h.finish(12,1200);assert.equal(h.el('shareStatus').textContent,'');assert.equal(h.el('shareFallback').hidden,true);
 const next=h.qa.shareResult();assert.match(calls[1].text,/12人/);resolve();await next;
 h.qa.goMenu();await h.qa.shareResult();assert.equal(calls.length,2);
});
test('late share completion cannot write a stale message into a later result',async()=>{
 let reject;const h=load({share:()=>new Promise((_,r)=>reject=r)});const pending=h.qa.shareResult();h.finish(9,900);reject(new Error('failed'));await pending;
 assert.equal(h.el('shareStatus').textContent,'');assert.equal(h.el('shareFallback').hidden,true);
});
// Result card image: a fake canvas stands in for the browser so the save paths can be checked.
function cardEnv(){
 const made={anchors:[],blobs:[]};
 const ctx=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:100}):()=>{},set:(t,k,v)=>(t[k]=v,true)});
 const createElement=tag=>tag==='canvas'?{width:0,height:0,getContext:()=>ctx,toBlob(cb,type){const b={type,size:1234};made.blobs.push(b);cb(b)}}:{tagName:tag,hidden:false,click(){this.clicked=true},remove(){}};
 const document={createElement:tag=>{const e=createElement(tag);if(tag==='a')made.anchors.push(e);return e},fonts:{load:async()=>[]}};
 document.body={appendChild(){},classList:{add(){},remove(){},toggle(){},contains:()=>false}};
 class File{constructor(parts,name,opts){this.parts=parts;this.name=name;this.type=opts.type}}
 class FileReader{readAsDataURL(){this.result='data:image/png;base64,QUJD';this.onload()}}
 const globals={File,FileReader,URL:{createObjectURL:()=>'blob:card',revokeObjectURL(){}},setTimeout:()=>0};
 return {made,extra:{document,globals}};
}
test('save button sits under the share button with a hashtag prompt',()=>{
 assert.match(html,/id="shareResultBtn"[\s\S]*id="saveResultBtn"[\s\S]*結果画像を保存[\s\S]*class="share-hint"[\s\S]*#アイドル現場防衛戦[\s\S]*class="result-roster"/);
});
test('desktop and Android browsers download a dated PNG of the result card',async()=>{
 const env=cardEnv();const h=load({userAgent:'Mozilla/5.0 (Windows NT 10.0)',share:()=>assert.fail('download, not share')},undefined,env.extra);
 await h.qa.saveResultImage();
 assert.equal(env.made.anchors.length,1);assert(env.made.anchors[0].clicked);assert.equal(env.made.anchors[0].href,'blob:card');
 assert.match(env.made.anchors[0].download,/^idol-genba-A-\d{8}-\d{4}\.png$/);assert.equal(env.made.blobs[0].type,'image/png');
 assert.match(h.el('shareStatus').textContent,/保存しました/);assert.equal(h.el('saveResultBtn').disabled,false);
});
test('iPhone browsers open the share sheet with only the image, so 画像を保存 is offered',async()=>{
 const env=cardEnv(),calls=[];const h=load({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',canShare:d=>!!d.files,share:async d=>calls.push(d)},undefined,env.extra);
 await h.qa.saveResultImage();
 assert.equal(calls.length,1);assert.deepEqual(Object.keys(calls[0]),['files']);assert.match(calls[0].files[0].name,/^idol-genba-A-.*\.png$/);
 assert.equal(env.made.anchors.length,0);assert.match(h.el('shareStatus').textContent,/SNSに投稿/);
});
test('report share attaches the card image when the browser can share files',async()=>{
 const env=cardEnv(),calls=[];const h=load({canShare:()=>true,share:async d=>calls.push(d)},undefined,env.extra);
 await h.qa.prepareResultCard();await h.qa.shareResult();
 assert.equal(calls.length,1);assert.equal(calls[0].files.length,1);assert.match(calls[0].text,/66人/);assert.equal(calls[0].url,'https://kmc48.github.io/dol-genba-security/');
});
test('a new result discards the previous card',async()=>{
 const env=cardEnv();const h=load({},undefined,env.extra);await h.qa.prepareResultCard();const first=h.qa.getCard();assert(first);
 h.finish(3,300);assert.notEqual(h.qa.getCard(),first);
});
test('app: Filesystem writes the card to the cache, then the native sheet shares it',async()=>{
 for(const platform of ['ios','android']){
  const env=cardEnv(),writes=[],shares=[];
  const cap={isNativePlatform:()=>true,getPlatform:()=>platform,isPluginAvailable:n=>n==='Filesystem',Plugins:{Filesystem:{writeFile:async o=>(writes.push(o),{uri:'file:///cache/'+o.path})},Share:{share:async d=>shares.push(d)}}};
  const h=load({},cap,env.extra);assert.equal(h.el('saveResultBtn').hidden,false);
  await h.qa.saveResultImage();
  assert.equal(writes.length,1);assert.equal(writes[0].directory,'CACHE');assert.equal(writes[0].data,'QUJD');
  assert.equal(shares[0].files.length,1);assert.equal(shares[0].files[0],'file:///cache/'+writes[0].path);assert.equal(shares[0].dialogTitle,'結果画像を保存');
  assert.match(h.el('shareStatus').textContent,platform==='ios'?/画像を保存/:/保存先/);
 }
});
test('app without the Filesystem plugin hides the save button and still shares text',async()=>{
 const calls=[];const h=load({},{isNativePlatform:()=>true,getPlatform:()=>'android',isPluginAvailable:()=>false,Plugins:{Share:{share:async d=>calls.push(d)}}});
 assert.equal(h.el('saveResultBtn').hidden,true);await h.qa.shareResult();assert.equal(calls.length,1);assert.equal(calls[0].files,undefined);
});
test('if the card cannot be made, the player is told to take a screenshot',async()=>{
 const h=load({});await h.qa.saveResultImage();
 assert.match(h.el('shareStatus').textContent,/スクリーンショット/);assert.equal(h.el('saveResultBtn').disabled,false);
});
test('PC browsers copy the report instead of opening the OS share window',async()=>{
 for(const ua of ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140','Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0) Safari/605']){
  const env=cardEnv(),texts=[];const h=load({userAgent:ua,platform:ua.includes('Mac')?'MacIntel':'Win32',maxTouchPoints:0,canShare:()=>true,share:()=>assert.fail('no OS share window on PC'),clipboard:{writeText:async t=>texts.push(t)}},undefined,env.extra);
  await h.qa.prepareResultCard();await h.qa.shareResult();
  assert.equal(texts.length,1);assert.match(texts[0],/66人/);assert.match(h.el('shareStatus').textContent,/結果画像を保存/);assert.equal(h.el('shareResultBtn').disabled,false);
 }
});
test('phones and iPads still open the share sheet with the image',async()=>{
 for(const nav of [{userAgent:'Mozilla/5.0 (Linux; Android 15; Pixel 9) Mobile Chrome/140'},{userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0) Safari/605',platform:'MacIntel',maxTouchPoints:5}]){
  const env=cardEnv(),calls=[];const h=load({...nav,canShare:()=>true,share:async d=>calls.push(d)},undefined,env.extra);
  await h.qa.prepareResultCard();await h.qa.shareResult();assert.equal(calls.length,1);assert.equal(calls[0].files.length,1);
 }
});
