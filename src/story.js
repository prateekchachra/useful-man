// The whole script. Pure data plus tiny state functions, so tests can walk every path without a browser.
//
// Twenty battles (`lv`), two scenes each: the person you must talk round, and a `trial`, a hard choice with nobody to tell you what is right.
// choice: { c: cue on screen, t: what you say, to: next node, d: effect, how: technique, why: the lesson, needs: clue id, if: fn(state), set: flags, silent }
// effects: a = anger or fear, t = trust, r = respect (this person); w = worth, s = suspicion (carried through the game)
// `say` is a line, or a list of [condition, line] pairs with a plain line last. "NAME: line" gives it to somebody else in the scene.
// A node with `end` finishes the scene: 'won', 'scraped' or 'dead'. `last` marks a last chance: a serious mistake may lead here once. `black` plays with the picture gone.
import { SCENES1 } from './script1.js'
import { SCENES2 } from './script2.js'
import { SCENES3 } from './script3.js'
import { SCENES4 } from './script4.js'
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
  sorqan: P('Sorqan Shira', 'A poor man of the Suldus', true, 52, 14, 10, 'Real. The Secret History says that he saw the boy Temujin in the river and said nothing, and later hid him under wool. He was a servant of the clan that had locked the collar on. Thirty years later he was given land and high rank for it. His words here are invented.', 'sorqan'),
  searcher: P('The searcher', 'One of the Tayichi\'ut', false, 50, 12, 10, 'Invented. The Secret History says that the searchers came to this yard, and had begun to pull the wool out of the cart when Sorqan Shira asked who could bear to be under it in that heat.', 'searcher'),
  twokhans: P('Toghrul and Jamukha', 'Two men who promised to help', true, 56, 12, 10, 'Real. The Secret History gives the size of both armies, the three days, and Jamukha\'s speech about oaths. Toghrul told him to decide what the punishment for lateness should be. Both men later went to war with Temujin. Their quarrel over the credit is invented, and so are their words.', 'toghrul'),
  toghrul: P('Toghrul', 'Khan of the Kereit', true, 0, 0, 0, '', 'toghrul'),
  borte: P('Borte', 'Temujin\'s wife', true, 60, 10, 10, 'Real. The Merkit took her in revenge for an older theft. On the night of the raid she heard her husband calling, jumped down from a cart, and knew his reins by moonlight. She had a son soon afterwards, called Jochi. Nobody was ever sure whose he was. The question divided the family for two generations. Her words here are invented.', 'borte'),
  nogai: P('The leader of the five', 'A follower of Jamukha', false, 46, 12, 10, 'Invented. The Secret History says that five of Jamukha\'s own men seized him while he was eating a wild sheep, and brought him in. Temujin had them killed, with their families, for laying hands on their lord.', 'nogai'),
  jamukhaold: P('Jamukha', 'A prisoner', true, 50, 14, 14, 'Real. The Secret History gives him a long and beautiful speech, in which he refuses to live and asks for a death without blood. Another history says that he was cut to pieces. We do not know which is true. His words here are invented.', 'jamukhaold'),
  damlord: P('The general', 'He ordered the dam', false, 60, 12, 12, 'Invented. The dam was real. It broke, or was broken, in January 1210, and it drowned the camp of the people who had built it. The chronicles do not say whose idea it had been, and that is where he comes from.', 'general'),
  weiming: P('Weiming', 'A minister of the Tangut', false, 36, 14, 14, 'Invented, but the name is that of the royal house. The kingdom of Western Xia did make peace in 1210. It gave the Khan a princess called Chaqa. It had its own writing, with about six thousand characters, which nobody alive could read for centuries.', 'weiming'),
  gatelord: P('The commander of the pass', 'An officer of the Jin', false, 34, 14, 14, 'Invented. The gorge at Juyong is real, and so is the trick: the Mongols rode away, the garrison came out after them, and that was how the pass fell. The stone wall that tourists climb there today was built by the Ming, about two hundred years later.', 'gatelord'),
  jafar: P('Ja\'far', 'A merchant who knows a path', true, 58, 12, 10, 'Real. A Muslim trader who served the Khan as an envoy and a guide. The histories say that he led the army through a dark forest, on a path for one horseman, and that they came down behind the pass at daybreak. He was one of those who had been at Baljuna. His fear here is invented, and so are his words.', 'jafar'),
  chenghui: P('Wanyan Chenghui', 'Commander of Zhongdu', true, 24, 16, 18, 'Real. When the other general decided to leave, he went home, wrote a last memorial to his emperor naming the people who had failed the city, gave his belongings to his household, and drank poison. The secretary, Shi An, carried the memorial to Kaifeng. The history of the Jin says that he wrote two characters the wrong way round, and was surprised at himself. A Mongol guest is invented, and so are his words.', 'chenghui'),
  moran: P('Moran Jinzhong', 'The other general', true, 54, 10, 10, 'Real. The history of the Jin says that the ladies of the palace had packed and gathered at the gate. He told them that he would go first and open the road for them. Then he left with his own household. He reached Kaifeng, and he was executed later for something else. His words here are invented.', 'moran'),
  ghuri: P('The man with the mallet', 'From Bamiyan', false, 58, 10, 10, 'Invented. A historian of the time says that after Parwan, prisoners were killed with pegs, and that Jalal al-Din looked on. The valley of Bamiyan had been emptied that year. The order of those two events is not certain.', 'ghuri'),
  victors: P('Ighraq and Amin Malik', 'Two allies of the Shah\'s son', true, 56, 12, 12, 'Real. They quarrelled over a captured horse, one struck the other across the head with a whip, and Jalal al-Din did nothing about it. Ighraq left in the night with about half of the army. The histories have different versions of his name. The clerk who helped it along is invented, and so are their words.', 'ighraq'),
  ighraq: P('Ighraq', 'Leader of the hill men', true, 0, 0, 0, '', 'ighraq'), amin: P('Amin Malik', 'Father-in-law of the Shah', true, 0, 0, 0, '', 'amin'),
  mstislav: P('Mstislav the Bold', 'Prince of Galich', true, 40, 12, 14, 'Real. He married the daughter of the Cuman khan Köten, and talked the other princes into the war. The first envoys were killed. The second ones were sent home. After the battle he reached the river first and cut the boats loose, so that nobody could follow him. His words here are invented.', 'mstislav'),
  ploskinya: P('Ploskinya', 'Leader of the Brodniki', true, 60, 10, 10, 'Real, and known for this one act. The chronicle of Novgorod says that he kissed the cross to the Prince of Kiev, and promised to let him go for a ransom, and that he lied. It curses him by name. What he felt about it is invented, and so are his words.', 'ploskinya'),
  oldkhan: P('Genghis Khan', 'About 65 years old', true, 30, 26, 26, 'Real. He died in August 1227. One history says that it was from the fall, another says a fever, and others say an arrow, or lightning. He ordered that nobody should weep, or let the enemy know, until the Tangut had come out. His words here are invented.', 'oldkhan'),
  tangutking: P('Li Xian', 'Last king of the Western Xia', true, 44, 12, 14, 'Real. He ruled for about a year. The Secret History says that he was made to bow outside a closed door for three days, and that he felt his heart turn over. Then he was killed, and most of his people with him. There were descendants of the Tangut in China for another three hundred years. His words here are invented.', 'tangutking'),
  kurd: P('The farmer', 'From the mountains above Silvan', false, 58, 12, 10, 'Invented, for a man whose name nobody wrote down. The histories say that a Kurd killed the last Shah to avenge a brother who had died at Akhlat. For years afterwards people kept appearing who claimed to be Jalal al-Din. The real one had a secretary called al-Nasawi, who survived, and wrote his life.', 'kurd'),
  lastcaptain: P('The captain', 'A Khwarazmian', false, 52, 12, 12, 'Invented. The Khwarazmians were real. They took Jerusalem in the summer of 1244, and helped to win the battle of La Forbie that October. Two years later they were wiped out near Homs.', 'lastcaptain'),
}

// Two people at once: who stands on the left and on the right.
export const GROUPS = { princes: ['chagatai', 'ogedei'], twokhans: ['toghrul', 'jamukha'], victors: ['ighraq', 'amin'] }

export const SCENES = scheme([...SCENES3, ...SCENES1, ...SCENES2, ...SCENES4]).sort((a, b) => a.lv - b.lv || (a.ord || 0) - (b.ord || 0))

// you: which recording of your own voice is used (tools/voices.py). You are nine in the first battle and seventy-three in the last.
export const LEVELS = [
  { name: 'The Wooden Collar', when: 'about 1180', you: 10 }, { name: 'The Merkit Camp', when: 'about 1184', you: 11 }, { name: 'Dalan Baljut', when: 'about 1187', you: 0 }, { name: 'Khalakhaljid Sands', when: '1203', you: 1 }, { name: 'Chakirmaut', when: '1204', you: 2 },
  { name: 'The Men Who Sold Jamukha', when: 'about 1205', you: 2 }, { name: 'The Dam', when: '1209 to 1210', you: 3 }, { name: 'Yehuling', when: '1211', you: 3 }, { name: 'Juyong Pass', when: '1211 to 1213', you: 3 }, { name: 'Inside Zhongdu', when: '1214 to 1215', you: 4 },
  { name: 'The Fall of Zhongdu', when: 'June 1215', you: 4 }, { name: 'Otrar', when: '1219 to 1220', you: 5 }, { name: 'Bukhara', when: 'February 1220', you: 6 }, { name: 'Samarkand', when: 'March 1220', you: 7 }, { name: 'Nishapur', when: 'April 1221', you: 8 },
  { name: 'Parwan', when: 'autumn 1221', you: 9 }, { name: 'The Indus', when: 'November 1221', you: 9 }, { name: 'The Kalka River', when: '1223', you: 9 }, { name: 'The Last Campaign', when: '1227', you: 12 }, { name: 'The Last Shah', when: '1231 to 1244', you: 13 },
]

// What you did comes back. Shown at the door of a scene.
export const ECHOES = {
  wool: s => s.f.helpedBoy ? 'You know whose feet are under that wool. You told him when to move.' : 'You said to leave him in the river. He is still alive. You are not sure what to do with that.',
  allies: s => s.f.blamedTree ? 'The people by the big tree moved away that winter. Nobody told you why. You never asked.' : 'He never forgot the smell of wet wool. He says that it is what being alive smells of.',
  borte: s => 'Two armies have crossed a river in the dark, because each of their khans thinks that this was his idea.',
  five: s => s.f.stayed ? 'You still think about the man at the bottom of the cliff. He fought for the one on that saddle.' : null,
  anda: s => s.f.sparedNephew ? 'There were four names on the list. Nobody has asked you about the grey horse.' : 'There were five names on the list. The last one was fifteen years old.',
  flood: s => s.f.andaAsked ? 'He was given what he asked for. The Khan did not shout at you. He folded up a gold belt, and he did not speak until the next day.' : null,
  wetboots: s => s.f.savedLiu ? 'Liu lent you his coat. It is the only dry one in the camp.' : s.f.soldLiu ? 'They have put Liu\'s lantern on a post, so that people do not fall into the ditch.' : null,
  winning: s => s.f.savedLiu ? 'Liu has seen these gates. He says that no machine in the world will open them. "But people open gates," he said.' : null,
  climb: s => s.f.openedPass ? 'Somewhere below is the officer who shook his head. He has been put in charge now. He won\'t be opening anything.' : null,
  cup: s => s.f.sparedMother ? 'You came in by the drain. She showed you where it was.' : 'You have counted the dogs on the way here. There weren\'t any.',
  moran: s => s.f.chenghuiLetter ? 'Shi An went past here an hour ago, on foot, with his travelling shoes on. The guards read what you had written on the outside, and they let him go.' : 'The seal is still warm from his hand.',
  dalan: s => s.f.promise ? 'The third bend, by the white stone. Nekun. You say it to yourself as you walk.' : 'The boy walks behind you on the rope. He hasn\'t said a word.',
  sands: s => s.f.sparedBuqa ? 'There is a Kereit boy asleep on the baggage cart. Nobody has asked about him yet.' : s.f.killedBuqa || s.f.leftBuqa ? 'You washed your hands in sand. There was no water to spare.' : null,
  seal: s => s.f.stayed ? 'You are looking for a little girl in a red coat among the prisoners. You have not found her.' : null,
  bones: s => s.f.page ? 'Forty-one of the men on Ming\'an\'s page put down their arms. You carried it to the Khan yourself.' : null,
  gate: s => s.f.column ? 'The grain on this cart came from the south road. You know what became of the men who were guarding it.' : null,
  judge: s => s.f.palaceSaved ? 'Four hundred women are asleep in the carts that a general left behind. You have written their names down, so nobody can say that they are treasure.' : s.f.sparedMother ? 'There are two small girls in the kitchens who jump whenever a door opens. They are written down.' : s.f.bread ? 'You never saw the woman from the drain again.' : null,
  otrar: s => s.f.reportedSentry ? 'There is a new guard at the north post. He is wide awake.' : s.f.sparedSentry ? 'Four men stand at the north post now. One of them always turns round when you pass.' : null,
  stores: s => s.f.savedFamily ? 'The rug seller\'s youngest has not let go of your coat since the fire.' : 'You can still smell paper burning.',
  levy: s => s.f.savedSaran ? 'Saran left you a blanket. She did not mention it.' : s.f.cookedBooks ? 'The false number is in the register now. You keep seeing it.' : null,
  daud: s => s.f.fatherWent ? 'At noon the first row walked. You watched, because somebody should.' : s.f.sparedSon ? 'There were still fifty names. The last one was called Hasan.' : 'A father and a son walked together. You wrote both names afterwards.',
  nishapur: s => s.f.soldSaran ? 'Somebody else runs the stores now. Nobody will tell you where Saran went. They only look at you.' : s.f.soldName ? 'They hanged a potter by the canal. People say that he made good jugs.' : s.f.daudFriend ? 'Saran\'s sacks are all blue now. There is a small girl sitting on top of them.' : s.f.daudEnemy ? 'Qutuqu has started to read your pages twice.' : null,
  pegs: s => s.f.craftsmen ? 'You can still feel all of those hands. Four hundred of them, one after another.' : 'You said at Nishapur that it could not get any worse.',
  horse: s => s.f.savedRow ? 'There are twenty-nine men sitting behind the horse lines, and nobody has told them why they are still alive.' : 'They took you out of the row to read a brand. You did not look back at the others.',
  bank: s => s.f.splitArmy && !s.f.sparedArcher && !s.f.gaveArcher ? 'Half of his army went home because of a horse. This is the other half.' : s.f.sparedArcher ? 'One of the four hundred makes combs. He makes them very badly.' : s.f.gaveArcher ? 'They say that the widow looked at him for a long time and then asked for her tent.' : null,
  khan: s => s.f.sparedBank ? 'Behind you eleven boys are drinking from your water skins.' : 'The bank is quiet now.',
  embassy: s => s.f.home ? 'You found the white stone, and you said the name. You stayed for a whole summer. Then a rider came with a letter for two old generals in the west. One more, it said. Then you can stop.' : s.f.adviser ? 'You sat on the cushion for a year. You told him that he was wrong, four times. The fourth time, he sent you west with a letter for two old generals.' : s.f.canals ? 'They are digging out the canals at Samarkand. You would have liked to stay and watch the water come. Somebody had to carry a letter to two old generals in the west.' : 'You asked for nothing, and so he gave you more work: a letter for two old generals, on the far side of the sea.',
  cross: s => s.f.warnedRus ? 'You told a prince the truth about his army. He left some boats on the river. You heard that he was the first to use them, and that he cut the others loose.' : 'You told Prince Mstislav what he wanted to hear. He got away. Most of the ones who believed him did not.',
  oldkhan: s => s.f.savedPages ? 'A trader brought you a letter from Kiev, in a child\'s handwriting. It only said: "We are six."' : null,
  howis: s => s.f.savedScribes ? 'The ones who can read are already on the carts. He did say it. You wrote it down.' : 'You have told eleven people today that he is resting.',
  kurd: s => s.f.xiaBoy ? 'There is a boy of ten in Mongolia with a nurse who isn\'t his mother. He writes to you. His characters are beautiful, and nobody else can read them.' : null,
  jerusalem: s => s.f.savedScribe ? 'The letter writer from the mountain has a school in Aleppo now. He is supposed to come for the book in the autumn.' : null,
}

export const MOODS = ['rage', 'anger', 'coldanger', 'wary', 'tired', 'worried', 'fear', 'false', 'soft', 'calm', 'grave', 'still']

// The last page of the book: who is alive because of you, and who is not. [what happened, the line, 1 lived / 0 did not]
export function ledger(f) {
  const L = (yes, a, b) => yes ? [a, 1] : b ? [b, 0] : null
  return [
    L(f.helpedBoy, 'A boy in a river, with wood round his neck. You know what he became.', null),
    f.blamedTree ? ['The people by the big tree. You were nine.', 0] : null,
    L(f.borteFound, 'Borte, who knew the reins.', null),
    L(f.kept, 'Nekun, at the third bend, by the white stone. You went back, and you said it.', f.promise ? 'Nekun, at the third bend. You wrote the place down. You never went back.' : 'A boy in the reeds. You never learned the place.'),
    L(f.sparedBuqa, 'Buqa, who kept goats.', f.killedBuqa || f.leftBuqa ? 'A Kereit, about nineteen, in the sand.' : 'Buqa. He died on the cart, before morning.'),
    L(f.stayed, 'Qutu, who was not alone.', 'A man at the foot of a cliff.'),
    L(f.sparedNephew, 'A boy on a grey horse. You wrote four.', 'Five men, and one of them was fifteen.'),
    f.andaAsked ? ['Jamukha. Not a drop.', 0] : null,
    L(f.savedLiu, 'Liu, who had said to wait.', 'Liu, who had said to wait.'),
    L(f.sparedShun, 'Shun, who was already dead.', 'A soldier who blinked.'),
    f.column ? ['Four thousand men on the south road.', 0] : null,
    L(f.sparedMother, 'A mother, and two of her three.', f.bread ? 'A woman from the drain. You don\'t know.' : 'A woman, at a drain.'),
    L(f.sparedLookout, 'A boy cooking soup, above Juyong.', 'A boy cooking soup.'),
    f.chenghuiLetter ? ['Wanyan Chenghui. His hand shook.', 0] : null,
    L(f.palaceSaved, 'Four hundred women, at the south gate.', 'Four hundred women, at the south gate.'),
    L(f.sparedSentry, 'The guard at the north post.', 'The guard at the north post. An arrow, you wrote.'),
    L(f.savedFamily, 'The rug seller, and four children.', f.savedBooks ? 'A rug seller\'s house. Two books.' : 'A rug seller\'s house. A library.'),
    L(f.savedSaran, 'Saran, and eleven sacks.', f.soldSaran ? 'Saran, who fed four hundred. You gave them her name.' : null),
    f.soldName ? ['A potter, by the canal. You gave them his trade. You never asked his name.', 0] : null,
    f.fatherWent ? ['A boy of fifteen. And his father, who asked.', 1] : L(f.sparedSon, 'A boy of fifteen. And Hasan, who went instead.', 'A boy of fifteen, and his father beside him.'),
    L(f.daudFriend, 'Daud. Maryam, who was six.', null),
    L(f.craftsmen, 'Four hundred people from Nishapur, by the hand.', 'Nishapur.'),
    L(f.sparedArcher, 'A maker of combs.', f.gaveArcher ? 'The man who shot Toquchar.' : 'A man who said that he was a carpenter.'),
    L(f.savedRow, 'Twenty-nine men, in a row.', 'Twenty-nine men, in a row.'),
    L(f.sparedBank, 'Eleven, at the water.', 'Eleven, at the water.'),
    L(f.canals, 'Everyone who could dig.', null),
    L(f.savedPages, 'Six pages, from Kiev.', 'Six pages, in a ditch.'),
    L(f.savedScribes, 'The ones who could read.', null),
    L(f.xiaBoy, 'A nurse\'s son. He was six.', null),
    L(f.savedScribe, 'A letter writer, tied to a post.', 'A letter writer, tied to a post.'),
    L(f.bookLives, 'This book.', null),
  ].filter(Boolean)
}
export function ending(g, f) {
  const n = ledger(f).filter(x => x[1]).length
  if (n >= 17) return { title: 'The One Who Counted', text: 'You are not in any of the histories. But there are streets where people should not have been alive, and they were. They argued for years about whether a good man could have sat so close to him. You never argued. You had a book, and it had names in it.' }
  if (f.bookLives && f.found) return { title: 'He Was Thirsty', text: 'The captain died in the winter, in front of an army from Gaza, wearing a coat with a blue lining. The book was not on him. A girl who lived by the Damascus Gate had it. She had already added two names. She had asked how to spell the second one.' }
  if (f.home) return { title: 'The White Stone', text: 'You went back once more, when there was nobody left to send you a letter. The reeds had moved. The stone had not. You sat down beside it until the evening, a very old man with a good horse, and you talked to somebody who was not there.' }
  if (n >= 11) return { title: 'The List', text: 'You grew old in a place with a well. Now and then a stranger would stop at your gate because of a story about a clerk who had asked for names. You always told them that it was somebody else.' }
  if (f.adviser) return { title: 'The Cushion', text: 'You sat beside him until the end. You told him that he was wrong eleven times, and he listened to you four times. You knew the biggest secret in the world for three weeks, and you kept it.' }
  if (g.w >= 60) return { title: 'A Place by the Fire', text: 'You had a tent, a count to keep, and a name that people knew. Very few people could have had you killed without being asked why. It was a great deal more than you had in the reeds.' }
  return { title: 'Still Breathing', text: 'You lived. Most of the people who stood beside you can\'t say that. But you spent your words on staying alive, and you had few left over for anybody else.' }
}
