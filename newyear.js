"use strict";

const newRecruits = ["dog","cow","sheep","hen"];
const newQuests = [
  {id:"trailBell", name:"跨年铃", art:"bell"},
  {id:"cargo", name:"钟锤", art:"mallet"},
  {id:"wishStamp", name:"元旦心愿", art:"wish"},
  {id:"newYear", name:"零点钟声", art:"clock"}
];
const tracks = ["scent1","scent2","scent3"];
const wishCards = [
  {id:"wishWarm",text:"愿羊年常有暖灯"},
  {id:"wishTogether",text:"愿喜欢的人常常相见"},
  {id:"wishBrave",text:"愿我敢去做想做的事"}
];
const festivalFlags = [...tracks.slice(0,2),...wishCards.map(card=>card.id),...newQuests.map(quest=>quest.id)];
const notes = [659.25,523.25,392];

function festivalObjectVisible(id) {
  const step=tracks.indexOf(id);
  if(step<0) return true;
  return flag.has("dog")&&!flag.has("trailBell")&&(
    step===0&&!flag.has("scent1")||
    step===1&&flag.has("scent1")&&!flag.has("scent2")||
    step===2&&flag.has("scent2")
  );
}

function updateFestival() {
  const open=flag.has("lit");
  $("festival-board").hidden=!open;
  $("chapter").textContent=flag.has("newYear")?"元旦 · 01.01":open?"跨年夜":"圣诞篇";
  if(!open) return;

  const progress=Number(flag.has("scent1"))+Number(flag.has("scent2"));
  const selectedWish=wishCards.find(card=>flag.has(card.id));
  const details=[
    flag.has("dog")?`跟着奶狗追脚印 ${progress} / 3`:"市集西侧，和奶狗见面",
    flag.has("cow")?"市集仓库，整理两箱礼物":"市集南侧，和奶牛见面",
    flag.has("sheep")?"去奶羊右边的心愿邮筒":"市集东南，找心愿摊的奶羊",
    "准备好跨年铃、钟锤与心愿卡，去钟楼"
  ];
  $("festival-count").textContent=`${newQuests.filter(quest=>flag.has(quest.id)).length} / ${newQuests.length}`;
  $("festival-route").textContent=flag.has("newYear")?"新年快乐！":scene==="plaza"?"广场右下方可前往元旦市集。":"市集东侧通往跨年钟楼。";
  $("festival-quests").replaceChildren(...newQuests.map(({id,name,art},index)=>{
    const complete=flag.has(id);
    const row=document.createElement("li");
    const copy=document.createElement("div");
    const heading=document.createElement("b");
    const detail=document.createElement("small");
    row.className=complete?"quest done":"quest";
    heading.textContent=complete?`✓ ${name}`:name;
    detail.textContent=complete?(id==="wishStamp"?selectedWish?.text??"心愿卡已寄出":"已完成"):details[index];
    copy.append(heading,detail);
    row.append(statusIcon(art),copy);
    return row;
  }));
}

function joinFestival(id,message) {
  earn(id,`${PEOPLE[id].name}已加入 · ${PEOPLE[id].skill}`);
  dialogue([[id,message]]);
}

function interactFestival(obj) {
  switch(obj.id){
    case "dog":
      joinFestival("dog","市集上有人把跨年铃落下了。我闻到姜饼味，先跟我看左边摊位旁那串脚印。");
      break;
    case "scent1":
      earn("scent1","找到脚印 1 / 3。下一串在市集北边、第二个摊位右侧。");
      break;
    case "scent2":
      earn("scent2","找到脚印 2 / 3。最后一串绕到了东边的雪地。");
      break;
    case "scent3":
      earn("trailBell","找到脚印 3 / 3，取回跨年铃。");
      dialogue([["dog","找到了！铃就藏在脚印尽头的雪窝里。"]]);
      break;
    case "cow":
      joinFestival("cow","钟锤被压在两箱礼物后面。来仓库帮我把礼箱推到各自的金色卸货位。");
      break;
    case "warehouse":
      if(flag.has("cargo")) dialogue([["cow","礼箱都归位了，钟锤可以带去钟楼。"]]);
      else if(flag.has("cow")) openCratePuzzle();
      else dialogue([["frog","两箱礼物挡住了仓库。先去找市集南边的奶牛。"]]);
      break;
    case "sheep":
      joinFestival("sheep","元旦先许个愿，给将来的羊年也留一句祝福。去右边的邮筒选张卡，我来织挂绳，把它挂回圣诞树。");
      break;
    case "wishPost":
      if(flag.has("sheep")) openWishPost();
      else dialogue([["frog","谁能帮我把心愿卡挂回树上？问问旁边伏在雪地里的奶羊吧。"]]);
      break;
    case "hen":
      joinFestival("hen","旧年的树顶星先亮，市集灯笼随后亮，最后才是新年钟声。等准备齐了，照这个顺序校钟。");
      break;
    case "dial":
      openClock();
      break;
  }
}

const crateLevel = [
  "########",
  "#      #",
  "# . $  #",
  "#   #. #",
  "#  $   #",
  "# @    #",
  "########"
];
const crateWidth=crateLevel[0].length;
const crateTiles=crateLevel.join("").split("");
const docks=crateTiles.flatMap((tile,index)=>tile==="."?[index]:[]);
const firstCrates=crateTiles.flatMap((tile,index)=>tile==="$"?[index]:[]);
const firstWorker=crateTiles.indexOf("@");
let crateState;
let crateHistory;

function resetCrates() {
  crateState={worker:firstWorker,boxes:[...firstCrates]};
  crateHistory=[];
}
resetCrates();

function crateStep(state,delta) {
  const next=state.worker+delta;
  if(crateTiles[next]===undefined||crateTiles[next]==="#") return null;
  const boxIndex=state.boxes.indexOf(next);
  if(boxIndex<0) return {worker:next,boxes:state.boxes};
  const destination=next+delta;
  if(crateTiles[destination]===undefined||crateTiles[destination]==="#"||state.boxes.includes(destination)) return null;
  const boxes=state.boxes.slice();
  boxes[boxIndex]=destination;
  return {worker:next,boxes};
}

function openCratePuzzle() {
  const moves={left:-1,right:1,up:-crateWidth,down:crateWidth};
  openDialog("奶牛的推礼箱",`<p>每次推一格，把两个礼箱推到金色卸货位。走错可以撤销。</p>
    <div class="crate-grid" id="crate-grid" role="img" aria-label="推礼箱棋盘"></div>
    <p id="crate-count" class="puzzle-status" role="status"></p>
    <div class="puzzle-buttons">
      <button data-push="left" aria-label="向左移动">◀</button><button data-push="up" aria-label="向上移动">▲</button>
      <button data-push="down" aria-label="向下移动">▼</button><button data-push="right" aria-label="向右移动">▶</button>
      <button id="undo-push">撤销</button><button id="reset-push">重排</button>
    </div>`);
  const control=new AbortController();
  $("dialog").addEventListener("close",()=>control.abort(),{once:true});
  function render() {
    const grid=$("crate-grid");
    grid.replaceChildren(...crateTiles.map((tile,index)=>{
      const cell=document.createElement("span");
      const box=crateState.boxes.includes(index);
      const worker=crateState.worker===index;
      cell.className=`crate-tile${tile==="#"?" wall":""}${docks.includes(index)?" dock":""}${box?" gift":""}${worker?" worker":""}`;
      if(worker) cell.textContent="●";
      else if(box) cell.textContent="✚";
      else if(docks.includes(index)) cell.textContent="◇";
      return cell;
    }));
    const count=crateState.boxes.filter(index=>docks.includes(index)).length;
    $("crate-count").textContent=`礼箱归位 ${count} / ${docks.length}`;
    $("undo-push").disabled=!crateHistory.length;
    if(count===docks.length){
      $("dialog").close();
      earn("cargo","两个礼箱已归位，拿到了钟锤。");
      dialogue([["cow","正好两个都归位！我找到钟锤了，带去钟楼就能用。"]]);
    }
  }
  function step(delta){
    const next=crateStep(crateState,delta);
    if(!next) return;
    crateHistory.push(crateState);
    crateState=next;
    render();
  }
  $("dialog").querySelectorAll("[data-push]").forEach(button=>button.addEventListener("click",()=>step(moves[button.dataset.push])));
  $("undo-push").addEventListener("click",()=>{crateState=crateHistory.pop()??crateState;render();});
  $("reset-push").addEventListener("click",()=>{resetCrates();render();});
  $("dialog").addEventListener("keydown",event=>{
    const direction=keyDirs[event.key.length===1?event.key.toLowerCase():event.key];
    if(!direction||!$("crate-grid")) return;
    event.preventDefault();
    step(moves[direction]);
  },{signal:control.signal});
  render();
}

function openWishPost() {
  const current=wishCards.find(card=>flag.has(card.id));
  if(flag.has("wishStamp")){
    dialogue([["sheep",`我把这张卡挂上圣诞树了。「${current?.text??"新年快乐"}」`]]);
    return;
  }
  openDialog("奶羊的元旦心愿卡",`<p>选一个想带进新一年的心愿。奶羊会把它挂到广场的圣诞树上。</p>
    <div class="wish-options">${wishCards.map(card=>`<button data-wish="${card.id}">${card.text}</button>`).join("")}</div>`);
  $("dialog").querySelectorAll("[data-wish]").forEach(button=>button.addEventListener("click",()=>{
    flag.add(button.dataset.wish);
    $("dialog").close();
    earn("wishStamp","心愿寄出。广场的圣诞树上多了一张元旦心愿卡。");
    dialogue([["sheep","挂绳织好啦。让这份从圣诞夜留下来的祝福，陪我们一起迎接元旦。"]]);
  }));
}

function openClock() {
  if(flag.has("newYear")){
    dialogue([["hen","元旦快乐！钟声已经响过，回广场能看到奶羊挂上的心愿卡。"]]);
    return;
  }
  if(!flag.has("hen")){
    dialogue([["frog","先问问钟楼西南边的奶鸡，看看钟声该怎样调。"]]);
    return;
  }
  const missing=newQuests.slice(0,-1).filter(item=>!flag.has(item.id));
  if(missing.length){
    dialogue([["hen",`还少${missing.map(item=>item.name).join("、")}。先去市集准备齐，再回来校钟。`]]);
    return;
  }
  const order=["star","lantern","bell"];
  let beat=0;
  openDialog("奶鸡的三声校钟",`<p>先点亮树顶星，再点市集灯笼，最后敲钟。</p>
    <p class="puzzle-status" id="beat-count" role="status">节拍 0 / 3</p>
    <div class="clock-options">
      <button data-beat="bell"><span aria-hidden="true">♬</span>跨年钟</button>
      <button data-beat="star"><span aria-hidden="true">✦</span>树顶星</button>
      <button data-beat="lantern"><span aria-hidden="true">▣</span>灯笼</button>
    </div>`);
  $("dialog").querySelectorAll("[data-beat]").forEach(button=>button.addEventListener("click",()=>{
    if(button.dataset.beat!==order[beat]){
      beat=0;
      $("beat-count").textContent="顺序对不上，从树顶星重来。";
      return;
    }
    chime([notes[beat]]);
    beat++;
    $("beat-count").textContent=`节拍 ${beat} / 3`;
    if(beat===order.length) countdown();
  }));
}

function countdown() {
  $("dialog-title").textContent="雪镇跨年倒数";
  $("dialog-content").innerHTML='<p class="countdown" id="countdown" role="status">3</p><p>圣诞树还亮着，和伙伴一起迎接 01.01。</p>';
  let remaining=3;
  const timer=setInterval(()=>{
    if(!$("countdown")){clearInterval(timer);return;}
    remaining--;
    if(remaining>0){
      $("countdown").textContent=remaining;
      chime([523.25]);
      return;
    }
    clearInterval(timer);
    $("dialog").close();
    earn("newYear","元旦快乐！雪镇的第一声新年钟响了。");
    chime([523.25,659.25,783.99,1046.5,1318.51]);
    dialogue([["hen","零点到了，元旦快乐！"],["sheep","圣诞树上的心愿卡也迎来了新一年。我们一起回广场看看吧。"]]);
  },850);
  $("dialog").addEventListener("close",()=>clearInterval(timer),{once:true});
}
