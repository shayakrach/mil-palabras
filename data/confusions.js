/* Confusion groups (v1.70.0, coach request 10): words Shay mixes up. Data only.
   {id, w:[{es, en: short meaning, ex: very short Spanish example containing es, exen: its English}]}
   Words outside the 1,000 (nosotras, entre, ...) live only here, with their meaning. Shay's own groups are saved on the phone. */
const CONF=[
{id:'nos',w:[
 {es:'nosotros',en:'we (men, or mixed group)',ex:'Nosotros somos amigos.',exen:'We are friends (men or mixed).'},
 {es:'nosotras',en:'we (women only)',ex:'Nosotras somos hermanas.',exen:'We are sisters (women only).'},
 {es:'nos',en:'us / to us',ex:'Ella nos ve.',exen:'She sees us.'},
 {es:'nuestro',en:'our (masculine thing)',ex:'nuestro perro',exen:'our dog'},
 {es:'nuestra',en:'our (feminine thing)',ex:'nuestra casa',exen:'our house'}]},
{id:'cuan',w:[
 {es:'cuando',en:'when',ex:'Cuando llego, comemos.',exen:'When I arrive, we eat.'},
 {es:'cuánto',en:'how much',ex:'¿Cuánto es?',exen:'How much is it?'}]},
{id:'ante',w:[
 {es:'antes',en:'before',ex:'Antes de comer.',exen:'Before eating.'},
 {es:'entre',en:'between',ex:'Entre tú y yo.',exen:'Between you and me.'}]},
{id:'soc',w:[
 {es:'sociedad',en:'society',ex:'La sociedad es grande.',exen:'Society is big.'},
 {es:'ciudad',en:'city',ex:'Vivo en la ciudad.',exen:'I live in the city.'}]},
{id:'seg',w:[
 {es:'según',en:'according to',ex:'Según ella, es tarde.',exen:'According to her, it is late.'},
 {es:'segundo',en:'second (number)',ex:'el segundo día',exen:'the second day'}]},
{id:'hace',w:[
 {es:'hace',en:'does / makes (now)',ex:'Hoy él hace todo.',exen:'Today he does everything.'},
 {es:'hizo',en:'did / made (past)',ex:'Ayer él hizo todo.',exen:'Yesterday he did everything.'},
 {es:'es',en:'is (to be)',ex:'Él es mi hijo.',exen:'He is my son.'}]},
{id:'may',w:[
 {es:'mejor',en:'better / best',ex:'Es el mejor día.',exen:'It is the best day.'},
 {es:'mayor',en:'older / bigger',ex:'Es mi hijo mayor.',exen:'He is my older son.'}]},
{id:'nom',w:[
 {es:'nombre',en:'name',ex:'Mi nombre es Ana.',exen:'My name is Ana.'},
 {es:'número',en:'number',ex:'el número diez',exen:'the number ten'}]},
{id:'sei',w:[
 {es:'seis',en:'six',ex:'Son las seis.',exen:'It is six o’clock.'},
 {es:'siete',en:'seven',ex:'Son las siete.',exen:'It is seven o’clock.'}]},
{id:'eso',w:[
 {es:'esos',en:'those (far)',ex:'Esos libros son míos.',exen:'Those books are mine.'},
 {es:'estos',en:'these (here)',ex:'Estos libros son míos.',exen:'These books are mine.'}]},
{id:'tu',w:[
 {es:'tu',en:'your (no accent)',ex:'Tu casa es nueva.',exen:'Your house is new.'},
 {es:'tú',en:'you (with accent)',ex:'Tú eres mi amigo.',exen:'You are my friend.'}]},
{id:'ya',w:[
 {es:'ya',en:'already',ex:'Ya es tarde.',exen:'It is already late.'},
 {es:'día',en:'day',ex:'Buen día.',exen:'Good day.'}]}
];
