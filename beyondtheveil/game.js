/* Beyond the Veil — single-player. Built on the earlier starter (hunt, rivals, feed, localStorage, energy clock). */
(function(){
"use strict";

// ---------- SETTINGS ----------
const MAX_ENERGY = 20;            // energy cap, as in Sara's mock-up
const ENERGY_REGEN_MS = 60*1000;  // +1 energy every 60 seconds
const HEALTH_REGEN_MS = 30*1000;  // +1 health every 30 seconds
const SAVE_KEY = "beyondTheVeil.play.v1";
const LOG_MAX = 60;

const LINEAGES = {
  vampire: { name:"Vampire", desc:"Swift and thirsty. Hunts bring more blood.", str:6, def:4, hp:100 },
  witch:   { name:"Witch",   desc:"Patient and wise. Gains more experience.",  str:5, def:5, hp:100 },
  demon:   { name:"Demon",   desc:"Fierce and feared. Strikes harder in a fight.", str:8, def:3, hp:95 },
  wolf:    { name:"Wolf",    desc:"Tough and relentless. Harder to wound.",     str:6, def:6, hp:110 },
};
const TITLES = ["The Newly Awakened","The Winterbound","The Nightwalker","The Crimson Shadow","The Silent Blade","The Veil Walker","The Grand Architect"];

const RIVALS = [
  { id:"fledgling", name:"Alley Fledgling",  title:"Barely turned",        power:7,  lvl:1, minLevel:1, blood:[12,22], gold:[6,12],  xp:12 },
  { id:"thief",     name:"Graveyard Thief",  title:"Robber of tombs",      power:12, lvl:2, minLevel:1, blood:[16,28], gold:[10,18], xp:16 },
  { id:"hunter",    name:"Mortal Hunter",    title:"Carries a stake",      power:18, lvl:3, minLevel:2, blood:[22,36], gold:[16,26], xp:22 },
  { id:"lucien",    name:"Lucien Varrow",    title:"Rival of the old blood", power:26, lvl:4, minLevel:3, blood:[30,46], gold:[24,36], xp:30 },
  { id:"morwen",    name:"Morwen the Pale",  title:"Witch of the marsh",   power:36, lvl:6, minLevel:4, blood:[40,60], gold:[34,50], xp:40 },
  { id:"draven",    name:"Draven Ashmoor",   title:"Knight of the Veil",   power:48, lvl:8, minLevel:6, blood:[55,80], gold:[48,70], xp:55 },
  { id:"sovereign", name:"The Veil Sovereign", title:"Keeper of the other side", power:64, lvl:10, minLevel:8, blood:[80,110], gold:[80,120], xp:80 },
  // Chapter 2: the deep dark
  { id:"gutter",   name:"The Gutter Prince",   title:"Lord of the gutters",        power:66,  lvl:15, minLevel:15, ch:2, blood:[70,100],  gold:[60,90],   xp:60 },
  { id:"widow",    name:"The Dock Widow",      title:"Keeper of the drowned",      power:82,  lvl:18, minLevel:17, ch:2, blood:[85,120],  gold:[75,110],  xp:70 },
  { id:"duchess",  name:"The Ashen Duchess",   title:"Of the Ashen Court",         power:94,  lvl:21, minLevel:20, ch:2, blood:[100,140], gold:[90,130],  xp:80 },
  { id:"cain",     name:"Brother Cain",        title:"The smiling knife",          power:106, lvl:24, minLevel:23, ch:2, blood:[115,160], gold:[105,150], xp:90 },
  { id:"marshal",  name:"The Pale Marshal",    title:"Warden of the lower court",  power:118, lvl:27, minLevel:26, ch:2, blood:[130,180], gold:[120,170], xp:100 },
  { id:"cinders",  name:"The Lady of Cinders", title:"Ash and appetite",           power:132, lvl:30, minLevel:29, ch:2, blood:[150,200], gold:[140,190], xp:115 },
  { id:"hollow",   name:"The Hollow King",     title:"Crown of the deep dark",     power:150, lvl:33, minLevel:32, ch:2, boss:true, blood:[220,300], gold:[250,350], xp:200 },
  // Chapter 3
  { id:"first",    name:"The First Hunger",    title:"Older than the Veil",        power:185, lvl:40, minLevel:38, ch:3, boss:true, blood:[300,400], gold:[350,500], xp:300 },
];
RIVALS.forEach(r => { if (!r.ch) r.ch = 1; });

const NPC_RANKS = [
  ["The First Hunger","Older than the Veil",260],
  ["The Hollow King","Crown of the deep dark",212],
  ["The Lady of Cinders","Ash and appetite",184],
  ["The Pale Marshal","Warden of the lower court",164],
  ["Brother Cain","The smiling knife",148],
  ["The Ashen Duchess","Of the Ashen Court",134],
  ["The Dock Widow","Keeper of the drowned",122],
  ["The Gutter Prince","Lord of the gutters",112],
  ["The Veil Sovereign","Keeper of the other side",96],
  ["Seraphine Nocturne","The Crimson Countess",88],
  ["Draven Ashmoor","Knight of the Veil",80],
  ["Lord Malachar","The Old Hunger",72],
  ["Morwen the Pale","Witch of the marsh",63],
  ["Isolde Crane","The Mourning Bride",55],
  ["Lucien Varrow","Rival of the old blood",47],
  ["Cassia Thorne","Blade of the coven",40],
  ["Mortal Hunter","Carries a stake",33],
  ["Brother Osric","Keeper of the crypt",27],
  ["Graveyard Thief","Robber of tombs",21],
  ["Rook","A shadow in the alleys",16],
  ["Alley Fledgling","Barely turned",11],
  ["The Nameless","Newly crossed",6],
];

const ITEMS = {
  vial:   { name:"Crimson Vial",    desc:"Restores 50 health.",            price:25 },
  elixir: { name:"Elixir of Night", desc:"Restores 10 energy.",            price:45 },
  blade:  { name:"Silvered Blade",  desc:"+3 Strength while carried.",     price:80,  gear:true },
  cloak:  { name:"Shadow Cloak",    desc:"+3 Defence while carried.",      price:80,  gear:true },
  fang:   { name:"Obsidian Fang",   desc:"+6 Strength while carried.",     price:240, gear:true, needs:"blade" },
  blood:  { name:"Blood of the Deep", desc:"Restores 120 health.",          price:90,  ch:2 },
  draught:{ name:"Veil Draught",    desc:"Restores 20 energy.",            price:140, ch:2 },
  bloodblade:{ name:"Bloodforged Blade", desc:"+12 Strength while carried.", price:900, gear:true, needs:"fang", ch:2 },
  nightmail:{ name:"Nightmail Coat", desc:"+8 Defence while carried.",     price:800, gear:true, needs:"cloak", ch:2 },
  crown:  { name:"Crown of Hollows", desc:"+8 Strength and +6 Defence.",   price:1800, gear:true, needs:"bloodblade", ch:2 },
};
const GEAR_STR = [["bloodblade", 12], ["fang", 6], ["blade", 3]];
const GEAR_DEF = [["nightmail", 8], ["cloak", 3]];

const QUESTS = [
  { id:"arrive",  title:"A place beyond the Veil",   desc:"Your arrival is verified. You belong here.", reward:null },
  { id:"reflect", title:"A reflection of your own",  desc:"Your identity has taken shape.", reward:null },
  { id:"hunt1",   title:"First blood",               desc:"Hunt in the streets once.", goal:p=>p.stats.hunts, need:1, reward:{gold:20,xp:10} },
  { id:"win1",    title:"Know your rivals",          desc:"Win a challenge against a rival.", goal:p=>p.wins, need:1, reward:{gold:30,xp:15} },
  { id:"feed1",   title:"The thirst",                desc:"Feed, or use a vial, to restore health.", goal:p=>p.stats.feeds, need:1, reward:{gold:15,blood:20} },
  { id:"train1",  title:"Sharpen the gift",          desc:"Train Strength or Defence once.", goal:p=>p.stats.trains, need:1, reward:{gold:25,xp:15} },
  { id:"lvl3",    title:"Beyond the awakening",      desc:"Reach level 3.", goal:p=>p.level, need:3, reward:{gold:60,item:"vial"} },
  { id:"hunt10",  title:"Master of the alleys",      desc:"Hunt 10 times.", goal:p=>p.stats.hunts, need:10, reward:{gold:80,xp:40} },
  { id:"win5",    title:"A name whispered in fear",  desc:"Win 5 challenges.", goal:p=>p.wins, need:5, reward:{gold:100,item:"elixir"} },
  { id:"buy1",    title:"A deal in the dark",        desc:"Buy something at the Veil Market.", goal:p=>p.stats.buys, need:1, reward:{blood:40,xp:20} },
  { id:"lvl5",    title:"The Hunger stirs",          desc:"Reach level 5.", goal:p=>p.level, need:5, reward:{gold:150,item:"blade"} },
  { id:"sov",     title:"Beyond the Veil",           desc:"Defeat the Veil Sovereign.", goal:p=>p.defeated.sovereign||0, need:1, reward:{gold:300,xp:150} },
];

const QUESTS2 = [
  { id:"c2open",    title:"The hunger wakes",        desc:"Chapter 1 is behind you. The deeper night opens.", reward:null },
  { id:"c2docks",   title:"The drowned docks",       desc:"Hunt the drowned docks once.", goal:p=>p.c2.docks, need:1, reward:{gold:120,xp:40} },
  { id:"c2win3",    title:"A stronger hunger",       desc:"Win 3 challenges against the deeper rivals.", goal:p=>p.c2.wins, need:3, reward:{gold:180,blood:80} },
  { id:"c2train",   title:"Temper the blade",        desc:"Train 6 times during Chapter 2.", goal:p=>p.c2.trains, need:6, reward:{gold:150,xp:60} },
  { id:"c2gear",    title:"Arms of the deep",        desc:"Buy a higher-tier piece of gear at the Market.", goal:p=>(p.items.bloodblade||0)+(p.items.nightmail||0)+(p.items.crown||0), need:1, reward:{gold:200,item:"blood"} },
  { id:"c2lvl18",   title:"Rising hunger",           desc:"Reach level 18.", goal:p=>p.level, need:18, reward:{gold:250,xp:80} },
  { id:"c2docks12", title:"Dockside terror",         desc:"Hunt the drowned docks 12 times.", goal:p=>p.c2.docks, need:12, reward:{gold:300,blood:150} },
  { id:"c2win10",   title:"Feared below",            desc:"Win 10 challenges against the deeper rivals.", goal:p=>p.c2.wins, need:10, reward:{gold:350,item:"draught"} },
  { id:"c2ruins",   title:"The cathedral ruins",     desc:"Hunt the cathedral ruins once.", goal:p=>p.c2.ruins, need:1, reward:{gold:280,xp:90} },
  { id:"c2duchess", title:"Break the Ashen Court",   desc:"Defeat the Ashen Duchess.", goal:p=>p.defeated.duchess||0, need:1, reward:{gold:400,xp:120} },
  { id:"c2lvl24",   title:"The long night",          desc:"Reach level 24.", goal:p=>p.level, need:24, reward:{gold:450,blood:200} },
  { id:"c2win20",   title:"Twenty victories below",  desc:"Win 20 challenges against the deeper rivals.", goal:p=>p.c2.wins, need:20, reward:{gold:500,xp:150} },
  { id:"c2lvl28",   title:"Deeper still",            desc:"Reach level 28.", goal:p=>p.level, need:28, reward:{gold:600,item:"blood"} },
  { id:"c2king",    title:"The Hollow King",         desc:"Defeat the Hollow King.", goal:p=>p.defeated.hollow||0, need:1, reward:{gold:1200,xp:300} },
];

const QUESTS3 = [
  { id:"c3open",   title:"The throne below",         desc:"The Hollow King has fallen. Something older stirs beneath.", reward:null },
  { id:"c3crypt",  title:"The sunken crypt",         desc:"Hunt the sunken crypt 5 times.", goal:p=>p.c2.crypt, need:5, reward:{gold:700,xp:200} },
  { id:"c3lvl34",  title:"Beyond the crown",         desc:"Reach level 34.", goal:p=>p.level, need:34, reward:{gold:800,item:"draught"} },
  { id:"c3win10",  title:"No mercy below",           desc:"Win 10 challenges against the deeper rivals.", goal:p=>p.c2.wins3, need:10, reward:{gold:900,blood:300} },
  { id:"c3lvl38",  title:"Where the old ones sleep", desc:"Reach level 38.", goal:p=>p.level, need:38, reward:{gold:1000,item:"blood"} },
  { id:"c3first",  title:"The First Hunger",         desc:"Defeat the First Hunger.", goal:p=>p.defeated.first||0, need:1, reward:{gold:2500,xp:600} },
];
const ALL_QUESTS = QUESTS.concat(QUESTS2, QUESTS3);

function chapter2Open(){ return !!(p && p.chapter2); }
function chapter3Open(){ return !!(p && p.chapter3); }
function chapterNow(){ return chapter3Open() ? 3 : chapter2Open() ? 2 : 1; }

function newPlayer(name, lineage, title){
  const L = LINEAGES[lineage] || LINEAGES.vampire;
  const now = Date.now();
  return {
    v:2, created:true, name: name || "Karlos", lineage: LINEAGES[lineage] ? lineage : "vampire", title: title || TITLES[0],
    level:1, xp:0, hp:L.hp, maxHp:L.hp, energy:MAX_ENERGY, blood:30, gold:15,
    str:L.str, def:L.def, strTrain:0, defTrain:0,
    wins:0, losses:0, defeated:{},
    items:{ vial:1, elixir:0, blade:0, cloak:0, fang:0, blood:0, draught:0, bloodblade:0, nightmail:0, crown:0 },
    claimed:{ arrive:true, reflect:true },
    stats:{ hunts:0, stalks:0, feeds:0, trains:0, buys:0 },
    lastEnergy: now, lastHealth: now,
    log: [], view:"sanctuary", night:"hunt",
    chapter2:false, chapter3:false, chapterTab:0,
    c2:{ docks:0, ruins:0, crypt:0, wins:0, wins3:0, trains:0 },
  };
}

function load(){
  try{
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if(!s || typeof s !== "object" || !s.created) return null;
    const base = newPlayer(s.name, s.lineage, s.title);
    // keep anything else the save holds, so nothing is lost on upgrade
    for (const k of Object.keys(s)) if (!(k in base)) base[k] = s[k];
    for (const k of ["level","xp","hp","maxHp","energy","blood","gold","str","def","wins","losses","lastEnergy","lastHealth"]){
      if (Number.isFinite(s[k])) base[k] = s[k];
    }
    for (const k of ["strTrain","defTrain"]) if (Number.isFinite(s[k])) base[k] = s[k];
    if (typeof s.name === "string" && s.name.trim()) base.name = s.name.slice(0,20);
    if (typeof s.title === "string") base.title = s.title;
    if (LINEAGES[s.lineage]) base.lineage = s.lineage;
    base.level = Math.max(1, Math.floor(base.level));
    base.maxHp = Math.max(1, base.maxHp);
    base.hp = Math.min(base.maxHp, Math.max(0, base.hp));
    base.energy = Math.min(MAX_ENERGY, Math.max(0, base.energy));
    for (const k of Object.keys(base.items)) if (s.items && Number.isFinite(s.items[k])) base.items[k] = Math.max(0, s.items[k]);
    if (s.items) for (const k of Object.keys(s.items)) if (!(k in base.items) && Number.isFinite(s.items[k])) base.items[k] = s.items[k];
    if (s.stats) for (const k of Object.keys(base.stats)) if (Number.isFinite(s.stats[k])) base.stats[k] = s.stats[k];
    if (s.stats) for (const k of Object.keys(s.stats)) if (!(k in base.stats)) base.stats[k] = s.stats[k];
    base.c2 = { docks:0, ruins:0, crypt:0, wins:0, wins3:0, trains:0 };
    if (s.c2 && typeof s.c2 === "object") for (const k of Object.keys(s.c2)) if (Number.isFinite(s.c2[k])) base.c2[k] = s.c2[k];
    base.chapter2 = s.chapter2 === true;
    base.chapter3 = s.chapter3 === true;
    base.chapterTab = [1,2,3].includes(s.chapterTab) ? s.chapterTab : 0;
    if (s.claimed && typeof s.claimed === "object") base.claimed = Object.assign({arrive:true,reflect:true}, s.claimed);
    if (s.defeated && typeof s.defeated === "object") base.defeated = s.defeated;
    if (Array.isArray(s.log)) base.log = s.log.filter(l => l && typeof l.text === "string").slice(0, LOG_MAX)
      .map(l => ({ text:l.text, cls:["win","loss","lvl"].includes(l.cls)?l.cls:"", t:Number.isFinite(l.t)?l.t:Date.now() }));
    if (["sanctuary","night","character","rankings"].includes(s.view)) base.view = s.view;
    if (["hunt","rivals","feed","market"].includes(s.night)) base.night = s.night;
    migrate(base, s);
    return base;
  }catch(e){ return null; }
}

// Upgrade older saves in place. Keeps every stat; only adds what the new chapters need.
function migrate(base, s){
  const oldV = Number.isFinite(s.v) ? s.v : 1;
  if (oldV < 2){
    try {
      if (!localStorage.getItem(SAVE_KEY + ".backup.v" + oldV)) localStorage.setItem(SAVE_KEY + ".backup.v" + oldV, JSON.stringify(s));
    } catch(e){}
  }
  const ch1Done = QUESTS.every(q => base.claimed[q.id]);
  const sov = base.defeated && base.defeated.sovereign;
  if (!base.chapter2 && (ch1Done || sov || base.level >= 15)){
    base.chapter2 = true;
    base.chapterTab = 2;
    base.log.unshift({ text:"Chapter 2: The Deep Dark is open. Stronger rivals, richer hunting grounds and a king below the Veil await.", cls:"lvl", t:Date.now() });
    base.log = base.log.slice(0, LOG_MAX);
  }
  if (base.chapter2 && !base.chapter3 && base.defeated && base.defeated.hollow) base.chapter3 = true;
  base.v = 2;
}

let p = load();
let saveOk = true;
function save(){
  if (!p) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(p)); saveOk = true; }
  catch(e){ saveOk = false; }
}

// ---------- THE CLOCK (catches up even while the page was closed) ----------
function regen(){
  if (!p) return;
  const now = Date.now();
  if (p.lastEnergy > now) p.lastEnergy = now;
  if (p.lastHealth > now) p.lastHealth = now;
  if (p.energy >= MAX_ENERGY) p.lastEnergy = now;
  else {
    const g = Math.floor((now - p.lastEnergy) / ENERGY_REGEN_MS);
    if (g > 0){
      p.energy = Math.min(MAX_ENERGY, p.energy + g);
      p.lastEnergy += g * ENERGY_REGEN_MS;
      if (p.energy >= MAX_ENERGY) p.lastEnergy = now;
    }
  }
  if (p.hp >= p.maxHp) p.lastHealth = now;
  else {
    const g = Math.floor((now - p.lastHealth) / HEALTH_REGEN_MS);
    if (g > 0){
      p.hp = Math.min(p.maxHp, p.hp + g);
      p.lastHealth += g * HEALTH_REGEN_MS;
      if (p.hp >= p.maxHp) p.lastHealth = now;
    }
  }
}

// ---------- HELPERS ----------
const $ = id => document.getElementById(id);
const rand = (a,b) => Math.floor(Math.random()*(b-a+1)) + a;
// Steeper than before: level 2 takes about a full bar of hunting, and past 15 each level is a long climb.
const xpNeed = lvl => lvl < 15 ? 80 + (lvl-1)*40 : 360 + (lvl-15)*28;
function attack(){
  let b = 0;
  for (const [k, v] of GEAR_STR) if (p.items[k]){ b = v; break; }
  if (p.items.crown) b += 8;
  return p.str + b;
}
function defence(){
  let b = p.items.nightmail ? 8 : p.items.cloak ? 3 : 0;
  if (p.items.crown) b += 6;
  return p.def + b;
}
function score(){ return attack() + defence() + p.level*2; }
function clean(s){ return String(s).replace(/[<>]/g, "").trim(); }

function say(text, cls){
  const d = new Date();
  p.log.unshift({ text, cls: cls || "", t: d.getTime() });
  p.log = p.log.slice(0, LOG_MAX);
}
function toast(msg){
  const t = $("toast");
  t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(toast._h); toast._h = setTimeout(() => t.classList.add("hidden"), 2400);
}
function fmt(ms){
  ms = Math.max(0, ms);
  const s = Math.ceil(ms/1000);
  const m = Math.floor(s/60), r = s%60;
  return String(m).padStart(2,"0") + ":" + String(r).padStart(2,"0");
}
function spend(cost){
  regen();
  if (p.energy < cost){ say("You are too drained. Your energy returns with time.", "loss"); toast("Not enough energy"); return false; }
  if (p.energy >= MAX_ENERGY) p.lastEnergy = Date.now();
  p.energy -= cost;
  return true;
}
function gainXp(n){
  if (p.lineage === "witch") n = Math.round(n * 1.15);
  p.xp += n;
  let ups = 0;
  while (p.xp >= xpNeed(p.level)){
    p.xp -= xpNeed(p.level);
    p.level++; ups++;
    p.maxHp += 12; p.str += 2; p.def += 1;
    p.hp = p.maxHp;
  }
  if (ups){
    say("The darkness strengthens. You are now level " + p.level + ". Health restored.", "lvl");
    checkChapters();
    toast("Level " + p.level + "!");
  }
  return n;
}

// ---------- ACTIONS ----------
function checkChapters(){
  if (!p) return;
  if (!p.chapter2 && (QUESTS.every(q => p.claimed[q.id]) || p.defeated.sovereign || p.level >= 15)){
    p.chapter2 = true;
    if (!p.chapterTab) p.chapterTab = 2;
    say("Chapter 2: The Deep Dark is open. Stronger rivals, richer hunting grounds and a king below the Veil await.", "lvl");
    toast("Chapter 2 unlocked");
  }
  if (p.chapter2 && !p.chapter3 && p.defeated.hollow){
    p.chapter3 = true;
    p.chapterTab = 3;
    say("Chapter 3: The Throne Below is open. Something older than the Veil is waiting.", "lvl");
    toast("Chapter 3 unlocked");
  }
}

// Deeper hunting grounds. Locked until Chapter 2 and the listed level.
const GROUNDS = {
  docks: { name:"the drowned docks", cost:5, minLevel:15, xp:26, blood:[60,95], gold:[40,70], risk:0.18, ch:2 },
  ruins: { name:"the cathedral ruins", cost:6, minLevel:22, xp:38, blood:[90,140], gold:[65,105], risk:0.22, ch:2 },
  crypt: { name:"the sunken crypt", cost:7, minLevel:32, xp:52, blood:[130,190], gold:[95,150], risk:0.25, ch:3 },
};
function groundOpen(g){ return (g.ch === 3 ? chapter3Open() : chapter2Open()); }
function huntGround(key){
  const g = GROUNDS[key];
  if (!g) return;
  if (!groundOpen(g)){ toast("This place opens with Chapter " + g.ch); return; }
  if (p.level < g.minLevel){ toast("Reach level " + g.minLevel + " to hunt " + g.name); return; }
  if (!spend(g.cost)) return render();
  p.stats.hunts++;
  p.c2[key]++;
  if (Math.random() < g.risk){
    const dmg = Math.max(4, rand(10, 22) + Math.floor(g.minLevel/2) - Math.floor(defence()/3));
    hurt(dmg);
    say("Hunting " + g.name + " goes wrong. Something in the dark strikes first: -" + dmg + " health.", "loss");
    checkChapters();
    return render();
  }
  let blood = rand(g.blood[0], g.blood[1]) + p.level*2;
  if (p.lineage === "vampire") blood = Math.round(blood * 1.25);
  const gold = rand(g.gold[0], g.gold[1]) + p.level;
  p.blood += blood; p.gold += gold;
  const xp = gainXp(g.xp);
  let extra = "";
  const r = Math.random();
  if (r < 0.10){ p.items.blood = (p.items.blood||0) + 1; extra = " You find Blood of the Deep."; }
  else if (r < 0.16){ p.items.draught = (p.items.draught||0) + 1; extra = " You find a Veil Draught."; }
  say("You hunt " + g.name + " and take what the deep dark hides. +" + blood + " blood, +" + gold + " gold, +" + xp + " XP." + extra, "win");
  checkChapters();
  render();
}

function hunt(){
  if (!spend(2)) return render();
  let blood = rand(10, 24) + p.level*2;
  if (p.lineage === "vampire") blood = Math.round(blood * 1.25);
  const gold = rand(4, 10) + p.level;
  p.blood += blood; p.gold += gold;
  const xp = gainXp(8);
  let extra = "";
  if (Math.random() < 0.10){ p.items.vial++; extra = " You find a Crimson Vial."; }
  p.stats.hunts++;
  say("You stalk the alleys and drain a wanderer. +" + blood + " blood, +" + gold + " gold, +" + xp + " XP." + extra, "win");
  render();
}
function stalk(){
  if (p.level < 2){ toast("Reach level 2 to stalk the old quarter"); return; }
  if (!spend(4)) return render();
  p.stats.stalks++; p.stats.hunts++;
  if (Math.random() < 0.15){
    const dmg = Math.max(3, rand(6, 14) - Math.floor(defence()/3));
    hurt(dmg);
    say("The old quarter bites back. A rival's trap catches you: -" + dmg + " health.", "loss");
    return render();
  }
  let blood = rand(26, 46) + p.level*3;
  if (p.lineage === "vampire") blood = Math.round(blood * 1.25);
  const gold = rand(12, 24) + p.level*2;
  p.blood += blood; p.gold += gold;
  const xp = gainXp(16);
  let extra = "";
  const r = Math.random();
  if (r < 0.12){ p.items.vial++; extra = " You find a Crimson Vial."; }
  else if (r < 0.18){ p.items.elixir++; extra = " You find an Elixir of Night."; }
  say("You stalk the old quarter and take richer prey. +" + blood + " blood, +" + gold + " gold, +" + xp + " XP." + extra, "win");
  render();
}
function hurt(dmg){
  if (p.hp >= p.maxHp) p.lastHealth = Date.now();
  p.hp = Math.max(0, p.hp - dmg);
  if (p.hp === 0){
    p.hp = Math.ceil(p.maxHp * 0.4);
    const lost = Math.floor(p.blood / 2);
    p.blood -= lost;
    say("You fall... and wake in the sanctuary, weakened" + (lost ? ", " + lost + " blood gone" : "") + ".", "loss");
  }
}
function rivalPower(r){ return r.power; }
function rivalLocked(r){
  if (r.ch === 2 && !chapter2Open()) return true;
  if (r.ch === 3 && !chapter3Open()) return true;
  return p.level < r.minLevel;
}
function rivalLockText(r){
  if (r.ch === 2 && !chapter2Open()) return " · opens with Chapter 2";
  if (r.ch === 3 && !chapter3Open()) return " · opens with Chapter 3";
  return " · unlocks at level " + r.minLevel;
}
function difficulty(r){
  if (rivalLocked(r)) return "locked";
  const ratio = (attack() + defence()*0.6) / rivalPower(r);
  if (ratio >= 1.25) return "easy";
  if (ratio >= 0.9) return "even";
  if (ratio >= 0.65) return "hard";
  return "deadly";
}
function fight(id){
  const r = RIVALS.find(x => x.id === id);
  if (!r) return;
  if (r.ch === 2 && !chapter2Open()){ toast("Finish Chapter 1 to face the deeper rivals"); return; }
  if (r.ch === 3 && !chapter3Open()){ toast("Defeat the Hollow King to face " + r.name); return; }
  if (p.level < r.minLevel){ toast("Reach level " + r.minLevel + " to challenge " + r.name); return; }
  if (p.hp <= Math.ceil(p.maxHp * 0.1)){ toast("You are too wounded to fight. Feed first."); say("You are too wounded to challenge anyone. Feed first.", "loss"); return render(); }
  if (!spend(5)) return render();
  const you = attack() + defence()*0.5 + rand(1, 10) + (p.lineage === "demon" ? 3 : 0);
  const them = rivalPower(r) + rand(1, 10);
  if (you >= them){
    const blood = rand(r.blood[0], r.blood[1]);
    const gold = rand(r.gold[0], r.gold[1]);
    p.blood += blood; p.gold += gold; p.wins++;
    p.defeated[r.id] = (p.defeated[r.id] || 0) + 1;
    if (r.ch >= 2) p.c2.wins++;
    if (r.ch >= 2 && chapter3Open()) p.c2.wins3++;
    const xp = gainXp(r.xp);
    say("You overpower " + r.name + " (" + Math.round(you) + " vs " + them + "). +" + blood + " blood, +" + gold + " gold, +" + xp + " XP.", "win");
  } else {
    let dmg = Math.max(4, Math.round(rand(8, 16) + r.power*0.3 - defence()*0.6));
    if (p.lineage === "wolf") dmg = Math.max(3, Math.round(dmg * 0.8));
    p.losses++;
    const lostGold = Math.min(p.gold, rand(0, 6));
    p.gold -= lostGold;
    say(r.name + " drives you back (" + Math.round(you) + " vs " + them + "). -" + dmg + " health" + (lostGold ? ", -" + lostGold + " gold" : "") + ".", "loss");
    hurt(dmg);
  }
  checkChapters();
  render();
}
function feed(all){
  regen();
  if (p.hp >= p.maxHp){ toast("You are already at full health"); return; }
  if (p.blood < 1){ toast("Not enough blood to feed"); say("Not enough blood to feed. Hunt for more.", "loss"); return render(); }
  let cost = 25, heal = 35;
  if (all){
    const missing = p.maxHp - p.hp;
    heal = Math.min(missing, Math.floor(p.blood * 35 / 25));
    if (heal < 1) heal = Math.min(missing, 1);
    cost = Math.min(p.blood, Math.ceil(heal * 25 / 35));
  } else {
    if (p.blood < 25){ toast("Feeding takes 25 blood"); say("Feeding takes 25 blood. Hunt for more, or drink deeply.", "loss"); return render(); }
    heal = Math.min(heal, p.maxHp - p.hp);
  }
  p.blood -= cost;
  p.hp = Math.min(p.maxHp, p.hp + heal);
  p.stats.feeds++;
  say("You feed and your wounds close. -" + cost + " blood, +" + heal + " health.", "win");
  render();
}
function useItem(k){
  regen();
  if (!p.items[k]) return;
  if (k === "vial"){
    if (p.hp >= p.maxHp){ toast("You are already at full health"); return; }
    p.items.vial--; const h = Math.min(50, p.maxHp - p.hp); p.hp += h; p.stats.feeds++;
    say("You drink a Crimson Vial. +" + h + " health.", "win");
  } else if (k === "blood"){
    if (p.hp >= p.maxHp){ toast("You are already at full health"); return; }
    p.items.blood--; const h = Math.min(120, p.maxHp - p.hp); p.hp += h; p.stats.feeds++;
    say("You drink Blood of the Deep. +" + h + " health.", "win");
  } else if (k === "draught"){
    if (p.energy >= MAX_ENERGY){ toast("Your energy is already full"); return; }
    p.items.draught--; const e = Math.min(20, MAX_ENERGY - p.energy); p.energy += e;
    if (p.energy >= MAX_ENERGY) p.lastEnergy = Date.now();
    say("You drink a Veil Draught. +" + e + " energy.", "win");
  } else if (k === "elixir"){
    if (p.energy >= MAX_ENERGY){ toast("Your energy is already full"); return; }
    p.items.elixir--; const e = Math.min(10, MAX_ENERGY - p.energy); p.energy += e;
    if (p.energy >= MAX_ENERGY) p.lastEnergy = Date.now();
    say("You drink an Elixir of Night. +" + e + " energy.", "win");
  }
  render();
}
function buy(k){
  const it = ITEMS[k];
  if (!it) return;
  if (it.gear && p.items[k]){ toast("You already carry this"); return; }
  if (it.ch === 2 && !chapter2Open()){ toast("This is sold from Chapter 2"); return; }
  if (it.needs && !p.items[it.needs]){ toast("Buy the " + ITEMS[it.needs].name + " first"); return; }
  if (p.gold < it.price){ toast("Not enough gold"); return; }
  p.gold -= it.price; p.items[k]++; p.stats.buys++;
  say("You buy " + it.name + " at the Veil Market for " + it.price + " gold.", "win");
  render();
}
function trainCost(kind){
  const n = kind === "str" ? p.strTrain : p.defTrain;
  return { energy:3, gold: 15 + n*10 };
}
function train(kind){
  const c = trainCost(kind);
  if (p.gold < c.gold){ toast("Training costs " + c.gold + " gold"); return; }
  if (!spend(c.energy)) return render();
  p.gold -= c.gold;
  if (kind === "str"){ p.str++; p.strTrain++; } else { p.def++; p.defTrain++; }
  p.stats.trains++;
  if (chapter2Open()) p.c2.trains++;
  const xp = gainXp(6);
  say("You train " + (kind === "str" ? "Strength" : "Defence") + " in the sanctuary. +1 " + (kind === "str" ? "Strength" : "Defence") + ", +" + xp + " XP.", "win");
  render();
}
function questDone(q){ return !q.goal || q.goal(p) >= q.need; }
function claim(id){
  const q = ALL_QUESTS.find(x => x.id === id);
  if (!q || p.claimed[id] || !questDone(q)) return;
  p.claimed[id] = true;
  const r = q.reward || {};
  const bits = [];
  if (r.gold){ p.gold += r.gold; bits.push("+" + r.gold + " gold"); }
  if (r.blood){ p.blood += r.blood; bits.push("+" + r.blood + " blood"); }
  if (r.item){ p.items[r.item]++; bits.push(ITEMS[r.item].name); }
  let xp = 0;
  if (r.xp) xp = gainXp(r.xp);
  if (xp) bits.push("+" + xp + " XP");
  say("Step complete: " + q.title + ". " + bits.join(", ") + ".", "win");
  toast("Reward claimed");
  checkChapters();
  render();
}

// ---------- RANKINGS ----------
function rankings(){
  const list = NPC_RANKS.map(n => ({ name:n[0], title:n[1], score:n[2], me:false }));
  list.push({ name:p.name, title:p.title, score:score(), me:true });
  list.sort((a,b) => b.score - a.score || (a.me ? 1 : -1));
  return list;
}
function myRank(){ return rankings().findIndex(x => x.me) + 1; }

// ---------- PORTRAITS (painted; the old drawn portrait is kept as a fallback) ----------
function portraitImg(lineage){
  return '<img class="portimg" src="assets/portrait-' + lineage + '.webp" alt="' + (LINEAGES[lineage] ? LINEAGES[lineage].name : "") + ' portrait" decoding="async">';
}
function portraitSVG(lineage){
  const pal = {
    vampire:{ a:"#4a1622", b:"#100809", eye:"#e8354f", hair:"#0c0809", coat:"#140a0d" },
    witch:  { a:"#35203f", b:"#0e0910", eye:"#b98cff", hair:"#140c16", coat:"#120c15" },
    demon:  { a:"#4a1712", b:"#100707", eye:"#ff8a2a", hair:"#0c0606", coat:"#170a0a" },
    wolf:   { a:"#232a3a", b:"#090a0e", eye:"#e8cc6a", hair:"#1c1c22", coat:"#0e1016" },
  }[lineage] || {};
  const id = lineage;
  const horns = lineage === "demon" ? '<path d="M72 66 Q56 36 42 28 Q62 46 64 76Z" fill="#241010" stroke="#4a2220"/><path d="M128 66 Q144 36 158 28 Q138 46 136 76Z" fill="#241010" stroke="#4a2220"/>' : "";
  const ears = lineage === "wolf" ? '<path d="M70 70 L58 24 L94 52Z" fill="#26262e"/><path d="M130 70 L142 24 L106 52Z" fill="#26262e"/>' : "";
  const hairBack = '<path d="M56 120 Q50 34 100 28 Q150 34 144 120 L152 210 L48 210Z" fill="' + pal.hair + '"/>';
  const fringe = lineage === "witch"
    ? '<path d="M60 112 Q58 40 100 36 Q142 40 140 112 Q136 78 124 66 Q112 84 100 60 Q88 84 76 66 Q64 78 60 112Z" fill="' + pal.hair + '"/>'
    : '<path d="M62 104 Q60 40 100 36 Q140 40 138 104 Q134 72 118 64 Q104 76 84 70 Q68 76 62 104Z" fill="' + pal.hair + '"/>';
  const fangs = lineage === "vampire" ? '<path d="M93.5 128.5 l1.6 4.5 l1.6 -4.5 M103.5 128.5 l1.6 4.5 l1.6 -4.5" fill="#fff" opacity=".9"/>' : "";
  return '<svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs>' +
      '<radialGradient id="pg' + id + '" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="' + pal.a + '"/><stop offset="1" stop-color="' + pal.b + '"/></radialGradient>' +
      '<linearGradient id="sk' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6c9ba"/><stop offset="1" stop-color="#b8907f"/></linearGradient>' +
      '<linearGradient id="ct' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + pal.coat + '"/><stop offset="1" stop-color="#050304"/></linearGradient>' +
      '<linearGradient id="fd' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#1c1318" stop-opacity="0"/><stop offset="1" stop-color="#1c1318" stop-opacity=".9"/></linearGradient>' +
    '</defs>' +
    '<rect width="200" height="240" fill="url(#pg' + id + ')"/>' +
    '<circle cx="100" cy="84" r="64" fill="none" stroke="#c9a36a" stroke-opacity=".14"/>' +
    hairBack + horns + ears +
    '<path d="M85 132 L85 162 Q100 174 115 162 L115 132Z" fill="#a8806f"/>' +
    '<path d="M67 94 Q67 54 100 52 Q133 54 133 94 Q133 124 116 139 Q100 149 84 139 Q67 124 67 94Z" fill="#dcb9a8"/>' +
    '<path d="M67 100 Q61 97 63 110 Q65 118 70 116Z M133 100 Q139 97 137 110 Q135 118 130 116Z" fill="#b8907f"/>' +
    fringe +
    '<path d="M77 88 Q85 84 93 87" stroke="#3a2426" stroke-width="2" fill="none"/><path d="M107 87 Q115 84 123 88" stroke="#3a2426" stroke-width="2" fill="none"/>' +
    '<path d="M79 95 Q86 90 93 95 Q86 99 79 95Z" fill="#f4e8e2"/><path d="M107 95 Q114 90 121 95 Q114 99 107 95Z" fill="#f4e8e2"/>' +
    '<circle cx="86" cy="95" r="3" fill="' + pal.eye + '"/><circle cx="114" cy="95" r="3" fill="' + pal.eye + '"/>' +
    '<circle cx="86.8" cy="94" r="1" fill="#fff" opacity=".8"/><circle cx="114.8" cy="94" r="1" fill="#fff" opacity=".8"/>' +
    '<path d="M100 101 L97.5 113 Q100 115.5 102.5 113" stroke="#8a6058" stroke-width="1.2" fill="none"/>' +
    '<path d="M90 127 Q100 123.5 110 127 Q100 132.5 90 127Z" fill="#7e2c3a"/>' + fangs +
    '<path d="M22 240 C26 198 52 174 84 166 L100 198 L116 166 C148 174 174 198 178 240Z" fill="' + pal.coat + '"/>' +
    '<path d="M84 166 L68 150 L58 178 L100 198Z" fill="#221218" stroke="#6b5336" stroke-opacity=".55"/>' +
    '<path d="M116 166 L132 150 L142 178 L100 198Z" fill="#221218" stroke="#6b5336" stroke-opacity=".55"/>' +
    '<rect width="200" height="240" fill="url(#fd' + id + ')"/>' +
    '</svg>';
}

// ---------- RENDER ----------
let selectedLineage = "vampire";
function showView(v){
  p.view = v;
  ["sanctuary","night","character","rankings"].forEach(x => $("view-" + x).classList.toggle("hidden", x !== v));
  document.querySelectorAll(".navbtn[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === v));
  save();
  window.scrollTo({ top: 0 });
}
function showNight(n){
  p.night = n;
  ["hunt","rivals","feed","market"].forEach(x => $("night-" + x).classList.toggle("hidden", x !== n));
  document.querySelectorAll(".subtab").forEach(b => b.classList.toggle("active", b.dataset.night === n));
  save();
}

function renderLog(el){
  const sig = JSON.stringify(p.log);
  if (el.dataset.sig === sig) return;
  el.replaceChildren();
  if (!p.log.length){ const e = document.createElement("p"); e.textContent = "Nothing yet. The night is waiting."; el.appendChild(e); }
  p.log.forEach(l => {
    const e = document.createElement("p");
    e.className = l.cls;
    const t = document.createElement("span");
    t.className = "t";
    const d = new Date(l.t);
    t.textContent = String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0");
    e.appendChild(t);
    e.appendChild(document.createTextNode(l.text));
    el.appendChild(e);
  });
  el.dataset.sig = sig;
}

function tabChapter(){
  const t = p.chapterTab || chapterNow();
  return t;
}
function renderChapterTabs(){
  const box = $("chapters");
  const cur = tabChapter();
  const sig = JSON.stringify([cur, p.chapter2, p.chapter3]);
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.replaceChildren();
  [[1,"Chapter 1", true],[2,"Chapter 2", chapter2Open()],[3,"Chapter 3", true]].forEach(([n, label, open]) => {
    const b = document.createElement("button");
    b.className = "chaptab" + (n === cur ? " sel" : "") + (open ? "" : " locked");
    b.dataset.chap = n;
    b.textContent = label + (open ? "" : " 🔒");
    box.appendChild(b);
  });
}
function renderSteps(){
  renderChapterTabs();
  const ul = $("steps");
  const tab = tabChapter();
  const list = tab === 3 ? QUESTS3 : tab === 2 ? QUESTS2 : QUESTS;
  const locked = (tab === 2 && !chapter2Open()) || (tab === 3 && !chapter3Open());
  $("stepsEyebrow").textContent = tab === 3 ? "THE THRONE BELOW" : tab === 2 ? "THE DEEP DARK" : "THE FIRST STEPS";
  $("stepsTitle").textContent = tab === 3 ? "Chapter 3" : tab === 2 ? "Chapter 2" : "Your awakening";
  const note = $("chapterNote");
  if (locked){
    note.classList.remove("hidden");
    note.textContent = tab === 2
      ? "Chapter 2 opens when Chapter 1 is complete: finish all of its steps, defeat the Veil Sovereign, or reach level 15."
      : chapter2Open()
        ? "Something older than the Hollow King stirs beneath the Veil. Defeat the Hollow King at the end of Chapter 2 to open Chapter 3."
        : "Chapter 3 lies beyond Chapter 2. Finish Chapter 1, then the Deep Dark, to reach it.";
  } else note.classList.add("hidden");
  ul.classList.toggle("hidden", locked);
  const sig = JSON.stringify([tab, locked, p.claimed, p.stats, p.c2, p.wins, p.level, p.lineage, p.defeated, p.items]);
  if (ul.dataset.sig === sig) return;
  ul.dataset.sig = sig;
  ul.replaceChildren();
  let done = 0;
  list.forEach(q => {
    const complete = questDone(q);
    const claimed = !!p.claimed[q.id];
    if (claimed) done++;
    const li = document.createElement("li");
    li.className = "step" + (claimed ? " done" : "");
    const box = document.createElement("span");
    box.className = "box";
    box.textContent = claimed ? "✓" : complete ? "✦" : "";
    const txt = document.createElement("div");
    txt.className = "stxt";
    const b = document.createElement("b"); b.textContent = q.title;
    const s = document.createElement("small");
    s.textContent = q.id === "reflect" ? LINEAGES[p.lineage].name + " · Your identity has taken shape." : q.desc;
    txt.append(b, document.createElement("br"), s);
    if (q.goal && !claimed){
      const pr = document.createElement("div");
      pr.className = "prog";
      pr.textContent = Math.min(q.need, q.goal(p)) + " / " + q.need;
      txt.appendChild(pr);
    }
    if (q.reward && !claimed){
      const rw = document.createElement("div");
      rw.className = "reward";
      const r = q.reward, bits = [];
      if (r.gold) bits.push(r.gold + " gold");
      if (r.blood) bits.push(r.blood + " blood");
      if (r.xp) bits.push(r.xp + " XP");
      if (r.item) bits.push(ITEMS[r.item].name);
      rw.textContent = "Reward: " + bits.join(", ");
      txt.appendChild(rw);
    }
    if (complete && !claimed){
      const btn = document.createElement("button");
      btn.className = "btn btn-gold";
      btn.textContent = "Claim reward";
      btn.dataset.claim = q.id;
      txt.appendChild(btn);
    }
    li.append(box, txt);
    ul.appendChild(li);
  });
  $("stepsCount").textContent = locked ? "LOCKED" : done + " / " + list.length + " COMPLETE";
}

function renderRivals(){
  const box = $("rivals");
  const sig = JSON.stringify([p.level, attack(), defence(), p.energy < 5, p.defeated, p.chapter2, p.chapter3]);
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.replaceChildren();
  let lastCh = 0;
  const heads = { 1:"CHAPTER 1 · THE AWAKENING", 2:"CHAPTER 2 · THE DEEP DARK", 3:"CHAPTER 3 · THE THRONE BELOW" };
  RIVALS.forEach(r => {
    if (r.ch !== lastCh){
      lastCh = r.ch;
      const hd = document.createElement("p");
      hd.className = "eyebrow grouphead";
      hd.textContent = heads[r.ch];
      box.appendChild(hd);
    }
    const d = difficulty(r);
    const row = document.createElement("div");
    row.className = "rival" + (d === "locked" ? " locked" : "");
    const left = document.createElement("div");
    const h = document.createElement("h4");
    h.textContent = r.name;
    if (d !== "locked"){
      const tag = document.createElement("span");
      tag.className = "diff d-" + d;
      tag.textContent = d.toUpperCase();
      h.appendChild(tag);
    }
    const m = document.createElement("div");
    m.className = "meta";
    const beaten = p.defeated[r.id] ? " · beaten " + p.defeated[r.id] + "×" : "";
    m.textContent = r.title + " · power " + r.power + (d === "locked" ? rivalLockText(r) : "") + beaten;
    left.append(h, m);
    const btn = document.createElement("button");
    btn.className = "btn btn-red";
    btn.dataset.fight = r.id;
    btn.textContent = d === "locked" ? "Locked" : "Challenge";
    btn.disabled = d === "locked" || p.energy < 5;
    row.append(left, btn);
    box.appendChild(row);
  });
}

function itemRow(k, mode){
  const it = ITEMS[k];
  const row = document.createElement("div");
  row.className = "item";
  const left = document.createElement("div");
  const h = document.createElement("h4"); h.textContent = it.name;
  const m = document.createElement("div"); m.className = "meta";
  const owned = p.items[k] || 0;
  m.textContent = it.desc + (it.gear ? (owned ? " · carried" : "") : " · owned " + owned);
  left.append(h, m);
  const btn = document.createElement("button");
  btn.className = "btn";
  if (mode === "buy"){
    btn.dataset.buy = k;
    btn.textContent = it.gear && owned ? "Owned" : it.price + " gold";
    btn.disabled = (it.gear && owned) || p.gold < it.price || (it.needs && !p.items[it.needs]) || (it.ch === 2 && !chapter2Open());
  } else {
    btn.dataset.use = k;
    btn.textContent = "Use";
    btn.disabled = !owned;
  }
  row.append(left, btn);
  return row;
}
function renderShop(){
  const mk = $("market");
  const sig = JSON.stringify([p.gold, p.items]);
  if (mk.dataset.sig === sig) return;
  mk.dataset.sig = sig;
  mk.replaceChildren();
  let head2 = false;
  Object.keys(ITEMS).forEach(k => {
    if (ITEMS[k].ch === 2 && !head2){
      head2 = true;
      const hd = document.createElement("p");
      hd.className = "eyebrow grouphead";
      hd.textContent = chapter2Open() ? "CHAPTER 2 · DEEPER WARES" : "CHAPTER 2 · DEEPER WARES (LOCKED)";
      mk.appendChild(hd);
    }
    mk.appendChild(itemRow(k, "buy"));
  });
  const sa = $("satchel"); sa.replaceChildren();
  ["vial","elixir","blood","draught"].forEach(k => { if (k === "vial" || k === "elixir" || p.items[k] || chapter2Open()) sa.appendChild(itemRow(k, "use")); });
  const gear = ["blade","fang","bloodblade","cloak","nightmail","crown"].filter(k => p.items[k]);
  const g = document.createElement("p");
  g.className = "fine";
  g.textContent = gear.length ? "Carried: " + gear.map(k => ITEMS[k].name).join(", ") + "." : "No gear carried yet. Blades and cloaks are sold at the Market.";
  sa.appendChild(g);
}

function renderRanks(){
  const ol = $("ranks");
  const sig = JSON.stringify([p.name, p.title, score()]);
  if (ol.dataset.sig === sig) return;
  ol.dataset.sig = sig;
  ol.replaceChildren();
  rankings().forEach((r, i) => {
    const li = document.createElement("li");
    if (r.me) li.className = "me";
    const n = document.createElement("span"); n.className = "n"; n.textContent = "#" + (i+1);
    const who = document.createElement("span"); who.className = "who";
    const b = document.createElement("b"); b.textContent = r.name + (r.me ? " (you)" : "");
    const s = document.createElement("small"); s.textContent = r.title;
    who.append(b, s);
    const sc = document.createElement("span"); sc.className = "sc"; sc.textContent = r.score;
    li.append(n, who, sc);
    ol.appendChild(li);
  });
}

function fillTitles(sel, current){
  sel.replaceChildren();
  TITLES.forEach(t => { const o = document.createElement("option"); o.value = t; o.textContent = t; sel.appendChild(o); });
  sel.value = TITLES.includes(current) ? current : TITLES[0];
}

function render(){
  if (!p) return;
  regen();
  const L = LINEAGES[p.lineage];
  if ($("portrait").dataset.lin !== p.lineage){ $("portrait").innerHTML = portraitImg(p.lineage) + '<span class="badge" id="pLineage"></span><span class="plevel" id="pLevelTag"></span>'; $("portrait").dataset.lin = p.lineage; }
  $("pLineage").textContent = L.name;
  $("pLevelTag").textContent = "LEVEL " + p.level;
  $("pName").textContent = p.name;
  $("pTitle").textContent = p.title;

  $("hpText").textContent = p.hp + " / " + p.maxHp;
  $("hpBar").style.width = (p.hp / p.maxHp * 100) + "%";
  const hpFull = p.hp >= p.maxHp;
  $("hpChip").textContent = hpFull ? "Health full" : "Recovering";
  $("hpState").textContent = hpFull ? "At maximum" : "+" + (p.maxHp - p.hp) + " to full";
  $("hpTimer").textContent = hpFull ? "" : "Next health in " + fmt(HEALTH_REGEN_MS - (Date.now() - p.lastHealth)) + " · full in " + fmt((p.maxHp - p.hp - 1) * HEALTH_REGEN_MS + (HEALTH_REGEN_MS - (Date.now() - p.lastHealth)));

  $("enText").textContent = p.energy + " / " + MAX_ENERGY;
  $("enBar").style.width = (p.energy / MAX_ENERGY * 100) + "%";
  const enFull = p.energy >= MAX_ENERGY;
  $("enChip").textContent = enFull ? "Energy full" : "Recovering";
  $("enState").textContent = enFull ? "At maximum" : "+1 in " + fmt(ENERGY_REGEN_MS - (Date.now() - p.lastEnergy));
  $("enTimer").textContent = enFull ? "" : "Full in " + fmt((MAX_ENERGY - p.energy - 1) * ENERGY_REGEN_MS + (ENERGY_REGEN_MS - (Date.now() - p.lastEnergy)));

  const need = xpNeed(p.level);
  $("xpText").textContent = p.xp + " / " + need + " XP";
  $("xpBar").style.width = Math.min(100, p.xp / need * 100) + "%";
  $("xpNext").textContent = (need - p.xp) + " XP to level " + (p.level + 1);

  // sanctuary
  const chap = chapterNow();
  $("chapterTag").textContent = chap === 3 ? "CHAPTER 03 / THE THRONE BELOW" : chap === 2 ? "CHAPTER 02 / THE DEEP DARK" : "CHAPTER 01 / THE AWAKENING";
  $("chapterTitle").textContent = chap === 3 ? "Something older stirs." : chap === 2 ? "The deep dark calls." : "The night is yours.";
  $("welcome").textContent = chap === 1
    ? "Welcome home, " + p.name + ". Your " + L.name.toLowerCase() + " story begins here."
    : "Welcome home, " + p.name + ". Your " + L.name.toLowerCase() + " story goes deeper.";
  $("sealNum").textContent = chap === 3 ? "03" : chap === 2 ? "02" : "01";
  $("sealText").textContent = chap === 3 ? "THE THIRD CHAPTER" : chap === 2 ? "THE SECOND CHAPTER" : "THE FIRST CHAPTER";
  $("today").textContent = new Date().toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" });
  $("tStr").textContent = attack();
  $("tLvl").textContent = p.level;
  $("tLvlSub").textContent = p.level === 1 ? "The beginning" : p.level < 5 ? "Rising" : p.level < 15 ? "Feared" : p.level < 30 ? "Dreaded" : "Legendary";
  $("tGold").textContent = p.gold;
  const rk = myRank();
  $("tRank").textContent = "#" + rk;
  $("tRankSub").textContent = rk === 1 ? "You rule the Veil" : "of " + (NPC_RANKS.length + 1) + " beyond the Veil";
  $("mBlood").textContent = p.blood;
  $("mDef").textContent = defence();
  $("mWL").textContent = p.wins + " / " + p.losses;

  // night
  $("nightEnergy").textContent = "Energy " + p.energy + " / " + MAX_ENERGY;
  $("bHunt").disabled = p.energy < 2;
  $("bStalk").disabled = p.energy < 4 || p.level < 2;
  $("bStalk").querySelector("small").textContent = p.level < 2 ? "4 energy · level 2" : "4 energy";
  Object.keys(GROUNDS).forEach(k => {
    const g = GROUNDS[k], panel = $("g-" + k), btn = $("b-" + k);
    const open = groundOpen(g);
    panel.classList.toggle("hidden", g.ch === 3 && !chapter3Open() && !chapter2Open());
    panel.classList.toggle("locked", !open || p.level < g.minLevel);
    btn.disabled = !open || p.level < g.minLevel || p.energy < g.cost;
    btn.querySelector("small").textContent = !open ? g.cost + " energy · Chapter " + g.ch
      : p.level < g.minLevel ? g.cost + " energy · level " + g.minLevel : g.cost + " energy";
  });
  $("bFeed").disabled = p.hp >= p.maxHp || p.blood < 25;
  $("bFeedAll").disabled = p.hp >= p.maxHp || p.blood < 1;
  $("fBlood").textContent = p.blood;
  $("fHp").textContent = p.hp + " / " + p.maxHp;
  $("mkGold").textContent = p.gold;
  renderRivals();
  renderShop();

  // character
  $("chName").textContent = p.name;
  if (document.activeElement !== $("eName") && $("eName").dataset.for !== p.name){ $("eName").value = p.name; $("eName").dataset.for = p.name; }
  if ($("eTitle").dataset.for !== p.title){ fillTitles($("eTitle"), p.title); $("eTitle").dataset.for = p.title; }
  $("eLineage").textContent = "Lineage: " + L.name + ". " + L.desc;
  const attrs = [
    ["Level", p.level], ["Strength", attack()], ["Defence", defence()],
    ["Health", p.hp + " / " + p.maxHp], ["Energy", p.energy + " / " + MAX_ENERGY], ["Experience", p.xp + " / " + need],
    ["Blood", p.blood], ["Gold", p.gold],
  ];
  const gearBits = [];
  if (p.items.bloodblade) gearBits.push("Bloodforged Blade +12"); else if (p.items.fang) gearBits.push("Obsidian Fang +6"); else if (p.items.blade) gearBits.push("Silvered Blade +3");
  if (p.items.nightmail) gearBits.push("Nightmail Coat +8"); else if (p.items.cloak) gearBits.push("Shadow Cloak +3");
  if (p.items.crown) gearBits.push("Crown of Hollows +8/+6");
  if (gearBits.length) attrs.push(["Gear", gearBits.join(", ")]);
  fillAttrs($("attrs"), attrs);
  fillAttrs($("record"), [["Hunts", p.stats.hunts], ["Wins", p.wins], ["Losses", p.losses], ["Trainings", p.stats.trains], ["World rank", "#" + rk], ["Chapter", chapterNow()], ["Steps done", ALL_QUESTS.filter(q => p.claimed[q.id]).length + " / " + (QUESTS.length + (chapter2Open() ? QUESTS2.length : 0) + (chapter3Open() ? QUESTS3.length : 0))]]);
  const cs = trainCost("str"), cd = trainCost("def");
  $("cTrainStr").textContent = cs.energy + " energy · " + cs.gold + " gold";
  $("cTrainDef").textContent = cd.energy + " energy · " + cd.gold + " gold";
  $("bTrainStr").disabled = p.energy < cs.energy || p.gold < cs.gold;
  $("bTrainDef").disabled = p.energy < cd.energy || p.gold < cd.gold;

  renderSteps();
  renderRanks();
  renderLog($("log1"));
  renderLog($("log2"));
  save();
}
function fillAttrs(el, rows){
  el.replaceChildren();
  rows.forEach(([k, v]) => {
    const d = document.createElement("div");
    const s = document.createElement("span"); s.textContent = k;
    const b = document.createElement("b"); b.textContent = v;
    d.append(s, b); el.appendChild(d);
  });
}

// ---------- MODAL ----------
let modalOk = null;
function confirmBox(eyebrow, title, text, okLabel, fn){
  $("mEyebrow").textContent = eyebrow; $("mTitle").textContent = title; $("mText").textContent = text; $("mOk").textContent = okLabel;
  modalOk = fn;
  $("modal").classList.remove("hidden");
}
function closeModal(){ $("modal").classList.add("hidden"); modalOk = null; }

// ---------- CREATION ----------
function renderLineages(){
  const box = $("cLineages");
  box.replaceChildren();
  Object.keys(LINEAGES).forEach(k => {
    const L = LINEAGES[k];
    const b = document.createElement("button");
    b.className = "lin" + (k === selectedLineage ? " sel" : "");
    b.dataset.lin = k;
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", k === selectedLineage ? "true" : "false");
    const pic = document.createElement("span"); pic.className = "lp"; pic.innerHTML = portraitImg(k);
    const t = document.createElement("span");
    const n = document.createElement("b"); n.textContent = L.name;
    const d = document.createElement("small"); d.textContent = L.desc + " Strength " + L.str + ", Defence " + L.def + ".";
    t.append(n, d);
    b.append(pic, t);
    box.appendChild(b);
  });
}
function startCreation(){
  $("game").classList.add("hidden");
  $("create").classList.remove("hidden");
  $("cName").value = "Karlos";
  selectedLineage = "vampire";
  renderLineages();
  fillTitles($("cTitle"), TITLES[0]);
}
function beginGame(){
  $("create").classList.add("hidden");
  $("game").classList.remove("hidden");
  showView(p.view || "sanctuary");
  showNight(p.night || "hunt");
  render();
}

// ---------- EVENTS ----------
document.addEventListener("click", e => {
  const t = e.target.closest("button");
  if (!t) return;
  if (t.dataset.view && p){ showView(t.dataset.view); render(); return; }
  if (t.dataset.night && p){ showNight(t.dataset.night); return; }
  if (t.dataset.fight){ fight(t.dataset.fight); return; }
  if (t.dataset.buy){ buy(t.dataset.buy); return; }
  if (t.dataset.use){ useItem(t.dataset.use); return; }
  if (t.dataset.claim){ claim(t.dataset.claim); return; }
  if (t.dataset.chap && p){ p.chapterTab = Number(t.dataset.chap); render(); return; }
  if (t.dataset.ground){ huntGround(t.dataset.ground); return; }
  if (t.dataset.lin){ selectedLineage = t.dataset.lin; renderLineages(); return; }
  if (t.dataset.help && p){
    const box = $("helpBox");
    box.textContent = t.dataset.help === "health"
      ? "Health returns by itself: +1 every 30 seconds, even while the game is closed. Feed on blood or drink a Crimson Vial to heal faster."
      : "Energy pays for actions. It returns by itself: +1 every 60 seconds, up to 20, even while the game is closed. An Elixir of Night restores 10.";
    box.classList.remove("hidden");
    return;
  }
});
$("bHunt").addEventListener("click", hunt);
$("bStalk").addEventListener("click", stalk);
$("bFeed").addEventListener("click", () => feed(false));
$("bFeedAll").addEventListener("click", () => feed(true));
$("bTrainStr").addEventListener("click", () => train("str"));
$("bTrainDef").addEventListener("click", () => train("def"));
$("cStart").addEventListener("click", () => {
  const name = clean($("cName").value).slice(0, 20) || "Karlos";
  p = newPlayer(name, selectedLineage, $("cTitle").value);
  say("You cross the Veil. Welcome, " + name + ". The night is yours.", "win");
  p.view = "sanctuary";
  beginGame();
});
$("bSaveChar").addEventListener("click", () => {
  const name = clean($("eName").value).slice(0, 20) || p.name;
  p.name = name; p.title = $("eTitle").value;
  $("eName").dataset.for = "";
  toast("Character saved");
  render();
});
function askReset(){
  confirmBox("DANGEROUS", "Start again?", "Your character and all progress saved in this browser will be lost.", "Reset", () => {
    try { localStorage.removeItem(SAVE_KEY); } catch(e){}
    p = null;
    closeModal();
    startCreation();
  });
}
$("bReset").addEventListener("click", askReset);
$("btnLogout").addEventListener("click", askReset);
$("mCancel").addEventListener("click", closeModal);
$("modal").addEventListener("click", e => { if (e.target === $("modal")) closeModal(); });
$("mOk").addEventListener("click", () => { const f = modalOk; if (f) f(); });
document.addEventListener("error", e => {
  const img = e.target;
  if (img && img.tagName === "IMG" && img.classList.contains("portimg")){
    const lin = (img.getAttribute("src").match(/portrait-(\w+)\.webp/) || [])[1] || "vampire";
    const span = document.createElement("span");
    span.innerHTML = portraitSVG(lin);
    img.replaceWith(span.firstChild);
  }
}, true);

document.addEventListener("visibilitychange", () => { if (!document.hidden && p) render(); });
window.addEventListener("pageshow", () => { if (p) render(); });

// expose a little for testing
window.BTV = { get state(){ return p; }, regen, render, ENERGY_REGEN_MS, HEALTH_REGEN_MS, SAVE_KEY };

if (p) beginGame(); else startCreation();
setInterval(() => { if (p && $("modal").classList.contains("hidden")) render(); }, 1000);
})();
