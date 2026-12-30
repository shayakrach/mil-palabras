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
 {es:'estos',en:'these (here)',ex:'Estos libros son míos.',exen:'These books are mine.'},
 {es:'este',en:'this (masc.)',ex:'Este perro es nuevo.',exen:'This dog is new.'},
 {es:'eso',en:'that (thing)',ex:'Eso es todo.',exen:'That is all.'}]},
{id:'aqui',w:[
 {es:'aquí',en:'here',ex:'Aquí hay agua.',exen:'There is water here.'},
 {es:'allí',en:'there (far)',ex:'Allí hay una mesa.',exen:'There is a table over there.'},
 {es:'ahí',en:'there (near you)',ex:'Ahí está tu libro.',exen:'Your book is there.'}]},
{id:'nue',w:[
 {es:'nueve',en:'nine',ex:'Tengo nueve años.',exen:'I am nine years old.'},
 {es:'nuevo',en:'new (masc.)',ex:'un libro nuevo',exen:'a new book'}]},
{id:'once',w:[
 {es:'once',en:'eleven',ex:'Son las once.',exen:'It is eleven o’clock.'},
 {es:'doce',en:'twelve',ex:'Son las doce.',exen:'It is twelve o’clock.'},
 {es:'eso',en:'that (thing)',ex:'Eso es todo.',exen:'That is all.'}]},
{id:'pron',w:[
 {es:'me',en:'me / to me',ex:'Me dice la verdad.',exen:'He tells me the truth.'},
 {es:'te',en:'you / to you',ex:'Te dice la verdad.',exen:'He tells you the truth.'},
 {es:'se',en:'himself / themselves',ex:'Él se va a casa.',exen:'He goes home.'},
 {es:'nos',en:'us / to us',ex:'Nos dice la verdad.',exen:'He tells us the truth.'}]},
{id:'tu',w:[
 {es:'tu',en:'your (no accent)',ex:'Tu casa es nueva.',exen:'Your house is new.'},
 {es:'tú',en:'you (with accent)',ex:'Tú eres mi amigo.',exen:'You are my friend.'}]},
{id:'ya',w:[
 {es:'ya',en:'already',ex:'Ya es tarde.',exen:'It is already late.'},
 {es:'día',en:'day',ex:'Buen día.',exen:'Good day.'}]}
];
