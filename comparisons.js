// Heights include the pedestal or antenna where applicable. Years refer to
// the stated event: inauguration or inscription in the World Heritage List.
const height={
 paris:{value:330,label:'330 m con antena'},
 liberty:{value:93,label:'93 m desde el suelo hasta la antorcha'},
 rio:{value:38,label:'38 m con pedestal'},
 sagrada:{value:172.5,label:'172,5 m hasta la cruz de la torre de Jesús'},
 giza:{value:146.5,label:'146,5 m de altura original'},
 roma:{value:48.5,label:'48,5 m sobre el nivel de la arena'},
};
const opening={
 roma:{value:80,label:'80 d. C. · inauguración del anfiteatro'},
 paris:{value:1889,label:'1889 · inauguración de la torre'},
 liberty:{value:1886,label:'1886 · inauguración de la estatua'},
 rio:{value:1931,label:'1931 · inauguración de la estatua'},
 kyoto:{value:711,label:'711 · fundación del santuario de Fushimi Inari'},
 sagrada:{value:2010,label:'2010 · consagración de la basílica'},
};
const inscription={
 chichen:{value:1988,label:'1988 · inscripción de Chichén Itzá'},
 machu:{value:1983,label:'1983 · inscripción de Machu Picchu'},
 petra:{value:1985,label:'1985 · inscripción de Petra'},
 angkor:{value:1992,label:'1992 · inscripción de Angkor'},
 giza:{value:1979,label:'1979 · inscripción de la necrópolis que incluye Guiza'},
 taj:{value:1983,label:'1983 · inscripción del Taj Mahal'},
 wall:{value:1987,label:'1987 · inscripción de la Gran Muralla'},
 stonehenge:{value:1986,label:'1986 · inscripción del conjunto de Stonehenge'},
 alhambra:{value:1984,label:'1984 · primera inscripción del conjunto de la Alhambra'},
 iguazu:{value:1984,label:'1984 · inscripción del parque nacional argentino'},
 'rapa-nui':{value:1995,label:'1995 · inscripción del Parque Nacional Rapa Nui'},
 meteora:{value:1988,label:'1988 · inscripción de Meteora'},
 cappadocia:{value:1985,label:'1985 · inscripción de Göreme y los sitios rupestres de Capadocia'},
 borobudur:{value:1991,label:'1991 · inscripción del conjunto de Borobudur'},
 'mont-saint-michel':{value:1979,label:'1979 · inscripción del Mont Saint-Michel y su bahía'},
 lalibela:{value:1978,label:'1978 · inscripción de las iglesias de Lalibela'},
 'great-zimbabwe':{value:1986,label:'1986 · inscripción del Gran Zimbabue'},
 'nan-madol':{value:2016,label:'2016 · inscripción de Nan Madol'},
 bagan:{value:2019,label:'2019 · inscripción de Bagan'},
 liberty:{value:1984,label:'1984 · inscripción de la Estatua de la Libertad'},
 roma:{value:1980,label:'1980 · inscripción del centro histórico de Roma'},
};
const heightQuestion='¿El segundo monumento es más alto o más bajo?';
const openingQuestion='¿El segundo monumento se inauguró antes o después?';
const heritageQuestion='¿El segundo lugar entró en la lista de Patrimonio Mundial antes o después?';

function compare(values,first,second,text,answers){
 const base={place:first,...values[first]};
 const candidate={place:second,...values[second]};
 return {base,candidate,text,answers,correct:candidate.value<base.value?0:1};
}

const heights=[
 compare(height,'liberty','paris',heightQuestion,['Más bajo','Más alto']),
 compare(height,'paris','rio',heightQuestion,['Más bajo','Más alto']),
 compare(height,'rio','liberty',heightQuestion,['Más bajo','Más alto']),
];
const openings=[
 compare(opening,'paris','liberty',openingQuestion,['Antes','Después']),
 compare(opening,'roma','rio',openingQuestion,['Antes','Después']),
 compare(opening,'rio','paris',openingQuestion,['Antes','Después']),
];
const heritage=[
 compare(inscription,'chichen','angkor',heritageQuestion,['Antes','Después']),
 compare(inscription,'petra','machu',heritageQuestion,['Antes','Después']),
 compare(inscription,'angkor','petra',heritageQuestion,['Antes','Después']),
];

export function dailyComparisons(day){
 const dayNumber=Date.parse(day+'T00:00:00Z')/86400000;
 const index=((dayNumber%3)+3)%3;
 return [heights[index],openings[index],heritage[index]];
}

const metrics=[
 {values:height,text:heightQuestion,answers:['Más bajo','Más alto']},
 {values:opening,text:'¿El segundo acontecimiento ocurrió antes o después?',answers:['Antes','Después']},
 {values:inscription,text:heritageQuestion,answers:['Antes','Después']},
];

export function nextComparison(previous,rng=Math.random,history=[]){
 const pick=items=>items[Math.floor(rng()*items.length)];
 const metric=previous?.metric??Math.floor(rng()*metrics.length);
 const {values,text,answers}=metrics[metric];
 const places=Object.keys(values);
 const base=previous?.candidate.place??pick(places);
 let candidates=places.filter(place=>values[place].value!==values[base].value&&place!==previous?.base.place);
 for(let i=history.length-1;i>=Math.max(0,history.length-places.length)&&candidates.length>1;i--){
  for(const entry of [history[i].candidate,history[i].base]){
   if(candidates.length>1)candidates=candidates.filter(place=>place!==entry.place);
  }
 }
 const candidate=pick(candidates);
 return {...compare(values,base,candidate,text,answers),metric};
}
