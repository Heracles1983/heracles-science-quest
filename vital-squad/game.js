'use strict';
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const shapes={
 heart:'<path fill="currentColor" stroke="none" d="M12 21 3.1 12.2C-2.5 5.7 5.8-.9 12 5.4 18.2-.9 26.5 5.7 20.9 12.2Z"/><path stroke="#052938" stroke-width="1.45" d="M2 11h5l2-3 3 7 2.5-5 1 1H22"/>',
 skull:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M4 16C-2 8 4 1 12 1s14 7 8 15l-3 1v5h-3v-3h-1v3h-2v-3h-1v3H7v-5zm.8-7q-.5 7 6 4l-.4-2zm14.4 0-5.6 2-.4 2q6.5 3 6-4zm-7.2 4-1.6 3h3.2z"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9a2.6 2.6 0 1 1 4.1 2.2c-1 .6-1.6 1.1-1.6 2.4M12 17h.01"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15"/>',
 gear:'<path d="m9.8 2-.6 2.5-2.1 1.2L4.6 5 2.3 9l1.8 1.8v2.4L2.3 15l2.3 4 2.5-.7 2.1 1.2.6 2.5h4.4l.6-2.5 2.1-1.2 2.5.7 2.3-4-1.8-1.8v-2.4L21.7 9l-2.3-4-2.5.7-2.1-1.2-.6-2.5Z"/><circle cx="12" cy="12" r="3.3"/>',
 book:'<path d="M12 6C9 3 5 3.5 2 4v15c3-.5 7-1 10 2 3-3 7-2.5 10-2V4c-3-.5-7-1-10 2Zm0 0v15"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m3-12a11 11 0 0 1 0 16"/>',
 silent:'<path d="M2 9h4l5-4v14l-5-4H2Zm14 .5 5 5m0-5-5 5"/>',
 sword:'<path fill="currentColor" stroke-width="1" d="m7.2 13.3 11-11L22 2l-.5 4.2-11 10.5Z"/><path stroke-width="2.6" d="m5.1 11.6 7.3 7.3M8.6 15.4l-5.5 5.5m-.7-1.7 2.4 2.4"/>',
 shield:'<path d="M12 2 3.5 5v6q0 7 8.5 11 8.5-4 8.5-11V5Z"/><path fill="currentColor" stroke="none" d="M12 5v13q5.5-3 5.5-7V7Z"/>',
 plus:'<path fill="currentColor" stroke="none" d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>',
 bolt:'<path fill="currentColor" d="m14 2-11 12h8l-1 8 11-12h-8Z"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 tick:'<path d="m4 12 5 5L20 6"/>',
 rewind:'<path d="M3 5v6h6m-6-1c1-4 5-7 9-7a9 9 0 1 1-8 13"/>',
 clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
 star:'<path d="m12 2 3 6.3 7 1-5 5 .9 7-5.9-3.4-6 3.4 1-7-5-5 7-1Z" fill="currentColor"/>',
 lock:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 1 1 10 0v3m-5 5v2"/>',
 crown:'<path d="m2 6 5 5 5-8 5 8 5-5-3 12H5ZM6 21h12"/>',
 fire:'<path d="M12 2c0 6-5 5-4 11-2-1-2-3-2-4-7 10 6 17 12 10 4-5-1-13-6-17Z" fill="currentColor"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>'
};
const ico=name=>'<svg viewBox="0 0 24 24" class="ico" aria-hidden="true">'+shapes[name]+'</svg>';
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=ico(i.dataset.i));
const STORE='heracles.vital-squad.r1';
let data={knowledge:{},g:fresh(),sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,cleared:0,stars:[[],[]],results:[],seen:0};
try{const d=JSON.parse(localStorage.getItem(STORE));if(d?.g&&stages[d.g.level]&&d.knowledge&&Array.isArray(d.stars))data={...data,...d}}catch{}
let g=data.g, screen='', busy=false, lastFocus, audio, msgTimer, quiz, libraryTab=0, chosenStage=0, practiceReturn=0, raf, meterValue, ephemeral=false;
const popup=$('popup'),inside=$('inside');
function save(){
 data.g=g;
 try{localStorage.setItem(STORE,JSON.stringify(data))}catch{ephemeral=true}
}
function toast(message){
 const box=$('toast');if(popup.open){inside.append(box)}else document.body.append(box);box.textContent=message;box.classList.add('up');
 clearTimeout(msgTimer);msgTimer=setTimeout(()=>box.classList.remove('up'),2150);
}
function soundOn(){
 if(!data.sound)return;
 try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function note(hz,secs=.13,start=0,vol=.06,shape='sine',end=0){
 if(!audio||!data.sound)return;
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+start;
 osc.type=shape;osc.frequency.setValueAtTime(hz,t);if(end)osc.frequency.exponentialRampToValueAtTime(end,t+secs);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.007);gain.gain.exponentialRampToValueAtTime(.0001,t+secs);
 osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+secs+.05);
}
function chime(type){
 const seq={win:[392,494,587,784,988,1174],ok:[523,659,784],fail:[260,200],loss:[329,294,220,165],ready:[660,990,1320],click:[530]}[type];
 if(seq)seq.forEach((n,i)=>note(n,type==='click'?.08:.32,i*(type==='win'?.094:.076),.055,'triangle'));
}
function updateSound(){
 $('sound').innerHTML=ico(data.sound?'sound':'silent');$('sound').setAttribute('aria-pressed',String(data.sound));$('sound').setAttribute('aria-label',data.sound?'关闭音效':'打开音效');
}
function actDescription(a){
 return a.label+' · '+a.hit+' 伤害'+(a.armor?' · 护甲 '+a.armor:'')+(a.drain?' · 吸取 '+a.drain:'')+(a.enrage?' · 狂暴':'');
}
function artTag(i){
 return `<img id="monster" draggable="false" alt="${stages[i].name}" src="art/beast${stages[i].art}.webp">`+(i===3?'<img alt="" draggable="false" src="art/beast0.webp">':'');
}
function hp(h=g.hp,e=g.enemyHp){
 $('hp').textContent=h;$('bhp').textContent=e;
 $('health').style.width=(100*h/maxHP(g))+'%';$('bhealth').style.width=(100*e/maxEnemy(g))+'%';
}
function skillText(s){
 return '伤害 '+s.power+(s.guard?' · 护盾 '+s.guard:'')+(s.heal?' · 回复 '+s.heal:'');
}
function skillRow(s){
 const line=(icoName,label,n)=>`<span><i>${ico(icoName)}</i><span class="${s.guard||s.heal?'sg':''}">${label}</span><b>${n}</b></span>`;
 return (s.guard?line('shield','护盾',s.guard):s.heal?line('plus','回复',s.heal):'')+line('sword','伤害',s.power);
}
function draw(){
 const stage=stages[g.level],a=actOf(g);
 document.body.classList.toggle('still',!data.motion);
 updateSound();
 $('stage').innerHTML=`<i>${ico('map')}</i><small><span>${g.hard?'精英 ':'第 '}</span>${pad(g.level+1)}<span> 关</span></small><span class="sep"></span>${stage.zone}<span class="mapdots">${stages.map((_,i)=>'<em class="'+(i<=g.level?'on':'')+'"></em>').join('')}</span>`;
 $('stage').setAttribute('aria-label','第 '+(g.level+1)+' 关 '+stage.zone+'，查看关卡地图');
 if($('arena').dataset.l!==String(g.level)){
  $('arena').dataset.l=g.level;
  $('sky').style.filter=stage.tone?'hue-rotate('+stage.tone+'deg) brightness(.79)':'none';
  $('beast').innerHTML=artTag(g.level);
  $('enemy').style.setProperty('--aura',['#ce21ff77','#00cdff77','#ff550088','#d537f87f','#ff274477','#9e54ff88'][g.level]);
 }
 $('cap').textContent=maxHP(g);$('bcap').textContent=maxEnemy(g);$('foe').textContent=stage.name;hp();
 $('buffs').innerHTML=g.mods.map((n,i)=>n?`<button class="buff" aria-label="${RELICS[i].name} 等级 ${n}" data-act="mods">${ico(RELICS[i].icon)} ${n}</button>`:'').join('');
 $('intent').innerHTML=`<span>敌方行动</span>${a.label}<strong><i>${ico(a.hit?'sword':'bolt')}</i>${a.hit||'蓄力'}</strong>${a.drain?'<small>吸取 '+a.drain+'</small>':a.armor?'<small>护甲 '+a.armor+'</small>':a.enrage?'<small>狂暴</small>':''}`;
 $('intent').setAttribute('aria-label','查看招式。敌方将使用'+actDescription(a));
 $('turn').textContent=pad(g.turn);
 $('hint').textContent=g.power===3?'合击就绪，点击释放':g.last||'选一张技能卡，答对蓄能';
 $('chain').innerHTML=g.combo>1?`<b>${g.combo}</b> 连对`:'';
 $('hand').innerHTML=HEROES.map((hero,i)=>{
  const s=stats(g,i),cool=g.prev===i;
  return `<button class="action h${i}${cool?' cool':''}" data-act="skill" data-key="${i}" aria-label="${hero.topic}，${hero.title}，${skillText(s)}${cool?'，下回合可用':''}">
   <div class="inner"><img src="art/face${i}.webp" class="portrait" alt=""></div>
   <div class="cardtext"><span class="topic">${hero.topic}</span><span class="cardname">${hero.title}</span><span class="skillStats">${skillRow(s)}</span></div>
   ${cool?'<span class="chill">'+ico('clock')+'冷却 1 回合</span>':''}
  </button>`;
 }).join('')+`<button class="ult ${g.power===3?'ready':''}" data-act="ultimate" aria-label="联盟合击，已蓄能 ${g.power} 格，共 3 格"><div class="inner"></div>
  <div class="power-box"><img alt="" src="emblem.svg"><span class="cardname">${g.power===3?'释放合击':'联盟合击'}</span><div class="gemline"><span class="gems">${[0,1,2].map(i=>'<span class="'+(i<g.power?'lit':'')+'"></span>').join('')}</span>${g.power} / 3</div></div>
 </button>`;
}
function button(label,act,key='',kind='secondary'){
 return `<button class="${kind}" data-act="${act}" data-key="${key}">${label}</button>`;
}
function show(id,html,noExit=false,wide=false){
 if(!popup.open)lastFocus=document.activeElement;
 cancelAnimationFrame(raf);screen=id;
 popup.className=(wide?'wide ':'')+(noExit?'fixed ':'')+id;
 if(popup.contains($('toast')))document.body.append($('toast'));inside.innerHTML=html+(noExit?'':'<button class="dismiss" aria-label="关闭" data-act="close">'+ico('close')+'</button>');
 if(!popup.open)popup.showModal();
 popup.scrollTop=0;
 const heading=$('heading');
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
}
function hide(){
 cancelAnimationFrame(raf);screen='';if(popup.contains($('toast')))document.body.append($('toast'));popup.close();
 if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
}
const heading=(txt,tag='')=>`<div class="titleblock">${tag?'<div class="eyebrow">'+tag+'</div>':''}<h2 id="heading">${txt}</h2></div>`;
function source(q){
 const [name,url]=SOURCES[q.src];
 return `<a class="citelink" href="${url}" target="_blank" rel="noreferrer">${ico('book')}${name}</a>`;
}
const tipsafety='<div class="safety">内容用于成人健康科普。游戏数值与现实健康指标无关，具体用药和康复计划请遵医嘱。</div>';
function guide(){
 show('help',heading('怎么玩','元气联盟 · 浦江危机')+`<div class="read">
  <p>六道裂隙出现在黄浦江上空。你负责指挥三名守护者，在小队生命归零前击败每关的敌人。</p>
  <div class="guideheroes">${HEROES.map((h,i)=>`<div><img src="art/face${i}.webp" alt=""><div><b style="color:${h.color}">${h.name} · ${h.topic}</b><p>${skillText(stats(g,i))}</p></div></div>`).join('')}</div>
  <p><b>先看敌人。</b> 血条下的招式是这回合的反击。点它能看后续行动。护盾只挡本回合，回复不能超过生命上限。</p>
  <p><b>再点技能。</b> 选对就释放完整技能，选错只能普攻 8 点。敌方护甲会抵消伤害。刚用过的技能下回合冷却。</p>
  <p><b>攒满三格。</b> 每答对一题充一格，答错保留。合击不占回合，必定穿甲造成 48 点伤害，命中金区提升到 68 点。</p>
  <p><b>收集星章。</b> 过关得一星，全对和剩余至少一半生命各加一星。过关后可选一项强化，持续到本次冒险结束。</p>
  <p>键盘也能玩。按 1、2、3 选技能或选项，4 开合击，空格锁定合击。按钮可用 Tab 和回车操作。</p></div>${tipsafety}<div class="buttons">${button('知道了','close','','primary')}</div>`);
}
function settings(){
 show('settings',heading('作战设置')+`<div class="settinglist">
  ${button('玩法说明'+ico('help'),'help')}
  ${button('战斗音效<span class="toggle '+(data.sound?'on':'')+'"></span>','audio')}
  ${button('战斗动效<span class="toggle '+(data.motion?'on':'')+'"></span>','motion')}
  ${button('重新挑战本关'+ico('rewind'),'confirm','0')}
  ${button('从头开始'+ico('map'),'confirm','1')}
  ${data.cleared?button('开启精英模式'+ico('crown'),'confirm','2'):''}
 </div><p class="muted">${ephemeral?'浏览器未允许存储。关闭页面后，本次进度可能丢失。':'进度自动保存在本机当前浏览器，知识图鉴跨周目保留。'}</p><p id="offline-info" class="muted"></p>${tipsafety}`);
 const notice=document.getElementById('offline-info'); if(notice)notice.textContent=document.body.dataset.offlineStatus||'当前浏览器需要联网游玩。';
}
function confirmReset(k){
 show('confirm',heading(['重新挑战本关？','重新开始冒险？','挑战精英难度？'][k])+`<p class="read">${['当前战斗将从第一回合开始，保留强化和图鉴。','本次关卡进度与强化将重置。已收集的图鉴和最佳星章都会保留。','敌人生命增加 20%，每次有效攻击的基础伤害增加 6。将从头开始，保留图鉴和最佳星章。'][k]}</p><div class="buttons">${button('取消','settings')}${button('确定','reset',k,'primary')}</div>`);
}
function map(i=g.level){
 chosenStage=i;
 const s=stages[i];
 show('map',heading(g.hard?'精英战线':'浦江危机','关卡地图')+`<div class="stages">${stages.map((stage,j)=>`<button data-act="zone" data-key="${j}" class="zone ${j===i?'selected':''} ${j>g.level?'future':''}"><img src="art/beast${stage.art}.webp" alt=""><div><span>${pad(j+1)} · ${stage.zone}</span><b>${stage.name}</b></div>${j===g.level?'<small>当前</small>':j>g.level?ico('lock'):ico('tick')}</button>`).join('')}</div>
 <div class="brief"><h3>${s.zone} · ${s.name}</h3>${data.stars[+g.hard][i]?'<p class="mapbest">最佳战绩 '+ico('star').repeat(data.stars[+g.hard][i])+'</p>':''}<p>${s.story}</p><p class="tip">${s.tip}</p></div>
 <div class="buttons">${button('返回战斗','close','','primary')}</div>`,false,true);
}
function forecast(){
 const stage=stages[g.level];
 show('forecast',heading(stage.name,stage.zone+' · 敌方行动')+`<div class="forecastinfo"><img src="art/beast${stage.art}.webp" alt=""><p>${stage.story}</p></div>
 <div class="pattern">${stage.pattern.map((_,idx)=>`<div><span>${idx?'回合 '+pad(g.turn+idx):'本回合'}</span><b>${actDescription(actOf(g,idx))}</b></div>`).join('')}</div>
 <p class="tip">${stage.tip}</p><p class="muted">招式按顺序循环，预告基于敌人当前状态。小队先出手，击败敌人就不会受到反击。</p>
 <div class="buttons">${button('返回战斗','close','','primary')}</div>`);
}
function mods(){
 show('mods',heading('小队强化')+`<div class="listmods">${RELICS.map((r,i)=>`<div style="--ac:${HEROES[i].color}"><i>${ico(r.icon)}</i><div><b>${r.name} × ${g.mods[i]}</b><p>每级${r.note}</p></div></div>`).join('')}</div><div class="buttons">${button('返回战斗','close','','primary')}</div>`);
}
function record(q,ok){
 data.knowledge[q.id]={right:ok,at:++data.seen};
}
function openBook(tab=libraryTab,keep=0){
 libraryTab=tab;
 const has=id=>data.knowledge[id],allCount=Object.keys(data.knowledge).length;
 const counts=HEROES.map((_,h)=>intel.filter(q=>q.h===h&&has(q.id)).length);
 const wrong=intel.filter(q=>has(q.id)?.right===false);
 const list=tab===3?wrong:intel.filter(q=>q.h===tab);
 show('bookview',heading('知识图鉴',`已探索 ${allCount} / ${intel.length}`)+`<div class="tabs">${['慢病','康复','饮食','错题'].map((title,i)=>button(title+' <span>'+(i===3?wrong.length:counts[i]+'/15')+'</span>','shelf',i,i===tab?'sel':'')).join('')}</div>
 <p class="muted">点开条目可单独练习，练习不会消耗战斗回合。</p>
 <div class="intelrows">${list.map(q=>{
  const done=has(q.id);
  return `<button data-act="study" data-key="${q.id}"><span class="roundicon ${!done?'untested':done.right?'good':'bad'}">${ico(!done?'book':done.right?'tick':'rewind')}</span>${q.title}<span>${!done?'未探索':done.right?'已掌握':'待巩固'}</span></button>`;
 }).join('')||'<p class="empty">目前没有待巩固的题目。</p>'}</div>${tipsafety}`,false,true);
 popup.scrollTop=keep;
}
function study(id){
 practiceReturn=popup.scrollTop;
 const q=intel[id];
 quiz={id,practice:true,options:optionsOf(q),picked:[],done:false};
 renderQuiz();
}
function skill(h){
 if(g.prev===h){toast('技能冷却中，先选另一位英雄');return}
 const id=planQuestion(data,h);
 quiz={id,practice:false,options:optionsOf(intel[id]),picked:[],done:false};
 renderQuiz();
}
function topQuiz(q){
 const hero=HEROES[q.h];
 return `<div class="qhero"><img alt="" src="art/face${q.h}.webp"><div><div>${hero.name} · ${hero.topic}</div><b>${quiz.practice?'图鉴练习':hero.title}</b>${!quiz.practice?'<span>'+skillText(stats(g,q.h))+'</span>':''}</div></div>`;
}
function renderQuiz(){
 const q=intel[quiz.id],hero=HEROES[q.h],pair=q.type==='pair',order=q.type==='order',multi=pair||order;
 const kind=pair?'选出两项':order?'依次点选':'单选';
 const opts=quiz.options.map((n,i)=>`<button class="opt" data-act="choose" data-key="${n}" aria-pressed="false"><span>${'ABCD'[i]}</span><b>${q.options[n]}</b><i></i></button>`).join('');
 show('quiz',`<div class="quizwrap" style="--ac:${hero.color}">${topQuiz(q)}
 <div class="qtype">${kind}<span>${q.title}</span></div><h2 id="heading">${q.ask}</h2>
 <div class="options">${opts}</div>
 ${multi?'<div class="buttons">'+button('重新选择','clear')+'<button class="primary" data-act="submit" disabled>确认'+(pair?'选择':'顺序')+'</button></div>':'<div class="quizTip">'+(quiz.practice?'选择后查看解析':'答对蓄能 +1，答错改为普通攻击')+'</div>'}</div>`);
}
function choose(n){
 if(screen!=='quiz'||quiz.done)return;
 const q=intel[quiz.id],p=quiz.picked;
 if(q.type==='one'){quiz.picked=[n];submit();return}
 if(n===-1)p.length=0;
 else if(p.includes(n))p.splice(p.indexOf(n),1);
 else if(p.length>=solution(q).length){toast('已选满，再点一次可取消');return}
 else p.push(n);
 inside.querySelectorAll('.opt').forEach(el=>{
  const pos=p.indexOf(+el.dataset.key);el.classList.toggle('picked',pos>=0);el.setAttribute('aria-pressed',String(pos>=0));
  el.querySelector('i').innerHTML=pos<0?'':q.type==='order'?(pos+1):ico('tick');
 });
 inside.querySelector('[data-act="submit"]').disabled=p.length!==solution(q).length;
}
function submit(){
 if(quiz.done)return;
 const q=intel[quiz.id];
 if(quiz.picked.length!==solution(q).length)return;
 quiz.done=true;
 quiz.ok=isRight(q,quiz.picked);
 record(q,quiz.ok);
 if(!quiz.practice){
  g.pending={...quiz};
  g.log.push({id:q.id,right:quiz.ok});
 }
 save();chime(quiz.ok?'ok':'fail');feedback();
}
function feedback(){
 const q=intel[quiz.id],h=HEROES[q.h],ok=quiz.ok;
 const answer=solution(q).map(n=>q.options[n]).join(q.type==='order'?' → ':'、');
 const reward=ok?skillText(stats(g,q.h)):'普通攻击 · 伤害 8';
 show('feedback',`<div class="quizwrap" style="--ac:${h.color}">${topQuiz(q)}
 <h2 id="heading" class="verdict ${ok?'good':'bad'}">${ico(ok?'tick':'rewind')} ${ok?'判断正确':'再看一下'}${!quiz.practice&&ok?'<span>'+ico('bolt')+(g.power<3?'合击蓄能 +1':'蓄能已满')+'</span>':''}</h2>
 <div class="answer"><b>${ok?'你的选择':q.type==='order'?'正确顺序':'正确选择'}</b><p>${answer}</p></div>
 <p class="reason">${q.why}</p>${source(q)}
 <div class="buttons">${quiz.practice?button('返回图鉴','backbook','','primary'):button((ok?'释放技能':'继续出击')+'<span>'+reward+'</span>','resolve','','primary hitbutton')}</div></div>`,!quiz.practice);
}
function ultimate(){
 if(g.power!==3){
  show('charge',heading('联盟合击','蓄能 '+g.power+' / 3')+`<div class="ultiart">${HEROES.map((_,i)=>'<img src="art/face'+i+'.webp" alt="">').join('')}</div><p class="read">再答对 <b>${3-g.power}</b> 题就能发动三人合击。答错不扣能量。</p><p class="read">合击不消耗回合，穿透护甲造成 48 点伤害。抓准时机命中金色区域，可打出 68 点。</p><div class="buttons">${button('继续蓄能','close','','primary')}</div>`);
  return;
 }
 const manual=data.motion;
 show('meter',heading('联盟合击','三人集结')+`<div class="ultiart">${HEROES.map((_,i)=>'<img src="art/face'+i+'.webp" alt="">').join('')}</div>
 <p class="read">${manual?'在指针经过金色区域时出击。命中打出 68 点，其他区域也能打出 48 点。':'已关闭动效。直接出击即可打出 68 点完美合击。'}</p>
 ${manual?'<div class="meterbar"><div class="sweet"></div><span id="pin"></span></div>':''}
 <div class="buttons">${button('合击出招','fire','','primary')}</div><p class="quizTip">穿透护甲 · 不占用回合</p>`);
 const t=performance.now();meterValue=.51;
 if(manual){
  const tick=now=>{
   if(screen!=='meter')return;
   const x=(now-t)/1150%2;
   meterValue=Math.max(0,1-Math.abs(1-x));
   $('pin').style.left=(100*meterValue)+'%';raf=requestAnimationFrame(tick);
  };
  tick(t);
 }
}
function winRewards(){
 const n=g.level+1,s=stages[n];
 show('upgrade',heading('选择一项强化','下一站 · '+s.zone)+`<p class="read">下一关全队回满生命。强化可以叠加，持续到本次冒险结束。</p>
 <div class="listmods">${RELICS.map((r,i)=>`<button data-act="reward" data-key="${i}" style="--ac:${HEROES[i].color}"><i>${ico(r.icon)}</i><div><b>${r.name}</b><p>${r.note}</p></div><span>Lv.${g.mods[i]+1}</span></button>`).join('')}</div>
 <div class="brief"><b>${s.name}</b><p>${s.tip}</p></div>`,true);
}
function reset(which){
 g=which?fresh(0,[0,0,0],which===2):fresh(g.level,g.mods,g.hard);
 if(which)data.results=[];
 save();hide();draw();
}
function result(){
 const win=g.status==='win',final=win&&g.level===5,s=stages[g.level];
 const records=final?data.results:[g];
 const total=field=>records.reduce((sum,r)=>sum+(r?.[field]||0),0);
 const mistakes=g.log.filter(e=>!e.right);
 const stars=medal(g);
 let caption=final?'浦江两岸的灯重新亮起。三位守护者站在江边，等来了今天最后一班轮渡。':win?'下一个信号来自'+stages[g.level+1].zone+'。':'敌人的行动有规律。把护盾留给重击，受伤后再用补给。';
 show('result',`<div class="finish ${win?'won':'lost'}"><div class="eyebrow">${g.hard?'精英 · ':''}${s.zone} · ${s.name}</div><h2 id="heading">${final?'浦江守护成功':win?'防线守住了！':'小队暂时撤退'}</h2>
 ${win?'<div class="starline">'+[1,2,3].map(i=>'<span class="'+(i<=stars?'lit':'')+'">'+ico('star')+'</span>').join('')+'</div>':''}
 <p>${caption}</p></div>
 <div class="score"><div><b>${total('correct')} / ${total('tries')}</b>${final?'全程答对':'本关答对'}</div><div><b>${total('ult')}</b>联盟合击</div><div><b>${final?data.results.reduce((s,x)=>s+(x?.stars||0),0)+'/18':g.hp+'/'+maxHP(g)}</b>${final?'累计星章':'剩余生命'}</div></div>
 ${win&&!final?'<p class="muted">通关、全部答对、剩余至少一半生命，各得一星。</p>':''}
 ${mistakes.length?'<details><summary>本关错题回顾 · '+mistakes.length+'</summary>'+mistakes.map(e=>'<div class="revision"><b>'+intel[e.id].title+'</b><p>'+intel[e.id].why+'</p></div>').join('')+'</details>':''}
 ${final?'<p class="tip">精英模式已解锁。敌人血量提高 20%，每次有效攻击增加 6 点伤害。</p>':''}
 <div class="buttons">${win?(final?button('再玩一次','reset',1)+button('挑战精英','reset',2,'primary'):button('强化小队','upgrade','','primary')):button('重新挑战','reset',0,'primary')}</div>
 <div class="buttons thin">${button('查看知识图鉴','endBook','','quiet')}</div>`,true);
}
function back(){
 if(popup.classList.contains('fixed'))return;
 if((screen==='feedback'||screen==='quiz')&&quiz?.practice)openBook(libraryTab,practiceReturn);
 else if(g.status!=='play'&&screen==='bookview')result();
 else hide();
}

// The canvas is only used for transient light, trails and particles.
const canvas=$('fx'),ctx=canvas.getContext('2d');
let W,H,dpr,particles=[],beams=[],anim=0;
let lastFrame=0;
function resize(){
 dpr=Math.min(2,window.devicePixelRatio||1);
 const r=canvas.getBoundingClientRect();W=r.width;H=r.height;
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);
}
new ResizeObserver(resize).observe(canvas);
function point(id,x=.5,y=.53){
 const r=$(id).getBoundingClientRect(),c=canvas.getBoundingClientRect();
 return {x:r.x+x*r.width-c.x,y:r.y+y*r.height-c.y};
}
function burst(pos,color,big=false,up=false){
 if(!data.motion)return;
 const m=big?105:42;
 for(let j=0;j<m;j++){
  const a=Math.random()*Math.PI*2,r=up?Math.random()*100:0;
  const v=(1+Math.random()*7)*(big?1.45:1);
  particles.push({x:pos.x+Math.cos(a)*r,y:pos.y+Math.sin(a)*r,vx:Math.cos(a)*(up?.3:v),vy:up?-v:Math.sin(a)*v,
    age:0,life:14+Math.random()*24,size:1+Math.random()*4,up,color:Math.random()>.32?color:'#fffbd3'});
 }
 beams.push({type:'halo',start:pos,color,age:0,life:20,r:big?160:90});
}
function ray(o,t,color,big=false){if(data.motion)beams.push({type:'ray',start:o,to:t,color,age:0,life:15,big})}
function paint(now){
 anim=requestAnimationFrame(paint);
 if(!data.motion||document.hidden)return;
 const dt=Math.max(.1,Math.min(2.5,(now-lastFrame)/16.66));lastFrame=now;
 ctx.clearRect(0,0,W,H);
 if(!popup.open&&particles.length<50&&Math.random()<dt*.41)particles.push({x:W*Math.random(),y:H*(.64+Math.random()*.36),vx:.2+Math.random(),vy:-Math.random()*.9-.15,age:0,life:60+Math.random()*70,size:Math.random()*1.8+.6,color:'#ffb453',dust:true});
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const p of particles){
  p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(!p.dust&&!p.up){p.vy+=.14*dt;p.vx*=.968}
  ctx.globalAlpha=Math.max(0,p.dust?Math.sin(Math.PI*Math.min(p.age/p.life,1))*.8:1-p.age/p.life);
  ctx.fillStyle=p.color;
  ctx.fillRect(p.x,p.y,p.size,p.size*(p.dust?1.7:1));
  if(p.up)ctx.fillRect(p.x-p.size,p.y+p.size*.38,p.size*3,p.size*.34);
 }
 particles=particles.filter(p=>p.age<p.life);
 for(const b of beams){
  b.age+=dt;const f=Math.min(1,b.age/b.life);ctx.globalAlpha=1-f*.9;
  ctx.shadowColor=b.color;ctx.shadowBlur=15;ctx.strokeStyle=b.color;
  const x=b.start.x,y=b.start.y;
  if(b.type==='ray'){
   const dx=b.to.x-x,dy=b.to.y-y,t=Math.min(1,f*1.5),s=Math.max(0,(f-.32)*1.42);
   for(let i=0;i<(b.big?3:1);i++){
    ctx.beginPath();ctx.lineCap='round';
    ctx.moveTo(x+dx*s,y+dy*s);
    ctx.quadraticCurveTo(x+dx*(s+t)*.5,y+dy*(s+t)*.5+(i-1)*65*(1-f),x+dx*t,y+dy*t);
    ctx.lineWidth=(b.big?36:19)*(1-f*.8);ctx.strokeStyle=b.color;ctx.stroke();
    ctx.lineWidth=b.big?7:4;ctx.strokeStyle='white';ctx.stroke();
   }
  }else{
   ctx.beginPath();ctx.arc(x,y,Math.sqrt(f)*b.r,0,Math.PI*2);ctx.lineWidth=(1-f)*14;ctx.stroke();
  }
 }
 beams=beams.filter(b=>b.age<b.life);ctx.restore();
}
function motion(){
 if(anim)cancelAnimationFrame(anim);
 particles=[];beams=[];ctx.clearRect(0,0,W,H);if(data.motion)paint(performance.now());
}
function numbers(target,text,col,dx=0,dy=0){
 const p=point(target),el=document.createElement('div');el.className='floatnum';
 el.textContent=text;el.style.cssText='left:'+(p.x+dx)+'px;top:'+(p.y+dy)+'px;color:'+col;
 $('digits').append(el);setTimeout(()=>el.remove(),925);
}
function flash(text,col){
 const el=document.createElement('span');el.style.setProperty('--flash',col);el.textContent=text;$('banners').replaceChildren(el);
 setTimeout(()=>el.remove(),810);
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,data.motion?ms:Math.round(ms*.25)));
function shift(id,frames,ms){
 const el=$(id);
 if(!data.motion||!el.animate)return;
 el.animate(frames.map(([x,y,f='none'])=>({transform:'translate('+x+'px,'+y+'px)',filter:f})),{duration:ms,easing:'ease-in-out'});
}
async function battle(h,ok,perfect=false){
 if(busy||g.status!=='play')return;
 busy=true;hide();$('game').inert=true;
 const u=h===3,act=resolve(g,h,ok,perfect),color=!ok?'#edf4ff':u?'#ffce43':HEROES[h].color;
 const {out,received,restored,stolen,blocked,responds,next}=act;
 const from=point('party',.62,.46),to=point('enemy',.45,.48);
 try{
  if(u){
   flash(perfect?'完美合击！':'联盟合击！',color);chime('ready');
   burst(from,color,true,true);await wait(400);
  }
  shift('party',[[0,0],[-10,0],[Math.min(W*.05,60),-5,'brightness(1.55)'],[0,0]],390);
  note(u?165:215,.3,0,.125,'triangle',u?900:520);
  if(h===2&&ok)burst(from,color,false,true);
  if(h===1&&ok)burst(from,color,false);
  ray(from,to,color,u);
  await wait(175);
  burst(to,color,u);
  note(178,.23,0,.17,'triangle',34);note(92,.25,.02,.11,'sawtooth',29);
  shift('enemy',[[0,0],[18,-6,'brightness(3)'],[-8,0],[5,-1],[0,0]],u?540:330);
  hp(g.hp+restored,g.enemyHp-out);
  numbers('enemy',out?'−'+out:'格挡',color);
  if(restored)numbers('party','+'+restored,'#5effaf',-3,-26);
  if(responds){
   await wait(445);
   if(act.action.hit>0){
    shift('enemy',[[0,0],[12,-6],[-Math.min(W*.05,54),0],[0,0]],400);
    ray(to,from,'#fc406b');
    await wait(187);
    burst(from,blocked?'#73dbff':'#ff3958');
    note(blocked?570:150,.22,0,.13,'triangle',blocked?290:45);
    if(received)shift('party',[[0,0],[-11,-2,'brightness(1.8)'],[3,0],[-5,0],[0,0]],300);
    if(blocked)numbers('party','格挡 '+blocked,'#85dcff',0,-33);
    if(received)numbers('party','−'+received,'#ff7287',0,blocked?29:0);
    if(stolen)numbers('enemy','+'+stolen,'#8fffc6');
   }else numbers('enemy','蓄力中','#ffdf81');
   hp(next.hp,next.enemyHp);
  }
  if(next.status!=='play')await wait(570);
  else await wait(300);
 }finally{
  g=next;
  if(g.status==='win'){
   const stars=medal(g);
   const sb=data.stars[+g.hard];sb[g.level]=Math.max(sb[g.level]||0,stars);
   data.results[g.level]={stars,correct:g.correct,tries:g.tries,ult:g.ult};
   if(g.level===5)data.cleared++;
  }
  save();draw();busy=false;$('game').inert=false;
  if(g.status!=='play'){chime(g.status);result()}
  else if(g.power===3){chime('ready')}
 }
}
function action(key,n=0){
 if(busy)return;
 soundOn();
 if(!['choose','resolve','fire','audio'].includes(key))chime('click');
 switch(key){
  case 'skill':skill(n);break;
  case 'book':openBook(0);break;
  case 'endBook':openBook(g.log.some(r=>!r.right)?3:0);break;
  case 'backbook':openBook(libraryTab,practiceReturn);break;
  case 'shelf':openBook(n);break;
  case 'study':study(n);break;
  case 'clear':choose(-1);break;
  case 'choose':choose(n);break;
  case 'submit':submit();break;
  case 'resolve':if(screen==='feedback'&&g.pending)battle(intel[quiz.id].h,quiz.ok);break;
  case 'ultimate':ultimate();break;
  case 'fire':if(screen==='meter')battle(3,true,meterValue>=.387&&meterValue<=.613);break;
  case 'forecast':forecast();break;
  case 'upgrade':winRewards();break;
  case 'reward':{const next=g.mods.slice();next[n]++;g=fresh(g.level+1,next,g.hard);hide();save();draw();chime('ready');break}
  case 'audio':data.sound=!data.sound;soundOn();updateSound();save();if(data.sound)chime('ok');if(screen==='settings')settings();else toast(data.sound?'音效已开启':'音效已关闭');break;
  case 'motion':data.motion=!data.motion;save();draw();motion();settings();break;
  case 'settings':settings();break;
  case 'confirm':confirmReset(n);break;
  case 'reset':reset(n);break;
  case 'map':map();break;
  case 'mods':mods();break;
  case 'zone':map(n);break;
  case 'help':guide();break;
  case 'close':back();break;
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');
 if(!el||el.disabled||busy)return;
 if(popup.open&&!popup.contains(el))return;
 action(el.dataset.act,Number(el.dataset.key));
});
popup.addEventListener('cancel',e=>{e.preventDefault();back()});
let pressedOutside=false;
function outside(e){
 const r=popup.getBoundingClientRect();
 return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;
}
popup.addEventListener('pointerdown',e=>{pressedOutside=outside(e)});
popup.addEventListener('click',e=>{if(pressedOutside&&e.target===popup&&outside(e))back();pressedOutside=false});
document.addEventListener('keydown',e=>{
 if(busy||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
 if(screen==='meter'&&e.code==='Space'){e.preventDefault();action('fire');return}
 if(!/^[1-4]$/.test(e.key))return;
 const n=Number(e.key)-1;
 if(!screen)action(n===3?'ultimate':'skill',n);
 else if(screen==='quiz'&&quiz.options[n]!==undefined)action('choose',quiz.options[n]);
});
resize();draw();motion();save();
if(g.pending){quiz=g.pending;feedback()}
else if(g.status!=='play')result();

