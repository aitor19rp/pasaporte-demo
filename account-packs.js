import {PACKS,PLACES,RARITIES,purchasedPack} from './data.js?v=32';
import {cardKey,CRAFT_COST,parseCard,VISIT_CYCLE,visitReward} from './game.js?v=32';

import {packOdds,exactBalance} from './ui.js?v=32';

export function renderAccountPacks({state,selected,busy,renderCard,renderPack,renderBack,animateReveal}){
 const pending=state.pendingPack;
 const button=(label,action,disabled=busy)=>'<button type="button" class="pp-button pp-button-full" data-action="drop-pack-'+
  action+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
 if(pending){
  const name=purchasedPack(pending.packId).name;
  if(pending.stage==='sealed')return '<h3>'+name+'</h3><div class="pp-pack-area">'+renderPack(pending.packId,pending.cards.length)+'</div>'+button('Romper el sello','tear');
  if(pending.stage==='summary')return '<h3>'+(pending.cards.length===1?'Carta del sobre':'Cartas del sobre')+'</h3><div class="pp-drop-cards">'+
   pending.cards.map(card=>renderCard(card.key)).join('')+'</div>'+button('Guardar y cerrar el sobre','finish');
  const current=pending.cards[pending.index];
  const revealed=Boolean(current);
  const card= revealed?'<div class="pp-flip is-revealed'+(animateReveal?' pp-account-flip-animate':'')+'"><div class="pp-flip-inner">'+
   '<div class="pp-card-back" aria-hidden="true">'+renderBack()+'</div><div class="pp-card-front">'+renderCard(current.key,false)+'</div></div></div>'
   :'<button type="button" class="pp-flip" data-action="drop-pack-reveal" aria-label="Revelar carta"'+(busy?' disabled':'')+
    '><div class="pp-flip-inner"><div class="pp-card-back" aria-hidden="true">'+renderBack()+'</div></div></button>';
  const reading= current?parseCard(current.key):null;
  return '<h3>'+name+(pending.cards.length>1?' · Carta '+(pending.index+1)+' de '+pending.cards.length:'')+'</h3>'+card+
   (reading?'<p role="status">'+reading.place.name+' · '+reading.rarity.name+
    (reading.finish==='holo'?' · Holográfica':'')+(current.duplicate?' · Repetida':'')+'</p>'+
    button(pending.index+1<pending.cards.length?'Siguiente carta':pending.cards.length===1?'Ver mi carta':'Ver las tres cartas','next'):'');

 }
 const pack=PACKS.find(item=>item.id===selected)??PACKS[1];
 const used=pack.id==='welcome'&&state.welcomeUsed;
 const ticket=pack.id==='expedition'&&state.expeditionTickets>0;
 const canBuy=!used&&(ticket||state.coins>=pack.cost);
 const choices=PACKS.map(item=>'<button type="button" data-action="drop-pack-select" data-choice="'+item.id+
  '" aria-pressed="'+(item===pack)+'"'+(busy?' disabled':'')+'>'+item.shortName+
  '<span>'+(item.id==='expedition'&&state.expeditionTickets?state.expeditionTickets+' de regalo':item.cost?exactBalance(item.cost)+' monedas':'Gratis')+'</span></button>').join('');
 return '<div class="pp-pack-options" role="group" aria-label="Elegir sobre de la cuenta">'+choices+'</div>'+
  '<div class="pp-pack-area">'+renderPack(pack.id)+'</div><h3>'+pack.name+'</h3><p>'+pack.guarantee+'.</p>'+packOdds(pack)+button(used?'Ya recogido':ticket?'Abrir regalo de la cuenta':'Abrir sobre de la cuenta','buy',busy||!canBuy);
}

export function renderAccountCollection({state,renderCard,busy,rarityFilter,onlyHolo}){
 const {miles,owned,exchange,pendingPack}=state;
 const filtered=Object.entries(owned).filter(([key])=>{
  const card=parseCard(key);
  return card&&(rarityFilter==='all'||card.rarity.id===rarityFilter)&&(!onlyHolo||card.finish==='holo');
 });
 const filters='<div class="pp-filters"><label>Rareza<select id="pp-account-rarity"><option value="all">Todas las rarezas</option>'+
  RARITIES.map(rarity=>'<option value="'+rarity.id+'"'+(rarityFilter===rarity.id?' selected':'')+'>'+rarity.name+'</option>').join('')+
  '</select></label><label class="pp-holo-filter"><input type="checkbox" id="pp-account-holo"'+(onlyHolo?' checked':'')+'>Solo holográficas</label></div>';
 const cards=filters+(filtered.length?'<div class="pp-drop-cards">'+filtered.map(([key,copies])=>
  '<div><button type="button" class="pp-card-button" data-card="'+key+'">'+renderCard(key)+'</button><p>'+copies+(copies===1?' copia':' copias')+'</p></div>').join('')+'</div>':'<p>Aún no hay cartas con este acabado y rareza.</p>');
 const heading='<p>Millas de la cuenta: <strong>'+miles+'</strong>.</p>';
 if(pendingPack)return heading+'<p>Termina el sobre para canjear cartas.</p>'+cards;
 const exchangeForm=exchange.copies?'<h3>Canje de repetidas</h3><p>'+
  exchange.copies+(exchange.copies===1?' copia adicional':' copias adicionales')+' · '+exchange.miles+' millas. Conservas una copia de cada edición.</p>'+
  '<button type="button" class="pp-button pp-button-full" data-action="drop-pack-exchange" data-choice="'+exchange.token+'"'+(busy?' disabled':'')+
  '>Confirmar canje de repetidas</button>':'';
 const available=PLACES.filter(place=>place.rarity==='rare'&&!owned[cardKey(place.id,'rare')]);
 const craft=available.length?'<h3>Completa tu colección</h3><p>Elige una Rara normal que te falte por '+CRAFT_COST+
  ' millas.</p><div class="pp-drop-craft">'+available.map(place=>'<button type="button" class="pp-button pp-button-secondary" data-action="drop-pack-craft" data-choice="'+place.id+
   '"'+(busy||miles<CRAFT_COST?' disabled':'')+'>Canjear '+place.name+' · '+CRAFT_COST+'</button>').join('')+'</div>':'';
 return heading+exchangeForm+craft+cards;
}

export function renderAccountDaily(state){
 const {cycleDay,canClaim}=state.daily;
 const collected=canClaim?cycleDay-1:cycleDay;
 const current=state.daily.reward;
 const rewardText=reward=>reward.coins+' monedas'+(reward.miles?' + '+reward.miles+' millas':'')+
  (reward.tickets?' + sobre Expedición':'');
 const days=Array.from({length:VISIT_CYCLE},(_,index)=>{
  const day=index+1;
  const reward=visitReward(day);
  return '<li'+(day===collected?' aria-current="step"':'')+(day===30?' class="is-final"':'')+
   '><span>Día '+day+'</span><strong>'+reward.coins+' monedas</strong>'+
   (reward.miles?'<small>'+reward.miles+' millas<br>Sobre Expedición</small>':'')+
   '<em>'+(day<=collected?'Recibido':'Pendiente')+'</em></li>';
 }).join('');
 const streak=state.daily.restarted?0:state.visits.streak;
 const gifts=state.expeditionTickets;
 return '<section class="pp-drop-daily"><h3>Ruta diaria de la cuenta</h3>'+
  '<p>'+streak+(streak===1?' día':' días')+' de racha'+(gifts?' · '+gifts+(gifts===1?' sobre de regalo':' sobres de regalo'):'')+'.</p>'+
  '<p>'+(canClaim?'Premio disponible: ':'Premio de hoy: ')+rewardText(current)+'.</p>'+
  '<details><summary>Ver los 30 días</summary><ol class="pp-daily-calendar">'+days+'</ol></details></section>';
}
