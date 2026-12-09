/* Topics for practising words by subject. Each topic lists word numbers (the position in the word list, starting at 0). Content, not code. */
const r=(a,b)=>Array.from({length:b-a+1},(_,k)=>a+k);
const TOPICS=[
 {id:'days',n:'Days & time',i:[...r(663,669),...r(970,973),88,122,135,198,216,259,294,705,825]},
 {id:'months',n:'Months & seasons',i:r(670,685)},
 {id:'colors',n:'Colors',i:[...r(425,430),598,767]},
 {id:'numbers',n:'Numbers',i:[40,66,91,192,249,351,412,301,278,289,...r(686,694)]},
 {id:'animals',n:'Animals',i:[579,580,...r(821,824)]},
 {id:'family',n:'Family & people',i:[132,177,236,245,283,341,345,388,413,562,563,...r(564,578),900,901,...r(988,992)]},
 {id:'body',n:'Body',i:[229,240,251,273,382,778,...r(781,791),903,981,...r(984,987)]},
 {id:'food',n:'Food & drink',i:[200,501,514,...r(581,602),...r(798,803),998,999]},
 {id:'home',n:'Home & things',i:[...r(603,611),...r(804,809),...r(960,964),639,640]},
 {id:'clothes',n:'Clothes',i:[...r(636,638),...r(955,959),...r(993,997)]},
 {id:'travel',n:'Travel & transport',i:[...r(612,621),...r(829,832),834,835,...r(965,969)]},
 {id:'nature',n:'Nature & weather',i:[560,561,...r(622,634),...r(818,820),793,794,795]},
 {id:'town',n:'Places in town',i:[96,182,332,602,621,635,645,646,651,...r(810,817),833]},
 {id:'feelings',n:'Feelings & describing',i:r(719,752)},
 {id:'position',n:'Directions & position',i:[...r(696,703),878,879,880]},
 {id:'greetings',n:'Greetings & questions',i:[...r(753,759),...r(870,873)]},
 {id:'work',n:'Work & technology',i:[641,642,643,644,...r(840,863)]}
];
