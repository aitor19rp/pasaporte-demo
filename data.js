import {PILOT_PLACES,PILOT_QUESTIONS} from './pilot.js?v=6';

export const RARITIES = [
  {id:'common',name:'Común',rank:0,color:'#58736c',miles:5,symbol:'●'},
  {id:'notable',name:'Singular',rank:1,color:'#33836e',miles:9,symbol:'▲'},
  {id:'rare',name:'Rara',rank:2,color:'#397fc0',miles:15,symbol:'◆'},
  {id:'exceptional',name:'Excepcional',rank:3,color:'#b95c69',miles:30,symbol:'✸'},
  {id:'epic',name:'Épica',rank:4,color:'#9561bd',miles:50,symbol:'✦'},
  {id:'legendary',name:'Legendaria',rank:5,color:'#b88329',miles:150,symbol:'✧'},
  {id:'summit',name:'Cumbre',rank:6,color:'#4b8091',miles:300,symbol:'✷'}
];
export const BASE_ODDS=[6200,1600,1100,550,340,170,40];
export const RARE_SLOT_ODDS=[0,0,7700,1300,650,300,50];
export const EPIC_SLOT_ODDS=[0,0,0,0,9000,900,100];
const LEGENDARY_SLOT_ODDS=[0,0,0,0,0,9500,500];
export const HOLO_CHANCE=0.1;
export const PLACES=[
  {id:'paris',rarity:'common',name:'Torre Eiffel',city:'París',country:'Francia',continent:'Europa',year:'1889',number:'001',art:'assets/art-paris.jpg',photo:'assets/photo-paris.jpg',fact:'Nació para la Exposición Universal de 1889. Su silueta de hierro se convirtió en uno de los grandes símbolos de París.'},
  {id:'roma',rarity:'common',name:'Coliseo',city:'Roma',country:'Italia',continent:'Europa',year:'80 d. C.',number:'002',art:'assets/art-roma.jpg',photo:'assets/photo-roma.jpg',fact:'El anfiteatro Flavio abrió sus puertas en el año 80 d. C. Sus arcos han acompañado casi dos milenios de historia de Roma.'},
  {id:'kyoto',rarity:'epic',name:'Fushimi Inari',city:'Kioto',country:'Japón',continent:'Asia',year:'711',number:'003',art:'assets/art-kyoto.jpg',photo:'assets/photo-kyoto.jpg',fact:'Miles de puertas torii donadas por particulares y empresas recorren los senderos de este santuario en la montaña Inari.'},
  {id:'machu',rarity:'common',name:'Machu Picchu',city:'Cusco',country:'Perú',continent:'América',year:'Siglo XV',number:'004',art:'assets/art-machu.jpg',photo:'assets/photo-machu.jpg',fact:'Esta ciudadela inca se construyó en el siglo XV a unos 2.430 metros de altitud, entre las montañas de los Andes peruanos.'},
  ...PILOT_PLACES.map((place,index)=>({...place,number:String(index+5).padStart(3,'0'),art:`assets/art-${place.id}.jpg`})),
];
export const FINISHES=['normal','holo'];
export const EDITION_COUNT=PLACES.length*FINISHES.length;
export const PACKS=[
 {id:'welcome',shortName:'Bienvenida',name:'Primera expedición',label:'BIENVENIDA',subtitle:'Un comienzo extraordinario.',cost:0,color:'welcome',guarantee:'Una Épica o superior garantizada',lastOdds:EPIC_SLOT_ODDS},
 {id:'wander',shortName:'Paseo',name:'Paseo por el mundo',label:'SOBRE CLÁSICO',subtitle:'Tres pequeñas historias por descubrir.',cost:100,color:'wander',guarantee:'Tres cartas de cualquier rareza',lastOdds:BASE_ODDS},
 {id:'expedition',shortName:'Expedición',name:'Gran expedición',label:'SOBRE ESPECIAL',subtitle:'Para una colección con más brillo.',cost:250,color:'expedition',guarantee:'Una Rara o superior garantizada',lastOdds:RARE_SLOT_ODDS},
 {id:'crossing',shortName:'Travesía',name:'Travesía épica',label:'SOBRE ÉPICO',subtitle:'Destinos para una ruta fuera de lo común.',cost:450,color:'crossing',guarantee:'Una Épica o superior garantizada',lastOdds:EPIC_SLOT_ODDS},
 {id:'aurora',shortName:'Aurora',name:'Ruta de las auroras',label:'SOBRE HOLOGRÁFICO',subtitle:'Una edición con brillo para tu pasaporte.',cost:600,color:'aurora',guarantee:'Una holográfica garantizada',lastOdds:BASE_ODDS,lastHoloChance:1},
 {id:'summit',shortName:'Cumbre',name:'Ruta a la cumbre',label:'SOBRE LEGENDARIO',subtitle:'Los destinos más difíciles de encontrar.',cost:750,color:'summit',guarantee:'Una Legendaria o superior garantizada',lastOdds:LEGENDARY_SLOT_ODDS}
];
export const QUESTIONS=[
 {place:'paris',difficulty:'easy',text:'¿En qué ciudad encontrarás este monumento?',answers:['París','Bruselas','Viena','Lyon'],correct:0,fact:'La Torre Eiffel se encuentra en París, junto al Campo de Marte.'},
 {place:'machu',difficulty:'easy',text:'¿Qué civilización construyó Machu Picchu?',answers:['Maya','Romana','Inca','Azteca'],correct:2,fact:'Los incas construyeron Machu Picchu en el siglo XV, en los Andes del actual Perú.'},
 {place:'kyoto',difficulty:'easy',text:'Estas puertas rojas son un símbolo de Japón. ¿Cómo se llaman?',answers:['Pagodas','Torii','Minaretes','Obeliscos'],correct:1,fact:'Los torii marcan la entrada a un espacio sagrado en los santuarios sintoístas.'},
 ...PILOT_QUESTIONS,
];
