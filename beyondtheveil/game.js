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
];

const NPC_RANKS = [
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
};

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
  { id:"lvl5",    title:"Chapter 02: The Hunger",    desc:"Reach level 5.", goal:p=>p.level, need:5, reward:{gold:150,item:"blade"} },
  { id:"sov",     title:"Beyond the Veil",           desc:"Defeat the Veil Sovereign.", goal:p=>p.defeated.sovereign||0, need:1, reward:{gold:300,xp:150} },
];

// ---------- STATE ----------
function newPlayer(name, lineage, title){
  const L = LINEAGES[lineage] || LINEAGES.vampire;
  const now = Date.now();
  return {
    v:1, created:true, name: name || "Karlos", lineage: LINEAGES[lineage] ? lineage : "vampire", title: title || TITLES[0],
    level:1, xp:0, hp:L.hp, maxHp:L.hp, energy:MAX_ENERGY, blood:30, gold:15,
    str:L.str, def:L.def, strTrain:0, defTrain:0,
    wins:0, losses:0, defeated:{},
    items:{ vial:1, elixir:0, blade:0, cloak:0, fang:0 },
    claimed:{ arrive:true, reflect:true },
    stats:{ hunts:0, stalks:0, feeds:0, trains:0, buys:0 },
    lastEnergy: now, lastHealth: now,
    log: [], view:"sanctuary", night:"hunt",
  };
}

function load(){
  try{
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if(!s || typeof s !== "object" || !s.created) return null;
    const base = newPlayer(s.name, s.lineage, s.title);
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
    if (s.stats) for (const k of Object.keys(base.stats)) if (Number.isFinite(s.stats[k])) base.stats[k] = s.stats[k];
    if (s.claimed && typeof s.claimed === "object") base.claimed = Object.assign({arrive:true,reflect:true}, s.claimed);
    if (s.defeated && typeof s.defeated === "object") base.defeated = s.defeated;
    if (Array.isArray(s.log)) base.log = s.log.filter(l => l && typeof l.text === "string").slice(0, LOG_MAX)
      .map(l => ({ text:l.text, cls:["win","loss","lvl"].includes(l.cls)?l.cls:"", t:Number.isFinite(l.t)?l.t:Date.now() }));
    if (["sanctuary","night","character","rankings"].includes(s.view)) base.view = s.view;
    if (["hunt","rivals","feed","market"].includes(s.night)) base.night = s.night;
    return base;
  }catch(e){ return null; }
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
const xpNeed = lvl => 25 + (lvl-1)*20;
function attack(){ return p.str + (p.items.fang ? 6 : p.items.blade ? 3 : 0); }
function defence(){ return p.def + (p.items.cloak ? 3 : 0); }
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
    p.hp = p.maxHp; p.energy = MAX_ENERGY; p.lastEnergy = Date.now();
  }
  if (ups){
    say("The darkness strengthens. You are now level " + p.level + ". Health and energy restored.", "lvl");
    toast("Level " + p.level + "!");
  }
  return n;
}

// ---------- ACTIONS ----------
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
function difficulty(r){
  if (p.level < r.minLevel) return "locked";
  const ratio = (attack() + defence()*0.6) / rivalPower(r);
  if (ratio >= 1.25) return "easy";
  if (ratio >= 0.9) return "even";
  if (ratio >= 0.65) return "hard";
  return "deadly";
}
function fight(id){
  const r = RIVALS.find(x => x.id === id);
  if (!r) return;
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
  const xp = gainXp(6);
  say("You train " + (kind === "str" ? "Strength" : "Defence") + " in the sanctuary. +1 " + (kind === "str" ? "Strength" : "Defence") + ", +" + xp + " XP.", "win");
  render();
}
function questDone(q){ return !q.goal || q.goal(p) >= q.need; }
function claim(id){
  const q = QUESTS.find(x => x.id === id);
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

// ---------- PORTRAITS (drawn, no images needed) ----------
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

function renderSteps(){
  const ul = $("steps");
  const sig = JSON.stringify([p.claimed, p.stats, p.wins, p.level, p.lineage, p.defeated.sovereign||0]);
  if (ul.dataset.sig === sig) return;
  ul.dataset.sig = sig;
  ul.replaceChildren();
  let done = 0;
  QUESTS.forEach(q => {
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
  $("stepsCount").textContent = done + " / " + QUESTS.length + " COMPLETE";
}

function renderRivals(){
  const box = $("rivals");
  const sig = JSON.stringify([p.level, attack(), defence(), p.energy < 5, p.defeated]);
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.replaceChildren();
  RIVALS.forEach(r => {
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
    m.textContent = r.title + " · power " + r.power + (d === "locked" ? " · unlocks at level " + r.minLevel : "") + beaten;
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
    btn.disabled = (it.gear && owned) || p.gold < it.price || (it.needs && !p.items[it.needs]);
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
  Object.keys(ITEMS).forEach(k => mk.appendChild(itemRow(k, "buy")));
  const sa = $("satchel"); sa.replaceChildren();
  ["vial","elixir"].forEach(k => sa.appendChild(itemRow(k, "use")));
  const gear = ["blade","fang","cloak"].filter(k => p.items[k]);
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
  if ($("portrait").dataset.lin !== p.lineage){ $("portrait").innerHTML = portraitSVG(p.lineage) + '<span class="badge" id="pLineage"></span><span class="plevel" id="pLevelTag"></span>'; $("portrait").dataset.lin = p.lineage; }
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
  const chap = p.level >= 5 ? 2 : 1;
  $("chapterTag").textContent = chap === 2 ? "CHAPTER 02 / THE HUNGER" : "CHAPTER 01 / THE AWAKENING";
  $("chapterTitle").textContent = chap === 2 ? "The hunger grows." : "The night is yours.";
  $("welcome").textContent = "Welcome home, " + p.name + ". Your " + L.name.toLowerCase() + " story begins here.";
  $("sealNum").textContent = chap === 2 ? "02" : "01";
  $("sealText").textContent = chap === 2 ? "THE SECOND CHAPTER" : "THE FIRST CHAPTER";
  $("today").textContent = new Date().toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" });
  $("tStr").textContent = attack();
  $("tLvl").textContent = p.level;
  $("tLvlSub").textContent = p.level === 1 ? "The beginning" : p.level < 5 ? "Rising" : "Feared";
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
  if (p.items.fang) gearBits.push("Obsidian Fang +6"); else if (p.items.blade) gearBits.push("Silvered Blade +3");
  if (p.items.cloak) gearBits.push("Shadow Cloak +3");
  if (gearBits.length) attrs.push(["Gear", gearBits.join(", ")]);
  fillAttrs($("attrs"), attrs);
  fillAttrs($("record"), [["Hunts", p.stats.hunts], ["Wins", p.wins], ["Losses", p.losses], ["Trainings", p.stats.trains], ["World rank", "#" + rk], ["Steps done", Object.keys(p.claimed).filter(k => p.claimed[k]).length + " / " + QUESTS.length]]);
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
    const pic = document.createElement("span"); pic.className = "lp"; pic.innerHTML = portraitSVG(k);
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
document.addEventListener("visibilitychange", () => { if (!document.hidden && p) render(); });
window.addEventListener("pageshow", () => { if (p) render(); });

// expose a little for testing
window.BTV = { get state(){ return p; }, regen, render, ENERGY_REGEN_MS, HEALTH_REGEN_MS, SAVE_KEY };

if (p) beginGame(); else startCreation();
setInterval(() => { if (p && $("modal").classList.contains("hidden")) render(); }, 1000);
})();
