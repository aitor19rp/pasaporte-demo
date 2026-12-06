import {holoMotionControl} from './holo-motion.js?v=3';
import {PACKS,PLACES,RARITIES,purchasedPack} from './data.js?v=51';
import {cardKey,CRAFT_COST,parseCard,VISIT_CYCLE,visitReward} from './game.js?v=51';

import {packCatalog,packDetail,packReel,cardRevealBadge,packResultActions} from './ui.js?v=51';

export function renderAccountPacks({state,selected,busy,renderCard,renderPack,animateReveal,landingReveal}){
 const pending=state.pendingPack;
 const button=(label,action,disabled=busy)=>'<button type="button" class="pp-button pp-button-full" data-action="drop-pack-'+
  action+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
 if(pending){
  const pack=purchasedPack(pending.packId);
  const name=pack.name;
  if(busy&&!pending.revealed)return '<p role="status">Preparando el sobre…</p>';
  if(pending.stage==='sealed')return '<h3>'+name+'</h3><div class="pp-pack-area">'+renderPack(pending.packId,pending.cards.length)+'</div>'+button('Continuar apertura','tear');
  if(pending.stage==='summary')return '<h3>'+(pending.cards.length===1?'Carta del sobre':'Cartas del sobre')+'</h3><div class="pp-drop-cards">'+
   pending.cards.map(card=>renderCard(card.key)).join('')+'</div>'+button('Guardar y cerrar el sobre','finish')+
   '<button type="button" class="pp-button pp-button-secondary pp-button-full" data-action="drop-pack-finish" data-choice="repeat" '+(busy?'disabled':'')+'>Abrir otro sobre</button>';
  const current=pending.cards[pending.index];
  const title=name+(pending.cards.length>1?' · Carta '+(pending.index+1)+' de '+pending.cards.length:'');
  if(!current)return '<section class="pp-opening pp-opening-reel"><p class="pp-kicker">'+title+
   '</p><h2>Tu próximo destino</h2>'+button('Revelar carta','reveal')+'</section>';
  const reading=parseCard(current.key);
  if(landingReveal)return '<section class="pp-opening"><p class="pp-kicker">'+title+
   '</p><h2>Tu próximo destino</h2>'+packReel(pack,'drop-pack-land',reading)+'</section>';
  return '<section class="pp-opening pp-opening-result'+(animateReveal?' pp-reveal-arrival':'')+'" style="--reveal-tone:'+reading.rarity.color+
   '" data-card-status="'+(current.duplicate?'duplicate':'new')+'"><p class="pp-kicker">'+title+'</p>'+cardRevealBadge(current,reading.finish)+
   '<div class="pp-flip is-revealed" data-rarity="'+reading.rarity.id+'" data-finish="'+reading.finish+'"><div class="pp-flip-inner"><div class="pp-card-front">'+renderCard(current.key,false)+'</div></div></div>'+
   '<h2 tabindex="-1">'+reading.place.name+'</h2>'+holoMotionControl(reading.finish)+
   (pending.cards.length===1?packResultActions(pack,state,{account:true,busy}):
    button(pending.index+1<pending.cards.length?'Siguiente carta':'Ver las tres cartas','next'))+'</section>';

 }
 const pack=PACKS.find(item=>item.id===selected);
 return pack?packDetail(pack,state,true,busy):packCatalog(state,true,busy);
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
  exchange.copies+(exchange.copies===1?' copia adicional':' copias adicionales')+' · '+exchange.coins+' monedas. Conservas una copia de cada edición.</p>'+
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
