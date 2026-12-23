// The later battles, made crooked. From the fourth battle on, somebody walks in at the worst moment and there is no clean answer,
// and the plainly foolish lines are replaced by tempting ones. `rule` is the piece of street sense you are left with.
const X = {
  watch: {
    add: { why: { c: 'Praise his loyalty', t: 'That was loyal of you. I\'ll tell your captain what a good friend you have been.', to: 'dead', d: { a: 40 }, how: 'A kindness with an officer in it', why: 'You were being kind. All that he heard was "I\'ll tell your captain". He had the spear in his hands, and he was nineteen.', rule: 'A frightened man hears one word of what you say. Choose which one it is.' } },
  },
  levy: {
    add: { whose: { c: 'Promise to lose it', t: 'Nobody. I\'ll simply lose the name. They never count.', to: 'short', d: { a: 40 }, how: 'A promise that somebody else can check', why: 'It was the answer he was praying for. But you had said it in front of a man whose whole work was to count to fifty.', rule: 'Never promise something that a stranger can count.' } },
    nodes: { short: { mood: 'fear', black: true, say: 'GUARD: Fifty, it says here. I have got forty-nine. ...You will do, clerk. Get in line.', end: 'dead' } },
  },
  list: {
    add: { told: { c: 'Admire the shot', t: 'Through good armour, from the top of that wall? That was a great shot.', to: 'heard', d: { a: 40 }, how: 'Praise in the wrong place', why: 'He lifted his head, and for a moment he was proud of it. The guard behind you had been listening for exactly that all day.', rule: 'Some compliments are confessions. Do not make a man say thank you for one.' } },
    nodes: { heard: { mood: 'fear', black: true, say: 'GUARD: What shot? ...Say that again, clerk. And you, archer. Both of you, over here.', end: 'dead' } },
  },
  bank: {
    add: { how: { c: 'Promise him credit', t: 'Spare them, and I\'ll tell the Khan how merciful you were.', to: 'dead', d: { a: 40 }, how: 'Offering the thing he is afraid of', why: 'He had just told you that it would cost him his neck if anybody heard. You offered to tell the Khan yourself.', rule: 'Before you offer a man a reward, make sure that it is not the thing he fears.' } },
  },
  envoy: {
    swap: { 'coat/Mock it': { c: 'Praise his courage', t: 'It takes a brave man to leave. I admire you for it.', d: { a: 16, t: -10, r: -4 }, how: 'Praising the wrong thing', why: 'He did not feel brave. He felt like a traitor, and you congratulated him on it.', rule: 'Flatter what a man is proud of. Never flatter what he is ashamed of.' } },
    reroute: ['horns', 'end', 'escort'],
    nodes: {
      escort: { mood: 'fear', say: 'GUARD: Commander! You have been in there a long time. What is the clerk writing?\nMINGAN: Nothing! ...Clerk. Say something. Anything. They can hear us.', choices: [
        { c: 'Be insulted, loudly', t: 'Nothing worth hearing! Your commander calls us goat thieves, and he won\'t even sit down with us!', to: 'end', d: { a: -12, t: 14, r: 16, w: 6 }, how: 'Take the insult, and keep the secret', why: 'His men needed to go home believing in him. You let them hear what they were hoping for. It cost you some pride, and it saved his life.', rule: 'Protect a man\'s face in front of his own people, and he will owe you in private.' },
        { c: 'Praise him to them', t: 'Your commander is a wise man. He and I understand each other very well.', to: 'praised', d: { a: 40 }, how: 'A compliment that convicts him', why: 'It was kindly meant. But praise from the enemy is evidence, and four of his own men had just heard it.', rule: 'Never praise a man to the people who already doubt him.' },
        { c: 'Offer them the page', t: 'Come and read it for yourselves. We have nothing to hide.', to: 'praised', d: { a: 40 }, how: 'Honesty in front of the wrong audience', why: 'You were bluffing with his neck. His name was on the page, and one of them could read.', rule: 'Before you tell the truth, count who is listening.' },
        { c: 'Spill the ink', t: '(Knock the ink across the page, and swear at it.)', to: 'end', d: { a: -4, t: 8, r: 2 }, how: 'Buy one moment', why: 'Nobody suspects a clumsy clerk. It was not elegant, but there was nothing left on the page to read.', rule: 'A small accident is cheaper than a good lie.' },
      ] },
      praised: { mood: 'fear', black: true, say: 'GUARD: He has sold us! Take him! Take them both!', end: 'dead' },
    },
  },
  judge: {
    swap: { 'silk/Assume the worst': { c: 'Guess the noble answer', t: 'You sent him away, and you never even looked at the silk.', d: { a: 16, t: -10 }, how: 'Telling a man that he is perfect', why: 'He did look. He looked for a long time, and it had troubled him all night. You had just told him that a good man would not have.', rule: 'Do not praise a man for a virtue he is not sure that he has.' } },
    reroute: ['page', 'end', 'accused'],
    nodes: {
      accused: { mood: 'wary', say: 'KEEPER: Lord, ask the clerk what HE took! He was in there all morning, the same as me!\nQUTUQU: The keeper says that you are a thief. I have known him for one day. I have known you for one page. Go on.', choices: [
        { c: 'Ask to be searched', t: 'Then count me. Search my coat, and my bed, and my pages. And when you have finished, search his.', to: 'end', d: { a: -6, t: 14, r: 16, w: 6 }, how: 'Offer the check before it is ordered', why: 'You did not argue about what kind of man you are. You gave a man who loves proof something to prove.', rule: 'Guilty men argue. Open your bag before anyone asks.' },
        { c: 'Tell them of the silk', t: 'He tried to bribe you with silk last night, lord! You told me so yourself! Now he wants company!', to: 'leaked', d: { a: 40 }, how: 'Spending a secret', why: 'Every word was true. But the judge had told you that in private, and you shouted it across the yard at the first sign of trouble.', rule: 'A secret somebody tells you is a test. Spend it once, and it is the last one you get.' },
        { c: 'Defend your honour', t: 'I have served this army for twenty-eight years. It is an insult to ask me.', to: 'end', d: { a: 12, t: -14, r: -8 }, how: 'Years in place of an answer', why: 'He did not ask how long. The keeper had served somebody for thirty.', rule: 'When you are asked for proof, do not hand over your pride.' },
        { c: 'Be generous', t: 'Don\'t punish him, lord. He is frightened. Frightened men will say anything.', to: 'end', d: { a: 2, t: 10, r: 6 }, how: 'Kindness from an unsafe place', why: 'It was kind, and it was wise. It still left his question lying on the table.', rule: 'Clear your own name first. Then you can afford to be kind.' },
      ] },
      leaked: { mood: 'calm', say: 'I told you that at my own table, between two people. ...Close his page. A man who cannot keep one thing should not be trusted with everything.', end: 'dead' },
    },
  },
  otrar: {
    swap: { 'heat/Avoid it': { c: 'Quote their father', t: 'Your father spared Jebe, who shot the horse from under him. He would spare this one.', d: { a: 16, t: -8 }, how: 'Hiding behind their father', why: 'You had a good point. But they have both been measured against that man all their lives, and you did it again.', rule: 'Do not win an argument with somebody by standing behind their father.' } },
    into: ['heat', 'report'],
    nodes: {
      report: { mood: 'coldanger', say: 'CHAGATAI: The report for our father goes tonight. Write that the plan was mine.\nOGEDEI: Write that it was mine. Go on, clerk. We are both watching your pen.', choices: [
        { c: 'Think of the reader', t: 'I\'ll write that neither prince would move without the other. The Khan has waited years to read that sentence.', to: 'heat', d: { a: -16, t: 16, r: 16, w: 6 }, how: 'Answer the man who is not in the room', why: 'Each of them wanted to win the letter. You reminded them who was going to read it, and what he most wanted to hear. Now they could both win.', rule: 'When two powerful men want opposite things, find the third man they both need to please.' },
        { c: 'Offer two letters', t: 'I could write two letters. One for each of you.', to: 'twofaced', d: { a: 40 }, how: 'Being clever in front of both', why: 'You showed each of them exactly how you would deceive the other one. They had not agreed on anything for five months. They agreed about you.', rule: 'Never let one powerful man watch you lie to another.' },
        { c: 'Nod to the louder one', t: 'It was Prince Chagatai\'s plan. I heard him say it first.', to: 'twofaced', d: { a: 40 }, how: 'Backing the louder voice', why: 'You gave way to the one who frightened you. The quiet one is the heir, and he had just learned what your pen is worth.', rule: 'The loud man is not always the one to be afraid of.' },
        { c: 'Leave a gap', t: 'I\'ll leave that line empty. You can fill it in together.', to: 'heat', d: { a: 6, t: -6, r: -4 }, how: 'Handing it back', why: 'It was safe, for one evening. They looked at the empty line as if it had been your idea to embarrass them.', rule: 'If you hand a quarrel back, hand it back smaller than you got it.' },
      ] },
      twofaced: { mood: 'coldanger', say: 'OGEDEI: Did you hear that, brother?\nCHAGATAI: I heard it. ...Well. There is something we can sign together.', end: 'dead' },
    },
  },
  stores: {
    reroute: ['count', 'end', 'visit'],
    nodes: {
      visit: { mood: 'fear', say: 'QUTUQU: Good evening. I am told that eleven sacks are missing. Which of you would like to begin?\nSARAN: ...Tell him, clerk. Go on.', choices: [
        { c: 'A reason and a time', t: 'They\'re missing from the count, and not from the carts. Give us until dawn. I\'ll bring you the number, and how it happened.', to: 'end', d: { a: -14, t: 16, r: 14, w: 8 }, how: 'Bad news, with a way out', why: 'You did not hide it, and you did not leave it lying there. He got a reason to wait and an hour to hold you to.', rule: 'Never bring bad news alone. Bring it with a reason and a deadline.' },
        { c: 'Say it is a mistake', t: 'None are missing, lord. Somebody has told you wrong.', to: 'counted', d: { a: 40 }, how: 'Lying to a man who knows', why: 'You did it to protect her. But he never asks a question until he has the answer. He was not asking about the sacks.', rule: 'When a careful man asks you something, assume that he already knows. He is asking about you.' },
        { c: 'Take the blame', t: 'It was my mistake, lord. She had nothing to do with it.', to: 'end', d: { a: 4, t: 8, r: -6 }, how: 'A noble lie, badly made', why: 'It was a fine thing to do. Then he asked you how you had done it, and you had no idea.', rule: 'Never confess to something you cannot explain. The next question is always "how?"' },
        { c: 'Point at her', t: 'She keeps the count, lord. I only carry the page.', to: 'end', d: { a: 14, t: -24, r: -14 }, set: { savedSaran: false }, how: 'Stepping aside', why: 'It was correct, and you lived. She has fed you every winter since, and she has never spoken to you again.', rule: 'People forget who shouted at them. They remember who stepped aside.' },
      ] },
      counted: { mood: 'fear', black: true, say: 'QUTUQU: I counted them myself this morning. I only wanted to see which of you would tell me.', end: 'dead' },
    },
  },
  daud: {
    swap: { 'crack/Judge him': { c: 'Tell him he is good', t: 'You\'re a good man, Daud. A good man wouldn\'t do this.', d: { a: 16, t: -12 }, how: 'Flattery with a hook in it', why: 'He heard what you meant: that by the morning he would not be one. He has a daughter. He cannot afford your good opinion.', rule: 'If your compliment has a price on it, people only hear the price.' } },
    reroute: ['offer', 'end', 'tent'],
    nodes: {
      tent: { mood: 'fear', say: 'SERGEANT: Daud! Is that him? Is that the liar you promised me?\nDAUD: Sir, he... I was only...', choices: [
        { c: 'Say who is waiting', t: 'I\'m the clerk who has come to fetch him. The judge wants four hundred sacks dyed before the army moves. Are you the one who is holding him up?', to: 'end', d: { a: -18, t: 20, r: 12, w: 8 }, how: 'Turn the question round', why: 'He had come to frighten somebody. You gave him somebody to be frightened of. You did not even raise your voice.', rule: 'When a bully asks who you are, tell him who is waiting for you.' },
        { c: 'Be nobody', t: 'Me? I\'m nobody, sir. I\'ve never seen this man before.', to: 'nobody', d: { a: 40 }, how: 'Making yourself small', why: 'It had kept you alive for thirty years. But he needed a body by the morning, and you had just told him that no one would come looking for yours.', rule: 'Never tell a man with a rope that nobody will miss you.' },
        { c: 'Offer him silver', t: 'Here. It\'s silver. You never saw either of us.', to: 'bribed', d: { a: 40 }, how: 'A bribe with nothing behind it', why: 'You told him that you were guilty, and that you had money. He could have the silver and the reward.', rule: 'A bribe tells a man two things: that you have something to hide, and that there is more.' },
        { c: 'Give another name', t: 'You want the potter, by the canal. He\'s the one who has been changing the lists.', to: 'end', d: { a: 6, t: -18, r: -10 }, set: { soldName: true }, how: 'Somebody else on the rope', why: 'It worked. That is the worst thing about it.', rule: 'You can always save yourself with somebody else\'s name. You only have to live with it afterwards.' },
        { c: 'Give them Saran', t: 'Ask the woman who runs the stores. Eleven sacks went missing from her count.', if: s => s.f.savedSaran, to: 'end', d: { a: 8, t: -26, r: -16 }, set: { savedSaran: false, soldSaran: true }, how: 'Selling somebody who trusted you', why: 'She had told you that beside her own fire, when she was tired. You kept it for three weeks, and then you spent it.', rule: 'What people tell you when they are tired is a debt. It is not a coin.' },
      ] },
      nobody: { mood: 'fear', black: true, say: 'SERGEANT: Nobody? Good. Then nobody is going to miss you.', end: 'dead' },
      bribed: { mood: 'fear', black: true, say: 'SERGEANT: Silver! Now why would an honest clerk do that? ...Look in his boots. There will be more.', end: 'dead' },
    },
  },
  nishapur: {
    swap: { 'grief/Be blunt': { c: 'Praise his strength', t: 'You\'re not tired, Prince. You are the strongest of all your brothers.', d: { a: 24, t: -18 }, how: 'Feeding the mask', why: 'He had lifted it, only for a moment, to show you his face. You told him how well the mask suited him.', rule: 'When a proud man shows you something soft, do not tell him how hard he is.' } },
    reroute: ['plea', 'end', 'widow', c => (c.d?.t || 0) > 0],
    nodes: {
      widow: { mood: 'worried', say: 'WIDOW: Brother. They tell me that your water carrier is asking for lives. My husband is not cold yet.\nTOLUI: Sister, he was only... Clerk. Answer her.', choices: [
        { c: 'Speak for her husband', t: 'He taught your boy to ride, lady. One day that boy will want a saddle. Let there be somebody left who knows how to make one.', to: 'end', d: { a: -14, t: 14, r: 12 }, how: 'Ask in the name of the one she lost', why: 'You did not argue with her. You let him ask for you, and he was the only person in that place whom she could not refuse.', rule: 'You cannot argue with grief. You can only ask it what he would have wanted.' },
        { c: 'Speak of the children', t: 'Lady, there are children in there.', to: 'refused', d: { a: 40 }, how: 'Asking for mercy from someone who got none', why: 'You were right. But she had a child too, and nobody had thought of him. All she heard was that theirs counted for more.', rule: 'Do not ask for mercy from somebody who has just been shown none. Give them some first.' },
        { c: 'Say it was his idea', t: 'It was the Prince who offered it, lady. I only carry the list.', to: 'blamed', d: { a: 40 }, how: 'Hiding behind your protector', why: 'He was the only thing standing between you and her. You made him look weak in front of the one person he was doing it for.', rule: 'Never save yourself by making your protector look small.' },
        { c: 'Make it pay', t: 'Dead, they are worth nothing to you. Alive, they can build him the finest tomb in Khorasan.', to: 'end', d: { a: -4, t: 4, r: 14 }, how: 'Mercy, dressed up as profit', why: 'It was a cold thing to say, and it worked. Four hundred people will not ask you how you said it.', rule: 'If you cannot make somebody kind, make kindness pay.' },
        { c: '...', t: '(Say nothing. Look at the ground.)', silent: true, to: 'refused', d: { a: 40 }, how: 'Silence, to a widow', why: 'She had asked you a question in front of an army. Nobody there was going to answer it for you.', rule: 'Silence looks like respect only when nobody is waiting for you.' },
      ] },
      refused: { mood: 'coldanger', say: 'WIDOW: There was a father in my tent. ...Put this one in with them, brother.', end: 'dead' },
      blamed: { mood: 'rage', say: 'You put that on ME? In front of HER?', end: 'dead' },
    },
  },
  khan: {
    into: ['want', 'sons'],
    nodes: {
      sons: { mood: 'still', say: 'CHAGATAI: Father. Your old clerk sat between Ogedei and me at Otrar. He saw us both. Ask him which of your sons should have had it.\nKHAN: Hm. ...You have an honest pen. Which one?', choices: [
        { c: 'Describe the trap', t: 'If I say another name, I am calling you wrong. If I say the same one, I am calling this one a fool in front of his father. I would like to live until the morning, Great Khan.', to: 'want', d: { a: -8, t: 16, r: 16, w: 4 }, how: 'Name the trap out loud', why: 'There was no safe answer, so you did not pick one. You showed him the shape of the question, and it made him laugh. He sets traps like that himself.', rule: 'When every answer is a trap, describe the trap.' },
        { c: 'Say Ogedei', t: 'Ogedei. He is the one who listens.', to: 'named', d: { a: 40 }, how: 'Being right, out loud', why: 'He agreed with you. He had said so himself. But he is a khan, and you are a clerk, and Chagatai was standing there with his hand on his belt.', rule: 'Being right is not the same thing as being allowed to say it.' },
        { c: 'Praise all four', t: 'You have four sons, Great Khan, and each of them is as great as you are.', to: 'flattered', d: { a: 40 }, how: 'Flattery, laid on for a clever man', why: 'He has buried brothers, and he knows what his sons are. He had asked you here because you were the last man who did not talk like that.', rule: 'The sharper the man, the thinner the flattery has to be.' },
        { c: 'Decline', t: 'That is not a thing for a clerk to say.', to: 'want', d: { a: 4, t: 2, r: 2 }, how: 'A closed door', why: 'It was safe, and it was true. He looked a little tired when you said it. Everybody says it.', rule: 'Refusing is safe. Refusing in a way that makes them smile is safer.' },
      ] },
      named: { mood: 'still', say: 'CHAGATAI: You heard him, father. A water carrier, choosing khans.\nKHAN: ...Yes. I heard him. I wish that I had not.', end: 'dead' },
      flattered: { mood: 'coldanger', say: 'Thirty-four years, and that is what you sound like when you lie. ...I had wondered.', end: 'dead' },
    },
  },
}
// What each deadly line in the rest of the story teaches, said plainly on the death screen.
export const RULES = {
  'reeds/louder/Run': 'When you are hunted, the one who moves first is the one they see.',
  'reeds/louder/...': 'A small wrong move beats a perfect one that comes too late.',
  'reeds/spear/Run': 'Never hand your fear to somebody who is already full.',
  'dalan/heated/Dare him': 'Never dare a proud man while others are watching. He cannot say no.',
  'dalan/ask/Threaten revenge': 'A threat only works from someone who is holding something.',
  'kereit/panic/...': 'If you do not decide, somebody else will do it for you.',
  'sands/sharp/Blame him': 'Never tell a guilty man what he is already telling himself.',
  'cliff/hurt/Search him': 'Nobody is harmless because he is beaten.',
  'seal/grip/Pull his fingers': 'What you take by force, you have to go on holding by force.',
  'envoy/bristle/Mention the escort': 'A true thing said at the wrong moment is a threat.',
  'envoy/horns/Use the paper': 'Blackmail a frightened man, and you are the first thing he has to get rid of.',
  'bones/panic/Snap at him': 'In a panic, the quiet voice is the one that gets obeyed.',
  'bones/panic/...': 'Give frightened people a job, any job.',
  'gate/crowd/Throw the grain': 'Never feed a crowd. Feed one person, and quietly.',
  'gate/crowd/...': 'A crowd fills any space that you leave.',
  'judge/weigh/Insult the law': 'You may question a man\'s decision. Never spit on his life\'s work.',
  'watch/spear/Threaten him back': 'Always leave a frightened man a way out. If he has none, he will go through you.',
  'watch/spear/...': 'Do not step back from a frightened man. Show him your hands.',
  'otrar/sided/Say what they say': 'Never tell a proud man what people are saying about him.',
  'otrar/who/The heir commands': 'Never correct a proud man in front of the one he envies.',
  'books/clutch/Give up on him': 'Do not bluff with a man who has already decided to lose everything.',
  'books/clutch/...': 'Fire does not wait until you have made up your mind.',
  'stores/bristle/Threaten her': 'Before you threaten somebody, look round and count their friends.',
  'levy/sleeve/Pull away': 'The people below you decide how safe you are.',
  'levy/sleeve/...': 'If you wait for the guards, you get the guards\' answer.',
  'daud/hard/Attack': 'Hit an informer, and you have proved him right.',
  'nishapur/edge/With them': 'Say you are on his side first. Then you can change what his side does.',
  'nishapur/edge/...': 'When a man asks whose side you are on, silence is an answer.',
  'nishapur/grief/Praise his strength': 'When a proud man shows you something soft, do not tell him how hard he is.',
  'list/caught/...': 'Once you are caught, talk first. The first story is the one they check the others against.',
  'bank/kneel/Dare him': 'Never turn mercy into a question of who backs down.',
  'bank/kneel/...': 'If you start something in front of armed men, finish it.',
  'khan/sharp/Win the argument': 'You can be right, or you can be alive. Now and then you have to choose.',
}
export function scheme(scenes) {
  for (const sc of scenes) {
    const x = X[sc.id]; if (!x) continue
    for (const [k, c] of Object.entries(x.swap || {})) { const [id, cue] = k.split('/'), L = sc.nodes[id].choices, i = L.findIndex(q => q.c === cue); if (i < 0) throw Error(`${sc.id}: no "${cue}" in ${id}`); L[i] = { ...c, to: L[i].to } }
    for (const [id, c] of Object.entries(x.add || {})) sc.nodes[id].choices.splice(-1, 0, c)
    if (x.reroute) { const [from, was, to, ok = () => true] = x.reroute; for (const c of sc.nodes[from].choices) if (c.to === was && ok(c)) c.to = to }
    if (x.into) for (const n of Object.values(sc.nodes)) for (const c of n.choices || []) if (c.to === x.into[0]) c.to = x.into[1]
    Object.assign(sc.nodes, x.nodes)
  }
  for (const sc of scenes) for (const [id, n] of Object.entries(sc.nodes)) for (const c of n.choices || []) c.rule ||= RULES[`${sc.id}/${id}/${c.c}`]
  return scenes
}
