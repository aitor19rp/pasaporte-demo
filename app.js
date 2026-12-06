import {holoMotionControl,installHoloMotion} from './holo-motion.js?v=2';
import {PLACES,EDITION_COUNT,RARITIES,PACKS,purchasedPack} from './data.js?v=46';
import {STORAGE_KEY,CRAFT_COST,initialState,restoreState,parseCard,cardKey,buyPack,claimPack,craftRare,dayInMadrid,triviaLifeStatus,startTrivia,spendGameLife,triviaMultiplier,comparisonMultiplier,awardTriviaAnswer,awardComparisonAnswer,recordVisit,visitReward,duplicateExchangePreview,exchangeDuplicates} from './game.js?v=46';
import {nextComparison} from './comparisons.js?v=18';
import {formatBalance,exactBalance,packOdds,packCatalog,packDetail,packReel,cardRevealBadge,packResultActions,pct,gamesHub,gameLaunch,gameScore,gameResult,lifeAvailability,lifeRefill,quizAutoAdvanceEnabled,scheduleQuizAdvance} from './ui.js?v=46';
import {createDropPanel} from './drop-preview.js?v=49';

const root=document.getElementById('pasaporte-preview');
const main=document.getElementById('pp-main');
const modal=document.getElementById('pp-modal');
installHoloMotion(root);
const accountEnabled=root.hasAttribute('data-drop-preview');
const params=new URLSearchParams(location.search);
const practice=!accountEnabled&&params.get('pruebas')==='1';
const testHolo=practice&&params.get('holo')==='1'?cardKey('bahrain-fort','legendary','holo'):null;
const storageKey=practice?STORAGE_KEY+':pruebas':STORAGE_KEY;
let raw=null;
try{
 const current=localStorage.getItem(storageKey);
 if(current)raw=JSON.parse(current);
 else if(!practice){
  const legacyKey='codex:visualization-widget-state-v2:'+JSON.stringify([location.pathname,location.search]);
  const legacy=JSON.parse(localStorage.getItem(legacyKey)||'null');raw=legacy?.modelContent||null;
 }
}catch{}
let state=raw?restoreState(raw):initialState();
if(practice)state.coins=Infinity;
let route=['explorar','juegos','coleccion','sobres'].includes(raw?.route)?raw.route:practice?'sobres':'explorar';
if(testHolo){
 state.owned[testHolo]??=1;
 if(!state.pendingPack)route='coleccion';
}
let packChoice=null;
let rarityFilter='all',onlyHolo=false,round=null,packLanding=false,focusReturn=null;
const icon=name=>`<i data-lucide="${name}" aria-hidden="true"></i>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let accountLayout='';
const dropPanel=createDropPanel({onUpdate:updateAccountUi,enabled:accountEnabled,onWelcome:()=>welcomeDialog(true),escape:esc,renderCard:(key,small=true,edition=null)=>travelCard(key,{small,edition}),renderFallbackName:key=>parseCard(key).place.name,findPlace:id=>PLACES.find(place=>place.id===id),renderIcons:icons,renderPack:(id,cardCount)=>packArt(purchasedPack(id),{cardCount})});
const button=(text,action,cls='',data='')=>`<button type="button" class="pp-button ${cls}" data-action="${action}" ${data}>${text}</button>`;
const knownKeys=()=>Object.keys(state.owned).filter(k=>parseCard(k));
const placesFound=()=>new Set(knownKeys().map(k=>parseCard(k).place.id)).size;
function persist(){try{localStorage.setItem(storageKey,JSON.stringify({...state,coins:practice?0:state.coins,route}));}catch{announce('El navegador no permite guardar el progreso. Puedes seguir jugando en esta sesión.');}}
function announce(message){document.getElementById('pp-announcer').textContent=message;}
function icons(){if(globalThis.lucide)globalThis.lucide.createIcons({attrs:{width:18,height:18}});}
function error(message){announce(message);const old=main.querySelector('.pp-error');if(old)old.remove();const p=document.createElement('p');p.className='pp-error';p.setAttribute('role','alert');p.textContent=message;main.prepend(p);}
function rarityBadge(r){return `<span class="pp-edition" data-rarity="${r.id}"><span aria-hidden="true">${r.symbol}</span> ${r.name}</span>`;}
function travelCard(key,{small=false,sample=false,edition=null}={}){
 const c=parseCard(key);if(!c)return '';const {place:p,rarity:r,finish}=c;
 return `<article class="pp-travel-card ${small?'pp-small-card':''} ${finish==='holo'?'pp-holo':''} ${edition?'pp-numbered-card':''}" data-rarity="${r.id}">
  ${r.rank>=5?'<span class="pp-atlas-compass" aria-hidden="true">'+icon('compass')+'</span>':''}
  <div class="pp-card-art"><img src="${p.art}" alt="Ilustración de ${p.name}" loading="${small?'lazy':'eager'}">${finish==='holo'?'<span class="pp-holo-label">HOLOGRÁFICA</span>':''}</div>
  <div class="pp-card-type"><span>${edition?'EDICIÓN LIMITADA':'ICONOS DEL MUNDO'}</span><span>${edition?'':p.number}</span></div>
  <div class="pp-card-name">${esc(edition?.name??p.name)}</div><div class="pp-card-city">${p.city} · ${p.country}</div>
  <div class="pp-card-bottom">${rarityBadge(r)}<span class="pp-card-year">${p.year}</span></div>
  ${edition?`<div class="pp-card-serial">${edition.serial===null?'Tirada de '+edition.supply+' ejemplares':'N.º '+edition.serial+' de '+edition.supply}</div>`:''}
  ${sample?'<span class="pp-sr">Ejemplo de diseño de carta</span>':''}
 </article>`;
}
function packArt(pack,{opening=false,cardCount=1}={}){
 return `<div class="pp-pack pp-pack-${pack.color} ${opening?'pp-pack-opening':''}" aria-hidden="true"><div class="pp-tear-strip">ABRE UN NUEVO DESTINO <span>↗</span></div><span class="pp-pack-label">PASAPORTE · COLECCIÓN I</span>${icon('compass')}<strong>Iconos<br>del mundo</strong><span class="pp-pack-edition">${pack.label}</span><small>${cardCount===1?'1 CARTA ILUSTRADA':cardCount+' CARTAS ILUSTRADAS'}</small></div>`;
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
function currencyGuide(){
 return `<section class="pp-currency-guide" aria-labelledby="pp-currency-guide-title">
 <h2 id="pp-currency-guide-title">Monedas y millas</h2>
 <div class="pp-currency-guide-items">
  <article><span class="pp-currency-icon pp-currency-coins">${icon('coins')}</span><div>
   <h3>Cómo conseguir monedas</h3>
   <p>Recibe monedas al entrar cada día y por cada acierto en Trivia o Mayor o menor. Úsalas para abrir sobres.</p>
   ${button('Ir a Juegos '+icon('arrow-right'),'games','pp-currency-link')}
  </div></article>
  <article><span class="pp-currency-icon pp-currency-miles">${icon('plane')}</span><div>
   <h3>Para qué sirven las millas</h3>
   <p>Canjea copias repetidas por millas en Mi pasaporte. Por ${CRAFT_COST} millas puedes elegir una carta Rara normal que te falte.</p>
   ${button('Ir a Mi pasaporte '+icon('arrow-right'),'collection','pp-currency-link')}
  </div></article>
 </div></section>`;
}
function home(){
 const account=dropPanel.account();
 const count=knownKeys().length;
 return `<div class="pp-home-layout"><div class="pp-home-feature"><p class="pp-kicker">Cada lugar guarda una historia</p><h1>El mundo,<br>carta a carta.</h1><p class="pp-subtitle">Juega. Abre un sobre. Descubre algo extraordinario.</p>
 <section class="pp-hero pp-new-hero"><img src="assets/art-paris.jpg" alt="Ilustración de la Torre Eiffel"><div class="pp-hero-content"><span class="pp-chip">${icon('sparkles')} ${PLACES.length} LUGARES POR DESCUBRIR</span><div><h2>Tu próxima<br>gran historia.</h2><p>Descubre lugares en edición normal y holográfica.</p><div class="pp-hero-actions">${button('Descubrir sobres '+icon('arrow-right'),'packs','pp-button-light')}<span>Desde ${exactBalance(PACKS[1].cost)} monedas</span></div></div></div></section>
 ${currencyGuide()}</div><aside class="pp-home-side" aria-label="Tu progreso">${account?'<div id="pp-drop-preview" data-location="home"></div>':dailyPanel()+`<div class="pp-section-title"><h2>Tu primera colección</h2><span>${count} / ${EDITION_COUNT} ediciones</span></div><div class="pp-album"><span class="pp-album-icon">${icon('book-open')}</span><div class="pp-album-body"><h3>Iconos del mundo</h3><p>${placesFound()} de ${PLACES.length} lugares · ${count} ediciones conseguidas</p><div class="pp-progress-track" role="progressbar" aria-label="Ediciones conseguidas" aria-valuenow="${count}" aria-valuemin="0" aria-valuemax="${EDITION_COUNT}"><div class="pp-progress-fill" style="width:${count/EDITION_COUNT*100}%"></div></div></div></div>
 <button type="button" class="pp-link" data-action="rarities">Conoce las rarezas ${icon('arrow-right')}</button>`}</aside></div>`;
}
function gamesPage(){
 const account=dropPanel.account();
 const heading=account?.gameView?'':'<h1>Juegos</h1>';
 if(account)return heading+'<div id="pp-drop-preview" data-location="games"></div>';
 const {count,nextAt}=triviaLifeStatus(state);
 return heading+gamesHub({lives:count,nextAt,bests:state.gameBests,
  trivia:gameLaunch('trivia'),
  comparison:gameLaunch('comparison'),
 });
}
function packs(){
 if(dropPanel.account())return '<h1>Sobres</h1><div id="pp-drop-preview"></div>';
 const pack=PACKS.find(item=>item.id===packChoice);
 return '<h1>Sobres</h1>'+(pack?packDetail(pack,state,false):packCatalog(state,false)+'<div id="pp-drop-preview"></div>');
}
function collection(){
 if(dropPanel.account())return '<h1>Mi pasaporte.</h1><div id="pp-drop-preview" data-location="collection"></div>';
 const keys=knownKeys(),exchange=duplicateExchangePreview(state);const filtered=keys.map(parseCard).filter(c=>(rarityFilter==='all'||c.rarity.id===rarityFilter)&&(!onlyHolo||c.finish==='holo')).sort((a,b)=>b.rarity.rank-a.rarity.rank||a.place.number.localeCompare(b.place.number)||a.finish.localeCompare(b.finish));
 return `<p class="pp-kicker">Tu colección de historias</p><h1>Mi pasaporte.</h1><div class="pp-collection-head"><div><h3>Iconos del mundo</h3><p class="pp-subtitle">${placesFound()} lugares · ${keys.filter(k=>parseCard(k).finish==='holo').length} holográficas</p></div><div class="pp-count">${keys.length}<span>/ ${EDITION_COUNT}</span></div></div><div class="pp-progress-track"><div class="pp-progress-fill" style="width:${keys.length/EDITION_COUNT*100}%"></div></div>
 <div class="pp-filters"><label>Rareza<select id="pp-rarity-filter"><option value="all">Todas las rarezas</option>${RARITIES.map(r=>`<option value="${r.id}" ${r.id===rarityFilter?'selected':''}>${r.name}</option>`).join('')}</select></label><label class="pp-holo-filter"><input type="checkbox" id="pp-holo-filter" ${onlyHolo?'checked':''}>Solo holográficas</label></div>
 <div class="pp-card-gallery">${filtered.map(c=>`<button type="button" class="pp-card-button" data-card="${c.key}" aria-label="${c.place.name}, ${c.rarity.name}, ${c.finish==='holo'?'holográfica':'normal'}">${travelCard(c.key,{small:true})}${state.owned[c.key]>1?`<span class="pp-copy-count">${state.owned[c.key]} copias</span>`:''}</button>`).join('')}</div>
 ${!filtered.length?`<div class="pp-empty">${icon('sparkles')}<h3>Tu próxima joya está por llegar.</h3><p>Aún no tienes cartas con este acabado y rareza.</p>${button('Descubrir sobres','packs','pp-button-secondary')}</div>`:''}
 <div class="pp-craft-banner"><span>${icon('plane')}</span><div><h3>Tus repetidas te llevan más lejos</h3><p>${exchange.copies} copias para canjear · ${exchange.miles} millas disponibles en esas copias.</p></div><button type="button" class="pp-textbutton" data-action="exchange-menu" ${exchange.copies?'':'disabled'}>Canjear repetidas ${icon('arrow-up-right')}</button></div><div class="pp-miles-use"><p>Consigue una carta Rara que te falte por ${CRAFT_COST} millas.</p><button type="button" class="pp-textbutton" data-action="craft-menu">Usar mis millas ${icon('arrow-up-right')}</button></div>
 <p class="pp-hint">Cada lugar tiene una rareza fija y dos acabados: normal y holográfico.</p><div id="pp-drop-preview" data-location="collection"></div>`;
}
function opening(){
 const pack=purchasedPack(state.pendingPack.packId);const p=state.pendingPack;
 if(p.stage==='sealed')return `<div class="pp-opening"><p class="pp-kicker">Tu expedición está a punto de empezar</p><h1>${p.cards.length===1?'Una carta por descubrir.':'Tres cartas por descubrir.'}</h1><div class="pp-pack-area pp-sealed-area">${packArt(pack,{opening:true,cardCount:p.cards.length})}</div><p class="pp-subtitle">${p.cards.length===1?pack.guarantee:'Sobre adquirido con tres cartas'}.</p>${button('Continuar apertura','tear-pack','pp-button-full')}<p class="pp-hint">${p.payment==='ticket'?'Regalo de tu ruta de 30 días':pack.cost?'Sobre adquirido':'Regalo de bienvenida'}</p></div>`;
 if(p.stage==='summary')return packSummary();
 const result=p.cards[p.index];
 const title=pack.name+(p.cards.length>1?' · Carta '+(p.index+1)+' de '+p.cards.length:'');
 if(!p.revealed)return `<section class="pp-opening pp-opening-reel"><p class="pp-kicker">${title}</p><h1>Tu próximo destino</h1>${button('Revelar carta','reveal-card','pp-button-full')}</section>`;
 const c=parseCard(result.key);
 if(packLanding)return `<section class="pp-opening"><p class="pp-kicker">${title}</p><h1>Tu próximo destino</h1>${packReel(pack,'pack-land',c)}</section>`;
 return `<section class="pp-opening pp-opening-result" data-card-status="${result.duplicate?'duplicate':'new'}" style="--reveal-tone:${c.rarity.color}"><p class="pp-kicker">${title}</p>${cardRevealBadge(result,c.finish)}
 <button type="button" class="pp-flip is-revealed ${c.finish==='holo'?'has-holo':''}" data-action="reveal-card" data-rarity="${c.rarity.id}" data-finish="${c.finish}" disabled aria-label="${c.place.name}, ${c.rarity.name}"><div class="pp-flip-inner"><div class="pp-card-front">${travelCard(result.key)}</div></div></button>
 <h1 tabindex="-1">${c.place.name}</h1>${holoMotionControl(c.finish)}<div id="pp-reveal-controls">${revealControls(p,pack)}</div></section>`;
}
function startPackSpin(){
 const pack=state.pendingPack;
 pack.stage='cards';
 pack.revealed=true;
 packLanding=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 persist();render();resetScroll();
 if(packLanding)main.querySelector('[data-action="pack-land"]')?.focus({preventScroll:true});
 else showPackResult();
}
function showPackResult(){
 resetScroll();
 main.querySelector('.pp-opening-result').classList.add('pp-reveal-arrival');
 main.querySelector('.pp-opening-result h1').focus({preventScroll:true});
 const c=parseCard(state.pendingPack.cards[state.pendingPack.index].key);
 announce(`${c.place.name}: ${c.rarity.name}${c.finish==='holo'?', holográfica':''}.`);
}
function revealControls(p,pack){
 return p.cards.length===1?packResultActions(pack,state):button(p.index+1<p.cards.length?'Siguiente carta '+icon('arrow-right'):'Ver las tres cartas','next-card','pp-button-full');
}
function packSummary(){
 const cards=state.pendingPack.cards,repeated=cards.filter(c=>c.duplicate&&!c.miles).length,fresh=cards.filter(c=>!c.duplicate).length;
 return `<div class="pp-opening pp-summary"><p class="pp-kicker">Expedición completada</p><h1>${cards.length===1?'Una historia para tu pasaporte.':'Tres historias para tu pasaporte.'}</h1><div class="pp-summary-grid">${cards.map(result=>{const c=parseCard(result.key);return `<div><button type="button" class="pp-card-button" data-card="${c.key}" aria-label="${c.place.name}, ${c.rarity.name}, ${c.finish==='holo'?'holográfica':'normal'}">${travelCard(c.key,{small:true})}</button><p>${result.duplicate?result.miles?'Millas ya recibidas':'+1 copia':'Nueva'}</p></div>`;}).join('')}</div><div class="pp-summary-stats"><span>${icon('layers')} ${fresh} ${fresh===1?'edición nueva':'ediciones nuevas'}</span><span>${icon('layers')} ${repeated} ${repeated===1?'copia para canjear':'copias para canjear'}</span></div>${button('Ver mi colección '+icon('arrow-right'),'finish-pack','pp-button-full')}${button('Abrir otro sobre','repeat-pack','pp-button-secondary pp-button-full')}<p class="pp-hint">${cards.length===1?'Tu carta ya está guardada.':'Tus cartas y las copias repetidas ya están guardadas.'}</p></div>`;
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
 if(round.finished&&!round.reviewingMiss){
  const question=round.questions[round.index];
  const missed=round.selected!==question.correct;
  const answerDetail=missed?`<p class="pp-subtitle">La respuesta correcta era <strong>${question.answers[question.correct]}</strong>.</p>`+(!isTrivia?comparison(question,true):`<p>${question.fact}</p>`):'';
  const lives=triviaLifeStatus(state);
  const start=isTrivia?'quiz-start':'compare-start';
  return gameResult({score:round.score,reward:round.reward,best:state.gameBests[round.mode],answerDetail,
   actions:button('Volver a jugar',start,'pp-button-full','data-life-start'+(lives.count?'':' disabled'))+button('Volver a Juegos','games','pp-button-secondary pp-button-full'),
  });
 }
 const q=round.questions[round.index],answered=round.selected!==null;
 const isComparison=Boolean(q.base);
 const place=isComparison?null:PLACES.find(p=>p.id===q.place);
 const visual=place&&(place.photo||place.art);
 const last=isTrivia&&round.index===round.questions.length-1;
 const difficulty={easy:'Fácil',medium:'Media',hard:'Difícil'}[q.difficulty];

 const feedback=round.reviewingMiss?'Respuesta incorrecta':`¡Correcto! +${round.answerReward} monedas`;
 const hint='Gana monedas por cada acierto. Un fallo termina la partida.';
 return `<div class="pp-quiz-layout ${isComparison?'pp-comparison-layout':''}"><div class="pp-quiz-top"><button type="button" class="pp-back" data-action="games">${icon('arrow-left')} Salir del reto</button>${difficulty?`<span>${difficulty}</span>`:''}${gameScore(round.reward,round.score,(isComparison?comparisonMultiplier:triviaMultiplier)(round.score))}</div>${isComparison?comparison(q,answered):`<img class="pp-question-photo" src="${visual}" alt="${place.photo?'Lugar de la pregunta':'Ilustración del lugar de la pregunta'}">`}<div class="pp-quiz-body">${isComparison?'':`<h2 class="pp-question">${q.text}</h2>`}<div class="pp-answers${isComparison?' pp-comparison-answers':''}">${q.answers.map((a,i)=>`<button type="button" class="pp-answer ${answered&&i===q.correct?'pp-answer-correct':''} ${answered&&i===round.selected&&i!==q.correct?'pp-answer-wrong':''}" data-answer="${i}" ${answered?'disabled':''}><span class="pp-answer-letter" ${isComparison?'aria-hidden="true"':''}>${isComparison?(i===0?'↓':'↑'):String.fromCharCode(65+i)}</span>${a}${answered&&i===q.correct?icon('check')+'<span class="pp-sr"> · Respuesta correcta</span>':answered&&i===round.selected?'<span class="pp-sr"> · Tu respuesta incorrecta</span>':''}</button>`).join('')}</div>${answered?`<div class="pp-feedback" role="status"><strong>${feedback}</strong>${q.fact||''}${button(last||round.reviewingMiss?'Ver resultado':'Siguiente pregunta '+icon('arrow-right'),'quiz-next','pp-button-full')}</div>`:`<p class="pp-hint">${hint}</p>`}</div></div>`;
}
function renderBalances(){
 const account=dropPanel.account();
 const coinBalance=account?.coins??state.coins,mileBalance=account?.state.miles??state.miles;
 const coins=document.getElementById('pp-coins'),miles=document.getElementById('pp-miles');
 coins.textContent=practice?'∞':formatBalance(coinBalance);coins.parentElement.setAttribute('aria-label',practice?'Monedas ilimitadas de prueba':`${exactBalance(coinBalance)} monedas`);
 miles.textContent=formatBalance(mileBalance);miles.parentElement.setAttribute('aria-label',`${exactBalance(mileBalance)} millas`);
}

function updateAccountUi(){
 const account=dropPanel.account();
 const layout=account?account.name+':'+(route==='juegos'?account.gameView??'home':''):'';
 if(layout!==accountLayout){
  const gameTransition=route==='juegos'&&(Boolean(account?.gameView)||/:(quiz|result)$/.test(accountLayout));
  accountLayout=layout;render();
  if(gameTransition)resetScroll();
  return true;
 }
 renderBalances();return false;
}

function render(){
 renderBalances();
 root.dataset.view=state.pendingPack?'opening':round?(round.finished&&!round.reviewingMiss?'result':'quiz'):(route==='juegos'?dropPanel.account()?.gameView??route:route);
 root.querySelectorAll('[data-tab]').forEach(b=>{if(b.dataset.tab===route)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');b.disabled=Boolean(state.pendingPack);});
 root.querySelector('.pp-brand-button').disabled=Boolean(state.pendingPack);
 main.innerHTML=state.pendingPack?opening():round?quiz():route==='sobres'?packs():route==='coleccion'?collection():route==='juegos'?gamesPage():home();dropPanel.render();icons();
}
function resetScroll(){window.scrollTo({top:0,behavior:'instant'});}
function navigate(next){if(state.pendingPack)return;packChoice=null;dropPanel.resetPackSelection();route=next;round=null;if(modal.open)modal.close();render();persist();resetScroll();if(next==='sobres'||next==='coleccion'||next==='juegos')void dropPanel.refresh();}
function openModal(title,content,trigger){focusReturn=trigger||document.activeElement;modal.innerHTML=`<div class="pp-modal-head"><h2>${title}</h2><button type="button" class="pp-modal-close" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>${content}`;if(!modal.open)modal.showModal();icons();}
function welcomeDialog(account=false){
 const pack=PACKS.find(item=>item.id==='welcome');
 openModal('Tu sobre de bienvenida',`<p class="pp-subtitle">Tu primera carta es un regalo. ${pack.guarantee}.</p>
 ${packOdds(pack)}
 ${button('Abrir regalo',account?'account-welcome-open':'welcome-open','pp-button-full')}`);
}
function gameIntro(mode,trigger){
 const account=dropPanel.account();
 const {count,nextAt}=account?.triviaLives??triviaLifeStatus(state);
 const compare=mode==='comparison';
 const title=compare?'Mayor o menor':'Trivia de viajes';
 const rules=compare?[
  'Compara alturas, hitos históricos y fechas de Patrimonio Mundial. El segundo valor permanece oculto.',
  'Al acertar, el segundo destino se convierte en la referencia de la siguiente ronda.',
  'Gana 200 monedas por acierto. A partir del cuarto acierto ganas 240 y desde el duodécimo, 280.',
 ]:[
  'Elige una de las cuatro respuestas para cada pregunta de viajes.',
  'Cada acierto vale 60, 72 o 90 monedas según la dificultad, antes del multiplicador.',
  'Mantén la racha para aumentar el multiplicador hasta ×2.',
 ];
 const start=account?(compare?'drop-compare-start':'drop-trivia-start'):(compare?'compare-start':'quiz-start');
 openModal(title,`<div class="pp-game-intro"><ul class="pp-game-rules">${rules.map(rule=>`<li>${rule}</li>`).join('')}</ul>
 <p>Un fallo termina la partida. Conservas las monedas de los aciertos.</p>
 <p class="pp-game-intro-lives"><span data-life-count>${lifeAvailability(count)}</span><span data-life-refill>${lifeRefill(nextAt)}</span> · Empezar cuesta una vida.</p>
 ${button('Empezar partida',start,'pp-button-full','data-life-start'+(count?'':' disabled'))}</div>`,trigger);
}
function oddsDialog(packId){
 const p=PACKS.find(p=>p.id===packId)||PACKS[1];
 openModal('Probabilidades · '+p.name,packOdds(p));
}
function raritiesDialog(){
 openModal('Rarezas de la colección',`<p class="pp-subtitle">Cada uno de los ${PLACES.length} lugares tiene una rareza fija y dos acabados. Hay ${EDITION_COUNT} ediciones para coleccionar.</p><div class="pp-rarity-guide">${RARITIES.map(r=>`<div>${rarityBadge(r)}<span>Canje por copia: ${r.miles} millas</span></div>`).join('')}</div><div class="pp-info-box"><strong>El brillo es una edición adicional</strong><p>Una holográfica tiene reflejos iridiscentes y aporta el doble de millas al canjear una copia repetida. El lugar y la ilustración se mantienen.</p></div><p class="pp-hint">Ilustraciones generadas con IA para este prototipo.</p>${button('Ver probabilidades del sobre clásico','odds','pp-button-full','data-pack-id="wander"')}`);
}
function cardDialog(key,edition=null,trigger){
 const c=parseCard(key);if(!c)return;
 const owned=(dropPanel.account()?.state??state).owned[key];
 openModal(esc(edition?.name??c.place.name),`<div class="pp-modal-card">${travelCard(key,{edition})}</div>${holoMotionControl(c.finish)}<p class="pp-fact">${c.place.fact}</p><div class="pp-detail-meta"><div>Continente<strong>${c.place.continent}</strong></div><div>Edición<strong>${c.rarity.name}</strong></div><div>Acabado<strong>${c.finish==='holo'?'Holográfica':'Normal'}</strong></div></div> ${edition?.serial===null?`<p class="pp-hint">Vista previa de la tirada. ${pct(edition.chance)} de probabilidad por apertura · ${edition.price} monedas. El número se asigna al conseguir la carta.</p>`:edition?'':`<p class="pp-hint">${owned?'Esta edición ya está en tu colección.':'Ejemplo de edición de la colección.'}</p>`}`,trigger);
}
function craftDialog(){
 openModal('Elige tu próxima carta Rara',`<p class="pp-subtitle">Elige una edición normal que aún no tengas. Cuesta ${CRAFT_COST} millas.</p><div class="pp-craft-balance">${icon('plane')} Tienes ${state.miles} millas</div><div class="pp-craft-list">${PLACES.filter(p=>p.rarity==='rare').map(p=>{const owned=Boolean(state.owned[cardKey(p.id,'rare')]);return `<div><img src="${p.art}" alt=""><div><strong>${p.name}</strong><span>Rara · normal</span></div><button type="button" class="pp-button pp-button-secondary" data-craft="${p.id}" ${owned||state.miles<CRAFT_COST?'disabled':''}>${owned?'Conseguida':'Canjear · 80'}</button></div>`;}).join('')}</div>`);
}
modal.addEventListener('close',()=>{if(focusReturn?.isConnected)focusReturn.focus();});
root.addEventListener('change',e=>{if(dropPanel.changeFilter(e.target))return;if(e.target.id==='pp-rarity-filter'){rarityFilter=e.target.value;render();document.getElementById('pp-rarity-filter').focus();}if(e.target.id==='pp-holo-filter'){onlyHolo=e.target.checked;render();document.getElementById('pp-holo-filter').focus();}});
root.addEventListener('submit',e=>{
 if(e.target.id!=='pp-drop-account-form')return;
 e.preventDefault();dropPanel.submitAccount(e.target);
});
root.addEventListener('animationend',e=>{
 if(e.animationName==='pp-envelope-reel')e.target.closest('.pp-reel')?.querySelector('[data-reel-reveal]:enabled')?.click();
});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!root.contains(b)||b.disabled)return;
 try{
  if(b.dataset.tab){navigate(b.dataset.tab);return;}
  if(b.dataset.pack){packChoice=b.dataset.pack;render();resetScroll();main.querySelector('.pp-pack-detail h2').focus({preventScroll:true});return;}
  if(b.dataset.numberedCard){
   const numbered=dropPanel.numberedCard(b.dataset.numberedCard);
   if(numbered)cardDialog(numbered.key,numbered.edition,b);
   return;
  }
  if(b.dataset.card){cardDialog(b.dataset.card,null,b);return;}
  if(b.dataset.craft){state=craftRare(state,b.dataset.craft);persist();modal.close();render();announce('Millas canjeadas. Tu carta Rara ya está en la colección.');return;}
  if(b.dataset.answer!==undefined&&round&&!round.finished&&round.selected===null){
   round.selected=Number(b.dataset.answer);
   const question=round.questions[round.index];
   const result=round.mode==='trivia'?awardTriviaAnswer(state,question,round.selected,round.score):
    awardComparisonAnswer(state,round.selected===question.correct,round.score);
   state=result.state;round.answerReward=result.reward;round.reward+=result.reward;
   if(round.selected===question.correct){
    round.score++;
    state.gameBests={...state.gameBests,[round.mode]:Math.max(round.score,state.gameBests[round.mode])};
    persist();
   }else{
    round.finished=true;
    round.reviewingMiss=round.mode==='trivia'&&quizAutoAdvanceEnabled();
    if(!round.reviewingMiss){
     render();resetScroll();main.querySelector('h1').focus({preventScroll:true});return;
    }
   }
   render();
   const next=main.querySelector('[data-action="quiz-next"]');
   next.focus({preventScroll:true});
   scheduleQuizAdvance(next,round.mode,round.reviewingMiss);
   return;
  }
  switch(b.dataset.action){
   case 'home':navigate('explorar');break;
   case 'games':navigate('juegos');break;
   case 'collection':navigate('coleccion');break;
   case 'packs':navigate('sobres');break;
   case 'pack-back':{const previous=packChoice;packChoice=null;render();main.querySelector(`[data-pack="${previous}"]`)?.focus();break;}
   case 'close-modal':modal.close();break;
   case 'welcome-open':
    modal.close();route='sobres';state=buyPack(state,'welcome');startPackSpin();break;
   case 'account-welcome-open':
    navigate('sobres');void dropPanel.accountPack('buy','welcome');break;
   case 'game-intro':gameIntro(b.dataset.choice,b);break;
   case 'odds':oddsDialog(b.dataset.packId||packChoice);break;
   case 'rarities':raritiesDialog();break;
   case 'craft-menu':craftDialog();break;
   case 'daily-calendar':dailyDialog();break;
   case 'exchange-menu':exchangeDialog();break;
   case 'exchange-confirm':{const result=exchangeDuplicates(state);state=result.state;persist();modal.close();render();announce(`Has recibido ${result.preview.miles} millas. Conservas una copia de cada edición.`);break;}
   case 'drop-account-register':
   case 'drop-account-login':
   case 'drop-account-logout':
   case 'drop-account-cancel':dropPanel.accountAction(b.dataset.action);break;
   case 'drop-pack-select':
   case 'drop-pack-back':
   case 'drop-pack-buy':
   case 'drop-pack-tear':
   case 'drop-pack-reveal':
   case 'drop-pack-land':
   case 'drop-pack-next':
   case 'drop-pack-exchange':
   case 'drop-pack-craft':
   case 'drop-pack-finish':void dropPanel.accountPack(b.dataset.action.slice('drop-pack-'.length),b.dataset.choice);break;
   case 'drop-card-preview':{
    const example=dropPanel.limitedExample();
    if(example)cardDialog(example.key,example.edition,b);
    break;
   }
   case 'open-limited-drop':void dropPanel.open();break;
   case 'drop-leaderboard-view':
   case 'drop-leaderboard-join':
   case 'drop-leaderboard-leave':
   case 'drop-leaderboard-close':void dropPanel.leaderboardAction(b.dataset.action.slice('drop-leaderboard-'.length));break;
   case 'drop-trivia-start':
   case 'drop-compare-start':if(modal.open)modal.close();void dropPanel.play(b.dataset.action);break;
   case 'drop-trivia-answer':
   case 'drop-trivia-next':
   case 'drop-trivia-exit':void dropPanel.play(b.dataset.action,b.dataset.choice);break;
   case 'buy-pack':
    state=buyPack(state,packChoice);packChoice=null;round=null;startPackSpin();break;
   case 'tear-pack':
   case 'reveal-card':
    if(state.pendingPack&&!state.pendingPack.revealed&&state.pendingPack.stage!=='summary')startPackSpin();
    break;
   case 'pack-land':{
    packLanding=false;render();showPackResult();break;
   }
   case 'next-card':{const p=state.pendingPack;if(!p||!p.revealed||p.stage!=='cards')return;if(p.index+1<p.cards.length){p.index++;startPackSpin();break;}p.stage='summary';persist();render();resetScroll();break;}
   case 'pack-result-back':
    state=claimPack(state);packChoice=null;navigate('sobres');
    main.querySelector('[data-pack]')?.focus({preventScroll:true});break;
   case 'pack-result-open':
    state=buyPack(claimPack(state),state.pendingPack.packId);startPackSpin();break;
   case 'finish-pack':state=claimPack(state);route='coleccion';rarityFilter='all';onlyHolo=false;persist();render();resetScroll();break;
   case 'repeat-pack':{
    const id=state.pendingPack.packId;
    state=claimPack(state);route='sobres';
    packChoice=id==='welcome'||!PACKS.some(pack=>pack.id===id)?null:id;
    persist();render();resetScroll();break;
   }
   case 'quiz-start':{
    if(modal.open)modal.close();
    const result=startTrivia(state);
    state=result.state;route='juegos';round={mode:'trivia',questions:result.questions,index:0,selected:null,score:0,finished:false,reward:0};
    persist();render();resetScroll();break;
   }
   case 'compare-start':{
    if(modal.open)modal.close();
    state=spendGameLife(state);route='juegos';
    round={mode:'comparison',questions:[nextComparison()],index:0,selected:null,score:0,finished:false,reward:0};
    persist();render();resetScroll();break;
   }
   case 'quiz-next':{
    if(round?.reviewingMiss){
     round.reviewingMiss=false;render();resetScroll();main.querySelector('h1').focus({preventScroll:true});break;
    }
    if(!round||round.finished||round.selected===null)return;
    if(round.mode==='comparison')round.questions.push(nextComparison(round.questions[round.index],Math.random,round.questions));
    if(round.index+1<round.questions.length){
     round.index++;round.selected=null;
    }else round.finished=true;
    render();resetScroll();break;
   }
  }
 }catch(err){if(modal.open)modal.close();error(err.message||'No se ha podido completar la acción.');}
});
function updateDailyVisit(){
 if(document.hidden)return;
 dropPanel.checkUpdates(dayInMadrid());
 if(dropPanel.account())return;
 const result=recordVisit(state);
 const lives=triviaLifeStatus(state);
 if(!result.reward&&lives.count===state.triviaLives.count)return;
 state={...result.state,triviaLives:lives};persist();
 if(result.reward||!round||round.finished)render();
 if(result.reward)announce('Recompensa de entrada: '+rewardText(result.reward)+'.');
}
let lastLifeRefresh=0;
function updateLifeClock(){
 if(document.hidden)return;
 const counters=root.querySelectorAll('[data-life-count]');
 const starts=root.querySelectorAll('[data-life-start]');
 if(!counters.length&&!starts.length)return;
 const account=dropPanel.account();
 const now=Date.now();
 const lives=account?.triviaLives??triviaLifeStatus(state,now);
 for(const counter of counters)counter.textContent=lifeAvailability(lives.count);
 for(const refill of root.querySelectorAll('[data-life-refill]'))refill.textContent=lifeRefill(lives.nextAt,now);
 for(const start of starts)start.disabled=!lives.count;
 if(account&&lives.nextAt!==null&&lives.nextAt<=now&&now-lastLifeRefresh>=5000){
  lastLifeRefresh=now;dropPanel.checkUpdates(dayInMadrid());
 }
 if(!account&&lives.count!==state.triviaLives.count){
  state={...state,triviaLives:lives};persist();
 }
}
const firstVisit=recordVisit(state);state=firstVisit.state;persist();render();
void dropPanel.refresh();
if(testHolo)cardDialog(testHolo);
else if(!accountEnabled&&!raw)welcomeDialog();
if(firstVisit.reward)announce('Recompensa de entrada: '+rewardText(firstVisit.reward)+'.');
window.addEventListener('focus',updateDailyVisit);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateDailyVisit();});
setInterval(updateDailyVisit,30000);
setInterval(updateLifeClock,1000);
