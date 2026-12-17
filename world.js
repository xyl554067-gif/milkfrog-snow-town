"use strict";

const TILE = 16;
const COLS = 24;
const ROWS = 16;
const PEOPLE = {
  frog: { name: "奶蛙" },
  egg: { name: "奶蛋", skill: "钻矮洞" },
  little: { name: "小奶蛙", skill: "跳冰石" },
  rabbit: { name: "奶兔", skill: "听雪声" },
  girl: { name: "豆奶", skill: "修星灯" },
  dog: { name: "奶狗", skill: "追脚印" },
  cow: { name: "奶牛", skill: "推礼箱" },
  sheep: { name: "奶羊", skill: "织心愿挂绳" },
  hen: { name: "奶鸡", skill: "校钟声" }
};
const MAPS = {
  plaza: {
    name: "雪镇广场", exits: "西 · 姜饼屋　东 · 冰溪　南 · 工坊　北 · 松林",
    portals: [
      { x: 0, y: 8, to: "lodge", spawn: [22, 8], sign: "姜饼屋" },
      { x: 23, y: 8, to: "creek", spawn: [1, 8], sign: "结冰小溪" },
      { x: 14, y: 0, to: "woods", spawn: [14, 14], sign: "积雪松林" },
      { x: 11, y: 15, to: "post", spawn: [11, 1], sign: "邮局工坊" },
      { x: 23, y: 12, to: "market", spawn: [1, 12], sign: "元旦市集", after: "lit" }
    ],
    blocked: [[9, 3, 5, 2], [2, 2, 1, 2], [21, 2, 1, 3], [4, 12, 1, 2], [19, 12, 1, 2]],
    path: (x,y) => y === 8 || y === 9 || (x >= 13 && x <= 14 && y <= 9) || (x >= 10 && x <= 12 && y >= 6) || (x >= 12 && y === 12),
    objects: [
      { id:"tree", x:11, y:5, art:"tree", label:"查看圣诞树" },
      { id:"socket", x:15, y:6, art:"socket", label:"查看星灯盒" }
    ]
  },
  lodge: {
    name: "姜饼屋", exits: "东 · 雪镇广场",
    portals: [{ x:23, y:8, to:"plaza", spawn:[1,8], sign:"雪镇广场" }],
    blocked: [[3,2,7,4],[1,2,1,2],[16,1,1,3],[3,13,1,2],[21,12,1,2]],
    path: (x,y) => y === 8 || y === 9 || (x >= 6 && x <= 7 && y >= 6 && y <= 12) || (x >= 17 && x <= 18 && y >= 4 && y <= 9),
    objects:[
      { id:"cookie1", x:5, y:11, art:"cookie", label:"捡姜饼" },
      { id:"cookie2", x:18, y:4, art:"cookie", label:"捡姜饼" },
      { id:"egg", x:12, y:7, art:"egg", label:"和奶蛋说话" },
      { id:"tunnel", x:3, y:8, art:"tunnel", label:"查看送货矮洞" }
    ]
  },
  creek: {
    name:"结冰小溪", exits:"西 · 雪镇广场",
    portals:[{ x:0, y:8, to:"plaza", spawn:[22,8], sign:"雪镇广场" }],
    blocked:[[11,0,4,16],[3,1,1,3],[8,2,1,2],[3,13,1,2],[20,2,1,3],[20,12,1,2]],
    path:(x,y) => (y === 8 || y === 9) && (x <= 10 || x >= 15),
    objects:[
      { id:"scarf", x:6, y:11, art:"scarf", label:"捡格纹围巾" },
      { id:"little", x:7, y:6, art:"little", label:"和小奶蛙说话" },
      { id:"stones", x:10, y:8, art:"stones", label:"查看溪边冰石" }
    ]
  },
  woods: {
    name:"积雪松林", exits:"南 · 雪镇广场",
    portals:[{ x:14, y:15, to:"plaza", spawn:[14,1], sign:"雪镇广场" }],
    blocked:[[2,1,1,3],[7,1,1,3],[16,2,1,2],[21,2,1,3],[2,10,1,2],[22,11,1,2],[8,12,1,2]],
    path:(x,y) => (x >= 13 && x <= 15 && y >= 5) || ((y === 7 || y === 8) && x >= 3 && x <= 20),
    objects:[
      { id:"carrot", x:5, y:10, art:"carrot", label:"捡胡萝卜" },
      { id:"rabbit", x:16, y:7, art:"rabbit", label:"和奶兔说话" },
      { id:"westSnow", x:4, y:5, art:"drift", label:"查看左侧雪堆" },
      { id:"northSnow", x:11, y:4, art:"drift", label:"查看松林上方雪堆" },
      { id:"eastSnow", x:19, y:9, art:"drift", label:"查看松林右侧雪堆" }
    ]
  },
  post: {
    name:"邮局工坊", exits:"北 · 雪镇广场",
    portals:[{ x:11, y:0, to:"plaza", spawn:[11,14], sign:"雪镇广场" }],
    blocked:[[14,4,7,5],[3,3,1,3],[6,11,1,2],[21,11,1,2]],
    path:(x,y) => (x >= 10 && x <= 12) || (y === 9 && x >= 4 && x <= 20),
    objects:[
      { id:"plan", x:5, y:8, art:"plan", label:"拾起星灯图纸" },
      { id:"girl", x:13, y:9, art:"girl", label:"和豆奶说话" }
    ]
  },
  market: {
    name:"元旦市集", exits:"西下 · 雪镇广场　东 · 跨年钟楼",
    portals:[
      {x:0,y:12,to:"plaza",spawn:[22,12],sign:"雪镇广场"},
      {x:23,y:8,to:"tower",spawn:[1,8],sign:"跨年钟楼"}
    ],
    blocked:[[3,2,4,2],[10,2,4,2],[17,2,4,2],[2,14,1,1],[21,13,1,1]],
    path:(x,y)=>y===8||y===9||y===12&&x<=14||x===14&&y>=8&&y<=12,
    objects:[
      {id:"dog",x:5,y:5,art:"dog",label:"和奶狗说话"},
      {id:"scent1",x:8,y:5,art:"paw",label:"查看第一串脚印"},
      {id:"scent2",x:15,y:4,art:"paw",label:"查看第二串脚印"},
      {id:"scent3",x:18,y:10,art:"paw",label:"查看第三串脚印"},
      {id:"cow",x:8,y:11,art:"cow",label:"和奶牛说话"},
      {id:"warehouse",x:13,y:11,art:"crate",label:"整理礼箱"},
      {id:"sheep",x:17,y:13,art:"sheep",label:"和奶羊说话"},
      {id:"wishPost",x:19,y:13,art:"wish",label:"寄元旦心愿卡"}
    ]
  },
  tower: {
    name:"跨年钟楼", exits:"西 · 元旦市集",
    portals:[{x:0,y:8,to:"market",spawn:[22,8],sign:"元旦市集"}],
    blocked:[[10,2,5,4],[3,3,1,2],[20,3,1,2],[4,13,1,1],[19,13,1,1]],
    path:(x,y)=>y===8||y===9||x>=11&&x<=13&&y>=6,
    objects:[
      {id:"hen",x:9,y:9,art:"hen",label:"和奶鸡说话"},
      {id:"dial",x:12,y:6,art:"clock",label:"校准跨年钟"}
    ]
  }
};

const Art = (() => {
  const ink = "#35303d";
  const colors = { gold:"#f6c447", shade:"#d89433", cream:"#ffe39a", eye:"#7d9b4b", navy:"#23384b", red:"#ba4d58", pink:"#f2867d", snow:"#d9e6ef" };
  function box(c,x,y,w,h,color) {
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function rows(c,x,y,widths,color) {
    widths.forEach((width,index) => {
      if (width) box(c,x-Math.floor(width/2),y+index,width,1,color);
    });
  }
  function face(c,x,y,wide,green=true) {
    for (const side of [-1,1]) {
      const at=x+side*wide;
      box(c,at-2,y,4,4,green?colors.eye:"#fbeabd");
      box(c,at-1,y+1,2,2,green?"#25332a":"#352936");
      box(c,at-1,y,1,1,"#fcf0bd");
    }
    box(c,x-1,y+5,3,1,"#9a5a2e");
  }
  function hat(c,x,y,green=false) {
    box(c,x-5,y+3,11,3,green?"#458568":"#bb4857");
    box(c,x-4,y+1,8,3,green?"#548f6a":"#dc6770");
    box(c,x-1,y,7,2,green?"#548f6a":"#dc6770");
    box(c,x+5,y+1,3,3,"#fff0cc");
    box(c,x-6,y+5,13,2,"#fff0cc");
  }
  function scarf(c,x,y,width) {
    box(c,x-Math.floor(width/2),y,width,2,"#a84056");
    box(c,x+3,y+1,3,5,"#bd5264");
    box(c,x+4,y+4,1,2,"#eb7a78");
  }
  function person(c,id,x,y,step=0) {
    const bob=step%2;
    y-=bob;
    box(c,x-7,y-1+bob,15,2,"#32405345");
    const gold=colors.gold, shade=colors.shade, belly=colors.cream;
    if(id==="dog"){
      rows(c,x,y-15,[7,11,13,13,13,15,15,15,15,15,15,13,13,11],shade);
      rows(c,x-1,y-15,[5,9,11,11,11,13,13,13,13,13,11,11,9],gold);
      box(c,x-8,y-14,3,7,"#90633e"); box(c,x+6,y-14,3,7,"#90633e");
      box(c,x+7,y-4,4,2,shade); box(c,x+10,y-7,3,4,shade); box(c,x+9,y-8,3,2,gold);
      box(c,x-5,y-3,3,3,gold); box(c,x+3,y-3,3,3,shade);
      face(c,x,y-12,3);
      box(c,x-3,y-6,6,2,"#61423c"); box(c,x-2,y-5,4,1,"#8a463e");
      return;
    }
    if(id==="cow"){
      box(c,x-7,y-21,2,5,belly); box(c,x+6,y-21,2,5,belly);
      box(c,x-10,y-16,5,3,shade); box(c,x+6,y-16,5,3,shade);
      rows(c,x,y-18,[5,9,13,13,15,15,15,17,17,17,19,19,19,17,15,13],shade);
      rows(c,x-1,y-17,[5,9,11,11,13,13,13,15,15,15,17,17,15,13,11],gold);
      box(c,x-6,y-3,4,3,"#715445"); box(c,x+3,y-3,4,3,"#715445");
      face(c,x,y-14,4);
      box(c,x-5,y-10,11,4,belly); box(c,x-3,y-9,2,1,"#9a693d"); box(c,x+2,y-9,2,1,"#9a693d");
      box(c,x-1,y-5,3,2,"#ba4d58");
      return;
    }
    if(id==="sheep"){
      rows(c,x+3,y-14,[8,12,14,16,16,17,17,17,17,16,14,13],shade);
      rows(c,x+2,y-13,[8,11,13,14,15,15,15,15,14,12],gold);
      box(c,x-9,y-18,3,4,belly); box(c,x,y-18,3,4,belly);
      box(c,x-12,y-15,5,3,shade); box(c,x+1,y-15,5,3,shade);
      rows(c,x-4,y-16,[6,10,12,12,12,12,10,10,8],gold);
      face(c,x-4,y-13,3);
      box(c,x-7,y-6,4,5,gold); box(c,x,y-6,4,5,shade);
      box(c,x-8,y-3,5,3,"#98774c"); box(c,x,y-3,5,3,"#806248");
      return;
    }
    if(id==="hen"){
      box(c,x-10,y-13,3,10,shade); box(c,x-8,y-15,3,11,gold); box(c,x-7,y-11,3,9,"#e2a439");
      rows(c,x,y-17,[5,7,9,9,9,11,13,15,15,15,15,13,11,9],shade);
      rows(c,x,y-16,[5,7,7,7,9,11,13,13,13,13,11,9,7],gold);
      box(c,x-4,y-20,2,4,"#a83e4e"); box(c,x-1,y-22,2,6,"#c65558"); box(c,x+1,y-20,2,4,"#b84550");
      box(c,x+1,y-14,3,3,colors.eye); box(c,x+2,y-14,2,2,ink); box(c,x+5,y-11,4,2,"#c28037");
      box(c,x-3,y-4,3,4,"#b67538"); box(c,x+2,y-4,3,4,"#b67538");
      return;
    }
    if(id==="egg"){
      rows(c,x,y-17,[5,9,11,13,13,15,15,17,17,17,17,17,17,15,15,13,9],shade);
      rows(c,x-1,y-16,[5,9,11,11,13,13,15,15,15,15,15,15,13,11,7],gold);
      face(c,x,y-12,3);
      hat(c,x-1,y-23,true);
      return;
    }
    if(id==="little"){
      rows(c,x,y-16,[5,9,11,11,13,13,15,15,17,17,17,17,17,15,13],shade);
      rows(c,x-1,y-15,[5,9,9,11,11,13,13,15,15,15,15,13,11],gold);
      box(c,x-5,y-3,4,3,gold);box(c,x+2,y-3,4,3,shade);
      face(c,x,y-13,3);scarf(c,x,y-6,12);
      return;
    }
    if(id==="girl"){
      box(c,x-5,y-3,4,3,shade);box(c,x+2,y-3,4,3,shade);
      rows(c,x,y-11,[7,9,13,15,17,17,17,15,13,13],shade);
      rows(c,x,y-11,[5,7,11,13,15,15,15,13,11,11],gold);
      rows(c,x,y-8,[5,7,9,9,9,7],belly);
      box(c,x-8,y-5,2,3,"#766447");box(c,x+7,y-5,2,3,"#766447");
      rows(c,x-1,y-24,[7,11,13,15,15,15,15,15,15,15,15,15,14],"#49313a");
      rows(c,x+1,y-21,[4,8,10,12,12,12,12,11,9,5],gold);
      box(c,x+7,y-16,2,3,gold);
      box(c,x-6,y-22,7,2,"#644438");box(c,x-6,y-20,4,2,"#563943");
      box(c,x-7,y-19,2,8,"#49313a");
      face(c,x+1,y-17,3,false);
      box(c,x-4,y-19,3,1,"#614033");box(c,x+3,y-19,4,1,"#614033");
      box(c,x-4,y-10,8,2,"#ad4253");box(c,x+3,y-9,2,3,"#d16165");
      return;
    }
    if(id==="rabbit"){
      for(const side of [-1,1]){
        box(c,x+side*4-1,y-25,3,10,shade);
        box(c,x+side*4,y-24,2,7,"#ed9c66");
      }
      rows(c,x,y-17,[5,9,11,11,13,13,13,13,15,15,15,15,15,13,11],shade);
      rows(c,x,y-16,[5,7,9,9,11,11,11,11,13,13,13,13,11],gold);
      box(c,x-6,y-3,4,3,gold);box(c,x+3,y-3,4,3,gold);
      face(c,x,y-13,3);scarf(c,x,y-7,11);
      return;
    }
    rows(c,x,y-21,[5,9,11,13,13,13,15,15,17,17,19,19,19,19,19,17,17,15,13,11],shade);
    rows(c,x-1,y-20,[5,9,11,11,11,13,13,15,15,17,17,17,17,17,15,15,13,11,9],gold);
    rows(c,x,y-11,[5,7,9,11,11,11,9,7],belly);
    box(c,x-7,y-3,5,3,"#635143");box(c,x+3,y-3,5,3,"#635143");
    box(c,x-7,y-1,2,1,"#392f36");box(c,x+5,y-1,2,1,"#392f36");
    box(c,x-8,y-9,3,5,"#b87a32");box(c,x+6,y-9,3,5,"#b87a32");
    box(c,x-7,y-6,3,2,"#715638");box(c,x+5,y-6,3,2,"#715638");
    face(c,x,y-17,4);scarf(c,x,y-10,13);hat(c,x-1,y-27);
  }
  function object(c,id,x,y,t=0){
    if(PEOPLE[id]){person(c,id,x,y+4);return;}
    if(id==="paw"){box(c,x-4,y-4,8,5,"#51697f");box(c,x-6,y-8,3,3,"#51697f");box(c,x-1,y-9,3,3,"#51697f");box(c,x+4,y-8,3,3,"#51697f");return;}
    if(id==="crate"){present(c,x,y,"#a74c57");return;}
    if(id==="wish"){box(c,x-7,y-13,14,15,"#9e3f54");box(c,x-8,y-15,16,3,"#e08178");box(c,x-4,y-9,8,2,"#352b44");box(c,x-3,y-5,6,4,"#ffdda7");return;}
    if(id==="clock"){box(c,x-7,y-10,14,13,"#624862");box(c,x-5,y-9,10,9,t?"#ffdc8b":"#dbaf83");box(c,x,y-8,1,4,"#5b3a4e");box(c,x,y-5,3,1,"#5b3a4e");return;}
    if(id==="mallet"){box(c,x-2,y-7,3,13,"#9b7149");box(c,x-8,y-9,15,5,"#c68c56");box(c,x-7,y-9,3,5,"#ffda8a");return;}
    if(id==="cookie"){rows(c,x,y-7,[5,7,9,9,9,7,5],"#b97250");box(c,x-2,y-5,2,2,"#ffe6b4");box(c,x+1,y-3,2,2,"#694755");return;}
    if(id==="scarf"){box(c,x-7,y-5,13,4,colors.red);box(c,x+2,y-5,4,7,colors.red);box(c,x-6,y-5,2,4,colors.pink);box(c,x+3,y-1,3,2,"#ffd291");return;}
    if(id==="carrot"){rows(c,x,y-5,[9,9,7,5,3,1],"#e78b50");box(c,x-1,y-9,3,4,"#588d68");return;}
    if(id==="plan"){box(c,x-6,y-7,12,9,"#f8dfb5");box(c,x-4,y-5,7,1,"#a28d82");box(c,x-4,y-3,6,1,"#a28d82");box(c,x-2,y-1,6,1,"#be685a");return;}
    if(id==="tunnel"){box(c,x-10,y-13,21,15,"#ab786a");box(c,x-9,y-15,19,3,"#f2e2d2");rows(c,x,y-8,[6,10,12,12,12,12,12,12,12],"#422f3c");return;}
    if(id==="drift"){rows(c,x,y-5,[8,14,18,21,21,17],"#a8bed5");rows(c,x-1,y-6,[6,12,16,19],"#eef2ee");return;}
    if(id==="stones"){box(c,x-5,y-4,9,6,"#6e9cb6");box(c,x-4,y-6,8,3,"#d7ebec");return;}
    if(id==="bell"){rows(c,x,y-7,[4,6,8,8,8,10,12,12],"#ffc46b");box(c,x-2,y-7,3,6,"#ffe9a2");box(c,x-1,y+2,3,2,"#e99552");return;}
    if(id==="lights"){box(c,x-7,y-4,13,1,"#7a9c83");box(c,x-6,y-3,3,4,"#f19a71");box(c,x-1,y-3,3,4,"#edca6e");box(c,x+4,y-3,3,4,"#b4d3c2");return;}
    if(id==="star"){rows(c,x,y-8,[2,2,4,12,10,6,8,8,2],"#eeba68");rows(c,x,y-7,[1,3,3,10,6,4,3],"#ffed9d");return;}
    if(id==="socket"){box(c,x-7,y-9,14,12,"#594859");box(c,x-5,y-8,10,8,"#83777c");box(c,x-2,y-6,4,4,t?"#f9d179":"#b96062");}
  }
  function pine(c,x,y,size=1,lit=false,t=0) {
    const part=(dx,dy,w,h,color)=>box(c,x+dx*size,y+dy*size,w*size,h*size,color);
    part(-2,-8,4,11,"#765461");
    for(let tier=4;tier>=0;tier--){
      const width=2+tier*2;
      const dy=-30+tier*5;
      part(-width+1,dy,width*2-1,4,"#527c75");
      part(-width-2,dy+3,width*2+5,3,"#345f60");
      part(-width+1,dy+2,width+2,2,"#d6e5e4");
      part(-width+1,dy+4,width-1,1,"#9bbdc6");
      if(lit){
        for(let lamp=0;lamp<=tier;lamp++){
          const px=-width+2+lamp*4;
          part(px,dy+5,2,2,(Math.floor(t/180)+lamp+tier)%3?"#ffd988":"#f18b7c");
        }
      }
    }
  }
  function lamp(c,x,y){
    box(c,x-1,y-13,2,14,"#745b64");
    box(c,x-4,y-19,8,6,"#8c6561");
    box(c,x-3,y-18,6,5,"#f4c474");
    box(c,x-2,y-17,3,3,"#fff1ac");
    box(c,x-5,y-20,10,2,"#ac8880");
    box(c,x-5,y+1,10,2,"#8299ac");
  }
  function present(c,x,y,color){
    box(c,x-6,y-7,12,8,color);box(c,x-7,y-9,14,3,color);
    box(c,x-1,y-9,2,10,"#ffd88a");box(c,x-4,y-11,8,2,"#f2b86a");
  }
  function cabin(c,x,y,wide,post){
    box(c,x+5,y+31,wide-10,34,post?"#a06b68":"#ad7766");
    for(let i=34;i<64;i+=5)box(c,x+6,y+i,wide-12,1,"#835b62");
    for(let i=0;i<8;i++){
      const inset=31-i*4;
      box(c,x+inset,y+i*4,wide-inset*2,5,i%2?"#914755":"#a7585e");
      box(c,x+inset,y+i*4,7,2,"#e8edf0");
      box(c,x+wide-inset-7,y+i*4,7,2,"#d2e1e8");
    }
    box(c,x+2,y+30,wide-4,5,"#dce8ec");
    box(c,x+wide/2-8,y+43,16,22,"#694a58");
    box(c,x+wide/2-6,y+44,12,20,post?"#547884":"#976361");
    box(c,x+wide/2+3,y+54,2,2,"#ffd18a");
    for(const offset of [15,wide-27]){
      box(c,x+offset,y+42,12,13,"#ffc479");
      box(c,x+offset+5,y+42,2,13,"#835762");box(c,x+offset,y+47,12,2,"#835762");
    }
    for(let i=10;i<wide-7;i+=8)box(c,x+i,y+37+i%5,3,2,i%3?"#ffd789":"#ee8974");
    box(c,x+wide-22,y+8,8,13,"#805a67");
    box(c,x+wide-23,y+7,10,3,"#e8e9e8");
    box(c,x+wide/2-5,y+24,10,6,"#48856c");
    box(c,x+wide/2-3,y+25,6,2,"#b64b5d");
  }
  function bushes(c,x,y){
    box(c,x-6,y-3,13,4,"#8099ac");
    box(c,x-5,y-6,11,4,"#557f7a");
    box(c,x-3,y-7,7,2,"#f0f0e9");
    box(c,x+2,y-3,2,1,"#b8636d");
  }
  function fence(c,x,y){
    box(c,x,y-4,32,3,"#a47d7c");
    for(let at=0;at<=30;at+=10){
      box(c,x+at,y-8,3,12,"#956f73");
      box(c,x+at-1,y-9,5,2,"#dfebef");
    }
  }
  function snowman(c,x,y){
    rows(c,x,y-8,[7,11,13,13,13,13,11,7],"#e8edf0");
    rows(c,x,y-15,[5,7,9,9,9,7,5],"#eef4ed");
    box(c,x-3,y-16,7,2,"#876075");
    box(c,x-4,y-10,8,2,"#bf626e");
    box(c,x+1,y-12,4,1,"#e18d64");
    box(c,x-2,y-14,1,1,"#576279");
  }
  function lantern(c,x,y){
    box(c,x-1,y-16,2,6,"#a56572");
    rows(c,x,y-11,[8,10,12,14,14,14,14,12,10,8],"#a63e55");
    rows(c,x,y-10,[6,8,10,10,10,10,8,6],"#d76562");
    box(c,x-1,y-9,2,7,"#ffbf78");
    box(c,x-5,y-1,10,2,"#e2a766");box(c,x-1,y+1,2,4,"#b95053");
  }
  function awning(c,x,y){
    box(c,x+3,y+12,60,14,"#69495d");
    box(c,x,y+10,66,5,"#95727b");
    box(c,x+1,y-3,64,4,"#e4e6ed");
    for(let i=0;i<8;i++)box(c,x+i*8+1,y,8,10,i%2?"#ffe1b1":"#b83f54");
    lantern(c,x+5,y+20);lantern(c,x+60,y+20);
    present(c,x+30,y+12,"#b34c61");
  }
  function tower(c,x,y){
    box(c,x-30,y+17,60,76,"#7b687e");
    for(let i=20;i<89;i+=8)box(c,x-29,y+i,58,2,"#907889");
    for(let i=0;i<8;i++){
      box(c,x-i*4-3,y+i*3,7+i*8,4,i%2?"#7e405b":"#924860");
      box(c,x-i*4-2,y+i*3,5,2,"#eedce1");
    }
    rows(c,x,y+26,[10,16,20,22,24,26,26,28,28,28,28,28,28,28,28,28,26,26,24,22,20,16,10],"#45354e");
    rows(c,x,y+28,[10,16,20,22,24,24,24,24,24,24,24,24,24,22,20,16,10],"#f3c983");
    box(c,x-1,y+29,2,9,"#5b3a4e");box(c,x-1,y+36,8,2,"#5b3a4e");
    box(c,x-9,y+64,18,28,"#45354e");
    lantern(c,x-20,y+72);lantern(c,x+20,y+72);
  }
  function festival(c,map,t,celebrating){
    if(map==="plaza"){lantern(c,337,190);lantern(c,360,190);}
    if(map==="market"||map==="tower"){
      const y=map==="market"?111:117;
      for(let i=0;i<6;i++)lantern(c,26+i*66,y+(i%2)*5);
    }
    if(!celebrating) return;
    for(let i=0;i<4;i++){
      const phase=t?((t/950+i/4)%1):.55;
      const spread=7+phase*23;
      const x=45+i*96,y=40+(i%2)*24;
      const color=["#ffdb79","#f07b7a","#8be7c8","#ffb97c"][i];
      for(let j=0;j<12;j++){
        const angle=j*Math.PI/6;
        box(c,x+Math.cos(angle)*spread,y+Math.sin(angle)*spread,2,2,color);
      }
    }
  }
  const decorations={
    plaza:{ bushes:[[3,5],[5,4],[19,4],[20,6],[5,11],[18,12],[21,12],[3,14]], fences:[[1,6],[19,11]], snow:[4,10] },
    lodge:{ bushes:[[2,6],[10,5],[11,5],[13,3],[14,11],[20,11],[21,5],[5,14]], fences:[[8,6],[16,12],[1,10]], snow:[17,11] },
    creek:{ bushes:[[2,5],[6,5],[8,12],[9,13],[18,5],[17,11],[20,10],[2,14]], fences:[[4,4],[17,6]], snow:[4,10] },
    woods:{ bushes:[[3,4],[6,6],[6,12],[12,10],[19,5],[20,10],[19,13],[4,13]], fences:[[17,12]], snow:[10,10] },
    post:{ bushes:[[4,4],[8,5],[7,12],[15,12],[19,12],[20,3],[3,11],[7,3]], fences:[[5,6],[16,10]], snow:[8,10] },
    market:{ bushes:[[3,7],[10,6],[18,6],[22,5],[5,13]], fences:[[2,10],[16,12]], snow:[3,6] },
    tower:{ bushes:[[3,7],[7,3],[17,4],[21,5],[6,13]], fences:[[6,12],[15,12]], snow:[20,11] }
  };
  const schedules={
    plaza:[[2,3],[21,4],[4,13],[19,13],[22,14],[1,12]],
    lodge:[[1,3],[16,3],[3,14],[21,13],[22,2]],
    creek:[[3,3],[8,3],[3,14],[20,4],[20,13],[23,14]],
    woods:[[2,3],[7,3],[16,3],[21,4],[2,11],[22,12],[8,13],[22,6],[1,13]],
    post:[[3,5],[6,12],[21,12],[2,13],[22,2]],
    market:[[1,3],[22,3],[2,14],[21,13]],
    tower:[[3,4],[20,4],[4,13],[19,13],[22,2],[2,1]]
  };
  function ground(c,map){
    const world=MAPS[map];
    const palette=map==="woods"?["#aebed2","#b7c7d7","#b0c2d4"]:["#c3d4e1","#c7d7e3","#c0d2e0"];
    for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++){
      const seed=(x*51+y*71+x*y*15)%79;
      const px=x*TILE,py=y*TILE;
      const trail=world.path(x,y);
      box(c,px,py,TILE,TILE,trail?["#b1acb4","#bbb6bf","#b7b3bc"][seed%3]:palette[seed%3]);
      if(trail){
        box(c,px+seed%6,py+4,8,1,"#d0c8cb");
        box(c,px+7,py+10,7,1,"#9e9dab");
      } else {
        box(c,px+seed%13,py+seed%9,3,1,"#eef2f2");
        if(seed%3===0)box(c,px+2,py+11,5,1,"#a1b8cb");
      }
    }
    if(map==="creek"){
      box(c,176,0,64,256,"#638eaa");box(c,178,0,3,256,"#99bacd");box(c,235,0,4,256,"#93b6cb");
      for(let i=0;i<27;i++){box(c,181+(i*27)%46,i*9+2,9,1,i%2?"#8ab2c4":"#507c9b");}
      for(let i=0;i<3;i++){const x=179+i*19;const y=127+(i%2)*9;box(c,x,y,15,6,"#c8dfe4");box(c,x+2,y+6,12,3,"#8cb5c6");}
    }
    const decor=decorations[map];
    decor.bushes.forEach(([x,y])=>bushes(c,x*16+8,y*16+12));
    decor.fences.forEach(([x,y])=>fence(c,x*16,y*16+10));
    snowman(c,decor.snow[0]*16+8,decor.snow[1]*16+12);
    if(map==="lodge")cabin(c,45,27,112,false);
    if(map==="post")cabin(c,216,67,122,true);
    if(map==="market"){awning(c,49,36);awning(c,161,36);awning(c,273,36);}
    if(map==="tower")tower(c,200,6);
    schedules[map].forEach(([x,y],index)=>pine(c,x*16+8,y*16+11,index%3===0?1.14:1));
    const lamps=map==="plaza"?[[6,7],[17,7],[10,12],[15,2]]:map==="lodge"?[[10,7],[21,7]]:map==="creek"?[[2,7],[16,7]]:map==="woods"?[[14,5],[12,13]]:map==="post"?[[11,3],[20,9],[4,8]]:[];
    lamps.forEach(([x,y])=>lamp(c,x*16+8,y*16+9));
    if(map==="creek"){present(c,262,145,"#ad526c");present(c,277,150,"#68796f");}
    if(map==="post"){
      box(c,70,128,12,8,"#b55766");box(c,71,126,10,2,"#db8490");box(c,75,136,3,7,"#805d6c");
    }
  }
  function christmas(c,x,y,flags,t){
    box(c,x-26,y-3,53,8,"#99a9b9");
    pine(c,x,y,2.2,flags.has("lit"),t);
    present(c,x-20,y+3,"#b95365");present(c,x+21,y+4,"#9b685d");
    if(flags.has("bell")) object(c,"bell",x-12,y-24);
    if(flags.has("lights")) object(c,"lights",x+10,y-35);
    if(flags.has("star")) object(c,"star",x,y-68);
    if(flags.has("wishStamp")){
      box(c,x+12,y-28,1,5,"#ffdc8b");
      box(c,x+10,y-24,6,8,"#ae4959");
      box(c,x+11,y-22,4,1,"#ffe8ad");box(c,x+11,y-20,3,1,"#ffe8ad");
    }
    if(flags.has("lit")){
      for(let i=0;i<8;i++){
        const at=(i*47+Math.floor(t/260)*11)%77;
        box(c,x-39+at,y-11-(i*21)%67,2,2,i%2?"#fff4a9":"#f3bf85");
      }
    }
  }
  return { ground,person,object,christmas,festival,box };
})();
