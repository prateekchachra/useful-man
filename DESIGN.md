# A Useful Man

1187 to 1221. Ten battles, from the marshes of Mongolia to the river Indus, inside the army of Genghis Khan.
You are nobody, and you must become somebody by talking. You are meant to survive all ten.

You never fight. Battles happen around you, and you must talk your way through them alive.
First person throughout. Every scene is one person, one temperament, one problem.

## The loop
1. OBSERVE: look at hands, eyes, clothes, surroundings. Each detail noticed is a clue to temperament.
2. READ: name what is driving them (hurt pride, fear, greed, duty, grief).
3. SPEAK: choose a short cue against a timer; hovering shows the full line. Order is shuffled and nothing is labelled good or bad. Silence is an answer.
4. LEARN: afterwards, one plain sentence on why each line landed or did not, and a map of the paths taken and missed.

## Death
Final: the save is erased and a new life begins. Some lines kill at once. A serious mistake is forgiven once per chapter, and only where
the story leaves a way back; the second kills. Two silences kill. Past 88 anger or at full suspicion you die whatever you say.
The timer can be slowed or turned off.

## State
Per person: anger, trust, respect. Carried across the game: worth, suspicion, debts, promises, lies told.
Lies are remembered and come back. Flattery works on some people and is dangerous with others.

## The ten battles
Each battle has a narrated history film, then two scenes: a trial and a conversation. In a trial somebody is at your mercy and no answer is clean.
What you did is remembered: later scenes echo it, and the game ends with your book, the people you saved and the people you did not.

| Battle | When | Trial | Conversation |
|---|---|---|---|
| 1 Dalan Baljut | about 1187 | In the Reeds: a frightened boy who may give you both away | Jamukha: courtesy over cruelty |
| 2 Khalakhaljid Sands | 1203 | The One Who Is Still Breathing: a wounded enemy begs | Temujin, beaten: wants the truth, not comfort |
| 3 Chakirmaut | 1204 | At the Foot of the Cliff: a Naiman soldier among the fallen | Tatatunga: loyal to a dead khan |
| 4 Yehuling | 1211 | The Dead Man Who Blinked: a conscript pretending to be dead | Ming'an: an envoy changing sides |
| 5 Zhongdu (Beijing) | 1215 | Forty Sacks: a mother from the starving city | Shigi Qutuqu: exact, rule-bound |
| 6 Otrar | 1219 to 1220 | The North Post: a sentry asleep on watch | Chagatai and Ogedei: two brothers' pride |
| 7 Bukhara | February 1220 | The Chests of Books: a librarian | Saran: wary, overworked |
| 8 Samarkand | March 1220 | Fifty Names by Noon: a father on the levy | Daud: frightened, scheming |
| 9 Nishapur | April 1221 | The Man Who Shot Toquchar: the archer | Tolui: grief turned to fury |
| 10 The Indus | November 1221 | Eleven at the Water: a captain with orders | Genghis Khan: patient, tests people |

## History versus invention
Real people: Jamukha, Temujin (Genghis Khan), Tatatunga, Ming'an, Shigi Qutuqu, Chagatai, Ogedei, Tolui. Their words here are invented.
Everybody else is invented. Chapter summaries say which is which. The battles, places and dates follow the usual accounts, which disagree about numbers.

## How it is made
- `src/script1.js`, `script2.js`, `films.js`, `story.js`: words only. `src/core.js`: rules only. `npm test` checks every path: each chapter can be won, survived and lost.
- `blender/people.py` builds each person from `cast.py`: MakeHuman (CC0) body, face shapes, baked skin with the face on two thirds of the sheet,
  strand hair, sewn clothes, and armour made plate by plate. The guard also bakes the walking, running and waiting crowd (`crowd.bin`).
- `src/surface.js`: cloth, metal, lacquer and horse-coat close-up detail. `fx.js`: fire, smoke, blasts. `speech.js`: lip shapes from the words.
- `npm run models` rebuilds every model (thirteen people, about five minutes). `python3 blender/fetch_textures.py` refetches the Poly Haven (CC0) scans.
- Full-quality files live in `art/`, which is not in git (850 MB, rebuilt by the two commands above). `node tools/pack.mjs` makes the smaller ones in `public/`; `src/pack.js` opens them.
- `?scene=N` opens a chapter. In development, `?auto=win&fast` or `?auto=die&fast` plays through the real interface.
- `blender/city.py` builds the minaret, mosque, houses, walls, gate, elephant, and the horse's walk and gallop. `src/world.js` lays out every battlefield; `src/crowd.js` moves the armies and cavalry.
- `src/map.js` and `tools/map.py`: the moving map. `src/loading.js`: the riders shown while a place is prepared.
- `src/audio.js` plays recordings only: `tools/foley.py` cuts the sounds, `tools/voices.py` records the lines. `CREDITS.md` says where everything came from.
- In development, `?film=k` plays one film and `?auto=hold` leaves the title open.
