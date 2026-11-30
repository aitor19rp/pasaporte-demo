// Editorial pilot. Questions name the place so they work without a photograph.
export const PILOT_PLACES=[
 {id:'giza',rarity:'common',name:'Gran Pirámide de Guiza',city:'Guiza',country:'Egipto',continent:'África',year:'Siglo XXVI a. C.',fact:'La Gran Pirámide se construyó para Keops y es la mayor de las tres pirámides principales de Guiza.'},
 {id:'liberty',rarity:'common',name:'Estatua de la Libertad',city:'Nueva York',country:'Estados Unidos',continent:'América',year:'1886',fact:'Francia regaló la estatua a Estados Unidos. Se inauguró en 1886.'},
 {id:'taj',rarity:'common',name:'Taj Mahal',city:'Agra',country:'India',continent:'Asia',year:'Siglo XVII',fact:'El emperador mogol Shah Jahan mandó construir el mausoleo en memoria de Mumtaz Mahal.'},
 {id:'wall',rarity:'common',name:'Gran Muralla China',city:'Norte de China',country:'China',continent:'Asia',year:'Varias dinastías',fact:'Sus fortificaciones se construyeron y reconstruyeron a lo largo de siglos. Gran parte de los tramos conocidos son de época Ming.'},
 {id:'sagrada',rarity:'rare',name:'Sagrada Familia',city:'Barcelona',country:'España',continent:'Europa',year:'Desde 1882',fact:'Antoni Gaudí asumió la dirección del templo en 1883 y transformó el proyecto con su propio lenguaje arquitectónico.'},
 {id:'chichen',rarity:'notable',name:'Chichén Itzá',city:'Yucatán',country:'México',continent:'América',year:'Época maya',fact:'El Castillo, una de las estructuras principales de esta ciudad maya, también se llama templo de Kukulkán.'},
 {id:'rio',rarity:'notable',name:'Cristo Redentor',city:'Río de Janeiro',country:'Brasil',continent:'América',year:'1931',fact:'La estatua de brazos abiertos se levanta en la cima del Corcovado.'},
 {id:'stonehenge',rarity:'notable',name:'Stonehenge',city:'Wiltshire',country:'Reino Unido',continent:'Europa',year:'Prehistoria',fact:'Su eje principal se alinea con la salida del sol en el solsticio de verano y la puesta en el de invierno.'},
 {id:'alhambra',rarity:'rare',name:'Alhambra',city:'Granada',country:'España',continent:'Europa',year:'Época nazarí',fact:'Los palacios nazaríes forman parte del conjunto fortificado de la Alhambra, que domina Granada desde la colina de la Sabika.'},
 {id:'iguazu',rarity:'rare',name:'Cataratas del Iguazú',city:'Frontera argentino-brasileña',country:'Argentina y Brasil',continent:'América',year:'Patrimonio natural',fact:'El río Iguazú se precipita por numerosos saltos repartidos entre Argentina y Brasil.'},
 {id:'rapa-nui',rarity:'rare',name:'Moáis de Rapa Nui',city:'Rapa Nui',country:'Chile',continent:'Oceanía',year:'Época polinesia',fact:'La cantera de Rano Raraku conserva numerosos moáis tallados en roca volcánica.'},
 {id:'petra',rarity:'epic',name:'Petra',city:'Sur de Jordania',country:'Jordania',continent:'Asia',year:'Época nabatea',fact:'Buena parte de Petra está excavada en arenisca. El Siq, un desfiladero estrecho, conduce al Tesoro.'},
 {id:'angkor',rarity:'epic',name:'Angkor Wat',city:'Siem Reap',country:'Camboya',continent:'Asia',year:'Siglo XII',fact:'El templo se construyó bajo Suryavarman II y formó parte del gran centro del Imperio jemer.'},
 {id:'meteora',rarity:'epic',name:'Meteora',city:'Tesalia',country:'Grecia',continent:'Europa',year:'Edad Media',fact:'Comunidades monásticas levantaron monasterios sobre pilares naturales de roca en la llanura de Tesalia.'},
 {id:'cappadocia',rarity:'exceptional',name:'Göreme',city:'Capadocia',country:'Turquía',continent:'Asia',year:'Paisaje histórico',fact:'En Göreme se excavaron iglesias y viviendas en roca volcánica blanda.'},
 {id:'borobudur',rarity:'exceptional',name:'Borobudur',city:'Java Central',country:'Indonesia',continent:'Asia',year:'Siglos VIII–IX',fact:'El monumento budista está organizado en terrazas. En la parte superior hay estupas con figuras de Buda.'},
 {id:'mont-saint-michel',rarity:'exceptional',name:'Mont Saint-Michel',city:'Normandía',country:'Francia',continent:'Europa',year:'Edad Media',fact:'Una abadía corona el promontorio rocoso, rodeado por una bahía de mareas marcadas.'},
 {id:'lalibela',rarity:'legendary',name:'Iglesias de Lalibela',city:'Lalibela',country:'Etiopía',continent:'África',year:'Edad Media',fact:'Once iglesias medievales fueron excavadas en la roca. Biete Ghiorgis destaca por su planta en cruz.'},
 {id:'great-zimbabwe',rarity:'legendary',name:'Gran Zimbabue',city:'Entorno de Masvingo',country:'Zimbabue',continent:'África',year:'Época medieval',fact:'Los constructores levantaron grandes muros de piedra seca. El Gran Recinto es una de las estructuras más conocidas del sitio.'},
 {id:'nan-madol',rarity:'summit',name:'Nan Madol',city:'Pohnpei',country:'Estados Federados de Micronesia',continent:'Oceanía',year:'Centro ceremonial',fact:'Nan Madol se levantó sobre islotes artificiales conectados por canales junto a la isla de Pohnpei.'},
 {id:'bagan',rarity:'legendary',name:'Bagan',city:'Valle del Ayeyarwady',country:'Myanmar',continent:'Asia',year:'Época del reino de Bagan',fact:'En la llanura de Bagan se conservan templos, estupas y monasterios budistas de un antiguo centro real.'}
];

// Each row is [place, question, correct answer, three distractors, explanation].
const quizRows=[
 ['paris','¿Para qué evento se construyó la Torre Eiffel?','Exposición Universal de 1889','Juegos Olímpicos de 1900','Congreso de Viena','Exposición de Sevilla de 1929','La torre se inauguró en 1889 para la Exposición Universal de París.'],
 ['paris','¿En qué espacio de París se alza la Torre Eiffel?','Campo de Marte','Jardines de Luxemburgo','Plaza de la Bastilla','Plaza de la Concordia','La torre está en el Campo de Marte, junto al Sena.'],
 ['roma','¿Con qué otro nombre se conoce al Coliseo?','Anfiteatro Flavio','Circo Máximo','Panteón de Agripa','Foro de Trajano','Se conoce como Anfiteatro Flavio por la dinastía bajo la que se construyó.'],
 ['roma','¿Qué tipo de edificio es el Coliseo?','Anfiteatro','Termas','Acueducto','Palacio','Su graderío rodea la arena, una característica de los anfiteatros romanos.'],
 ['roma','¿En qué siglo se inauguró el Coliseo?','Siglo I d. C.','Siglo IV d. C.','Siglo VIII d. C.','Siglo XII d. C.','Se inauguró en el año 80 d. C., durante el siglo I.'],
 ['kyoto','¿En qué ciudad se encuentra Fushimi Inari?','Kioto','Tokio','Nara','Osaka','El santuario está al sur de la ciudad de Kioto, al pie del monte Inari.'],
 ['kyoto','¿A qué tradición religiosa pertenece Fushimi Inari?','Sintoísmo','Jainismo','Sijismo','Zoroastrismo','Fushimi Inari es un santuario sintoísta dedicado a Inari.'],
 ['machu','¿En qué cordillera se encuentra Machu Picchu?','Andes','Alpes','Himalaya','Atlas','Machu Picchu se encuentra en los Andes peruanos.'],
 ['machu','¿En qué siglo se construyó Machu Picchu?','Siglo XV','Siglo X','Siglo XVIII','Siglo XIX','El conjunto fue construido por los incas en el siglo XV.'],
 ['giza','¿Para qué faraón se construyó la Gran Pirámide de Guiza?','Keops','Tutankamón','Akenatón','Ramsés II','La Gran Pirámide fue la tumba del faraón Keops, también llamado Jufu.'],
 ['giza','¿Con qué fin se construyó la Gran Pirámide de Guiza?','Como tumba real','Como teatro','Como mercado','Como faro','La pirámide formaba parte del complejo funerario de Keops.'],
 ['liberty','¿Qué país regaló la Estatua de la Libertad a Estados Unidos?','Francia','Italia','Reino Unido','Países Bajos','La estatua fue un regalo de Francia.'],
 ['liberty','¿Qué sostiene en alto la Estatua de la Libertad?','Una antorcha','Una bandera','Una espada','Un ancla','La estatua levanta una antorcha con la mano derecha.'],
 ['taj','¿En memoria de quién se construyó el Taj Mahal?','Mumtaz Mahal','Nur Jahan','Razia Sultan','Mira Bai','Shah Jahan encargó el mausoleo en memoria de su esposa Mumtaz Mahal.'],
 ['taj','¿Qué material blanco caracteriza el mausoleo del Taj Mahal?','Mármol','Yeso','Porcelana','Alabastro','El mausoleo está revestido de mármol blanco.'],
 ['wall','¿Qué dinastía construyó muchos de los tramos más conocidos de la Gran Muralla China?','Ming','Han','Tang','Song','Muchos de los tramos de piedra y ladrillo que se visitan hoy datan de época Ming.'],
 ['wall','¿Qué material es habitual en los tramos Ming de la Gran Muralla cercanos a Pekín?','Ladrillo','Bambú','Hielo','Coral','En estos tramos se usaron ladrillos y piedra en muros y torres.'],
 ['wall','¿Para qué servían principalmente las fortificaciones de la Gran Muralla China?','Defender y vigilar fronteras','Conducir agua','Separar campos de arroz','Contener las crecidas de un río','Los muros y torres formaban un sistema de defensa y vigilancia.'],
 ['sagrada','¿Qué arquitecto asumió el proyecto de la Sagrada Familia en 1883?','Antoni Gaudí','Lluís Domènech i Montaner','Josep Puig i Cadafalch','Rafael Guastavino','Gaudí asumió la dirección un año después del inicio de las obras.'],
 ['sagrada','¿Qué fachada de la Sagrada Familia representa escenas del nacimiento de Jesús?','Nacimiento','Pasión','Gloria','Resurrección','La fachada del Nacimiento se dedica al nacimiento y la infancia de Jesús.'],
 ['chichen','¿Qué civilización levantó la ciudad de Chichén Itzá?','Maya','Inca','Romana','Fenicia','Chichén Itzá fue una ciudad maya de la península de Yucatán.'],
 ['chichen','¿A quién está dedicado El Castillo de Chichén Itzá?','Kukulkán','Tláloc','Inti','Viracocha','El Castillo también se conoce como templo de Kukulkán.'],
 ['rio','¿Sobre qué montaña se alza el Cristo Redentor de Río de Janeiro?','Corcovado','Pan de Azúcar','Pico da Tijuca','Pedra da Gávea','El Cristo Redentor corona el Corcovado.'],
 ['rio','¿En qué década se inauguró el Cristo Redentor?','Década de 1930','Década de 1890','Década de 1960','Década de 1990','La inauguración tuvo lugar en 1931.'],
 ['stonehenge','¿Con qué acontecimiento se alinea el eje de Stonehenge al amanecer?','Solsticio de verano','Solsticio de invierno','Equinoccio de otoño','Equinoccio de primavera','El amanecer del solsticio de verano coincide con su eje principal.'],
 ['stonehenge','¿De qué material son las grandes piezas verticales que caracterizan Stonehenge?','Piedra','Madera','Bronce','Ladrillo','Las grandes piezas verticales y sus dinteles son bloques de piedra.'],
 ['alhambra','¿Qué dinastía da nombre a los palacios principales de la Alhambra?','Nazarí','Omeya','Abasí','Almorávide','Los palacios nazaríes formaban parte del centro de poder de esa dinastía en Granada.'],
 ['alhambra','¿Qué animales dan nombre a un patio de los palacios de la Alhambra?','Leones','Caballos','Águilas','Ciervos','Doce leones de piedra sostienen la fuente del Patio de los Leones.'],
 ['iguazu','¿En qué río se encuentran las cataratas del Iguazú?','Iguazú','Uruguay','Paraguay','Orinoco','Los saltos se forman en el río Iguazú antes de su desembocadura en el Paraná.'],
 ['iguazu','¿Cómo se llama uno de los saltos más conocidos del Iguazú?','Garganta del Diablo','Salto Ángel','Velo de Novia de Yosemite','Salto Victoria','La Garganta del Diablo es uno de los saltos emblemáticos del conjunto.'],
 ['rapa-nui','¿Cómo se llaman las grandes estatuas de piedra de Rapa Nui?','Moáis','Estupas','Obeliscos','Cariátides','Los moáis son las figuras monumentales de piedra de la isla.'],
 ['rapa-nui','¿En qué cantera de Rapa Nui se tallaron muchos moáis?','Rano Raraku','Anakena','Orongo','Tahai','En Rano Raraku se conservan muchas estatuas, algunas inacabadas.'],
 ['petra','¿Qué pueblo hizo de Petra su capital?','Nabateos','Minoicos','Hititas','Etruscos','Petra fue la capital del reino nabateo.'],
 ['petra','¿Cómo se llama el paso estrecho que lleva al Tesoro de Petra?','Siq','Ágora','Zoco','Kasbah','El Siq es un desfiladero que desemboca frente a la fachada del Tesoro.'],
 ['angkor','¿En qué siglo se construyó Angkor Wat?','Siglo XII','Siglo V','Siglo XVII','Siglo XIX','Angkor Wat se construyó en el siglo XII bajo Suryavarman II.'],
 ['angkor','¿A qué imperio perteneció Angkor Wat?','Imperio jemer','Imperio mogol','Imperio otomano','Imperio sasánida','Angkor fue el centro del Imperio jemer.'],
 ['meteora','¿Qué tipo de edificios históricos coronan las rocas de Meteora?','Monasterios','Faros','Anfiteatros','Mercados','Los monasterios se construyeron sobre los pilares naturales de roca.'],
 ['meteora','¿En qué región griega está Meteora?','Tesalia','Ática','Creta','Peloponeso','Meteora se alza sobre la llanura de Tesalia.'],
 ['cappadocia','¿En qué región de Turquía se encuentra Göreme?','Capadocia','Tracia','Cilicia','Licia','Göreme está en el centro de Capadocia.'],
 ['cappadocia','¿Dónde se excavaron muchas iglesias de Göreme?','En roca volcánica','En glaciares','En dunas costeras','En arrecifes de coral','La roca volcánica relativamente blanda permitió excavar templos y viviendas.'],
 ['borobudur','¿A qué tradición religiosa pertenece Borobudur?','Budismo','Sintoísmo','Jainismo','Sijismo','Borobudur es un monumento budista.'],
 ['borobudur','¿Qué estructuras se repiten en las terrazas superiores de Borobudur?','Estupas','Minaretes','Obeliscos','Campanarios','Las terrazas circulares superiores están rodeadas de estupas.'],
 ['mont-saint-michel','¿Qué clase de edificio corona el Mont Saint-Michel?','Una abadía','Un anfiteatro','Un observatorio','Un palacio real','Una abadía medieval se alza sobre la roca.'],
 ['mont-saint-michel','¿En qué región francesa está el Mont Saint-Michel?','Normandía','Alsacia','Provenza','Borgoña','El monte se encuentra en Normandía, cerca del límite con Bretaña.'],
 ['lalibela','¿Cómo se construyeron las iglesias históricas de Lalibela?','Excavándolas en la roca','Apilando bloques de hielo','Moldeándolas en ladrillo vidriado','Ensamblándolas con troncos','Las iglesias se excavaron directamente en la roca.'],
 ['lalibela','¿Qué forma destaca en la planta de Biete Ghiorgis, en Lalibela?','Una cruz','Un círculo','Un hexágono','Una espiral','La iglesia de San Jorge tiene una planta en cruz.'],
 ['great-zimbabwe','¿Qué técnica caracteriza los muros de Gran Zimbabue?','Piedra seca','Hormigón armado','Ladrillo vidriado','Adobe revocado','Sus constructores encajaron piedras sin mortero.'],
 ['great-zimbabwe','¿Qué torre destaca dentro del Gran Recinto de Gran Zimbabue?','Una torre cónica','Un minarete octogonal','Una torre cuadrada con almenas','Una torre de madera','El Gran Recinto contiene una torre maciza de forma cónica.'],
 ['great-zimbabwe','¿Cómo se llama una de las estructuras más conocidas de Gran Zimbabue?','Gran Recinto','Palacio de los Leones','Templo del Sol','Puerta de Ishtar','El Gran Recinto destaca por su gran muro perimetral.'],
 ['nan-madol','¿Sobre qué se construyó Nan Madol?','Islotes artificiales','Terrazas glaciares','Dunas interiores','Pilares de hielo','La ciudad se construyó sobre islotes artificiales separados por canales.'],
 ['nan-madol','¿Junto a qué isla se encuentra Nan Madol?','Pohnpei','Guam','Saipán','Bora Bora','El sitio se encuentra junto a la costa de Pohnpei.'],
 ['bagan','¿Qué tradición religiosa caracteriza los monumentos históricos de Bagan?','Budismo','Sintoísmo','Jainismo','Zoroastrismo','La llanura conserva templos, monasterios y estupas budistas.'],
 ['bagan','¿Junto a qué río se encuentra Bagan?','Ayeyarwady','Mekong','Ganges','Tigris','Bagan se encuentra en el valle del Ayeyarwady.'],
];

const countryChoices={
 'África':['Etiopía','Egipto','Zimbabue','Sudán','Kenia'],
 'América':['México','Perú','Chile','Estados Unidos','Brasil'],
 'Asia':['India','China','Japón','Jordania','Camboya','Turquía','Indonesia','Myanmar'],
 'Europa':['España','Italia','Francia','Reino Unido','Grecia'],
 'Oceanía':['Estados Federados de Micronesia','Chile','Fiyi','Palaos','Samoa'],
};
const difficultyByPlace=new Map();
export const PILOT_QUESTIONS=[
 ...quizRows.map(([place,text,answer,first,second,third,fact],index)=>{
  const answers=[first,second,third];
  const correct=index%4;
  answers.splice(correct,0,answer);
  const levels=['roma','wall','great-zimbabwe'].includes(place)?['easy','medium','hard']:['medium','hard'];
  const difficulty=levels[difficultyByPlace.get(place)??0];
  difficultyByPlace.set(place,(difficultyByPlace.get(place)??0)+1);
  return {place,text,answers,correct,fact,difficulty};
 }),
 ...PILOT_PLACES.filter(p=>p.id!=='wall'&&p.id!=='great-zimbabwe').map((p,index)=>{
  const choices=countryChoices[p.continent].filter(country=>!p.country.includes(country));
  const answers=p.id==='iguazu'
   ?['Perú y Colombia','Chile y Bolivia','Brasil y Uruguay']
   :Array.from({length:3},(_,offset)=>choices[(index+offset)%choices.length]);
  const correct=index%4;
  answers.splice(correct,0,p.country);
  return {place:p.id,difficulty:'easy',text:p.id==='iguazu'?'¿Qué dos países comparten las cataratas del Iguazú?':`¿En qué país se ubica el lugar de la carta «${p.name}»?`,answers,correct,fact:p.fact};
 }),
];
