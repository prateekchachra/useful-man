// The whole script. Pure data plus tiny state functions, so tests can walk every path without a browser.
//
// Ten battles (`lv`), two scenes each: the person you must talk round, and a `trial`, a hard choice with nobody to tell you what is right.
// choice: { c: cue on screen, t: what you say, to: next node, d: effect, how: technique, why: the lesson, needs: clue id, if: fn(state), set: flags, silent }
// effects: a = anger or fear, t = trust, r = respect (this person); w = worth, s = suspicion (carried through the game)
// `say` is a line, or a list of [condition, line] pairs with a plain line last. "NAME: line" gives it to somebody else in the scene.
// A node with `end` finishes the scene: 'won', 'scraped' or 'dead'. `last` marks a last chance: a serious mistake may lead here once. `black` plays with the picture gone.
import { SCENES1 } from './script1.js'
import { SCENES2 } from './script2.js'
import { scheme } from './schemes.js'

// model: which figure plays them. voice: see tools/voices.py
const P = (name, role, real, a, t, r, bio, model) => ({ name, role, real, start: { a, t, r }, bio, model })
export const PEOPLE = {
  nergui: P('Nergui', 'A boy from the camp', false, 58, 14, 10, 'Invented. His name means "no name". Mongol families gave names like that to protect a child, so that bad luck would pass over them.', 'boy'),
  jamukha: P('Jamukha', 'Temujin\'s blood brother', true, 62, 10, 10, 'Real. He and Temujin swore brotherhood three times and then fought for the steppe. The Secret History says he won at Dalan Baljut and boiled captives alive, and that his own allies began to leave him. Years later his men betrayed him to Temujin, who had him executed. His words here are invented.', 'bulgai'),
  buqa: P('Buqa', 'A Kereit horseman, about 19', false, 60, 10, 8, 'Invented. The Kereit were a powerful steppe people, and many of them were Christian. When they were beaten, their fighters were split up among Temujin\'s units.', 'captive'),
  temujin: P('Temujin', 'Not yet Genghis Khan', true, 46, 18, 18, 'Real, about 41 here. The Secret History tells how he counted his men at dawn, found Ogedei, Boorchu and Boroqul missing, and how Boroqul rode in with blood on his mouth from the wound he had kept clean all night. His words here are invented.', 'temujin'),
  qutu: P('Qutu', 'A Naiman soldier', false, 48, 10, 10, 'Invented. The Secret History says the Naiman tried to climb down the mountain at night and fell on top of each other until they were heaped like logs.', 'captiveb'),
  tatatunga: P('Tatatunga', 'Keeper of the Naiman seal', true, 44, 12, 16, 'Real. A Uighur scribe, caught holding his dead king\'s gold seal. Temujin kept him to teach his sons to write. Mongolian took its script from the Uighurs, and Inner Mongolia still writes with it. His words here are invented.', 'tatatunga'),
  mingan: P('Ming\'an', 'Officer of the Jin', true, 50, 12, 14, 'Real. A Khitan in Jin service, sent to the Mongol camp as an envoy. He changed sides and told them how his army was placed. He later helped take Zhongdu. His words here are invented.', 'chagaan'),
  shun: P('Shun', 'A Jin conscript', false, 60, 10, 8, 'Invented. The Jin put an enormous army on the passes, and much of it was conscripts. Witnesses who came by ten years later still saw the bones.', 'jinman'),
  mother: P('A mother', 'From inside the city', false, 50, 12, 10, 'Invented. The siege lasted for most of a year. Writers of the time report that people inside had begun to eat the dead.', 'mother'),
  qutuqu: P('Shigi Qutuqu', 'Judge, and keeper of the register', true, 15, 20, 20, 'Real. A foundling who was raised in the Khan\'s household and became chief judge. The Secret History says he refused a bribe from the treasury of Zhongdu, and told the Khan why. His words here are invented.', 'qutuqu'),
  sentry: P('The sentry', 'North post, 19 years old', false, 60, 10, 8, 'Invented. Later writers say that Mongol law punished a guard who slept on duty with death. The same discipline helped to make the army what it was.', 'sentry'),
  princes: P('Chagatai and Ogedei', 'Sons of the Khan', true, 58, 10, 10, 'Real. Before the war with the Shah, Chagatai fought his elder brother Jochi over who should inherit, and Ogedei was chosen in the end. The two of them did take Otrar together, and they did kill the general who deserted to them. This quarrel outside the walls is invented, and so are their words.', 'chagatai'),
  chagatai: P('Chagatai', '', true, 0, 0, 0, '', 'chagatai'), ogedei: P('Ogedei', '', true, 0, 0, 0, '', 'jochi'),
  scholar: P('The librarian', 'Of the great mosque', false, 48, 12, 14, 'Invented. The Persian historian Juvaini describes the book chests of Bukhara being used as mangers, and the pages being trodden under the hooves. He heard about it from people who had been there.', 'scholar'),
  saran: P('Saran', 'Keeper of the stores', false, 34, 15, 15, 'Invented. Women ran much of the moving camp: carts, herds, food and tents. An army on campaign depended on that work.', 'saran'),
  father: P('A father', 'Prisoner from Bukhara', false, 60, 10, 8, 'Invented. Several writers describe captives being driven in front of the army at the next city, to fill ditches and draw the arrows.', 'father'),
  daud: P('Daud', 'A dyer from Samarkand', false, 40, 10, 10, 'Invented. After Samarkand fell, about thirty thousand craftsmen are said to have been shared out among the Khan\'s family, and as many again were taken for labour.', 'daud'),
  tolui: P('Tolui', 'Youngest son of the Khan', true, 56, 12, 12, 'Real. He led the attack on Nishapur in April 1221, months after his brother-in-law Toquchar was killed there. Medieval writers describe a massacre in revenge, with the widow present, and say that about four hundred craftsmen were spared. His words here are invented.', 'tolui'),
  archer: P('The archer', 'Defender of Nishapur', false, 60, 10, 10, 'Invented. Nobody knows who shot Toquchar. The defenders did not know who he was.', 'archer'),
  captain: P('The captain', 'Leader of a hundred, a Kereit', false, 54, 12, 14, 'Invented. Mongol law punished a whole unit of ten for what one of them did. It is one of the reasons that orders were obeyed.', 'kereit'),
  khan: P('Genghis Khan', 'The Great Khan', true, 20, 22, 22, 'Real. Born Temujin, he united the steppe by 1206. His campaigns killed enormous numbers of people. He also promoted by ability, protected trade and envoys, and kept useful strangers close. His words here are invented.', 'khan'),
}

export const SCENES = scheme([...SCENES1, ...SCENES2])

export const LEVELS = [
  { name: 'Dalan Baljut', when: 'about 1187' }, { name: 'Khalakhaljid Sands', when: '1203' }, { name: 'Chakirmaut', when: '1204' }, { name: 'Yehuling', when: '1211' }, { name: 'Zhongdu', when: '1215' },
  { name: 'Otrar', when: '1219 to 1220' }, { name: 'Bukhara', when: 'February 1220' }, { name: 'Samarkand', when: 'March 1220' }, { name: 'Nishapur', when: 'April 1221' }, { name: 'The Indus', when: 'November 1221' },
]

// What you did comes back. Shown at the door of a scene.
export const ECHOES = {
  dalan: s => s.f.promise ? 'The third bend, by the white stone. Nekun. You say it to yourself as you walk.' : 'The boy walks behind you on the rope. He hasn\'t said a word.',
  sands: s => s.f.sparedBuqa ? 'There is a Kereit boy asleep on the baggage cart. Nobody has asked about him yet.' : s.f.killedBuqa || s.f.leftBuqa ? 'You washed your hands in sand. There was no water to spare.' : null,
  seal: s => s.f.stayed ? 'You are looking for a little girl in a red coat among the prisoners. You have not found her.' : null,
  bones: s => s.f.page ? 'Forty-one of the men on Ming\'an\'s page put down their arms. You carried it to the Khan yourself.' : null,
  gate: s => s.f.column ? 'The grain on this cart came from the south road. You know what became of the men who were guarding it.' : null,
  judge: s => s.f.sparedMother ? 'There are two small girls in the kitchens who jump whenever a door opens. They are written down.' : s.f.bread ? 'You never saw the woman from the drain again.' : null,
  otrar: s => s.f.reportedSentry ? 'There is a new guard at the north post. He is wide awake.' : s.f.sparedSentry ? 'Four men stand at the north post now. One of them always turns round when you pass.' : null,
  stores: s => s.f.savedFamily ? 'The rug seller\'s youngest has not let go of your coat since the fire.' : 'You can still smell paper burning.',
  levy: s => s.f.savedSaran ? 'Saran left you a blanket. She did not mention it.' : s.f.cookedBooks ? 'The false number is in the register now. You keep seeing it.' : null,
  daud: s => s.f.fatherWent ? 'At noon the first row walked. You watched, because somebody should.' : s.f.sparedSon ? 'There were still fifty names. The last one was called Hasan.' : 'A father and a son walked together. You wrote both names afterwards.',
  nishapur: s => s.f.soldSaran ? 'Somebody else runs the stores now. Nobody will tell you where Saran went. They only look at you.' : s.f.soldName ? 'They hanged a potter by the canal. People say that he made good jugs.' : s.f.daudFriend ? 'Saran\'s sacks are all blue now. There is a small girl sitting on top of them.' : s.f.daudEnemy ? 'Qutuqu has started to read your pages twice.' : null,
  bank: s => s.f.sparedArcher ? 'One of the four hundred makes combs. He makes them very badly.' : s.f.gaveArcher ? 'They say that the widow looked at him for a long time and then asked for her tent.' : null,
  khan: s => s.f.sparedBank ? 'Behind you eleven boys are drinking from your water skins.' : 'The bank is quiet now.',
}

export const MOODS = ['rage', 'anger', 'coldanger', 'wary', 'tired', 'worried', 'fear', 'false', 'soft', 'calm', 'grave', 'still']

// The last page of the book: who is alive because of you, and who is not. [what happened, the line, 1 lived / 0 did not]
export function ledger(f) {
  const L = (yes, a, b) => yes ? [a, 1] : b ? [b, 0] : null
  return [
    L(f.kept, 'Nekun, at the third bend, by the white stone. You went back, and you said it.', f.promise ? 'Nekun, at the third bend. You wrote the place down. You never went back.' : 'A boy in the reeds. You never learned the place.'),
    L(f.sparedBuqa, 'Buqa, who kept goats.', f.killedBuqa || f.leftBuqa ? 'A Kereit, about nineteen, in the sand.' : 'Buqa. He died on the cart, before morning.'),
    L(f.stayed, 'Qutu, who was not alone.', 'A man at the foot of a cliff.'),
    L(f.sparedShun, 'Shun, who was already dead.', 'A soldier who blinked.'),
    f.column ? ['Four thousand men on the south road.', 0] : null,
    L(f.sparedMother, 'A mother, and two of her three.', f.bread ? 'A woman from the drain. You don\'t know.' : 'A woman, at a drain.'),
    L(f.sparedSentry, 'The guard at the north post.', 'The guard at the north post. An arrow, you wrote.'),
    L(f.savedFamily, 'The rug seller, and four children.', f.savedBooks ? 'A rug seller\'s house. Two books.' : 'A rug seller\'s house. A library.'),
    L(f.savedSaran, 'Saran, and eleven sacks.', f.soldSaran ? 'Saran, who fed four hundred. You gave them her name.' : null),
    f.soldName ? ['A potter, by the canal. You gave them his trade. You never asked his name.', 0] : null,
    f.fatherWent ? ['A boy of fifteen. And his father, who asked.', 1] : L(f.sparedSon, 'A boy of fifteen. And Hasan, who went instead.', 'A boy of fifteen, and his father beside him.'),
    L(f.daudFriend, 'Daud. Maryam, who was six.', null),
    L(f.craftsmen, 'Four hundred people from Nishapur, by the hand.', 'Nishapur.'),
    L(f.sparedArcher, 'A maker of combs.', f.gaveArcher ? 'The man who shot Toquchar.' : 'A man who said that he was a carpenter.'),
    L(f.sparedBank, 'Eleven, at the water.', 'Eleven, at the water.'),
    L(f.canals, 'Everyone who could dig.', null),
  ].filter(Boolean)
}
export function ending(g, f) {
  const n = ledger(f).filter(x => x[1]).length
  if (n >= 11) return { title: 'The One Who Counted', text: 'You are not in any of the histories. But there are streets where people should not have been alive, and they were. They argued for years about whether a good man could have sat so close to him. You never argued. You had a book, and it had names in it.' }
  if (f.home) return { title: 'The White Stone', text: 'It took you a whole summer to find the marsh. The reeds had moved. The stone had not. You sat down beside it until the evening, a grey man with a good horse, and you talked to somebody who was not there.' }
  if (n >= 7) return { title: 'The List', text: 'You grew old in a place with a well. Now and then a stranger would stop at your gate because of a story about a clerk who had asked for names. You always told them that it was somebody else.' }
  if (f.adviser) return { title: 'The Cushion', text: 'You sat beside him until the end. You told him that he was wrong eleven times, and he listened to you four times. You knew the biggest secret in the world for nine days, and you kept it.' }
  if (g.w >= 60) return { title: 'A Place by the Fire', text: 'You had a tent, a count to keep, and a name that people knew. Very few people could have had you killed without being asked why. It was a great deal more than you had in the reeds.' }
  return { title: 'Still Breathing', text: 'You lived. Most of the people who stood beside you can\'t say that. But you spent your words on staying alive, and you had few left over for anybody else.' }
}
