'use strict';
const HEROES=[
 {name:'焰拳',title:'烈焰重拳',topic:'慢病管理',icon:'sword',power:32,guard:0,heal:0,color:'#ff9146'},
 {name:'蓝盾',title:'脉冲护盾',topic:'康复训练',icon:'shield',power:14,guard:34,heal:0,color:'#66d8ff'},
 {name:'青芽',title:'活力补给',topic:'饮食管理',icon:'plus',power:16,guard:0,heal:28,color:'#63ffc0'}
];
const RELICS=[
 {name:'炽热拳套',icon:'sword',note:'烈焰重拳伤害 +8'},
 {name:'反震护甲',icon:'shield',note:'脉冲护盾的伤害和护盾各 +6'},
 {name:'生命核心',icon:'heart',note:'小队生命上限 +20，活力补给回复 +6'}
];
const stages=[
 {zone:'外滩防线',name:'晶化巨兽',art:0,hp:110,tone:0,pattern:[['碎岩拳',18],['晶核重击',34],['飞晶',14]],story:'巨兽从黄浦江底爬上岸，把栏杆捏成了碎片。趁它举起巨拳前，先发制人！',tip:'第二回合的重拳恰好能用护盾挡住。'},
 {zone:'苏河追击',name:'霜牙狼王',art:1,hp:140,tone:292,pattern:[['霜爪',26],['飞扑',14],['狼王撕咬',36]],story:'冰霜沿着苏州河逆流而上。狼王的脚步声从桥下传来，越来越快。',tip:'狼王回合开始时若生命不超过一半，该回合伤害增加 6。'},
 {zone:'钢铁码头',name:'熔炉蛮牛',art:2,hp:165,tone:22,pattern:[['熔炉蓄力',0],['熔岩冲撞',48],['余烬',19]],story:'码头的吊臂被撞歪了。蛮牛每次停下来吸气，炉心就会变得更亮。',tip:'蓄力回合不攻击，下一击会造成高额伤害。提前留好护盾。'},
 {zone:'双影大桥',name:'双生凶兽',art:1,hp:196,tone:265,pattern:[['霜牙猛扑',22],['晶体封锁',34,10],['交叉突袭',27]],story:'两道熟悉的身影一前一后封住了桥面。它们共享同一颗晶核。',tip:'晶体封锁时，敌方护甲会抵消 10 点普通技能伤害。合击能穿透护甲。'},
 {zone:'中心环线',name:'蚀能暴君',art:2,hp:222,tone:319,pattern:[['能量掠夺',30,0,12],['压制',17],['灼热虹吸',42,0,12]],story:'环线的灯一盏接一盏熄灭。暴君能把命中小队的攻击转化成生命。',tip:'带吸取的攻击只要造成生命损失，就会给敌人回复 12 点。完全格挡能阻止吸取。'},
 {zone:'云巅决战',name:'噬元君主',art:3,hp:258,tone:303,pattern:[['裂空',20,10],['湮灭之手',46],['能量回流',25,0,10],['终焉陨石',48]],story:'通往城市上空的裂隙终于打开了。噬元君主张开双手，浦江两岸的灯光只剩最后一线。',tip:'君主交替使用护甲、重击和吸取。用合击穿甲，再用护盾抵挡重击。'}
];
const fresh=(level=0,mods=[0,0,0],hard=false)=>({
 level,mods:mods.slice(),hard,hp:100+20*mods[2],enemyHp:Math.round(stages[level].hp*(hard?1.2:1)),turn:1,prev:-1,
 power:0,combo:0,best:0,correct:0,tries:0,ult:0,perfect:0,status:'play',last:'',log:[],pending:null
});
function actOf(g,idx=0){
 let pat=stages[g.level].pattern;
 const [label,hit,armor=0,drain=0]=pat[(g.turn-1+idx)%pat.length];
 const enrage=g.level===1 && g.enemyHp<=maxEnemy(g)/2;
 return {label,hit:hit+(enrage?6:0)+(hit&&g.hard?6:0),armor,drain,enrage};
}
function maxHP(g){return 100+20*g.mods[2]}
function maxEnemy(g){return Math.round(stages[g.level].hp*(g.hard?1.2:1))}
function stats(g,h){
 let hero=HEROES[h];
 return {power:hero.power+(h===0?8*g.mods[0]:h===1?6*g.mods[1]:0),guard:h===1?hero.guard+6*g.mods[1]:0,heal:h===2?hero.heal+6*g.mods[2]:0};
}
function resolve(g,h,ok,perfect=false){
 const superMove=h===3;
 const action=actOf(g);
 const skill=superMove?{power:perfect?68:48,guard:0,heal:0}:ok?stats(g,h):{power:8,guard:0,heal:0};
 const out=Math.min(g.enemyHp,Math.max(0,skill.power-(superMove?0:action.armor)));
 const restored=Math.min(maxHP(g)-g.hp,skill.heal);
 let f=g.enemyHp-out;
 const responds=!superMove&&f>0;
 const blocked=responds?Math.min(action.hit,skill.guard):0;
 const received=responds?Math.min(g.hp+restored,action.hit-blocked):0;
 const stolen=received?Math.min(maxEnemy(g)-f,action.drain):0;
 const next={...g,hp:g.hp+restored-received,enemyHp:f+stolen,pending:null};
 let note='';
 if(superMove){
  next.power=0;
  next.ult++;
  if(perfect)next.perfect++;
  note=(perfect?'完美合击':'联盟合击')+'造成 '+out+' 点伤害';
 }else{
  next.turn+=responds?1:0;
  next.prev=h;
  next.tries+=1;
  next.correct+=+ok;
  next.combo=ok?g.combo+1:0;
  next.best=Math.max(next.combo,g.best);
  next.power=Math.min(3,g.power+Number(ok));
  note=!ok?'普通攻击 · 伤害 '+out:blocked?'格挡 '+blocked+' 点伤害':restored?'恢复 '+restored+' 点生命':'造成 '+out+' 点伤害';
  if(stolen)note+='，敌方吸取 '+stolen;
 }
 next.last=note;
 if(f<=0)next.status='win';
 else if(next.hp<=0)next.status='loss';
 return {next,out,restored,received,stolen,blocked,action,responds,skill};
}
function medal(g){
 return Number(g.status==='win')*(1+Number(g.correct===g.tries)+Number(g.hp>=maxHP(g)/2));
}
function shuffled(arr){
 const deck=arr.slice();
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 return deck;
}
function optionsOf(q){
 const options=shuffled(q.options.map((_,i)=>i));
 if(q.type==='order'&&options.every((v,i)=>v===i))options.push(options.shift());
 return options;
}
function solution(q){return q.type==='order'?[0,1,2]:q.type==='pair'?[0,1]:[0]}
function isRight(q,picked){return (q.type==='pair'?picked.slice().sort():picked).join(',')===solution(q).join(',')}
function planQuestion(data,h){
 const ids=intel.filter(q=>q.h===h).map(q=>q.id);
 const priority=id=>!data.knowledge[id]?0:data.knowledge[id].right===false?1:2;
 const pool=shuffled(ids).sort((a,b)=>priority(a)-priority(b)||(data.knowledge[a]?.at??0)-(data.knowledge[b]?.at??0));
 if(ids.every(id=>!data.knowledge[id]))return ids[0];
 return pool[0];
}
