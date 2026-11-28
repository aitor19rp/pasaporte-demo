// Heights include the pedestal or antenna where applicable. Years refer to
// the stated event: inauguration or inscription in the World Heritage List.
const height={
 paris:{value:330,label:'330 m con antena'},
 liberty:{value:93,label:'93 m desde el suelo hasta la antorcha'},
 rio:{value:38,label:'38 m con pedestal'},
};
const opening={
 roma:{value:80,label:'80 d. C. · inauguración del anfiteatro'},
 paris:{value:1889,label:'1889 · inauguración de la torre'},
 liberty:{value:1886,label:'1886 · inauguración de la estatua'},
 rio:{value:1931,label:'1931 · inauguración de la estatua'},
};
const inscription={
 chichen:{value:1988,label:'1988 · inscripción de Chichén Itzá'},
 machu:{value:1983,label:'1983 · inscripción de Machu Picchu'},
 petra:{value:1985,label:'1985 · inscripción de Petra'},
 angkor:{value:1992,label:'1992 · inscripción de Angkor'},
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
