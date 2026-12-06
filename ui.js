import {RARITIES,HOLO_CHANCE} from './data.js?v=9';

const percent=new Intl.NumberFormat('es-ES',{style:'percent',maximumFractionDigits:2});
export const pct=points=>percent.format(points/10000);

export function packOdds(pack){
 const holo=pack.holoChance??HOLO_CHANCE;
 return `<table class="pp-odds">
 <caption>Probabilidades · 1 carta por sobre</caption>
 <thead><tr><th scope="col">Rareza</th><th scope="col">Probabilidad</th></tr></thead>
 <tbody>${RARITIES.map((rarity,index)=>`<tr><th scope="row">${rarity.name}</th><td>${pct(pack.odds[index])}</td></tr>`).join('')}</tbody>
 </table><p class="pp-hint">Acabado holográfico: ${percent.format(holo)} · Normal: ${percent.format(1-holo)}. El acabado se sortea por separado.</p>`;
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
