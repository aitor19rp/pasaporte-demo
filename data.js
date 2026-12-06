import {EXPANSION_PLACES} from './expansion.js?v=1';
import {PILOT_PLACES,PILOT_QUESTIONS} from './pilot.js?v=6';

export const RARITIES = [
  {id:'common',name:'Común',rank:0,color:'#58736c',exchangeCoins:5,symbol:'●'},
  {id:'notable',name:'Singular',rank:1,color:'#33836e',exchangeCoins:9,symbol:'▲'},
  {id:'rare',name:'Rara',rank:2,color:'#397fc0',exchangeCoins:15,symbol:'◆'},
  {id:'exceptional',name:'Excepcional',rank:3,color:'#b95c69',exchangeCoins:30,symbol:'✸'},
  {id:'epic',name:'Épica',rank:4,color:'#9561bd',exchangeCoins:50,symbol:'✦'},
  {id:'legendary',name:'Legendaria',rank:5,color:'#b88329',exchangeCoins:150,symbol:'✧'},
  {id:'summit',name:'Cumbre',rank:6,color:'#4b8091',exchangeCoins:300,symbol:'✷'}
];
export const BASE_ODDS=[6200,1600,1100,550,340,170,40];
export const RARE_SLOT_ODDS=[0,0,7700,1300,650,300,50];
export const EPIC_SLOT_ODDS=[0,0,0,0,9000,900,100];
const LEGENDARY_SLOT_ODDS=[0,0,0,0,0,9800,200];
export const HOLO_CHANCE=0.001;
export const PLACES=[
  {id:'paris',rarity:'common',name:'Torre Eiffel',city:'París',country:'Francia',continent:'Europa',year:'1889',number:'001',art:'assets/art-paris.jpg',photo:'assets/photo-paris.jpg',fact:'Nació para la Exposición Universal de 1889. Su silueta de hierro se convirtió en uno de los grandes símbolos de París.'},
  {id:'roma',rarity:'common',name:'Coliseo',city:'Roma',country:'Italia',continent:'Europa',year:'80 d. C.',number:'002',art:'assets/art-roma.jpg',photo:'assets/photo-roma.jpg',fact:'El anfiteatro Flavio abrió sus puertas en el año 80 d. C. Sus arcos han acompañado casi dos milenios de historia de Roma.'},
  {id:'kyoto',rarity:'epic',name:'Fushimi Inari',city:'Kioto',country:'Japón',continent:'Asia',year:'711',number:'003',art:'assets/art-kyoto.jpg',photo:'assets/photo-kyoto.jpg',fact:'Miles de puertas torii donadas por particulares y empresas recorren los senderos de este santuario en la montaña Inari.'},
  {id:'machu',rarity:'common',name:'Machu Picchu',city:'Cusco',country:'Perú',continent:'América',year:'Siglo XV',number:'004',art:'assets/art-machu.jpg',photo:'assets/photo-machu.jpg',fact:'Esta ciudadela inca se construyó en el siglo XV a unos 2.430 metros de altitud, entre las montañas de los Andes peruanos.'},
  ...PILOT_PLACES.map((place,index)=>({...place,number:String(index+5).padStart(3,'0'),art:`assets/art-${place.id}.jpg`})),
  ...EXPANSION_PLACES,
];
export const FINISHES=['normal','holo'];
export const EDITION_COUNT=PLACES.length*FINISHES.length;
export const PACKS=[
 {id:'welcome',shortName:'Bienvenida',name:'Primera expedición',label:'BIENVENIDA',subtitle:'Un comienzo extraordinario.',cost:0,color:'welcome',guarantee:'Una Épica o superior garantizada',odds:EPIC_SLOT_ODDS},
 {id:'wander',shortName:'Paseo',name:'Paseo por el mundo',label:'SOBRE CLÁSICO',subtitle:'Una pequeña historia por descubrir.',cost:200,color:'wander',guarantee:'Una carta de cualquier rareza',odds:BASE_ODDS},
 {id:'trail',shortName:'Sendero',name:'Sendero singular',label:'SOBRE SINGULAR',subtitle:'Destinos fuera de las rutas habituales.',cost:400,color:'trail',guarantee:'Una Singular o superior garantizada',odds:[0,6800,2000,700,350,125,25]},
 {id:'expedition',shortName:'Expedición',name:'Gran expedición',label:'SOBRE ESPECIAL',subtitle:'Para una colección con más brillo.',cost:650,color:'expedition',guarantee:'Una Rara o superior garantizada',odds:RARE_SLOT_ODDS},
 {id:'horizon',shortName:'Horizonte',name:'Horizonte excepcional',label:'SOBRE EXCEPCIONAL',subtitle:'Un lugar que merece el viaje.',cost:1000,color:'horizon',guarantee:'Una Excepcional o superior garantizada',odds:[0,0,0,8000,1600,350,50]},
 {id:'reserve',shortName:'Reserva',name:'Reserva de exploración',label:'SOBRE DE RESERVA',subtitle:'Más opciones de encontrar una Épica o superior.',cost:2000,color:'reserve',guarantee:'Una Excepcional o superior garantizada',odds:[0,0,0,4400,4300,1100,200]},
 {id:'crossing',shortName:'Travesía',name:'Travesía épica',label:'SOBRE ÉPICO',subtitle:'Destinos para una ruta fuera de lo común.',cost:5000,color:'crossing',guarantee:'Una Épica o superior garantizada',odds:EPIC_SLOT_ODDS},
 {id:'summit',shortName:'Cumbre',name:'Ruta a la cumbre',label:'SOBRE LEGENDARIO',subtitle:'Los destinos más difíciles de encontrar.',cost:20000,color:'summit',guarantee:'Una Legendaria o superior garantizada',odds:LEGENDARY_SLOT_ODDS},
];
const retiredAurora={id:'aurora',name:'Ruta de las auroras',label:'SOBRE HOLOGRÁFICO',color:'aurora',cost:600,odds:BASE_ODDS,guarantee:'Una holográfica garantizada'};
export function purchasedPack(id){
 return id==='aurora'?retiredAurora:PACKS.find(pack=>pack.id===id);
}
export const QUESTIONS=[
 {place:'paris',difficulty:'easy',text:'¿En qué ciudad encontrarás este monumento?',answers:['París','Bruselas','Viena','Lyon'],correct:0,fact:'La Torre Eiffel se encuentra en París, junto al Campo de Marte.'},
 {place:'machu',difficulty:'easy',text:'¿Qué civilización construyó Machu Picchu?',answers:['Maya','Romana','Inca','Azteca'],correct:2,fact:'Los incas construyeron Machu Picchu en el siglo XV, en los Andes del actual Perú.'},
 {place:'kyoto',difficulty:'easy',text:'Estas puertas rojas son un símbolo de Japón. ¿Cómo se llaman?',answers:['Pagodas','Torii','Minaretes','Obeliscos'],correct:1,fact:'Los torii marcan la entrada a un espacio sagrado en los santuarios sintoístas.'},
 ...PILOT_QUESTIONS,
];
