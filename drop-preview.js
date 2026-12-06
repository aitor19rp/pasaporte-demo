import {triviaMultiplier,comparisonMultiplier} from './game.js?v=53';
import {cardRevealBadge,gamesHub,gameLaunch,gameScore,gameResult,quizAutoAdvanceEnabled,scheduleQuizAdvance} from './ui.js?v=53';
import {renderAccountCollection,renderAccountDaily,renderAccountPacks} from './account-packs.js?v=53';

const endpoint='./api/limited-drop';
const operationKey='pasaporte:drop-operation';

export function createDropPanel({escape,renderCard,renderFallbackName,findPlace,renderPack,renderIcons,onUpdate,onWelcome,enabled}){
 let preview=null,busy=false,message='',generation=0;
 let playing=false,showFeedback=false,reviewedQuestion=null,gameMessage='';
 let leaderboard=null,leaderboardOpen=false,leaderboardBusy=false,leaderboardMessage='';
 let formMode=null,accountMessage='',accountName='';
 let selectedPack=null,packMessage='',rarityFilter='all',onlyHolo=false,animateReveal=false,landingReveal=false;
 const accountPackKey=(username,packId)=>'pasaporte:account-pack:'+username+':'+packId;
 const pendingKey=()=>preview?.account?operationKey+':'+preview.account.username:operationKey;

 function editionDetails(opening){
  return {name:opening.editionName??preview.drop.name,serial:opening.serial,supply:opening.supply};
 }

 function limitedExample(){
  const drop=preview?.drop;
  return drop?{key:drop.limitedKey,edition:{name:drop.name,supply:drop.supply,serial:null,chance:drop.chance,price:drop.price}}:null;
 }

 function numberedCard(operationId){
  const opening=preview?.openings.find(item=>item.operationId===operationId&&item.serial!==null);
  return opening?{key:opening.cardKey,edition:editionDetails(opening)}:null;
 }

 function card(opening){
  if(opening.serial!==null){
   return '<div class="pp-drop-card"><button type="button" class="pp-card-button" data-numbered-card="'+escape(opening.operationId)+'">'+
    renderCard(opening.cardKey,true,editionDetails(opening))+'</button></div>';
  }
  const badge=opening.duplicateCoins===undefined?'<p>Carta sin numerar</p>':cardRevealBadge({duplicate:true,duplicateCoins:opening.duplicateCoins},'normal');
  return '<div class="pp-drop-card">'+renderCard(opening.cardKey)+badge+'</div>';
 }

 function action(label,name,{disabled=false,value,secondary=false}={}){
  const style=name==='drop-trivia-answer'?'pp-answer':'pp-button pp-button-full'+(secondary?' pp-button-secondary':'');
  return '<button type="button" class="'+style+'" data-action="'+name+'"'+
   (value===undefined?'':' data-choice="'+value+'"')+(disabled?' disabled':'')+'>'+label+'</button>';
 }

 function comparison(question){
  return '<div class="pp-comparison-grid">'+[question.base,question.candidate].map(entry=>{
   const place=findPlace(entry.place);
   return '<figure><img alt="" src="'+escape(place.art)+'"><figcaption><strong>'+escape(place.name)+
    '</strong><span>'+escape(entry.label??'Por descubrir')+'</span></figcaption></figure>';
  }).join('')+'</div>';
 }

 function triviaPhoto(question){
  const place=findPlace(question.place);
  return '<img class="pp-question-photo" src="'+escape(place.photo||place.art)+'" alt="">';
 }

 function reviewingTrivia(round){
  const feedback=round?.feedback;
  return Boolean(showFeedback&&reviewedQuestion&&round?.mode==='trivia'&&
   reviewedQuestion.roundId===round.id&&reviewedQuestion.index===feedback?.index&&
   (feedback.selected===feedback.correct||quizAutoAdvanceEnabled()));
 }

 function renderLeaderboard(){
  if(!preview.account)return '';
  if(!leaderboardOpen)return action('Ver clasificación de Mayor o menor','drop-leaderboard-view');
  const data=leaderboard;
  const rows=data?.leaders.map(({position,username,streak})=>
   '<li><span>'+position+'. '+escape(username)+'</span><strong>'+streak+'</strong></li>').join('');
  return '<section class="pp-drop-panel" aria-label="Clasificación de Mayor o menor">'+
   '<h3>Clasificación de Mayor o menor</h3><p>Mejores rachas de jugadores que participan.</p>'+
   '<p role="status">'+escape(leaderboardMessage||(leaderboardBusy?'Cargando…':''))+'</p>'+
   (data?(rows?'<ol class="pp-leaderboard">'+rows+'</ol>':'<p>Aún no hay rachas en la clasificación.</p>')+
    (data.personal?'<p>Tu puesto: <strong>'+data.personal.position+'</strong> · '+data.personal.streak+' aciertos</p>':'')+
    (data.joined?action('Salir de la clasificación','drop-leaderboard-leave',{disabled:leaderboardBusy}):
     '<p>Si participas, los demás jugadores verán tu nombre de usuario y tu mejor racha.</p>'+
     action('Participar con mi usuario','drop-leaderboard-join',{disabled:leaderboardBusy})):'' )+
   action('Cerrar clasificación','drop-leaderboard-close')+'</section>';
 }

 async function leaderboardAction(name){
  if(name==='close'){leaderboardOpen=false;render();return;}
  if(leaderboardBusy||!preview?.account)return;
  const username=preview.account.username;
  leaderboardOpen=true;leaderboardBusy=true;leaderboardMessage='';render();
  try{
   const path=endpoint+'/trivia/leaderboard';
   const response=name==='view'?await fetch(path,{cache:'no-store'}):await fetch(path+'/'+name,{method:'POST'});
   if(!response.ok)throw Error();
   const data=await response.json();
   if(preview?.account?.username===username)leaderboard=data;
  }catch{
   leaderboardMessage='No se pudo actualizar la clasificación. Vuelve a abrirla para reintentar.';
  }finally{
   leaderboardBusy=false;render();
  }
 }

 function games(){
  if(!preview.trivia)return '';
  const {round,triviaLives,bests}=preview.trivia;
  const isComparison=round?.mode==='comparison';
  const legacyDaily=isComparison&&round.length!==null;
  const start=isComparison?'drop-compare-start':'drop-trivia-start';
  const leave=action('Salir del reto','drop-trivia-exit',{disabled:busy});
  let content;
  if(!playing){
   const active=round&&!round.finished;
   const trivia=gameLaunch('trivia',{continueGame:active&&!isComparison,disabled:busy||(active&&isComparison)});
   const comparison=gameLaunch('comparison',{continueGame:active&&isComparison,disabled:busy||(active&&!isComparison)});
   content=gamesHub({lives:triviaLives.count,nextAt:triviaLives.nextAt,bests,trivia,comparison})+renderLeaderboard();
  }else if(reviewingTrivia(round)){
   const {feedback}=round;
   const {question}=reviewedQuestion;
   const correct=feedback.selected===feedback.correct;
   content='<h4 tabindex="-1">'+escape(question.text)+'</h4>'+triviaPhoto(question)+
    '<div class="pp-answers">'+feedback.answers.map((answer,index)=>{
     const style=index===feedback.correct?' pp-answer-correct':index===feedback.selected?' pp-answer-wrong':'';
     const label=index===feedback.correct?' · Respuesta correcta':index===feedback.selected?' · Tu respuesta incorrecta':'';
     return '<button type="button" class="pp-answer'+style+'" disabled>'+escape(answer)+
      (label?'<span class="pp-sr">'+label+'</span>':'')+'</button>';
    }).join('')+'</div><p role="status"><strong>'+(correct?'Correcto · +'+feedback.reward+' monedas':'Respuesta incorrecta')+
    '</strong>'+(feedback.fact?' · '+escape(feedback.fact):'')+'</p>'+
    action(round.finished?'Ver resultado':'Siguiente pregunta','drop-trivia-next')+leave;
  }else if(round.finished){
   const feedback=round.feedback;
   const missed=feedback&&feedback.selected!==feedback.correct;
   const answerDetail=missed?'<p class="pp-subtitle">La respuesta correcta era <strong>'+escape(feedback.answers[feedback.correct])+'</strong>.</p>'+
    (feedback.comparison?comparison(feedback.comparison):'<p>'+escape(feedback.fact)+'</p>'):'';
   const detail=(legacyDaily&&!missed&&!round.reward?'<p>Ya has cobrado el premio de este reto diario.</p>':'');
   content=gameResult({title:legacyDaily&&!missed?'Reto completado':'Fin de la partida',score:round.score,
    reward:round.reward,best:bests?.[round.mode],detail,answerDetail,
    actions:action('Volver a jugar',start,{disabled:busy||!triviaLives.count})+
     action('Volver a Juegos','drop-trivia-exit',{disabled:busy,secondary:true}),
   });
  }else if(showFeedback){
   const success=legacyDaily?'Correcto':'+ '+round.feedback.reward+' monedas';
   const feedback=round.feedback;
   content=(feedback.comparison?comparison(feedback.comparison):'')+
    '<p role="status"><strong>'+success+'</strong> · '+escape(feedback.fact)+'</p>'+
    action('Siguiente pregunta','drop-trivia-next')+leave;
  }else{
   const difficulty={easy:'Fácil',medium:'Media',hard:'Difícil'}[round.question.difficulty];
   const detail=legacyDaily?'Pregunta '+(round.index+1)+' de '+round.length:difficulty;
   content=(detail?'<p>'+detail+'</p>':'')+'<h4 tabindex="-1">'+escape(round.question.text)+'</h4>'+
    (isComparison?comparison(round.question):triviaPhoto(round.question))+'<div class="pp-answers'+(isComparison?' pp-comparison-answers':'')+'">'+
    round.question.answers.map((answer,index)=>action((isComparison?'<span class="pp-answer-letter" aria-hidden="true">'+(index===0?'↓':'↑')+'</span>':'')+escape(answer),'drop-trivia-answer',{disabled:busy,value:index})).join('')+
    '</div>'+leave;
  }
  const score=playing&&(!round.finished||reviewingTrivia(round))?
   gameScore(round.reward,round.score,(isComparison?comparisonMultiplier:triviaMultiplier)(round.score)):'';
  const heading=playing?(isComparison?'Mayor o menor':'Trivia de viajes'):'Juegos';
  return '<section class="pp-drop-trivia" aria-label="'+heading+'">'+(playing&&(!round.finished||reviewingTrivia(round))?'<h2>'+heading+'</h2>':'')+score+content+
   (gameMessage?'<p role="status">'+escape(gameMessage)+'</p>':'')+'</section>';
 }

 function accountPanel(){
  const signedIn=preview.account;
  let content;
  if(signedIn){
   content='<p>Sesión iniciada como <strong>'+escape(signedIn.username)+'</strong>.</p>'+
    action('Cerrar sesión','drop-account-logout',{disabled:busy});
  }else if(formMode){
   const register=formMode==='register';
   content='<form id="pp-drop-account-form" class="pp-drop-account-form">'+
    '<label>Usuario<input name="username" autocomplete="username" required minlength="3" maxlength="24" value="'+escape(accountName)+'"></label>'+
    '<label>Contraseña<input name="password" type="password" autocomplete="'+(register?'new-password':'current-password')+'" required minlength="12" maxlength="256"></label>'+
    (register&&preview.invitationRequired?'<label>Código de invitación<input name="invitation" autocomplete="off" required minlength="32" maxlength="64"></label>':'')+
    '<button type="submit" class="pp-button pp-button-full" '+(busy?'disabled':'')+'>'+(register?'Crear cuenta':'Iniciar sesión')+'</button>'+
    '</form>'+action('Cancelar','drop-account-cancel',{disabled:busy});
  }else{
   content=action('Crear cuenta','drop-account-register',{disabled:busy})+
    action('Iniciar sesión','drop-account-login',{disabled:busy});
  }
  return '<section class="pp-drop-account" aria-label="Cuenta de la tirada"><h3>Cuenta de la tirada</h3>'+
   content+'<p role="status">'+escape(accountMessage)+'</p></section>';
 }

 function render(){
  if(onUpdate())return;
  const panel=document.getElementById('pp-drop-preview');
  if(!panel||!preview)return;
  const {drop,balance,openings}=preview;
  if(panel.dataset.location==='home'){
   panel.innerHTML=renderAccountDaily(preview.packs)+accountPanel();
   return;
  }
  if(panel.dataset.location==='games'){
   panel.innerHTML=games();
   return;
  }
  if(panel.dataset.location==='collection'){
   const featured=preview.packs?openings.filter(opening=>opening.serial!==null):openings;
   const numbered=featured.length?'<section class="pp-drop-panel"><h2>Colección de la tirada</h2><div class="pp-drop-cards">'+featured.map(card).join('')+'</div></section>':'';
   const regular=preview.packs?'<section class="pp-drop-panel"><h2>Sobres de la cuenta</h2>'+renderAccountCollection({state:preview.packs,renderCard,busy,rarityFilter,onlyHolo})+'<p role="status">'+escape(packMessage)+'</p></section>':'';
   panel.innerHTML=numbered+regular;
   return;
  }
  let pending=false;
  try{pending=Boolean(localStorage.getItem(pendingKey()));}catch{}
  const needsAccount=preview.invitationRequired&&!preview.account;
  const stateLabel={upcoming:'Próximamente',closed:'Tirada finalizada','sold-out':'Tirada agotada'};
  const availability=stateLabel[drop.status];
  const label=busy?'Abriendo…':pending?'Recuperar apertura':availability??(needsAccount?'Inicia sesión para abrir':'Abrir edición limitada');
  const disabled=needsAccount||busy||(!pending&&(Boolean(availability)||balance<drop.price));
  const schedule=new Intl.DateTimeFormat('es-ES',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Madrid'});
  const dates=[drop.opensAt!==null&&drop.opensAt!==undefined?'Abre el '+schedule.format(drop.opensAt):'',
   drop.closesAt!==null&&drop.closesAt!==undefined?'Cierra el '+schedule.format(drop.closesAt):''].filter(Boolean).join(' · ');

  const odds=new Intl.NumberFormat('es-ES',{style:'percent',maximumFractionDigits:2}).format(drop.chance/10000);
  const last=openings.at(-1);
  panel.innerHTML='<section class="pp-drop-panel" aria-label="Edición limitada"><h2>'+escape(drop.name)+'</h2>'+
   '<p>'+drop.remaining+' de '+drop.supply+' ejemplares disponibles.</p>'+
   (dates?'<p>'+dates+' (hora de Madrid)</p>':'')+
   '<p>Una carta por apertura. '+odds+' de carta numerada y '+
   new Intl.NumberFormat('es-ES',{style:'percent',maximumFractionDigits:2}).format(1-drop.chance/10000)+
   ' de carta normal de '+escape(renderFallbackName(drop.regularKey))+'.</p>'+
   '<button type="button" class="pp-textbutton" data-action="drop-card-preview">Ver carta de la tirada</button>'+
   '<p>Precio: '+drop.price+' monedas.'+(needsAccount?'':' Saldo: <strong>'+balance+'</strong>.')+'</p>'+
   '<button type="button" class="pp-button pp-button-full" data-action="open-limited-drop" '+(disabled?'disabled':'')+'>'+label+'</button>'+
   '<p role="status">'+escape(message)+'</p>'+
   (last?'<h3>Última apertura</h3>'+card(last):'')+(!preview.packs?accountPanel():'')+'</section>';
  const regular=preview.packs?'<section class="pp-drop-panel" aria-label="Sobres de la cuenta"><h2>Sobres de la cuenta</h2>'+
    '<p>Saldo de cuenta: <strong>'+balance+'</strong> monedas.</p>'+
    renderAccountPacks({state:preview.packs,selected:selectedPack,busy,renderCard,renderPack,animateReveal,landingReveal})+
    '<p role="status">'+escape(packMessage)+'</p></section>':'';
  if(regular){
   if(selectedPack||preview.packs.pendingPack)panel.innerHTML=regular;
   else panel.insertAdjacentHTML('afterbegin',regular);
  }
  animateReveal=false;
  renderIcons();
 }

 function recoverPackRequests(snapshot){
  if(!snapshot.account)return;
  try{
   for(const {packId,requestId} of snapshot.packReceipts??[]){
    const key=accountPackKey(snapshot.account.username,packId);
    if(localStorage.getItem(key)===requestId)localStorage.removeItem(key);
   }
  }catch{}
 }

 function clear(operation){
  try{if(localStorage.getItem(pendingKey())===operation)localStorage.removeItem(pendingKey());}catch{}
 }

 async function claimDaily(snapshot){
  if(document.hidden||!snapshot.packs?.daily.canClaim)return snapshot;
  try{
   const response=await fetch(endpoint+'/packs/visit',{method:'POST'});
   if(response.ok){
    const {state}=await response.json();
    return {...snapshot,packs:state,balance:state.coins};
   }
  }catch{}
  return snapshot;
 }

 function checkUpdates(day){
  if(document.hidden||busy||landingReveal||!preview)return;
  const {drop,packs}=preview;
  const time=Date.now();
  const windowChanged=(drop.status==='upcoming'&&drop.opensAt<=time)||
    (drop.status==='open'&&drop.closesAt!==null&&drop.closesAt<=time);
  const nextLife=preview.trivia?.triviaLives.nextAt;
  const lifeRecovered=nextLife!=null&&nextLife<=time;
  if(windowChanged||lifeRecovered||(packs&&packs.visits.lastDay!==day))void refresh();
 }

 async function refresh(){
  if(!enabled||busy||landingReveal)return;
  const request=++generation;
  try{
   const response=await fetch(endpoint,{cache:'no-store'});
   if(!response.ok)return;
   const initial=await response.json();
   if(request!==generation)return;
   const snapshot=await claimDaily(initial);
   if(request!==generation)return;
   preview=snapshot;
   recoverPackRequests(snapshot);
   try{
    const pending=localStorage.getItem(pendingKey());
    if(pending&&snapshot.openings.some(opening=>opening.operationId===pending))clear(pending);
   }catch{}
   render();
  }catch{}
 }

 async function open(){
  if(busy||!preview)return;
  let operation;
  try{
   operation=localStorage.getItem(pendingKey())||crypto.randomUUID();
   localStorage.setItem(pendingKey(),operation);
  }catch{
   message='Activa el almacenamiento del navegador para poder recuperar la apertura.';
   render();return;
  }
  generation++;busy=true;message='';render();
  try{
   const response=await fetch(endpoint+'/'+operation,{method:'POST'});
   const data=await response.json();
   if(response.ok||response.status===409){
    preview=data;clear(operation);
    message=data.error||(data.opening.duplicateCoins!==undefined?'Carta duplicada canjeada automáticamente.':data.opening.serial===null?'Has recibido una carta normal.':'Has recibido una carta numerada.');
   }else{
    message=data.error||'No se pudo completar la apertura. Puedes reintentar.';
   }
  }catch{
   message='No se pudo confirmar la apertura. Puedes recuperarla sin volver a pagar.';
  }finally{
   busy=false;render();
  }
 }
 async function play(actionName,selected){
  if(busy||!preview)return;
  const current=preview.trivia.round;
  if(actionName==='drop-trivia-next'){
   showFeedback=false;reviewedQuestion=null;
   render();
   document.querySelector('.pp-drop-trivia h4, .pp-drop-trivia .pp-result h1')?.focus({preventScroll:true});
   return;
  }
  if(actionName==='drop-trivia-exit'&&current?.finished){
   playing=false;showFeedback=false;reviewedQuestion=null;gameMessage='';render();return;
  }
  let path;
  switch(actionName){
   case 'drop-trivia-start':path='start/'+crypto.randomUUID();break;
   case 'drop-compare-start':path='compare/'+crypto.randomUUID();break;
   case 'drop-trivia-answer':if(!current||current.finished)return;path='answer/'+current.id+'/'+current.index+'/'+selected;break;
   case 'drop-trivia-exit':if(!current)return;path='abandon/'+current.id;break;
   default:return;
  }
  generation++;busy=true;gameMessage='';render();
  const send=async()=>{
   const response=await fetch(endpoint+'/trivia/'+path,{method:'POST'});
   if(response.status>=500)throw new Error('Respuesta temporal del servidor.');
   return {ok:response.ok,snapshot:await response.json()};
  };
  try{
   // Keep the operation ID and answer unchanged if the first response was lost.
   const {ok,snapshot}=await send().catch(()=>send());
   if(!ok){gameMessage=snapshot.error||'No se pudo completar la jugada.';return;}
   preview={...preview,balance:snapshot.balance,trivia:snapshot,packs:preview.packs?{...preview.packs,coins:snapshot.balance}:null};
   playing=actionName!=='drop-trivia-exit';
   showFeedback=actionName==='drop-trivia-answer';
   reviewedQuestion=showFeedback&&current.question?{roundId:current.id,index:current.index,question:current.question}:null;
  }catch{
   gameMessage='No se pudo confirmar la jugada. Puedes volver a intentarlo.';
  }finally{
   busy=false;render();
   document.querySelector('.pp-drop-trivia h4, .pp-drop-trivia .pp-result h1')?.focus({preventScroll:true});
   const round=preview.trivia.round;
   if(actionName==='drop-trivia-answer'&&showFeedback&&round&&(!round.finished||reviewingTrivia(round))){
    const missed=round.feedback?.selected!==round.feedback?.correct;
    scheduleQuizAdvance(document.querySelector('.pp-drop-trivia [data-action="drop-trivia-next"]'),round.mode,missed);
   }
  }
 }
 async function changeAccount(mode,credentials){
  if(busy||!preview)return;
  generation++;busy=true;accountMessage='';render();
  let recover=false,welcome=false;
  try{
   const options=credentials?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(credentials)}:{method:'POST'};
   const response=await fetch(endpoint+'/account/'+mode,options);
   const snapshot=await response.json();
   if(!response.ok){accountMessage=snapshot.error||'No se pudo acceder a la cuenta.';return;}
   preview=await claimDaily(snapshot);
   recoverPackRequests(preview);
   leaderboard=null;leaderboardOpen=false;leaderboardMessage='';
   playing=false;showFeedback=false;reviewedQuestion=null;gameMessage='';formMode=null;accountName='';message='';selectedPack=null;packMessage='';rarityFilter='all';onlyHolo=false;
   accountMessage=mode==='logout'?'Sesión cerrada.':'Sesión iniciada.';
   welcome=mode==='register'&&Boolean(preview.packs&&!preview.packs.welcomeUsed&&!preview.packs.pendingPack);
  }catch{
   accountMessage='No se pudo confirmar la sesión. Puedes volver a intentarlo.';
   recover=true;
  }finally{
   busy=false;render();
   if(welcome)onWelcome();
   if(recover)void refresh();
  }
 }

 function accountAction(name){
  if(busy||!preview)return;
  if(name==='drop-account-logout'){void changeAccount('logout');return;}
  formMode=name==='drop-account-cancel'?null:name==='drop-account-register'?'register':'login';
  accountMessage='';accountName='';render();
  document.querySelector('#pp-drop-account-form [name="username"]')?.focus();
 }

 function submitAccount(form){
  if(!formMode||busy)return;
  const data=new FormData(form);
  accountName=String(data.get('username')??'');
  void changeAccount(formMode,{username:accountName,password:String(data.get('password')??''),invitation:String(data.get('invitation')??'')});
 }

 async function accountPack(action,choice){
  if(busy||!preview?.packs)return;
  if(action==='land'){
   landingReveal=false;animateReveal=true;render();
   document.querySelector('.pp-opening-result h2')?.focus({preventScroll:true});
   return;
  }
  if(action==='select'||action==='back'){
   const previous=selectedPack;
   selectedPack=action==='select'?choice:null;
   packMessage='';
   render();
   if(selectedPack){
    window.scrollTo(0,0);
    document.querySelector('.pp-pack-detail h2')?.focus({preventScroll:true});
   }else document.querySelector(`[data-action="drop-pack-select"][data-choice="${previous}"]`)?.focus();
   return;
  }
  let storageKey,operation,path,followup;
  const pending=preview.packs.pendingPack;
  if(['buy','exchange'].includes(action)){
   const argument=action==='buy'?choice??selectedPack:choice;
   storageKey=accountPackKey(preview.account.username,action==='buy'?argument:action+':'+argument);
   try{
    operation=localStorage.getItem(storageKey)||crypto.randomUUID();
    localStorage.setItem(storageKey,operation);
   }catch{
    packMessage='Activa el almacenamiento para poder recuperar la operación.';render();return;
   }
   path=action+'/'+operation+'/'+argument;
  }else if(pending){
   path=action+'/'+pending.id+'/'+pending.index;
  }else return;
  generation++;busy=true;packMessage='';render();
  try{
   const response=await fetch(endpoint+'/packs/'+path,{method:'POST'});
   const result=await response.json();
   if(result.state){
    const revealed=response.ok&&action==='reveal'&&!pending?.revealed&&result.state.pendingPack?.cards[pending.index]!=null;
    landingReveal=revealed&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    animateReveal=revealed&&!landingReveal;
    preview={...preview,packs:result.state,balance:result.state.coins};
   }
   if(response.ok&&['buy','tear','next'].includes(action)){
    const opening=result.state?.pendingPack;
    if(opening?.stage==='sealed')followup='tear';
    else if(opening?.stage==='cards'&&!opening.revealed)followup='reveal';
   }
   if(response.ok&&action==='finish'&&!result.state?.pendingPack){
    const samePack=['repeat','open'].includes(choice)&&!['aurora','welcome'].includes(pending.packId);
    selectedPack=samePack?pending.packId:null;
    if(samePack&&choice==='open')followup='buy';
   }
   if(response.ok||response.status===409){
    if(storageKey){
     try{if(localStorage.getItem(storageKey)===operation)localStorage.removeItem(storageKey);}catch{}
    }
    const messages={finish:'Cartas guardadas en la colección de la cuenta.',
     exchange:result.coinsDelta?'Has recibido '+result.coinsDelta+' monedas.':'Canje confirmado.'};
    packMessage=result.error||messages[action]||'';
   }else packMessage=result.error||'No se pudo confirmar la apertura.';
  }catch{
   packMessage='No se pudo confirmar la solicitud. Puedes volver a intentarlo.';
  }finally{
   busy=false;
   if(!followup){
    render();
    const nextAction=action==='reveal'?(landingReveal?'land':'next'):action==='next'||action==='tear'?'reveal':null;
    const next=nextAction&&document.querySelector('[data-action="drop-pack-'+nextAction+'"]:enabled');
    if(next){window.scrollTo(0,0);next.focus({preventScroll:true});}
    else if(action==='reveal')document.querySelector('.pp-opening-result h2')?.focus({preventScroll:true});
    else if(action==='finish'&&choice==='catalog'&&!preview.packs.pendingPack){
     window.scrollTo(0,0);
     document.querySelector('[data-action="drop-pack-select"]')?.focus({preventScroll:true});
    }
   }
  }
  if(followup)await accountPack(followup);

 }
 const account=()=>preview?.packs?{name:preview.account.username,state:preview.packs,coins:preview.balance,openingCredit:landingReveal?preview.packs.pendingPack?.cards[preview.packs.pendingPack.index]?.duplicateCoins??0:0,triviaLives:preview.trivia.triviaLives,gameView:playing?(preview.trivia.round.finished&&!reviewingTrivia(preview.trivia.round)?'result':'quiz'):null}:null;
 function changeFilter(target){
  if(target.id==='pp-account-rarity')rarityFilter=target.value;
  else if(target.id==='pp-account-holo')onlyHolo=target.checked;
  else return false;
  render();
  document.getElementById(target.id)?.focus({preventScroll:true});
  return true;
 }

 return {resetPackSelection:()=>{selectedPack=null;landingReveal=false;},render,refresh,checkUpdates,open,play,leaderboardAction,accountAction,submitAccount,accountPack,account,changeFilter,numberedCard,limitedExample};
}
