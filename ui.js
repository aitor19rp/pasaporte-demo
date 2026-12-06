import {RARITIES,HOLO_CHANCE,PACKS} from './data.js?v=51';

const percent=new Intl.NumberFormat('es-ES',{style:'percent',maximumFractionDigits:2});
export const pct=points=>percent.format(points/10000);

export function packOdds(pack){
 const entries=RARITIES.map((rarity,index)=>({rarity,weight:pack.odds[index]})).filter(entry=>entry.weight>0);
 return `<section class="pp-pack-odds">
 <div class="pp-odds-bar" aria-hidden="true">${entries.map(({rarity,weight})=>`<span style="--weight:${weight};--rarity-color:${rarity.color}"></span>`).join('')}</div>
 <table class="pp-odds">
 <caption>Probabilidades · 1 carta por sobre</caption>
 <thead class="pp-sr"><tr><th scope="col">Rareza</th><th scope="col">Probabilidad</th></tr></thead>
 <tbody>${entries.map(({rarity,weight})=>`<tr><th scope="row"><span class="pp-odds-dot" style="--rarity-color:${rarity.color}" aria-hidden="true"></span>${rarity.name}</th><td>${pct(weight)}</td></tr>`).join('')}</tbody>
 </table><p class="pp-pack-finish"><span>Acabado holográfico: <strong>${percent.format(HOLO_CHANCE)}</strong></span><span>Normal: ${percent.format(1-HOLO_CHANCE)}</span></p><p class="pp-hint">Si ya tienes todas las holográficas de la rareza elegida, sale una normal. Dentro de la rareza y el acabado que salgan, las cartas que te faltan tienen más opciones.</p>
 </section>`;
}

function packPrice(pack,state){
 if(pack.id==='welcome')return state.welcomeUsed?'Recogido':'Gratis';
 if(pack.id==='expedition'&&state.expeditionTickets)return state.expeditionTickets+' de regalo';
 return exactBalance(pack.cost)+' monedas';
}

export function packCatalog(state,account,busy=false){
 return `<div class="pp-pack-options pp-pack-catalog" role="group" aria-label="Elegir sobre${account?' de la cuenta':''}">
 ${PACKS.filter(pack=>pack.id!=='welcome').map(pack=>`<button type="button" class="pp-catalog-tile" data-pack-tone="${pack.color}" ${account?`data-action="drop-pack-select" data-choice="${pack.id}"`:`data-pack="${pack.id}"`} ${busy?'disabled':''}>
 <span class="pp-catalog-icon" aria-hidden="true"></span>
 <strong>${pack.shortName}</strong><span class="pp-catalog-price">${packPrice(pack,state)}</span>
 </button>`).join('')}</div>`;
}

export function packReel(pack,action,result){
 const entries=RARITIES.map((rarity,index)=>({rarity,weight:pack.odds[index]})).filter(entry=>entry.weight>0);
 const alternatives=entries.filter(entry=>entry.rarity.id!==result.rarity.id);
 // Scatter occasional previews through the reel without drawing another prize.
 const previewSlots=new Set();
 if(alternatives.length){
  previewSlots.add(15+Math.floor(Math.random()*3));
  if(Math.random()<.55)previewSlots.add(3+Math.floor(Math.random()*3));
  if(Math.random()<.55)previewSlots.add(9+Math.floor(Math.random()*3));
 }
 const envelopes=Array.from({length:23},(_,index)=>{
  const winner=index===20;
  const preview=previewSlots.has(index);
  let pick=Math.random()*10000;
  const entry=preview?alternatives[Math.floor(Math.random()*alternatives.length)]:entries.find(item=>(pick-=item.weight)<0);
  const rarity=winner?result.rarity:entry.rarity;
  return `<span class="pp-reel-item" style="--reel-color:${rarity.color}" data-rarity="${rarity.id}" ${preview?'data-reel-preview':''} ${winner?`data-reel-winner data-finish="${result.finish}"`:''}>
  <span aria-hidden="true">✦</span><strong>${rarity.name}</strong>${winner&&result.finish==='holo'?'<small>Holográfica</small>':''}</span>`;
 }).join('');
 return `<div class="pp-reel">
 <div class="pp-reel-window" aria-hidden="true"><div class="pp-reel-track">${envelopes}</div><span class="pp-reel-marker"></span></div>
 <p class="pp-reel-outcome" role="status">${result.rarity.name}${result.finish==='holo'?' · Holográfica':''}</p>
 <button type="button" class="pp-button pp-button-secondary pp-button-full" data-action="${action}" data-reel-reveal>
 <span class="pp-reel-skip">Saltar animación</span><span class="pp-reel-manual">Ver carta</span></button></div>`;
}

export function cardRevealBadge({duplicate,miles,duplicateCoins},finish){
 const kind=duplicate?'duplicate':'new';
 const label=duplicate?'Carta duplicada':'Nueva carta';
 const detail=duplicate?(duplicateCoins!==undefined?'+ '+exactBalance(duplicateCoins)+' monedas abonadas':miles?'+ '+exactBalance(miles)+' millas ya recibidas':'+1 copia para canjear'):'Añadida a tu pasaporte';
 return `<div class="pp-card-reveal-badge" data-card-status="${kind}" role="status">
 <i data-lucide="${duplicate?'layers':'sparkles'}" aria-hidden="true"></i>
 <span><strong>${label}</strong><small>${detail}${finish==='holo'?' · Holográfica':''}</small></span></div>`;
}

export function packResultActions(pack,state,{account=false,busy=false}={}){
 const available=PACKS.includes(pack)&&pack.id!=='welcome';
 const gift=pack.id==='expedition'&&state.expeditionTickets>0;
 const missing=available&&!gift?Math.max(0,pack.cost-state.coins):0;
 const back=account?'drop-pack-finish':'pack-result-back';
 const open=account?'drop-pack-finish':'pack-result-open';
 return `<div class="pp-result-checkout">
 ${available?`<p>Siguiente sobre <strong>${packPrice(pack,state)}</strong></p>`:''}
 <div class="pp-result-checkout-actions">
 <button type="button" class="pp-button pp-button-secondary" data-action="${back}" data-choice="catalog" aria-label="Volver a Sobres" ${busy?'disabled':''}><i data-lucide="arrow-left" aria-hidden="true"></i></button>
 ${available?`<button type="button" class="pp-button pp-button-full" data-action="${open}" data-choice="open" ${busy||missing?'disabled':''}>${busy?'Abriendo…':'Abrir otro'}</button>`:''}
 </div>
 ${missing?`<p class="pp-hint">Te faltan ${exactBalance(missing)} monedas.</p>`:''}
 </div>`;
}

export function packDetail(pack,state,account,busy=false){
 const used=pack.id==='welcome'&&state.welcomeUsed;
 const gift=pack.id==='expedition'&&state.expeditionTickets>0;
 const missing=used||gift?0:Math.max(0,pack.cost-state.coins);
 const back=account?'drop-pack-back':'pack-back';
 const buy=account?'drop-pack-buy':'buy-pack';
 const label=busy?'Abriendo…':used?'Ya recogido':gift?'Abrir regalo':'Abrir';
 return `<section class="pp-shop-description pp-pack-detail">
 <button type="button" class="pp-back pp-pack-back" data-action="${back}" ${busy?'disabled':''}><i data-lucide="arrow-left" aria-hidden="true"></i> Todos los sobres</button>
 <div class="pp-pack-detail-title" data-pack-tone="${pack.color}"><span class="pp-catalog-icon" aria-hidden="true"></span>
 <div><h2 tabindex="-1">${pack.name}</h2><p>${pack.guarantee}</p></div></div>
 ${packOdds(pack)}
 <div class="pp-pack-checkout"><p><i data-lucide="coins" aria-hidden="true"></i> <strong>${packPrice(pack,state)}</strong></p>
 <button type="button" class="pp-button pp-button-full" data-action="${buy}" ${busy||used||missing?'disabled':''}>${label}</button>
 ${missing?`<p class="pp-hint">Te faltan ${exactBalance(missing)} monedas.</p><button type="button" class="pp-button pp-button-secondary pp-button-full" data-action="games">Ir a Juegos</button>`:''}</div>
 </section>`;
}

const exact=new Intl.NumberFormat('es-ES',{maximumFractionDigits:0});
const compact=new Intl.NumberFormat('es-ES',{notation:'compact',maximumFractionDigits:1});
function count(value){return Number.isFinite(value)?Math.max(0,Math.trunc(value)):0;}
export function formatBalance(value){const n=count(value);return n<10000?exact.format(n):compact.format(n);}
export function exactBalance(value){return exact.format(count(value));}

export function lifeAvailability(count){
 return count+' '+(count===1?'vida disponible':'vidas disponibles');
}

export function lifeRefill(nextAt,now=Date.now()){
 if(!nextAt)return '';
 const seconds=Math.max(0,Math.ceil((nextAt-now)/1000));
 if(!seconds)return ' · Recuperando una vida…';
 const minutes=Math.floor(seconds/60);
 const remainder=String(seconds%60).padStart(2,'0');
 return ' · Siguiente vida en '+minutes+':'+remainder;
}

export function gameLaunch(mode,{continueGame=false,disabled=false}={}){
 const comparison=mode==='comparison';
 const action=continueGame?(comparison?'drop-compare-start':'drop-trivia-start'):'game-intro';
 const verb=continueGame?'Continuar':'Jugar';
 const label=verb+' '+(comparison?'Mayor o menor':'Trivia');
 return `<button type="button" class="pp-button pp-game-launch" data-action="${action}" data-choice="${mode}" aria-label="${label}" ${disabled?'disabled':''}>
 <span aria-hidden="true">${verb}</span><i data-lucide="chevron-right" aria-hidden="true"></i></button>`;
}

export function gamesHub({lives,nextAt,bests,trivia,comparison}){
 return `<p class="pp-games-lives"><i data-lucide="heart" aria-hidden="true"></i><span><strong data-life-count>${lifeAvailability(lives)}</strong><span data-life-refill>${lifeRefill(nextAt)}</span> · Cada partida cuesta una vida.</span></p>
 <div class="pp-games-list">
 <article class="pp-game-card">
 <span class="pp-game-emblem"><i data-lucide="brain" aria-hidden="true"></i></span>
 <div class="pp-game-card-body"><h2>Trivia de viajes</h2><p>Pon a prueba lo que sabes del mundo.</p><p class="pp-game-best">Récord personal: <strong>${bests?.trivia??0}</strong></p></div>${trivia}</article>
 <article class="pp-game-card">
 <span class="pp-game-emblem pp-game-emblem-comparison"><i data-lucide="arrow-up-down" aria-hidden="true"></i></span>
 <div class="pp-game-card-body"><h2>Mayor o menor</h2><p>Compara alturas y fechas de distintos destinos.</p><p class="pp-game-best">Récord personal: <strong>${bests?.comparison??0}</strong></p></div>${comparison}</article>
 </div>`;
}

export const quizAutoAdvanceEnabled=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;

export function scheduleQuizAdvance(button,mode,missed=false){
 if(!button||!quizAutoAdvanceEnabled())return;
 setTimeout(()=>{
  if(button.isConnected&&!button.disabled&&!document.hidden)button.click();
 },missed?1600:mode==='comparison'?1000:1400);
}

export function gameScore(reward,score,multiplier){
 return `<dl class="pp-game-score" aria-label="Marcador de la partida">
 <div><dt>Monedas ganadas</dt><dd data-game-stat="coins">+${exactBalance(reward)}</dd></div>
 <div><dt>Racha</dt><dd data-game-stat="streak">${exactBalance(score)}</dd></div>
 <div><dt>Multiplicador</dt><dd>×${String(multiplier).replace('.',',')}</dd></div>
 </dl>`;
}

export function gameResult({title='Fin de la partida',score,reward,best,detail='',answerDetail='',actions}){
 return `<section class="pp-result" aria-label="Resultado de la partida">
 <div class="pp-result-icon"><i data-lucide="flag" width="18" height="18" aria-hidden="true"></i></div>
 <h1 tabindex="-1">${title}</h1>
 <div class="pp-score" data-game-result="score">${exactBalance(score)}</div>
 <p class="pp-subtitle">Aciertos consecutivos · Récord personal ${exactBalance(best)}</p>
 <div class="pp-result-reward" data-game-result="coins">+${exactBalance(reward)} monedas ganadas</div>
 ${answerDetail?`<details class="pp-result-answer"><summary>Ver respuesta</summary>${answerDetail}</details>`:''}
 ${detail}${actions}
 </section>`;
}
