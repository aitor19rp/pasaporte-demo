import {PLACES,EDITION_COUNT,RARITIES,PACKS,BASE_ODDS,HOLO_CHANCE} from './data.js?v=7';
import {STORAGE_KEY,CRAFT_COST,initialState,restoreState,parseCard,cardKey,buyPack,claimPack,craftRare,dayInMadrid,triviaLifeStatus,startTrivia,triviaMultiplier,awardTriviaAnswer,finishChallenge,recordVisit,visitReward,duplicateExchangePreview,exchangeDuplicates} from './game.js?v=7';
import {dailyComparisons} from './comparisons.js';
import {formatBalance,exactBalance} from './ui.js';

const root=document.getElementById('pasaporte-preview');
const main=document.getElementById('pp-main');
const modal=document.getElementById('pp-modal');
let raw=null;
try{
 const current=localStorage.getItem(STORAGE_KEY);
 if(current)raw=JSON.parse(current);
 else{
  const legacyKey='codex:visualization-widget-state-v2:'+JSON.stringify([location.pathname,location.search]);
  const legacy=JSON.parse(localStorage.getItem(legacyKey)||'null');raw=legacy?.modelContent||null;
 }
}catch{}
let state=raw?restoreState(raw):initialState();
let route=['explorar','coleccion','sobres'].includes(raw?.route)?raw.route:'explorar';
let packChoice=state.welcomeUsed?'wander':'welcome';
let rarityFilter='all',onlyHolo=false,round=null,tearing=false,focusReturn=null;
const icon=name=>`<i data-lucide="${name}" aria-hidden="true"></i>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=n=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:2}).format(n/100)+' %';
const button=(text,action,cls='',data='')=>`<button type="button" class="pp-button ${cls}" data-action="${action}" ${data}>${text}</button>`;
const knownKeys=()=>Object.keys(state.owned).filter(k=>parseCard(k));
const placesFound=()=>new Set(knownKeys().map(k=>parseCard(k).place.id)).size;
function persist(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify({...state,route}));}catch{announce('El navegador no permite guardar el progreso. Puedes seguir jugando en esta sesión.');}}
function announce(message){document.getElementById('pp-announcer').textContent=message;}
function icons(){if(globalThis.lucide)globalThis.lucide.createIcons({attrs:{width:18,height:18}});}
function error(message){announce(message);const old=main.querySelector('.pp-error');if(old)old.remove();const p=document.createElement('p');p.className='pp-error';p.setAttribute('role','alert');p.textContent=message;main.prepend(p);}
function rarityBadge(r){return `<span class="pp-edition" data-rarity="${r.id}"><span aria-hidden="true">${r.symbol}</span> ${r.name}</span>`;}
function travelCard(key,{small=false,sample=false}={}){
 const c=parseCard(key);if(!c)return '';const {place:p,rarity:r,finish}=c;
 return `<article class="pp-travel-card ${small?'pp-small-card':''} ${finish==='holo'?'pp-holo':''}" data-rarity="${r.id}">
  ${r.rank>=5?'<span class="pp-atlas-compass" aria-hidden="true">'+icon('compass')+'</span>':''}
  <div class="pp-card-art"><img src="${p.art}" alt="Ilustración de ${p.name}" loading="${small?'lazy':'eager'}">${finish==='holo'?'<span class="pp-holo-label">HOLOGRÁFICA</span>':''}</div>
  <div class="pp-card-type"><span>ICONOS DEL MUNDO</span><span>${p.number}</span></div>
  <div class="pp-card-name">${p.name}</div><div class="pp-card-city">${p.city} · ${p.country}</div>
  <div class="pp-card-bottom">${rarityBadge(r)}<span class="pp-card-year">${p.year}</span></div>
  ${sample?'<span class="pp-sr">Ejemplo de diseño de carta</span>':''}
 </article>`;
}
function packArt(pack,{opening=false}={}){
 return `<div class="pp-pack pp-pack-${pack.color} ${opening?'pp-pack-opening':''} ${tearing?'pp-tearing':''}" aria-hidden="true"><div class="pp-tear-strip">ABRE UN NUEVO DESTINO <span>↗</span></div><span class="pp-pack-label">PASAPORTE · COLECCIÓN I</span>${icon('compass')}<strong>Iconos<br>del mundo</strong><span class="pp-pack-edition">${pack.label}</span><small>3 CARTAS ILUSTRADAS</small></div>`;
}
function rewardText(reward){return [reward.coins?`${reward.coins} monedas`:'',reward.miles?`${reward.miles} millas`:'',reward.tickets?'1 sobre Gran expedición':''].filter(Boolean).join(' + ');}
function dailyPanel(){
 const v=state.visits,current=(v.streak-1)%30+1;
 return `<section class="pp-daily-panel" aria-label="Recompensas por entrar"><div class="pp-daily-title"><span class="pp-daily-icon">${icon('calendar-days')}</span><div><p class="pp-kicker">Tu ruta diaria</p><h2>${v.streak} ${v.streak===1?'día':'días'} de racha</h2></div><span class="pp-daily-day">${current}/30</span></div><p class="pp-daily-today" role="status">${icon('check-circle-2')} Hoy has recibido ${rewardText(visitReward(current))}.</p><div class="pp-progress-track" role="progressbar" aria-label="Ruta de recompensas" aria-valuenow="${current}" aria-valuemin="0" aria-valuemax="30"><div class="pp-progress-fill" style="width:${current/30*100}%"></div></div><div class="pp-daily-milestones">${[7,14,21,30].map(day=>`<span class="${current>=day?'is-complete':''}">${icon(day===30?'gift':'flag')}<strong>Día ${day}</strong><small>${day===30?'Sobre + millas':'75 monedas'}</small></span>`).join('')}</div><button type="button" class="pp-textbutton" data-action="daily-calendar">Ver los 30 días ${icon('arrow-up-right')}</button><p class="pp-daily-note">Vuelve mañana para seguir la ruta. Si falta un día, empiezas otra vez desde el día 1.</p></section>`;
}
function dailyDialog(){
 const current=(state.visits.streak-1)%30+1;
 openModal('Tu ruta de 30 días',`<p class="pp-subtitle">Entra cada día y recibe tu premio automáticamente. Llevas ${state.visits.streak} ${state.visits.streak===1?'día consecutivo':'días consecutivos'}; tu mejor racha es de ${state.visits.best}.</p><ol class="pp-daily-calendar">${Array.from({length:30},(_,i)=>{const day=i+1,r=visitReward(day);return `<li class="${day<=current?'is-complete':''} ${day===30?'is-final':''}" ${day===current?'aria-current="step"':''}><span>Día ${day}</span>${icon(day===30?'gift':day<=current?'check':'coins')}<strong>${r.coins} monedas</strong>${day===30?'<small>+100 millas<br>+1 Gran expedición</small>':''}<em>${day<=current?'Recibido':'Pendiente'}</em></li>`;}).join('')}</ol><div class="pp-info-box"><strong>Día 30: una Gran expedición y 100 millas</strong><p>El sobre se guarda en Sobres para abrirlo cuando quieras. Después comienza otra ruta; tu racha total continúa.</p></div><p class="pp-hint">El día cambia a medianoche de Madrid. Si te saltas un día, se reinicia la ruta; conservas los premios ganados. La recompensa de entrada es independiente de la trivia.</p>`);
}
function exchangeDialog(){
 const preview=duplicateExchangePreview(state);
 openModal('Canjea repetidas por millas',`<p class="pp-subtitle">Tienes ${preview.copies} copias adicionales. Conservas siempre una de cada edición.</p><div class="pp-exchange-list">${preview.items.map(item=>{const c=parseCard(item.key);return `<div><span><strong>${c.place.name}</strong><small>${c.rarity.name} · ${c.finish==='holo'?'holográfica':'normal'} · ${item.copies} ${item.copies===1?'copia':'copias'}</small></span><b>+${item.miles} millas</b></div>`;}).join('')}</div><div class="pp-info-box">Total del canje: <strong>${preview.miles} millas</strong></div>${preview.copies?button('Confirmar canje · '+preview.miles+' millas','exchange-confirm','pp-button-full'):''}<p class="pp-hint">Las copias canjeadas salen de tu inventario. Las millas te permiten elegir una carta Rara que te falte.</p>`);
}
function triviaEntry(label='Jugar'){
 const {count,nextAt}=triviaLifeStatus(state);
 const refill=nextAt?new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'}).format(nextAt):null;
 const status=`${count} ${count===1?'vida':'vidas'}${refill?` · Siguiente a las ${refill} (Madrid)`:''}`;
 return `<div class="pp-reward-row"><div class="pp-reward-icon">${icon('brain')}</div><div class="pp-reward-copy"><strong>Trivia de viajes</strong><p>${status}</p></div><button type="button" class="pp-textbutton" data-action="quiz-start" ${count?'':'disabled'}>${label} ${icon('arrow-up-right')}</button></div>`;
}
function home(){
 const count=knownKeys().length;
 return `<div class="pp-home-layout"><div class="pp-home-feature"><p class="pp-kicker">Cada lugar guarda una historia</p><h1>El mundo,<br>carta a carta.</h1><p class="pp-subtitle">Juega. Abre un sobre. Descubre algo extraordinario.</p>
 <section class="pp-hero pp-new-hero"><img src="assets/art-paris.jpg" alt="Ilustración de la Torre Eiffel"><div class="pp-hero-content"><span class="pp-chip">${icon('sparkles')} ${PLACES.length} LUGARES POR DESCUBRIR</span><div><h2>Tu próxima<br>gran historia.</h2><p>Descubre lugares en edición normal y holográfica.</p><div class="pp-hero-actions">${button(state.welcomeUsed?'Descubrir sobres '+icon('arrow-right'):'Abrir mi regalo '+icon('gift'),'packs','pp-button-light')}<span>${state.welcomeUsed?'Desde 100 monedas':'Una Épica o superior garantizada'}</span></div></div></div></section>
 </div><aside class="pp-home-side" aria-label="Tu progreso y reto">${dailyPanel()}<div class="pp-section-title"><h2>Tu primera colección</h2><span>${count} / ${EDITION_COUNT} ediciones</span></div><div class="pp-album"><span class="pp-album-icon">${icon('book-open')}</span><div class="pp-album-body"><h3>Iconos del mundo</h3><p>${placesFound()} de ${PLACES.length} lugares · ${count} ediciones conseguidas</p><div class="pp-progress-track" role="progressbar" aria-label="Ediciones conseguidas" aria-valuenow="${count}" aria-valuemin="0" aria-valuemax="${EDITION_COUNT}"><div class="pp-progress-fill" style="width:${count/EDITION_COUNT*100}%"></div></div></div></div>
 ${triviaEntry()}
 <div class="pp-reward-row"><div class="pp-reward-icon">${icon('compass')}</div><div class="pp-reward-copy"><strong>Mayor o menor</strong><p>Compara monumentos y lugares del mundo.</p></div><button type="button" class="pp-textbutton" data-action="compare-start">Comparar ${icon('arrow-up-right')}</button></div>
 <button type="button" class="pp-link" data-action="rarities">Conoce las rarezas ${icon('arrow-right')}</button></aside></div>`;
}
function packs(){
 const p=PACKS.find(p=>p.id===packChoice);const used=p.id==='welcome'&&state.welcomeUsed;const ticket=p.id==='expedition'&&state.expeditionTickets>0;const canBuy=!used&&(ticket||state.coins>=p.cost);
 return `<p class="pp-kicker">La mejor parte empieza aquí</p><h1>Rompe el sello.<br>Descubre el mundo.</h1><div class="pp-shop-layout"><div class="pp-pack-options" role="group" aria-label="Elegir sobre">${PACKS.map(p=>`<button type="button" data-pack="${p.id}" aria-pressed="${p.id===packChoice}">${p.shortName}<span>${p.id==='expedition'&&state.expeditionTickets?`${state.expeditionTickets} de regalo`:p.cost?`${p.cost} monedas`:state.welcomeUsed?'Recogido':'Gratis'}</span></button>`).join('')}</div>
 <div class="pp-pack-area pp-shop-art">${packArt(p)}</div><div class="pp-pack-bottom pp-shop-description"><h2>${p.name}</h2><p>${p.subtitle}<br><strong>${p.guarantee}</strong></p>
 <button type="button" class="pp-button pp-button-full" data-action="buy-pack" ${canBuy?'':'disabled'}>${used?'Ya recogido':ticket?'Abrir regalo · Gran expedición':p.cost?'Abrir sobre · '+icon('coins')+' '+p.cost:'Abrir sobre de bienvenida'}</button>
 <button type="button" class="pp-textbutton" data-action="odds" data-pack-id="${p.id}">Ver probabilidades y garantías ${icon('info')}</button>
 ${!canBuy&&!used?`<p class="pp-hint">Te faltan ${p.cost-state.coins} monedas.</p>${button('Jugar el reto','quiz-start','pp-button-secondary pp-button-full')}`:''}
 <p class="pp-hint">${p.lastHoloChance===1?'Tercera carta holográfica. Las dos primeras tienen un 10 % cada una.':'10 % de acabado holográfico por carta.'}<br>Guarda las repetidas y canjéalas por millas cuando quieras.</p></div></div>`;
}
function collection(){
 const keys=knownKeys(),exchange=duplicateExchangePreview(state);const filtered=keys.map(parseCard).filter(c=>(rarityFilter==='all'||c.rarity.id===rarityFilter)&&(!onlyHolo||c.finish==='holo')).sort((a,b)=>b.rarity.rank-a.rarity.rank||a.place.number.localeCompare(b.place.number)||a.finish.localeCompare(b.finish));
 return `<p class="pp-kicker">Tu colección de historias</p><h1>Mi pasaporte.</h1><div class="pp-collection-head"><div><h3>Iconos del mundo</h3><p class="pp-subtitle">${placesFound()} lugares · ${keys.filter(k=>parseCard(k).finish==='holo').length} holográficas</p></div><div class="pp-count">${keys.length}<span>/ ${EDITION_COUNT}</span></div></div><div class="pp-progress-track"><div class="pp-progress-fill" style="width:${keys.length/EDITION_COUNT*100}%"></div></div>
 <div class="pp-filters"><label>Rareza<select id="pp-rarity-filter"><option value="all">Todas las rarezas</option>${RARITIES.map(r=>`<option value="${r.id}" ${r.id===rarityFilter?'selected':''}>${r.name}</option>`).join('')}</select></label><label class="pp-holo-filter"><input type="checkbox" id="pp-holo-filter" ${onlyHolo?'checked':''}>Solo holográficas</label></div>
 <div class="pp-card-gallery">${filtered.map(c=>`<button type="button" class="pp-card-button" data-card="${c.key}" aria-label="${c.place.name}, ${c.rarity.name}, ${c.finish==='holo'?'holográfica':'normal'}">${travelCard(c.key,{small:true})}${state.owned[c.key]>1?`<span class="pp-copy-count">${state.owned[c.key]} copias</span>`:''}</button>`).join('')}</div>
 ${!filtered.length?`<div class="pp-empty">${icon('sparkles')}<h3>Tu próxima joya está por llegar.</h3><p>Aún no tienes cartas con este acabado y rareza.</p>${button('Descubrir sobres','packs','pp-button-secondary')}</div>`:''}
 <div class="pp-craft-banner"><span>${icon('plane')}</span><div><h3>Tus repetidas te llevan más lejos</h3><p>${exchange.copies} copias para canjear · ${exchange.miles} millas disponibles en esas copias.</p></div><button type="button" class="pp-textbutton" data-action="exchange-menu" ${exchange.copies?'':'disabled'}>Canjear repetidas ${icon('arrow-up-right')}</button></div><div class="pp-miles-use"><p>Consigue una carta Rara que te falte por ${CRAFT_COST} millas.</p><button type="button" class="pp-textbutton" data-action="craft-menu">Usar mis millas ${icon('arrow-up-right')}</button></div>
 <p class="pp-hint">Cada lugar tiene una rareza fija y dos acabados: normal y holográfico.</p>`;
}
function opening(){
 const pack=PACKS.find(p=>p.id===state.pendingPack.packId);const p=state.pendingPack;
 if(p.stage==='sealed')return `<div class="pp-opening"><p class="pp-kicker">Tu expedición está a punto de empezar</p><h1>Tres cartas.<br>Un mundo de posibilidades.</h1><div class="pp-pack-area pp-sealed-area">${packArt(pack,{opening:true})}</div><p class="pp-subtitle">${pack.guarantee}.</p>${button(tearing?'Abriendo…':'Romper el sello '+icon('scissors'),'tear-pack','pp-button-full',tearing?'disabled':'')}<p class="pp-hint">${p.payment==='ticket'?'Regalo de tu ruta de 30 días':pack.cost?'Sobre adquirido · '+pack.cost+' monedas':'Regalo de bienvenida'}</p></div>`;
 if(p.stage==='summary')return packSummary();
 const result=p.cards[p.index],c=parseCard(result.key);
 return `<div class="pp-opening"><p class="pp-kicker">${pack.name} · Carta ${p.index+1} de 3</p><h1>${p.revealed?c.rarity.rank>=5?'Un hallazgo extraordinario.':'Una nueva historia.':'¿Qué lugar te espera?'}</h1><button type="button" class="pp-flip ${p.revealed?'is-revealed':''} ${c.finish==='holo'?'has-holo':''}" data-action="reveal-card" data-rarity="${c.rarity.id}" ${p.revealed?'disabled':''} aria-label="${p.revealed?c.place.name+', '+c.rarity.name:'Revelar carta '+(p.index+1)}"><div class="pp-flip-inner"><div class="pp-card-back" aria-hidden="${p.revealed}"><span>PASAPORTE</span>${icon('compass')}<strong>El mundo,<br>carta a carta.</strong><span>TOCA PARA DESCUBRIR</span></div><div class="pp-card-front" aria-hidden="${!p.revealed}">${travelCard(result.key)}</div></div></button>
 <div id="pp-reveal-controls">${revealControls(result,p)}</div></div>`;
}
function revealControls(result,p){
 if(!p.revealed)return '<p class="pp-hint">Toca la carta para darle la vuelta.</p>';
 const c=parseCard(result.key);
 return `<p class="pp-reveal-note" role="status">${result.duplicate?result.miles?`${icon('plane')} Repetida · +${result.miles} millas ya recibidas`:`${icon('layers')} Repetida · copia guardada para canjear`:`${icon('badge-check')} Nueva en tu pasaporte`}${c.finish==='holo'?' · Holográfica':''}</p>${button(p.index<2?'Siguiente carta '+icon('arrow-right'):'Ver las tres cartas','next-card','pp-button-full')}`;
}
function packSummary(){
 const cards=state.pendingPack.cards,repeated=cards.filter(c=>c.duplicate&&!c.miles).length,fresh=cards.filter(c=>!c.duplicate).length;
 return `<div class="pp-opening pp-summary"><p class="pp-kicker">Expedición completada</p><h1>Tres historias<br>para tu pasaporte.</h1><div class="pp-summary-grid">${cards.map(result=>{const c=parseCard(result.key);return `<div><button type="button" class="pp-card-button" data-card="${c.key}" aria-label="${c.place.name}, ${c.rarity.name}, ${c.finish==='holo'?'holográfica':'normal'}">${travelCard(c.key,{small:true})}</button><p>${result.duplicate?result.miles?'Millas ya recibidas':'+1 copia':'Nueva'}</p></div>`;}).join('')}</div><div class="pp-summary-stats"><span>${icon('layers')} ${fresh} ${fresh===1?'edición nueva':'ediciones nuevas'}</span><span>${icon('layers')} ${repeated} ${repeated===1?'copia para canjear':'copias para canjear'}</span></div>${button('Ver mi colección '+icon('arrow-right'),'finish-pack','pp-button-full')}<p class="pp-hint">Tus cartas y las copias repetidas ya están guardadas.</p></div>`;
}
function comparison(question,answered){
 const entries=[question.base,question.candidate];
 return `<div class="pp-comparison"><h2 class="pp-question">${question.text}</h2><div class="pp-comparison-grid">${entries.map((entry,index)=>{
  const place=PLACES.find(p=>p.id===entry.place);
  return `<figure><img src="${place.art}" alt=""><figcaption><strong>${place.name}</strong><span>${index===0||answered?entry.label:'Por descubrir'}</span></figcaption></figure>`;
 }).join('')}</div></div>`;
}
function quiz(){
 const isTrivia=round.mode==='trivia';
 if(round.finished&&isTrivia){
  const question=round.questions[round.index];
  const missed=round.selected!==question.correct;
  return `<div class="pp-result"><div class="pp-result-icon">${icon('flag')}</div><h1 tabindex="-1">Fin de la partida</h1>${missed?`<p class="pp-subtitle">La respuesta correcta era <strong>${question.answers[question.correct]}</strong>.</p>`:''}<div class="pp-score">${round.score}</div><p class="pp-subtitle">Aciertos consecutivos</p><div class="pp-result-reward">${icon('coins')} +${round.reward} monedas</div>${triviaEntry('Volver a jugar')}${button('Volver a explorar','home','pp-button-secondary pp-button-full')}</div>`;
 }
 if(round.finished){
  const question=round.questions[round.index];
  if(round.selected!==question.correct)return `<div class="pp-result"><div class="pp-result-icon">${icon('flag')}</div><h1 tabindex="-1">Fin de la partida</h1><p class="pp-subtitle">La respuesta correcta era <strong>${question.answers[question.correct]}</strong>.</p><div class="pp-score">${round.score}<span> / 3</span></div><p class="pp-subtitle">Respuestas correctas</p>${button('Volver a jugar','compare-start','pp-button-full')}${button('Volver a explorar','home','pp-button-secondary pp-button-full')}</div>`;
  return `<div class="pp-result"><div class="pp-result-icon">${icon('flag')}</div><p class="pp-kicker">Reto completado</p><h1>La curiosidad<br>te lleva lejos.</h1><div class="pp-score">${round.score}<span> / 3</span></div><p class="pp-subtitle">Respuestas correctas</p><div class="pp-result-reward">${icon('coins')} +${round.reward} monedas</div><p class="pp-fact">${round.reward?'Tu próxima expedición está un poco más cerca.':'Hoy ya recogiste la recompensa. Vuelve mañana para ganar más.'}</p>${button('Descubrir sobres '+icon('arrow-right'),'packs','pp-button-full')}${button('Volver a explorar','home','pp-button-secondary pp-button-full')}</div>`;
 }
 const q=round.questions[round.index],answered=round.selected!==null;
 const isComparison=Boolean(q.base);
 const place=isComparison?null:PLACES.find(p=>p.id===q.place);
 const visual=place&&(place.photo||place.art);
 const last=round.index===round.questions.length-1;
 const difficulty={easy:'Fácil',medium:'Media',hard:'Difícil'}[q.difficulty];
 const progress=isTrivia?`${difficulty} · Racha ${round.score} · ×${String(triviaMultiplier(round.score)).replace('.',',')}`:`Pregunta ${round.index+1} de 3`;
 const feedback=isTrivia?`¡Correcto! +${round.answerReward} monedas`:'¡Correcto!';
 const hint=isTrivia?'Gana monedas por cada acierto. Un fallo termina la partida.':'Acierta las tres para ganar 125 monedas. Un fallo termina la partida. Premio una vez al día.';
 return `<div class="pp-quiz-layout ${isComparison?'pp-comparison-layout':''}"><div class="pp-quiz-top"><button type="button" class="pp-back" data-action="home">${icon('arrow-left')} Salir del reto</button><span>${progress}</span></div>${isComparison?comparison(q,answered):`<img class="pp-question-photo" src="${visual}" alt="${place.photo?'Lugar de la pregunta':'Ilustración del lugar de la pregunta'}">`}<div class="pp-quiz-body">${isComparison?'':`<h2 class="pp-question">${q.text}</h2>`}<div class="pp-answers">${q.answers.map((a,i)=>`<button type="button" class="pp-answer ${answered&&i===q.correct?'pp-answer-correct':''} ${answered&&i===round.selected&&i!==q.correct?'pp-answer-wrong':''}" data-answer="${i}" ${answered?'disabled':''}><span class="pp-answer-letter">${String.fromCharCode(65+i)}</span>${a}${answered&&i===q.correct?icon('check'):''}</button>`).join('')}</div>${answered?`<div class="pp-feedback" role="status"><strong>${feedback}</strong>${q.fact||''}${button(last?'Ver resultado':'Siguiente pregunta '+icon('arrow-right'),'quiz-next','pp-button-full')}</div>`:`<p class="pp-hint">${hint}</p>`}</div></div>`;
}
function render(){
 const coins=document.getElementById('pp-coins'),miles=document.getElementById('pp-miles');
 coins.textContent=formatBalance(state.coins);coins.parentElement.setAttribute('aria-label',`${exactBalance(state.coins)} monedas`);
 miles.textContent=formatBalance(state.miles);miles.parentElement.setAttribute('aria-label',`${exactBalance(state.miles)} millas`);
 root.dataset.view=state.pendingPack?'opening':round?(round.finished?'result':'quiz'):route;
 root.querySelectorAll('[data-tab]').forEach(b=>{if(b.dataset.tab===route)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');b.disabled=Boolean(state.pendingPack);});
 root.querySelector('.pp-brand-button').disabled=Boolean(state.pendingPack);
 main.innerHTML=state.pendingPack?opening():round?quiz():route==='sobres'?packs():route==='coleccion'?collection():home();icons();
}
function resetScroll(){window.scrollTo({top:0,behavior:'instant'});}
function navigate(next){if(state.pendingPack)return;route=next;round=null;if(modal.open)modal.close();render();persist();resetScroll();}
function openModal(title,content,trigger){focusReturn=trigger||document.activeElement;modal.innerHTML=`<div class="pp-modal-head"><h2>${title}</h2><button type="button" class="pp-modal-close" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>${content}`;if(!modal.open)modal.showModal();icons();}
function oddsDialog(packId){
 const p=PACKS.find(p=>p.id===packId)||PACKS[1];
 const lastHoloChance=p.lastHoloChance??HOLO_CHANCE;
 const holoPerPack=Math.round(10000*(1-(1-HOLO_CHANCE)**2*(1-lastHoloChance)));
 const holoOdds=lastHoloChance===HOLO_CHANCE?'Holográfica: '+pct(HOLO_CHANCE*10000)+' por carta':'Holográfica: '+pct(HOLO_CHANCE*10000)+' en las dos primeras cartas y '+pct(lastHoloChance*10000)+' en la tercera';
 openModal('Probabilidades · '+p.name,`<p class="pp-subtitle">Tres cartas por sobre. Si hay una garantía, se aplica a la tercera carta.</p><table class="pp-odds"><thead><tr><th>Rareza</th><th>Cartas 1 y 2</th><th>Carta 3</th></tr></thead><tbody>${RARITIES.map((r,i)=>`<tr><td>${rarityBadge(r)}</td><td>${pct(BASE_ODDS[i])}</td><td>${pct(p.lastOdds[i])}</td></tr>`).join('')}</tbody></table><div class="pp-info-box"><strong>${holoOdds}</strong><p>Probabilidad de conseguir al menos una holográfica en el sobre: ${pct(holoPerPack)}. El acabado se determina por separado, independientemente de la rareza. Una vez sorteada la rareza, todos los lugares de esa rareza tienen la misma probabilidad.</p></div><p class="pp-hint">${p.guarantee}. La probabilidad no aumenta con los sobres anteriores. En esta demo todo se resuelve en tu navegador.</p>`);
}
function raritiesDialog(){
 openModal('Rarezas de la colección',`<p class="pp-subtitle">Cada uno de los ${PLACES.length} lugares tiene una rareza fija y dos acabados. Hay ${EDITION_COUNT} ediciones para coleccionar.</p><div class="pp-rarity-guide">${RARITIES.map(r=>`<div>${rarityBadge(r)}<span>Canje por copia: ${r.miles} millas</span></div>`).join('')}</div><div class="pp-info-box"><strong>El brillo es una edición adicional</strong><p>Una holográfica tiene reflejos iridiscentes y aporta el doble de millas al canjear una copia repetida. El lugar y la ilustración se mantienen.</p></div><p class="pp-hint">Ilustraciones generadas con IA para este prototipo.</p>${button('Ver probabilidades del sobre clásico','odds','pp-button-full','data-pack-id="wander"')}`);
}
function cardDialog(key){
 const c=parseCard(key);if(!c)return;
 openModal(c.place.name,`<div class="pp-modal-card">${travelCard(key)}</div><p class="pp-fact">${c.place.fact}</p><div class="pp-detail-meta"><div>Continente<strong>${c.place.continent}</strong></div><div>Edición<strong>${c.rarity.name}</strong></div><div>Acabado<strong>${c.finish==='holo'?'Holográfica':'Normal'}</strong></div></div><p class="pp-hint">${state.owned[key]?'Esta edición ya está en tu colección.':'Ejemplo de edición de la colección.'}</p>`);
}
function craftDialog(){
 openModal('Elige tu próxima carta Rara',`<p class="pp-subtitle">Elige una edición normal que aún no tengas. Cuesta ${CRAFT_COST} millas.</p><div class="pp-craft-balance">${icon('plane')} Tienes ${state.miles} millas</div><div class="pp-craft-list">${PLACES.filter(p=>p.rarity==='rare').map(p=>{const owned=Boolean(state.owned[cardKey(p.id,'rare')]);return `<div><img src="${p.art}" alt=""><div><strong>${p.name}</strong><span>Rara · normal</span></div><button type="button" class="pp-button pp-button-secondary" data-craft="${p.id}" ${owned||state.miles<CRAFT_COST?'disabled':''}>${owned?'Conseguida':'Canjear · 80'}</button></div>`;}).join('')}</div>`);
}
modal.addEventListener('close',()=>{if(focusReturn?.isConnected)focusReturn.focus();});
root.addEventListener('change',e=>{if(e.target.id==='pp-rarity-filter'){rarityFilter=e.target.value;render();document.getElementById('pp-rarity-filter').focus();}if(e.target.id==='pp-holo-filter'){onlyHolo=e.target.checked;render();document.getElementById('pp-holo-filter').focus();}});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!root.contains(b)||b.disabled)return;
 try{
  if(b.dataset.tab){navigate(b.dataset.tab);return;}
  if(b.dataset.pack){packChoice=b.dataset.pack;render();return;}
  if(b.dataset.card){cardDialog(b.dataset.card);return;}
  if(b.dataset.craft){state=craftRare(state,b.dataset.craft);persist();modal.close();render();announce('Millas canjeadas. Tu carta Rara ya está en la colección.');return;}
  if(b.dataset.answer!==undefined&&round&&!round.finished&&round.selected===null){
   round.selected=Number(b.dataset.answer);
   const question=round.questions[round.index];
   if(round.mode==='trivia'){
    const result=awardTriviaAnswer(state,question,round.selected,round.score);
    state=result.state;round.answerReward=result.reward;round.reward+=result.reward;persist();
   }
   if(round.selected===question.correct)round.score++;
   else{
    round.finished=true;
    render();resetScroll();main.querySelector('h1').focus({preventScroll:true});return;
   }
   render();main.querySelector('[data-action="quiz-next"]').focus({preventScroll:true});return;
  }
  switch(b.dataset.action){
   case 'home':navigate('explorar');break;
   case 'packs':if(!state.welcomeUsed)packChoice='welcome';navigate('sobres');break;
   case 'close-modal':modal.close();break;
   case 'odds':oddsDialog(b.dataset.packId||packChoice);break;
   case 'rarities':raritiesDialog();break;
   case 'craft-menu':craftDialog();break;
   case 'daily-calendar':dailyDialog();break;
   case 'exchange-menu':exchangeDialog();break;
   case 'exchange-confirm':{const result=exchangeDuplicates(state);state=result.state;persist();modal.close();render();announce(`Has recibido ${result.preview.miles} millas. Conservas una copia de cada edición.`);break;}
   case 'buy-pack':state=buyPack(state,packChoice);round=null;persist();render();resetScroll();announce('Sobre adquirido. Tres cartas listas para descubrir.');break;
   case 'tear-pack':if(tearing)return;tearing=true;render();setTimeout(()=>{tearing=false;if(state.pendingPack){state.pendingPack.stage='cards';persist();render();resetScroll();announce('Sello abierto. Revela tu primera carta.');}},matchMedia('(prefers-reduced-motion: reduce)').matches?0:650);break;
   case 'reveal-card':{
    const p=state.pendingPack;if(!p||p.stage!=='cards'||p.revealed)return;p.revealed=true;persist();const c=parseCard(p.cards[p.index].key);const flip=main.querySelector('.pp-flip');flip.classList.add('is-revealed');flip.disabled=true;flip.setAttribute('aria-label',`${c.place.name}, ${c.rarity.name}`);flip.querySelector('.pp-card-front').setAttribute('aria-hidden','false');flip.querySelector('.pp-card-back').setAttribute('aria-hidden','true');main.querySelector('h1').textContent=c.rarity.rank>=5?'Un hallazgo extraordinario.':'Una nueva historia.';document.getElementById('pp-reveal-controls').innerHTML=revealControls(p.cards[p.index],p);icons();main.querySelector('[data-action="next-card"]').focus({preventScroll:true});announce(`${c.rarity.name}: ${c.place.name}${c.finish==='holo'?', holográfica':''}.`);break;
   }
   case 'next-card':{const p=state.pendingPack;if(!p||!p.revealed||p.stage!=='cards')return;if(p.index<2){p.index++;p.revealed=false;}else p.stage='summary';persist();render();resetScroll();break;}
   case 'finish-pack':state=claimPack(state);route='coleccion';rarityFilter='all';onlyHolo=false;persist();render();resetScroll();break;
   case 'quiz-start':{
    const result=startTrivia(state);
    state=result.state;route='explorar';round={mode:'trivia',questions:result.questions,index:0,selected:null,score:0,finished:false,reward:0};
    persist();render();resetScroll();break;
   }
   case 'compare-start':if(state.pendingPack)return;route='explorar';round={mode:'comparison',questions:dailyComparisons(dayInMadrid()),index:0,selected:null,score:0,finished:false,reward:0};render();resetScroll();break;
   case 'quiz-next':{
    if(!round||round.finished||round.selected===null)return;
    const isTrivia=round.mode==='trivia';
    if(round.index+1<round.questions.length){
     round.index++;round.selected=null;
    }else{
     round.finished=true;
     if(!isTrivia){
      const result=finishChallenge(state,round.score);
      state=result.state;round.reward=result.reward;persist();
     }
    }
    render();resetScroll();break;
   }
  }
 }catch(err){if(modal.open)modal.close();error(err.message||'No se ha podido completar la acción.');}
});
function updateDailyVisit(){
 if(document.hidden)return;
 const result=recordVisit(state);
 const lives=triviaLifeStatus(state);
 if(!result.reward&&lives.count===state.triviaLives.count)return;
 state={...result.state,triviaLives:lives};persist();
 if(result.reward||!round||round.finished)render();
 if(result.reward)announce('Recompensa de entrada: '+rewardText(result.reward)+'.');
}
const firstVisit=recordVisit(state);state=firstVisit.state;persist();render();
if(firstVisit.reward)announce('Recompensa de entrada: '+rewardText(firstVisit.reward)+'.');
window.addEventListener('focus',updateDailyVisit);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateDailyVisit();});
setInterval(updateDailyVisit,30000);
