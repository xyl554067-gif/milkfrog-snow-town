"use strict";

const $ = id => document.getElementById(id);
const canvas = $("world");
const ctx = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const key = "snow-town-pixel-v1";
const backdrops = new Map();
const originalRecruits = ["egg", "little", "rabbit", "girl"];
const recruits = [...originalRecruits,...newRecruits];
const supplies = { cookie1:"姜饼", cookie2:"姜饼", scarf:"围巾", carrot:"胡萝卜", plan:"图纸" };
const collectables = Object.keys(supplies);
const gingerbread = ["cookie1", "cookie2"];
const questMarkers = {
  tree:"lit", tunnel:"bell", stones:"lights", socket:"socket",
  westSnow:"star", northSnow:"star", eastSnow:"star", warehouse:"cargo",
  wishPost:"wishStamp", dial:"newYear"
};
const questItems = [
  { id:"bell", name:"金铃", scene:"姜饼屋", partner:"egg", note:"请奶蛋钻进送货矮洞" },
  { id:"lights", name:"灯串", scene:"结冰小溪", partner:"little", note:"让小奶蛙跳过冰石" },
  { id:"star", name:"树顶星", scene:"积雪松林", partner:"rabbit", note:"请奶兔听辨雪堆" },
  { id:"socket", name:"星灯修复", scene:"邮局工坊", partner:"girl", note:"和豆奶回广场修星灯" }
];
const knownFlags = new Set([...collectables,...recruits,...questItems.map(item=>item.id),...festivalFlags,"heard","lit"]);
const dirs = { left:[-1,0], up:[0,-1], down:[0,1], right:[1,0] };
const keyDirs = { ArrowLeft:"left", a:"left", ArrowUp:"up", w:"up", ArrowDown:"down", s:"down", ArrowRight:"right", d:"right" };

let flag = new Set();
let scene = "plaza";
let pos = {x:11,y:10};
let active = false;
let sound = false;
let audio;
let route = [];
let pathTarget = null;
let trail = [];
let moving = null;
let storyQueue = [];
let effect = null;
let heldDir = null;
let heldPointer = null;
let feedbackUntil = 0;

function say(text) {
  $("feedback").textContent=text;
  feedbackUntil=performance.now()+3800;
}

function chime(notes) {
  if(!sound) return;
  try {
    audio ??= new AudioContext();
    audio.resume().catch(()=>{});
    notes.forEach((note,i)=>{
      const oscillator=audio.createOscillator();
      const volume=audio.createGain();
      const at=audio.currentTime+.09*i;
      oscillator.type="triangle";
      oscillator.frequency.value=note;
      volume.gain.setValueAtTime(.001,at);
      volume.gain.exponentialRampToValueAtTime(.08,at+.018);
      volume.gain.exponentialRampToValueAtTime(.001,at+.3);
      oscillator.connect(volume).connect(audio.destination);
      oscillator.start(at);
      oscillator.stop(at+.32);
    });
  } catch {
    // Play continues when audio is unavailable.
  }
}

function save() {
  try {
    localStorage.setItem(key,JSON.stringify({ flags:[...flag],scene,pos }));
  } catch {
    // Storage can be unavailable when opening a local file.
  }
}

function restore() {
  try {
    const data=JSON.parse(localStorage.getItem(key));
    if(!data||!Array.isArray(data.flags)) return;
    flag=new Set(data.flags.filter(item=>knownFlags.has(item)));
    if(Object.hasOwn(MAPS,data.scene)&&(!["market","tower"].includes(data.scene)||flag.has("lit"))){
      scene=data.scene;
      if(standable(data.pos)&&!portalAt(data.pos)) pos=data.pos;
      else pos=defaultPos(scene);
    }
    $("start").firstChild.textContent="继续冒险 ";
  } catch {
    // A malformed or unavailable save starts a fresh game.
  }
}

function defaultPos(id) {
  const spawn={plaza:[11,10],lodge:[22,8],creek:[1,8],woods:[14,14],post:[11,1],market:[1,12],tower:[1,8]};
  const [x,y]=spawn[id];
  return {x,y};
}

function statusIcon(id,person=false) {
  const icon=document.createElement("canvas");
  icon.width=26;icon.height=27;
  icon.setAttribute("aria-hidden","true");
  const pen=icon.getContext("2d");
  if(person)Art.person(pen,id,13,27);
  else Art.object(pen,id,13,14,id==="socket"&&flag.has("socket"));
  return icon;
}

function gingerbreadProgress() {
  const count=gingerbread.filter(id=>flag.has(id)).length;
  return `${count} / ${gingerbread.length}`;
}

function updatePanel() {
  $("location").textContent=MAPS[scene].name;
  $("exits").textContent=scene==="plaza"&&flag.has("lit")?"右下 · 元旦市集":MAPS[scene].exits;
  const complete=questItems.filter(item=>flag.has(item.id)).length;
  $("progress").textContent=`${complete} / 4`;
  const roster=flag.has("lit")?recruits:originalRecruits;
  $("party-count").textContent=`${roster.filter(id=>flag.has(id)).length} / ${roster.length}`;
  $("lead").textContent=flag.has("lit")?"星灯亮了。沿着广场右下方的灯笼，去元旦市集。":complete===4?"回到广场，与圣诞树互动。":"找到伙伴，帮他们解决眼前的小麻烦。";
  $("quests").replaceChildren(...questItems.map(item=>{
    const done=flag.has(item.id);
    const li=document.createElement("li");
    const copy=document.createElement("div");
    const name=document.createElement("b");
    const note=document.createElement("small");
    li.className=done?"quest done":"quest";
    name.textContent=(done?"✓ ":"")+item.name;
    note.textContent=done?"已完成":flag.has(item.partner)?item.note:item.scene;
    if(item.id==="bell"&&!flag.has("egg")) {
      note.textContent=`姜饼屋 · 姜饼 ${gingerbreadProgress()}`;
    }
    copy.append(name,note);
    li.append(statusIcon(item.id),copy);
    return li;
  }));
  $("party").replaceChildren(...roster.map(id=>{
    const has=flag.has(id);
    const li=document.createElement("li");
    const copy=document.createElement("div");
    const name=document.createElement("b");
    const skill=document.createElement("small");
    li.className=has?"member":"member locked";
    name.textContent=PEOPLE[id].name;
    skill.textContent=has?PEOPLE[id].skill:"待加入";
    copy.append(name,skill);
    li.append(statusIcon(id,true),copy);
    return li;
  }));
  $("pocket").replaceChildren(...collectables.filter(id=>flag.has(id)).map(id=>{
    const li=document.createElement("li");
    li.append(statusIcon(id.startsWith("cookie")?"cookie":id),supplies[id]);
    return li;
  }));
  updateFestival();
  updateInteract();
}

function visible(obj) {
  return festivalObjectVisible(obj.id)&&(!(collectables.includes(obj.id)||recruits.includes(obj.id))||!flag.has(obj.id));
}

function hasQuestMarker(obj) {
  if(!visible(obj)) return false;
  const completion=questMarkers[obj.id];
  if(completion&&flag.has(completion)) return false;
  return completion!=="star"||!flag.has("heard")||obj.id==="northSnow";
}

function same(a,b) {
  return a?.x===b?.x && a?.y===b?.y;
}

function distance(a,b) {
  return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
}

function portalAvailable(portal) {
  return !portal.after||flag.has(portal.after);
}

function portalAt(tile) {
  return MAPS[scene].portals.find(portal=>same(tile,portal)&&portalAvailable(portal));
}

function standable(tile) {
  if(!tile||!Number.isInteger(tile.x)||!Number.isInteger(tile.y)) return false;
  const {x,y}=tile;
  const map=MAPS[scene];
  if(x<0||x>=COLS||y<0||y>=ROWS) return false;
  if((x===0||x===COLS-1||y===0||y===ROWS-1)&&!portalAt(tile)) return false;
  if(map.blocked.some(([bx,by,w,h])=>x>=bx&&x<bx+w&&y>=by&&y<by+h)) return false;
  return !map.objects.some(obj=>same(obj,tile)&&visible(obj));
}

function closest() {
  return MAPS[scene].objects.find(obj=>visible(obj)&&distance(obj,pos)<=1) ?? null;
}

function updateInteract() {
  const object=closest();
  $("interact").disabled=!active||!object||storyQueue.length>0;
  $("interact").textContent=object?"互动 · E":"互动";
  $("interact").title=object?.label??"靠近带感叹号的角色或物件";
}

function findPath(goal,start) {
  const neighbors=[start];
  const previous=new Map([[start.y*COLS+start.x,null]]);
  for(let next=0;next<neighbors.length;next++){
    const tile=neighbors[next];
    if(goal(tile)){
      const steps=[];
      let end=tile;
      while(!same(start,end)){
        steps.unshift(end);
        end=previous.get(end.y*COLS+end.x);
      }
      return steps;
    }
    if(portalAt(tile)&&!same(tile,start)) continue;
    for(const [dx,dy] of Object.values(dirs)){
      const candidate={x:tile.x+dx,y:tile.y+dy};
      const id=candidate.y*COLS+candidate.x;
      if(!standable(candidate)||previous.has(id)) continue;
      previous.set(id,tile);
      neighbors.push(candidate);
    }
  }
  return null;
}

function switchMap(portal) {
  scene=portal.to;
  const [x,y]=portal.spawn;
  pos={x,y};
  trail=[];
  route=[];
  pathTarget=null;
  heldDir=null;
  effect=null;
  updatePanel();
  save();
  say(`来到${MAPS[scene].name}`);
}

function finishStep(tile) {
  trail.unshift(pos);
  trail.length=Math.min(trail.length,15);
  pos=tile;
  const portal=portalAt(tile);
  if(portal){
    switchMap(portal);
    return;
  }
  updateInteract();
}

function requestMove(direction) {
  if(!active||storyQueue.length||$("dialog").open) return;
  const [dx,dy]=dirs[direction];
  route=[];
  pathTarget=null;
  const next={x:pos.x+dx,y:pos.y+dy};
  if(!moving&&standable(next)) route=[next];
}

function dialogue(lines) {
  route=[];
  pathTarget=null;
  heldDir=null;
  storyQueue=[...lines];
  displayLine();
}

function displayLine() {
  const line=storyQueue[0];
  $("story").hidden=!line;
  if(line){
    const [id,text]=line;
    $("speaker").textContent=PEOPLE[id].name;
    $("speech").textContent=text;
    const portrait=$("portrait").getContext("2d");
    portrait.clearRect(0,0,26,27);
    Art.person(portrait,id,13,27);
    $("next").textContent=storyQueue.length===1?"收起":"继续";
    $("next").focus({preventScroll:true});
  } else {
    canvas.focus({preventScroll:true});
  }
  updateInteract();
}

function nextLine(){
  if(!storyQueue.length)return;
  storyQueue.shift();
  displayLine();
}

function earn(id,message) {
  flag.add(id);
  save();
  updatePanel();
  say(typeof message==="function"?message():message);
  if(id!=="lit"&&id!=="newYear")chime([587.33,739.99,880]);
}

function meet(id,needs,ask,thanks) {
  if(!needs.every(item=>flag.has(item))){
    dialogue([[id,ask]]);
    return;
  }
  earn(id,`${PEOPLE[id].name}已加入 · ${PEOPLE[id].skill}`);
  dialogue([[id,thanks]]);
}

function getSkill(id,actor,origin) {
  earn(id,`完成任务 · ${questItems.find(item=>item.id===id).name}`);
  effect={actor,origin,start:performance.now()};
}

function interact(obj) {
  if(!obj||!visible(obj)||!active||storyQueue.length||$("dialog").open) return;
  switch(obj.id){
    case "cookie1":case "cookie2":
      earn(obj.id,()=>`拾到姜饼 · ${gingerbreadProgress()}`);
      break;
    case "scarf":earn("scarf","拾到格纹围巾");break;
    case "carrot":earn("carrot","拾到胡萝卜");break;
    case "plan":earn("plan","拾到一张星灯图纸");break;
    case "egg":
      meet("egg",gingerbread,"邻居留给我的两块姜饼被风吹跑了。一块滚到了屋子左下方，一块飞过了路灯。","都找到了！我能钻进门廊左边的送货矮洞，金铃就卡在里面。");
      break;
    case "little":
      meet("little",["scarf"],"溪风把围巾吹掉了。你能去我身后的雪路看看吗？","这下暖和了。把我带到冰石旁，我能跳过小溪，把对岸的灯串带回来！");
      break;
    case "rabbit":
      meet("rabbit",["carrot"],"我蹲在松林里找一根胡萝卜。好像落在左下边的雪地上了。","谢谢！我能听见风吹过星星的声音。带我到任意一堆雪旁，先听听。");
      break;
    case "girl":
      meet("girl",["plan"],"我会修星灯，可图纸被吹到邮筒那边了。帮我找回来吧。","线路我认出来了！回广场看看树右边的星灯盒，有我在就能修好。");
      break;
    case "tunnel":
      if(flag.has("bell"))dialogue([["egg","小门里只剩饼干屑了。金铃已经找到。"]]);
      else if(!flag.has("egg"))dialogue([["frog","洞口太矮了。请姜饼屋旁的奶蛋来帮忙。"]]);
      else{
        getSkill("bell","egg",obj);
        dialogue([["egg","叮当！我从洞里把金铃滚出来了。"]]);
      }
      break;
    case "stones":
      if(flag.has("lights"))dialogue([["little","对岸的灯串已经带回来了。"]]);
      else if(!flag.has("little"))dialogue([["frog","冰石之间隔得太远。小奶蛙也许能跳过去。"]]);
      else{
        getSkill("lights","little",obj);
        dialogue([["little","一、二、三！灯串拿到了，幸亏围巾系紧了。"]]);
      }
      break;
    case "westSnow":case "northSnow":case "eastSnow":
      if(flag.has("star"))dialogue([["rabbit","树顶星已经在我们这里了。"]]);
      else if(!flag.has("rabbit"))dialogue([["frog","雪堆看着都差不多。去找听力很好的奶兔。"]]);
      else if(!flag.has("heard")){
        flag.add("heard");
        save();
        dialogue([["rabbit","听，松林上方那堆雪底下，正一下一下响着。往那里找！"]]);
      } else if(obj.id==="northSnow"){
        getSkill("star","rabbit",obj);
        dialogue([["rabbit","找到树顶星了！原来刚才是风在拨它的小尖角。"]]);
      } else dialogue([["rabbit","声音来自松林上方，试试看靠北的雪堆。"]]);
      break;
    case "socket":
      if(flag.has("socket"))dialogue([["girl","星灯盒已经修好。挂饰齐了就能回到树下开灯。"]]);
      else if(!flag.has("girl"))dialogue([["frog","星灯盒的接头松了。邮局工坊的豆奶会修。"]]);
      else{
        getSkill("socket","girl",obj);
        dialogue([["girl","听到咔哒一声了吗？星灯盒修好了。现在可以回树下试试。"]]);
      }
      break;
    case "tree":
      if(flag.has("wishStamp")){
        const wish=wishCards.find(card=>flag.has(card.id));
        const greeting=flag.has("newYear")?"这张卡从圣诞树上带进了新一年。":"卡片已经挂好了，等零点钟声把心愿带进新一年。";
        dialogue([["sheep",`${greeting}「${wish?.text??"新年快乐"}」`]]);
      }
      else if(flag.has("lit"))dialogue([["frog","星灯亮了。顺着广场右下角的灯笼去元旦市集吧，大家还在准备新年钟声。"]]);
      else if(questItems.every(item=>flag.has(item.id))){
        earn("lit","雪镇的星灯亮了！元旦市集开放。");
        chime([523.25,659.25,783.99,1046.5,1318.51]);
        dialogue([["girl","星灯稳稳亮着了。谢谢大家帮我把这场平安夜接回来。"],["frog","圣诞快乐！等一下，广场右下角的灯笼亮了。走，一起去元旦市集。"]]);
      } else dialogue([["frog","树上少了金铃、灯串和树顶星，星灯盒也坏了。沿着四条雪路，去请镇上的伙伴帮忙吧。"]]);
      break;
    default:
      interactFestival(obj);
  }
}

function marker(c,x,y,focused) {
  Art.box(c,x-3,y-5,7,8,focused?"#512f49":"#384664");
  Art.box(c,x,y-4,1,4,"#ffe18f");
  Art.box(c,x,y+1,1,1,"#ffe18f");
}
function portalMark(portal,t) {
  const cx=portal.x*TILE+8;
  const cy=portal.y*TILE+8;
  const vx=portal.x===0?-1:portal.x===COLS-1?1:0;
  const vy=portal.y===0?-1:portal.y===ROWS-1?1:0;
  const color=Math.floor(t/420)%2?"#ffe299":"#f8c77a";
  Art.box(ctx,cx-7,cy-7,15,15,"#384761");
  for(let row=0;row<5;row++){
    for(let col=-row;col<=row;col++){
      Art.box(ctx,cx+vx*(3-row)+vy*col,cy+vy*(3-row)+vx*col,1,1,color);
    }
  }
}

function animateActor(now) {
  if(!effect) return;
  const progress=(now-effect.start)/860;
  if(progress>1||reducedMotion.matches){effect=null;return;}
  const {actor,origin}=effect;
  const x=origin.x*TILE+8;
  const y=origin.y*TILE+14;
  if(actor==="little"){
    Art.person(ctx,actor,x+113*Math.sin(progress*Math.PI),y-9*Math.abs(Math.sin(progress*Math.PI*8)),Math.floor(progress*12));
  } else {
    Art.person(ctx,actor,x+16-12*Math.sin(progress*Math.PI),y);
    Art.box(ctx,x-3,y-10+Math.round(progress*4),3,3,"#ffe5a0");
  }
}

function draw(now) {
  const t=reducedMotion.matches?0:now;
  if(!backdrops.has(scene)){
    const background=document.createElement("canvas");
    background.width=canvas.width;
    background.height=canvas.height;
    Art.ground(background.getContext("2d"),scene);
    backdrops.set(scene,background);
  }
  ctx.drawImage(backdrops.get(scene),0,0);
  if(flag.has("lit")) Art.festival(ctx,scene,t,flag.has("newYear")&&["plaza","tower"].includes(scene));
  MAPS[scene].portals.filter(portalAvailable).forEach(portal=>portalMark(portal,t));
  const layers=[];
  const nearby=closest();
  for(const obj of MAPS[scene].objects){
    if(!visible(obj)) continue;
    const x=obj.x*TILE+8;
    const y=obj.y*TILE+11;
    layers.push({y,draw:()=> {
      if(obj.id==="tree")Art.christmas(ctx,x,y,flag,t);
      else Art.object(ctx,obj.art,x,y,obj.id==="socket"&&flag.has("socket")||obj.id==="dial"&&flag.has("newYear"));
    }});
  }
  if(scene==="creek"&&!flag.has("lights"))Art.object(ctx,"lights",260,136);
  const groupScene=scene==="plaza"&&(!active||flag.has("lit")&&distance(pos,{x:11,y:5})<=2);
  const groupPositions=active
    ? [{x:8.1,y:6.2},{x:13.1,y:6.2},{x:9.3,y:7.1},{x:12.3,y:7.1},{x:7.1,y:7.8},{x:14.3,y:7.8},{x:10.3,y:8.4},{x:13.2,y:8.6}]
    : [{x:16.5,y:9.5},{x:20.2,y:10.8},{x:18.6,y:8.8},{x:18.1,y:11.2}];
  recruits.filter(id=>!active&&groupScene&&originalRecruits.includes(id)||flag.has(id)).forEach((id,index)=>{
    if(effect?.actor===id)return;
    const tile=groupScene?groupPositions[index]:trail[(index+1)*2-1];
    if(tile&&!same(tile,pos)){
      const x=tile.x*TILE+8;
      const y=tile.y*TILE+15;
      layers.push({y,draw:()=>Art.person(ctx,id,x,y)});
    }
  });
  let x=pos.x;
  let y=pos.y;
  if(moving){
    const fraction=Math.min(1,(now-moving.start)/moving.duration);
    x+=(moving.tile.x-x)*fraction;
    y+=(moving.tile.y-y)*fraction;
  }
  if(!active&&scene==="plaza"){
    x=18.4;
    y=9.6;
  }
  layers.push({y:y*TILE+15,draw:()=>Art.person(ctx,"frog",x*TILE+8,y*TILE+15,moving?Math.floor(t/95):0)});
  layers.sort((a,b)=>a.y-b.y).forEach(layer=>layer.draw());
  animateActor(now);
  for(const obj of MAPS[scene].objects){
    if(!hasQuestMarker(obj)) continue;
    const x=obj.x*TILE+8;
    const y=obj.y*TILE+1;
    marker(ctx,x,y-(PEOPLE[obj.art]?17:obj.id==="tree"?26:1)+(Math.floor(t/480)%2),nearby===obj||obj.id==="northSnow"&&flag.has("heard")&&!flag.has("star"));
  }
  for(let i=0;i<26;i++){
    const px=(i*131+Math.floor(t/160)*(i%3+1))%384;
    const py=(i*83+Math.floor(t/130)*(i%2+1))%256;
    Art.box(ctx,px,py,i%5?1:2,1,i%3?"#fff9edaa":"#f9f5ed");
  }
}

function frame(now) {
  if(feedbackUntil&&now>=feedbackUntil){
    $("feedback").textContent="";
    feedbackUntil=0;
  }
  if(moving&&now-moving.start>=moving.duration){
    finishStep(moving.tile);
    moving=null;
  }
  if(active&&!storyQueue.length&&!$("dialog").open&&!moving){
    if(heldDir&&!route.length)requestMove(heldDir);
    if(route.length) moving={tile:route.shift(),start:now,duration:reducedMotion.matches?32:108};
    else if(pathTarget){
      const target=pathTarget;
      pathTarget=null;
      if(distance(target,pos)<=1)interact(target);
    }
  }
  draw(now);
  requestAnimationFrame(frame);
}

canvas.tabIndex=0;
canvas.addEventListener("click",event=>{
  if(!active||storyQueue.length||$("dialog").open) return;
  const rect=canvas.getBoundingClientRect();
  const px=(event.clientX-rect.left)/rect.width*canvas.width;
  const py=(event.clientY-rect.top)/rect.height*canvas.height;
  const tile={x:Math.floor(px/TILE),y:Math.floor(py/TILE)};
  const clicked=MAPS[scene].objects.find(obj=>visible(obj)&&same(obj,tile))
    ?? MAPS[scene].objects.find(obj=>visible(obj)&&PEOPLE[obj.art]&&tile.x===obj.x&&tile.y===obj.y-1)
    ?? MAPS[scene].objects.find(obj=>obj.id==="tree"&&tile.x>=10&&tile.x<=12&&tile.y>=2&&tile.y<5);
  const targetPath=findPath(clicked?candidate=>distance(candidate,clicked)===1:candidate=>same(candidate,tile),moving?.tile??pos);
  if(!targetPath){
    say("那儿走不过去，试试旁边的雪路。");
    return;
  }
  heldDir=null;
  pathTarget=clicked??null;
  route=targetPath;
});

$("interact").addEventListener("click",()=>{if(!moving)interact(closest());});
$("next").addEventListener("click",nextLine);

document.addEventListener("keydown",event=>{
  if(!active||$("dialog").open||event.ctrlKey||event.metaKey||event.altKey) return;
  const key=event.key.length===1?event.key.toLowerCase():event.key;
  if(key==="e"&&!event.repeat){
    event.preventDefault();
    if(storyQueue.length)nextLine();
    else if(!moving)interact(closest());
    return;
  }
  if(!keyDirs[key]||storyQueue.length) return;
  event.preventDefault();
  if(!event.repeat){
    heldDir=keyDirs[key];
    requestMove(heldDir);
  }
});
document.addEventListener("keyup",event=>{
  if(keyDirs[event.key.length===1?event.key.toLowerCase():event.key]===heldDir) heldDir=null;
});
window.addEventListener("blur",()=>{heldDir=null;heldPointer=null;});
for(const button of document.querySelectorAll("[data-dir]")){
  button.addEventListener("pointerdown",event=>{
    heldPointer=event.pointerId;
    heldDir=button.dataset.dir;
    button.setPointerCapture(event.pointerId);
    requestMove(heldDir);
  });
  const release=event=>{
    if(heldPointer===event.pointerId){heldDir=null;heldPointer=null;}
  };
  button.addEventListener("lostpointercapture",release);
  button.addEventListener("pointerup",release);
  button.addEventListener("pointercancel",release);
  button.addEventListener("click",event=>{if(!event.detail)requestMove(button.dataset.dir);});
}

$("start").addEventListener("click",()=>{
  active=true;
  $("intro").hidden=true;
  updatePanel();
  if(scene==="plaza"&&!flag.size) dialogue([["frog","平安夜的风吹散了树上的挂饰。先沿脚下的雪路逛逛吧。东西找回来，记得再去树下看看。"]]);
  else canvas.focus({preventScroll:true});
});
$("sound").addEventListener("click",()=>{
  sound=!sound;
  $("sound").setAttribute("aria-pressed",String(sound));
  $("sound").querySelector("span").textContent=sound?"音效开":"音效关";
  chime([659.25,880]);
});

function openDialog(title,body){
  heldDir=null;
  $("dialog-title").textContent=title;
  $("dialog-content").innerHTML=body;
  $("dialog").showModal();
}
$("help").addEventListener("click",()=>openDialog("雪镇怎么走",`<ol><li>点雪路移动，点角色或物件会走过去互动。也可以用方向键或 WASD，靠近后按 E。</li><li>踏上地图边缘亮着的箭头，进入另一片街区。手机也可以按住屏幕下方的方向键移动。</li><li>找回三件挂饰，修好星灯盒，回到广场和树互动。亮灯后，从广场右下角进入元旦市集。</li><li>在市集追脚印、推礼箱、寄心愿卡，最后去钟楼和伙伴一起倒数。</li></ol>`));
$("close").addEventListener("click",()=>$("dialog").close());
$("reset").addEventListener("click",()=>{
  openDialog("重新开始？",`<p>伙伴和挂饰会回到原来的位置，这一轮进度会清空。</p><button class="action" id="confirm-reset">重新开始游戏</button>`);
  $("confirm-reset").addEventListener("click",()=>{
    $("dialog").close();
    flag.clear();
    resetCrates();
    scene="plaza";
    pos=defaultPos(scene);
    route=[];
    trail=[];
    pathTarget=null;
    moving=null;
    effect=null;
    storyQueue=[];
    active=false;
    $("story").hidden=true;
    $("intro").hidden=false;
    $("start").firstChild.textContent="开始冒险 ";
    save();
    updatePanel();
    say("新一轮雪镇冒险准备好了");
    $("start").focus({preventScroll:true});
  });
});
restore();
updatePanel();
requestAnimationFrame(frame);
