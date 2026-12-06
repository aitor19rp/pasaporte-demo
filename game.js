import {RARITIES,HOLO_CHANCE,PLACES,FINISHES,PACKS,QUESTIONS,purchasedPack} from './data.js?v=51';
export const STORAGE_KEY='pasaporte:collection:v2';
export const TRIVIA_MAX_LIVES=15;
export const TRIVIA_LIFE_MS=5*60*1000;
const triviaBaseCoins={easy:60,medium:72,hard:90};
const SAVE_VERSION=6;
export function cardKey(place,rarity,finish='normal'){return `${place}:${rarity}:${finish}`;}
const placesByRarity=new Map(RARITIES.map(r=>[r.id,PLACES.filter(p=>p.rarity===r.id)]));
export function parseCard(key){
 if(typeof key!=='string')return null;
 const [placeId,rarityId,finish,...rest]=key.split(':');
 const place=PLACES.find(p=>p.id===placeId),rarity=RARITIES.find(r=>r.id===rarityId);
 return place?.rarity===rarityId&&rarity&&!rest.length&&FINISHES.includes(finish)?{key,place,rarity,finish}:null;
}
export function initialState(){return {version:SAVE_VERSION,coins:500,miles:0,expeditionTickets:0,visits:{lastDay:null,streak:0,best:0,cycles:0},owned:{[cardKey('paris','common')]:1},welcomeUsed:false,lastChallenge:null,triviaLives:{count:TRIVIA_MAX_LIVES,nextAt:null},gameBests:{trivia:0,comparison:0},xp:0,packsOpened:0,pendingPack:null};}
export function randomUnit(){const a=new Uint32Array(1);globalThis.crypto.getRandomValues(a);return a[0]/4294967296;}
function sample(rng){const value=rng();if(!Number.isFinite(value)||value<0||value>=1)throw new RangeError('Random value outside [0,1)');return value;}
export function drawRarity(weights,rng=randomUnit){
 if(weights.length!==RARITIES.length||weights.some(n=>!Number.isInteger(n)||n<0)||weights.reduce((a,b)=>a+b,0)!==10000)throw new Error('Invalid rarity odds');
 const n=sample(rng)*10000;let sum=0;
 for(let i=0;i<weights.length;i++){sum+=weights[i];if(n<sum)return RARITIES[i].id;}
 throw new Error('Invalid draw');
}
export function buyPack(state,packId,rng=randomUnit,numberedHolographics=[]){
 const pack=PACKS.find(p=>p.id===packId);
 if(!pack)throw new Error('Este sobre no está disponible.');
 if(state.pendingPack)throw new Error('Termina de abrir el sobre que tienes pendiente.');
 if(pack.id==='welcome'&&state.welcomeUsed)throw new Error('Ya has recogido tu sobre de bienvenida.');
 const useTicket=pack.id==='expedition'&&state.expeditionTickets>0;
 if(!useTicket&&state.coins<pack.cost)throw new Error('Te faltan monedas. Puedes conseguir más con el reto.');
 const next=structuredClone(state);if(useTicket)next.expeditionTickets--;else next.coins-=pack.cost;next.packsOpened++;
 if(pack.id==='welcome')next.welcomeUsed=true;
 const rarity=drawRarity(pack.odds,rng);
 const candidates=placesByRarity.get(rarity);
 const placeRoll=sample(rng);
 const wantsHolo=sample(rng)<HOLO_CHANCE;
 const holographics=wantsHolo?candidates.map(place=>cardKey(place.id,rarity,'holo')).filter(key=>!state.owned[key]&&!numberedHolographics.includes(key)):[];
 const keys=holographics.length?holographics:candidates.map(place=>cardKey(place.id,rarity));
 const weights=keys.map(key=>state.owned[key]?1:3);
 let draw=placeRoll*weights.reduce((sum,weight)=>sum+weight,0);
 const key=keys[weights.findIndex(weight=>(draw-=weight)<0)];
 const duplicate=Boolean(next.owned[key]);
 if(!duplicate)next.owned[key]=1;
 const cards=[{key,duplicate,miles:0,...(duplicate?{duplicateCoins:Math.floor(pack.cost/2)}:{})}];
 next.pendingPack={id:next.packsOpened,packId,payment:useTicket?'ticket':pack.cost?'coins':'welcome',cards,index:0,revealed:false,stage:'sealed'};
 return next;
}
export function revealPackCard(state){
 const pack=state.pendingPack;
 if(pack?.stage!=='cards'||pack.revealed)return;
 const bonus=pack.cards[pack.index].duplicateCoins??0;
 if(state.coins!==Infinity&&!Number.isSafeInteger(state.coins+bonus))throw new Error('El saldo supera el máximo permitido.');
 state.coins+=bonus;
 pack.revealed=true;
}
export function claimPack(state){const next=structuredClone(state);next.pendingPack=null;return next;}
export function dayInMadrid(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const get=t=>parts.find(p=>p.type===t).value;return `${get('year')}-${get('month')}-${get('day')}`;
}
export function triviaLifeStatus(state,now=Date.now()){
 const {count,nextAt}=state.triviaLives;
 if(nextAt===null||count===TRIVIA_MAX_LIVES)return {count:TRIVIA_MAX_LIVES,nextAt:null};
 if(now<nextAt)return {count,nextAt};
 const recovered=1+Math.floor((now-nextAt)/TRIVIA_LIFE_MS);
 const remaining=Math.min(TRIVIA_MAX_LIVES,count+recovered);
 return {count:remaining,nextAt:remaining===TRIVIA_MAX_LIVES?null:nextAt+recovered*TRIVIA_LIFE_MS};
}
export function spendGameLife(state,now=Date.now()){
 if(state.pendingPack)throw new Error('Termina de abrir tu sobre.');
 const lives=triviaLifeStatus(state,now);
 if(!lives.count)throw new Error('Todavía no has recuperado una vida.');
 return {...state,triviaLives:{count:lives.count-1,nextAt:lives.nextAt??now+TRIVIA_LIFE_MS}};
}
function shuffled(items,rng){
 const copy=[...items];
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(sample(rng)*(i+1));
  [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}
export function startTrivia(state,now=Date.now(),rng=randomUnit){
 const next=spendGameLife(state,now);
 const orderedQuestions=shuffled(QUESTIONS,rng).sort((a,b)=>triviaBaseCoins[a.difficulty]-triviaBaseCoins[b.difficulty]);
 const questions=orderedQuestions.map(question=>{
  const order=shuffled(question.answers.map((_,index)=>index),rng);
  return {...question,answers:order.map(index=>question.answers[index]),correct:order.indexOf(question.correct)};
 });
 return {state:next,questions};
}
export function triviaMultiplier(streak){
 return (10+2*Math.min(5,Number(streak>=3)+Math.floor(streak/5)))/10;
}
export function comparisonMultiplier(streak){
 return streak>=11?1.4:streak>=3?1.2:1;
}
export function awardComparisonAnswer(state,correct,streak){
 const reward=correct?Math.round(200*comparisonMultiplier(streak)):0;
 return {state:{...state,coins:state.coins+reward},reward};
}
export function awardTriviaAnswer(state,question,answer,streak){
 if(answer!==question.correct)return {state,reward:0};
 const reward=Math.round(triviaBaseCoins[question.difficulty]*triviaMultiplier(streak+1));
 return {state:{...state,coins:state.coins+reward,xp:state.xp+10},reward};
}
export function finishChallenge(state,score,day=dayInMadrid()){
 if(!Number.isInteger(score)||score<0||score>3)throw new Error('Puntuación no válida.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day))throw new Error('Fecha no válida.');
 if(state.lastChallenge===day)return {state:structuredClone(state),reward:0};
 const next=structuredClone(state);const reward=50+25*score;
 next.coins+=reward;next.xp+=score*10;next.lastChallenge=day;return {state:next,reward};
}
function migratedCardKey(key){
 if(typeof key!=='string')return null;
 const [placeId,oldRarity,finish,...rest]=key.split(':');
 const place=PLACES.find(p=>p.id===placeId);
 const validRarity=oldRarity==='mythic'||RARITIES.some(r=>r.id===oldRarity);
 return place&&validRarity&&FINISHES.includes(finish)&&!rest.length?cardKey(place.id,place.rarity,finish):null;
}
export function restoreState(value){
 if(!value||typeof value!=='object')return initialState();
 const next=initialState();
 const integer=(n,def=0)=>Number.isSafeInteger(n)&&n>=0?n:def;
 next.gameBests={trivia:integer(value.gameBests?.trivia),comparison:integer(value.gameBests?.comparison)};
 next.coins=integer(value.coins,500);next.xp=integer(value.xp);
 if(![2,3,4,5,SAVE_VERSION].includes(value.version)){
  if(Array.isArray(value.owned))for(const place of PLACES)if(value.owned.includes(place.id))next.owned[cardKey(place.id,place.rarity)]=1;
  return next;
 }
 next.miles=integer(value.version===2?value.dust:value.miles);
 next.expeditionTickets=integer(value.expeditionTickets);next.welcomeUsed=Boolean(value.welcomeUsed);next.packsOpened=integer(value.packsOpened);
 const lives=value.triviaLives;
 if(lives&&Number.isInteger(lives.count)&&lives.count>=0&&lives.count<TRIVIA_MAX_LIVES&&Number.isSafeInteger(lives.nextAt)&&lives.nextAt>0){
  next.triviaLives={count:lives.count,nextAt:lives.nextAt};
 }
 next.lastChallenge=typeof value.lastChallenge==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value.lastChallenge)?value.lastChallenge:null;
 const canonicalKey=value.version===SAVE_VERSION?key=>parseCard(key)?.key:migratedCardKey;
 if(value.owned&&typeof value.owned==='object'&&!Array.isArray(value.owned)){
  next.owned={};
  for(const [key,count] of Object.entries(value.owned)){
   const edition=canonicalKey(key);
   if(!edition||!count)continue;
   const copies=value.version===2?1:Math.max(1,integer(count,1));
   next.owned[edition]=Math.min(Number.MAX_SAFE_INTEGER,(next.owned[edition]||0)+copies);
  }
 }
 const visits=value.visits;
 if(value.version>=3&&visits&&validDay(visits.lastDay)&&integer(visits.streak)>0){
  const streak=integer(visits.streak);next.visits={lastDay:visits.lastDay,streak,best:Math.max(streak,integer(visits.best)),cycles:integer(visits.cycles)};
 }
 const p=value.pendingPack;
 if(p&&purchasedPack(p.packId)&&Array.isArray(p.cards)&&[1,3].includes(p.cards.length)&&p.cards.every(c=>c&&canonicalKey(c.key))){
  next.pendingPack={id:integer(p.id),packId:p.packId,payment:['ticket','coins','welcome'].includes(p.payment)?p.payment:p.packId==='welcome'?'welcome':'coins',cards:p.cards.map(c=>({key:canonicalKey(c.key),duplicate:Boolean(c.duplicate),miles:integer(value.version===2?c.dust:c.miles),...(c.duplicate&&Number.isSafeInteger(c.duplicateCoins)&&c.duplicateCoins>=0?{duplicateCoins:c.duplicateCoins}:{})})),index:Math.min(p.cards.length-1,integer(p.index)),revealed:Boolean(p.revealed),stage:['sealed','cards','summary'].includes(p.stage)?p.stage:'sealed'};
  for(const c of next.pendingPack.cards)next.owned[c.key]=Math.max(1,next.owned[c.key]||0);
  if(value.version===3||value.version===4){
   // These saves already counted the new draws in the inventory. Rebuild the
   // duplicate labels after merging editions while leaving the awards intact.
   const beforePack={...next.owned};
   const inventoryCards=next.pendingPack.cards.filter(c=>!c.miles);
   for(const c of inventoryCards)beforePack[c.key]--;
   for(const c of inventoryCards){
    c.duplicate=beforePack[c.key]>0;
    beforePack[c.key]++;
   }
  }
 }
 return next;
}

// Pasaporte's schedule is configurable; original app reward amounts are server data.
export const VISIT_CYCLE=30;
export function validDay(day){
 if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
 const stamp=Date.parse(day+'T00:00:00Z');return Number.isFinite(stamp)&&new Date(stamp).toISOString().slice(0,10)===day;
}
function dayIndex(day){if(!validDay(day))throw new Error('Fecha no válida.');return Date.parse(day+'T00:00:00Z')/86400000;}
export function visitReward(day){
 if(!Number.isInteger(day)||day<1||day>VISIT_CYCLE)throw new Error('Día de recompensa no válido.');
 return {day,coins:25+([7,14,21].includes(day)?50:0),miles:day===30?100:0,tickets:day===30?1:0};
}
export function visitStatus(state,day=dayInMadrid()){
 const today=dayIndex(day),v=state.visits;
 const gap=v.lastDay?today-dayIndex(v.lastDay):Infinity;
 const canClaim=gap>0;
 const streak=gap<=1?v.streak:0;
 const nextStreak=canClaim?streak+1:streak;
 const cycleDay=nextStreak>0?(nextStreak-1)%VISIT_CYCLE+1:1;
 return {canClaim,streak,cycleDay,reward:visitReward(cycleDay),restarted:Number.isFinite(gap)&&gap>1};
}
export function recordVisit(state,day=dayInMadrid()){
 const status=visitStatus(state,day);
 if(!status.canClaim)return {state:structuredClone(state),reward:null};
 const next=structuredClone(state),reward=status.reward,streak=status.streak+1;
 next.coins+=reward.coins;next.miles+=reward.miles;next.expeditionTickets+=reward.tickets;
 next.visits={lastDay:day,streak,best:Math.max(next.visits.best,streak),cycles:next.visits.cycles+(reward.day===30?1:0)};
 return {state:next,reward};
}
export function duplicateExchangePreview(state){
 const items=[];
 for(const [key,count] of Object.entries(state.owned)){
  const c=parseCard(key);if(!c||count<=1)continue;
  const copies=count-1,coins=copies*c.rarity.exchangeCoins*(c.finish==='holo'?2:1);
  items.push({key,copies,coins});
 }
 return {items,copies:items.reduce((sum,i)=>sum+i.copies,0),coins:items.reduce((sum,i)=>sum+i.coins,0)};
}
export function exchangeDuplicates(state){
 if(state.pendingPack)throw new Error('Termina de abrir tu sobre.');
 const preview=duplicateExchangePreview(state);
 if(!preview.copies)throw new Error('Todavía no tienes copias repetidas para canjear.');
 const next=structuredClone(state);
 for(const item of preview.items)next.owned[item.key]=1;
 next.coins+=preview.coins;
 if(state.coins!==Infinity&&!Number.isSafeInteger(next.coins))throw new Error('El saldo supera el máximo permitido.');
 return {state:next,preview};
}
