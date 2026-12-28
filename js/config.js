/* Tunable numbers and lists. Change a rule here, not in the code. Loaded first. */
const CFG={
 LOWP_DAYS:3,          /* a word marked Low priority stays out of the draw this many days (v1.73.0) */
 LOWP_KEEP:.1,        /* while marked, it still has this chance of staying in a draw */
 LEARNED_BOX:3,       /* a word at this step or higher counts as learned */
 RECALL_BOX:2,        /* from this step on a word is asked without the four options */
 LAST_BOX:5,          /* highest step */
 LISTEN_WORD_BOXES:[2,3],/* listen-first words: heard, not shown, at these steps */
 COACH_DAYS:14,         /* days of listening summarised at the start of the backup */
 CLUE_MAX_BOX:2,      /* a clue used before the answer caps the step here */
 DECK_SIZE:100,       /* words per batch in Settings */
 FREQ_WORDS:100,      /* the most frequent words show their example sentence by default */
 WEEK_DAYS:7,         /* days in the Progress summary */
 KNOWN_MISS_MAX_S:10, /* longest wait after a miss on a word you already know */
 SENT_REPEAT_MAX:2,    /* a sentence is shown at most this many times... */
 SENT_REPEAT_WINDOW:8, /* ...within the last this many sentence cards (when other sentences exist) */
 DAY_MS:864e5};
/* Defaults of the settings (what is saved from the menu overrides them). */
const RATES=[[0.5,'0.5×'],[0.6,'0.6×'],[0.7,'0.7×'],[0.8,'0.8×'],[0.9,'0.9×'],[1,'1×']]; /* speaking speed of the Spanish voice (slower is the point) */
const DEFAULTS={goalN:20,lapseX:2,missWait:30,speechRate:0.9,guardN:40,brakeN:0,capN:0,soonR:'8-13'};
/* Unsure words (Not sure, or the ↻ button) come back a random number of word cards later, within the chosen range. */
const SOON_RANGES=[['off','Off'],['4-7','4–7'],['8-13','8–13'],['15-25','15–25']];
const KEY='milpalabras-v1';
/* Log columns. One row per event, so the whole history can be loaded into a table or database later. */
const LOGF=['time','session','event','dir','mode','deck','item','result','stepBefore','stepAfter','responseMs','sinceLastMs','audioPlays','extra'];
const GAP=[0,6e4,3e5,36e5,864e5,2592e5];
const LEVELS=[['all','All levels'],['easy','Easy'],['medium','Medium'],['hard','Hard']];
const dirs=[['es','Spanish → English'],['en','English → Spanish']];
const filters=[['all','All'],['new','New'],['learning','Learning'],['learned','Learned'],['tricky','Tricky']];
/* Answer counts per word: k = knew it (from memory), o = right but only from the four options, w = wrong, d = don't know. In Multiple choice a right pick asks whether you knew it or got it thanks to the options. */
const STATK=[['k','knew'],['o','from options'],['w','wrong'],['d',"didn't know"]];
/* Argentine Spanish: use an es-AR voice if the phone has one, else the closest Latin American voice, else any Spanish one. */
const VOICE_PREF=['es-AR','es-419','es-US','es-MX','es'];
const DEF_W={due:60,new:25,learn:15};
const WORDS_MAX_BYTES=20000; /* the words file for the coach stays under 20 KB */
const RIGHT_MS=700,SELF_MS=3000;
const DAY=CFG.DAY_MS;
