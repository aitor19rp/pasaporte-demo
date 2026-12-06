const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const promptKey='pasaporte:holo-motion-prompt-shown';
let promptShown=false;

function showPermissionOnce(){
 if(promptShown||reducedMotion.matches||!matchMedia('(any-pointer: coarse)').matches||
    typeof window.DeviceOrientationEvent?.requestPermission!=='function')return false;
 promptShown=true;
 try{
  if(localStorage.getItem(promptKey))return false;
  localStorage.setItem(promptKey,'1');
 }catch{}
 return true;
}

export function holoMotionControl(finish){
 if(finish!=='holo')return '';
 const canRequest=showPermissionOnce();
 return `<div class="pp-holo-motion-control">
 <p>Desliza el dedo sobre la carta para mover el brillo.</p>
 ${canRequest?`<button type="button" class="pp-button pp-button-secondary" data-holo-permission>Activar brillo al inclinar</button>
 <span data-holo-permission-status role="status"></span>`:''}</div>`;
}

export function installHoloMotion(root){
 let activeCard,baseline,frame=0;
 let pointerCard;
 const clamp=value=>Math.max(-1,Math.min(1,value));

 function illuminate(card,x,y){
  card.style.setProperty('--pp-holo-x',clamp(x)*30+'%');
  card.style.setProperty('--pp-holo-y',clamp(y)*18+'%');
  card.style.setProperty('--pp-holo-angle',clamp(x)*16+10+'deg');
  card.setAttribute('data-holo-reactive','');
 }

 function clear(card){
  card?.removeAttribute('data-holo-reactive');
 }

 root.addEventListener('pointermove',event=>{
  if(reducedMotion.matches)return;
  const card=event.target.closest('.pp-holo');
  if(!card||(event.pointerType==='touch'&&!card.closest('.pp-opening-result, .pp-modal-card')))return;
  pointerCard=card;
  const rect=card.getBoundingClientRect();
  illuminate(card,(event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1);
 },{passive:true});
 function releasePointer(){
  clear(pointerCard);
  pointerCard=null;
 }
 root.addEventListener('pointerout',event=>{
  if(event.relatedTarget instanceof Node&&pointerCard?.contains(event.relatedTarget))return;
  releasePointer();
 });
 root.addEventListener('pointerup',event=>{if(event.pointerType==='touch')releasePointer();});
 root.addEventListener('pointercancel',releasePointer);

 window.addEventListener('deviceorientation',event=>{
  if(reducedMotion.matches||document.hidden||pointerCard?.isConnected||!Number.isFinite(event.beta)||!Number.isFinite(event.gamma))return;
  if(frame)return;
  frame=requestAnimationFrame(()=>{
   frame=0;
   const dialog=root.querySelector('dialog[open]');
   const card=(dialog??root.querySelector('.pp-opening-result'))?.querySelector('.pp-holo');
   if(card!==activeCard){
    clear(activeCard);
    activeCard=card;
    baseline=[event.gamma,event.beta];
   }
   if(!card)return;
   const x=(event.gamma-baseline[0])/35;
   const y=((event.beta-baseline[1]+540)%360-180)/35;
   const angle=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
   illuminate(card,x*Math.cos(angle)+y*Math.sin(angle),y*Math.cos(angle)-x*Math.sin(angle));
  });
 },{passive:true});

 root.addEventListener('click',async event=>{
  const button=event.target.closest('[data-holo-permission]');
  if(!button||reducedMotion.matches)return;
  button.disabled=true;
  const status=button.parentElement.querySelector('[data-holo-permission-status]');
  let permission;
  try{
   permission=await window.DeviceOrientationEvent.requestPermission();
  }catch{
   permission='denied';
  }
  if(permission==='granted'){
   root.querySelectorAll('[data-holo-permission]').forEach(control=>{control.hidden=true;});
   status.textContent='Inclina el móvil para mover el brillo.';
  }else{
   button.hidden=true;
   status.textContent='Puedes mover el brillo deslizando el dedo.';
  }
 });

 reducedMotion.addEventListener('change',()=>{
  clear(activeCard);
  clear(pointerCard);
  activeCard=null;
  pointerCard=null;
 });
}
