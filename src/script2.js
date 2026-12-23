// Battles six to ten, 1219 to 1221. See story.js for the format.
export const SCENES2 = [
// ------------------------------------------------------------------ 6. OTRAR
{
  id: 'watch', lv: 11, trial: true, timed: 26, who: 'sentry', title: 'The North Post', place: 'The siege of Otrar, before dawn. Winter 1219', set: 'watch',
  intro: ['The governor of Otrar robbed and killed a caravan of four hundred and fifty merchants. The Shah then killed the envoy who came to complain. So the whole army has come.', 'It is the fifth month of the siege. You are forty-eight, and you carry the night roll from post to post.', 'The law says that a guard who sleeps on watch must die. The guard at the north post is asleep.'],
  start: 'woke',
  nodes: {
    woke: { mood: 'fear', say: 'No. No, no, no. I shut my eyes for one breath. ONE! Don\'t write it down. You know what they do. You know what they DO. Please.', choices: [
      { c: 'Put the pen away', t: '(Put the pen away, where he can see it.) I haven\'t written anything. Sit up. When did you last sleep?', to: 'why', d: { a: -24, t: 20, r: 8 }, how: 'Take away the threat, then ask', why: 'He could not explain anything while he was looking at the pen. And you asked what had happened to him, not what he had done.' },
      { c: 'Count who he risked', t: 'There are four hundred people asleep behind you.', to: 'why', d: { a: 12, t: -4, r: 12 }, how: 'True, and too early', why: 'He needs to hear it. But a drowning person cannot take a lesson. Get him out of the water first.' },
      { c: 'It is the law', t: 'I have to. It\'s the law.', to: 'spear', d: { a: 18, t: -8 }, how: 'Closing the only door', why: 'You told an armed man that he was already dead. He has nothing to lose now by making sure you never reach the captain.' },
      { c: '...', t: '(Say nothing. Look at the roll.)', silent: true, to: 'spear', d: { a: 12, t: -6 }, how: 'Letting him guess', why: 'He filled the silence with the worst thing he could think of.' },
    ] },
    spear: { last: true, mood: 'fear', say: 'Nobody else saw me. ...There\'s only you. It\'s only you that saw.', choices: [
      { c: 'Say it for him', t: 'And you don\'t want to do that. You want this not to be happening. So let\'s talk about that.', to: 'why', d: { a: -28, t: 18, r: 14 }, how: 'Answer the wish, not the threat', why: 'He had a spear, and he was nineteen. You told him what he really wanted, and it was not to kill you.' },
      { c: 'Threaten him back', t: 'Put it down, or you\'ll die twice.', to: 'dead', d: { a: 60 }, how: 'Cornering a frightened man', why: 'He believed you. That was the trouble.' },
      { c: '...', t: '(Step backwards.)', silent: true, to: 'dead', d: { a: 60 }, how: 'One step', why: 'To him, it looked like the first step towards the captain.' },
    ] },
    why: { mood: 'tired', say: 'Three nights. It should be two of us here. My partner\'s coughing blood. If I say he\'s sick, they\'ll send him home, and he\'ll die on the road. So I said that he was here. I\'ve been standing for both of us.', choices: [
      { c: 'Say it back', t: 'So you covered for him, and nobody covered for you.', to: 'roll', d: { a: -16, t: 22, r: 12 }, how: 'Say his story back to him', why: 'He had only thought of himself as the man who fell asleep. In one line, you showed him that you had heard all of it.' },
      { c: 'Name both faults', t: 'Then you both lied. And there was nobody on the wall.', to: 'roll', d: { a: 8, t: -4, r: 14 }, how: 'Hard, and fair', why: 'It was accurate. He will respect it in a year. Tonight he only heard that kindness had been a crime.' },
      { c: 'Blame his captain', t: 'That\'s your captain\'s fault, not yours.', to: 'roll', d: { a: -6, t: 6, r: -2 }, how: 'Moving the blame', why: 'It is partly true, and it felt kind. But the roll is still in your hand, and the captain is not the one who fell asleep.' },
      { c: '...', t: '(Nod.)', silent: true, to: 'roll', d: { a: -4, t: 6 }, how: 'A nod', why: 'It was enough to make him go on talking.' },
    ] },
    roll: { mood: 'fear', say: 'It\'s getting light. They\'ll be wanting the roll. What are you going to put? Just tell me. Just say it.', choices: [
      { c: 'Report the problem', t: 'That the north post needs four men, not one. That is true. And it\'s the part that keeps people alive.', to: 'end', d: { a: -16, t: 16, r: 20, w: 12 }, set: { sparedSentry: true }, how: 'Report the problem, not the person', why: 'If he had been killed, the next man would have fallen asleep there as well. You fixed the thing that made it happen, and every word was true.' },
      { c: 'Lie for him', t: 'That you were awake.', to: 'end', d: { a: -16, t: 16, r: -4, s: 18 }, set: { sparedSentry: true }, how: 'A lie, and it leaves the hole', why: 'He lives. But the post still has one man on it, and tomorrow night he will be just as tired.' },
      { c: 'Write the truth', t: 'The truth. I\'m sorry. If they ever find one false line of mine, then none of my lines can save anybody.', to: 'end', d: { a: 12, t: -10, r: 12, w: 6 }, set: { reportedSentry: true }, how: 'The truth, and what it costs', why: 'It is a real reason, and he was nineteen years old. You will never know if you were right.' },
      { c: '...', t: '(You can\'t say it.)', silent: true, to: 'end', d: { a: 10, t: -6, r: -4 }, set: { reportedSentry: true }, how: 'Letting the paper say it', why: 'They found the gap on the roll and asked you about it. By then it was not in your hands.' },
    ] },
    end: { mood: 'worried', say: [[s => s.f.reportedSentry, 'Tell my mother that it was an arrow. Will you do that? Write that it was an arrow.'], [s => s.p.t + s.p.r >= 58, 'Four men. ...I\'ll stand it until they come. I\'ll stand until my feet fall off. Go on. Go, before I start crying.'], 'I won\'t sleep again. I won\'t ever sleep again.'], end: s => s.f.sparedSentry && s.p.t + s.p.r >= 58 ? 'won' : 'scraped' },
    dead: { mood: 'fear', say: 'I\'m sorry. I\'m sorry. I\'m sorry.', end: 'dead' },
  },
},
{
  id: 'otrar', lv: 11, who: 'princes', title: 'Two Brothers', place: 'Otrar, February 1220. The siege camp', set: 'otrar',
  intro: ['Otrar stands on a hill of its own ruins, twenty metres high. It has held for five months, and so has the quarrel outside it.', 'Before this war, the Khan had to name an heir. Chagatai fought about it so bitterly that they settled on a third brother, Ogedei. You once held the lamp while they burned his wound shut.', 'They have been left here to take the city together. Both of them turn to look at you.'],
  clues: [
    { id: 'scar', label: 'Ogedei\'s neck', at: 'face', text: 'The scar from the sands. He touches it when his brother says the word "coward".' },
    { id: 'seats', label: 'Where they stand', at: 'side', text: 'As far apart as the tent allows. Neither one speaks to the other, only about him.' },
    { id: 'map', label: 'The map', at: 'hand', text: 'There are two plans, drawn on top of each other. Both of them need the same gate.' },
  ],
  read: { q: 'They are shouting about the city. What is the fight about?', options: [
    { t: 'Which of them is respected as the heir', ok: true, why: 'Chagatai gave up the seat, and now he has to watch his brother sit in it. The city is only where the bruise shows.' },
    { t: 'Tactics', why: 'Their plans use the same gate. If this were about tactics, it would have been over by the new year.' },
    { t: 'Treasure', why: 'Neither one of them has mentioned gold. They have both mentioned their father.' },
  ] },
  start: 'pick',
  nodes: {
    pick: { mood: 'rage', say: 'CHAGATAI: Five months, for a heap of mud! And my brother says WAIT. You, clerk. Tell him what kind of man says wait.\nOGEDEI: Tell HIM that dead men are bad at climbing. Well? Which of us is right?', choices: [
      { c: 'Name what they share', t: 'You both want to be gone from here before the spring. Am I right about that?', to: 'heat', d: { a: -22, t: 16, r: 14, w: 6 }, how: 'Find the thing they both want', why: 'They had to agree with you, and so they were agreeing with each other. It had not happened since the autumn.' },
      { c: 'Refuse to choose', t: 'I can tell you how many men are left, and how much grain. Which of you is right is not for me to say.', to: 'heat', d: { a: -16, t: 12, r: 16, w: 4 }, how: 'Decline the trap, and offer something', why: 'If you pick a side you make one friend and one enemy. You said clearly what you could give, and what you would not.' },
      { c: 'Back Chagatai', t: 'Prince Chagatai is right. Strength ends things quickly.', to: 'sided', d: { a: 22, t: -6, r: -4 }, how: 'Siding with the loudest', why: 'The angriest person feels like the most dangerous one. You paid for his approval with his brother\'s trust.' },
      { c: 'Back Ogedei', t: 'Prince Ogedei is right. We should wait.', to: 'sided', d: { a: 22, t: -4 }, how: 'The right view, as a verdict', why: 'You may well be right. But Chagatai has already lost to him once this year, and you made it twice.' },
      { c: 'Appeal to blood', t: 'You are brothers! Surely brothers can agree.', to: 'sided', d: { a: 26, t: -8 }, how: 'Stepping on the bruise', why: 'Being brothers is what the fight is about. Kind words can land on a sore place.' },
    ] },
    sided: { last: true, mood: 'rage', say: 'CHAGATAI: So the water carrier has an opinion! I GAVE him that seat. I said his name to our father with my own mouth! Did you write that down?', choices: [
      { c: 'Withdraw it', t: 'I answered something I had no right to answer. And yes. I wrote it down. It was a generous thing to do.', to: 'heat', d: { a: -26, t: 14, r: 12 }, how: 'Take back the verdict, and see the gift', why: 'He had given up a kingdom, and nobody had thanked him. That was the whole shout.' },
      { c: 'Step out', t: 'I spoke out of turn. Let me show you the numbers instead.', to: 'heat', d: { a: -18, t: 8, r: 8 }, how: 'Step out of the ring', why: 'You did not defend it, and you did not switch sides, which would have been worse. You pointed at something neutral.' },
      { c: 'Say what they say', t: 'The men say that you regret it.', to: 'dead', d: { a: 60 }, how: 'Honesty without care', why: 'It was true, and it was aimed at the sorest place in the tent. Honesty needs a purpose, and this had none.' },
    ] },
    heat: { mood: 'anger', say: 'CHAGATAI: Their general Qaracha opened a gate last night and walked out to us with all his men. He\'s in the yard.\nOGEDEI: He sold his master, and now he wants a place with us. What would you do with him?', choices: [
      { c: 'The men inside', t: 'Ask him everything he knows. And remember that everyone still inside is watching to see what happens to him.', to: 'who', d: { a: -10, t: 14, r: 20, w: 12 }, how: 'Look one step further on', why: 'They were asking about one man. You showed them twenty thousand others who would learn from it whether surrender is worth trying.' },
      { c: 'Let him live', t: 'Let him live. If giving up gets you killed, nobody will ever give up.', to: 'who', d: { a: -4, t: 10, r: 16, w: 10 }, how: 'Mercy, with its reason', why: 'You did not say that it was kind, though it was. You said that it would work.' },
      { c: 'Kill him', t: 'Kill him. Nobody can trust a traitor.', to: 'who', d: { a: -8, t: 6, r: 4, w: 4 }, set: { qaracha: true }, how: 'The answer they already had', why: 'They nodded. It is easy to be agreed with when you say what people have already decided.' },
      { c: 'Avoid it', t: 'That isn\'t for a clerk to say.', to: 'who', d: { a: 4, t: -4, r: -10 }, how: 'Hiding in your job', why: 'You had been asked, by the only two people who could change it.' },
    ] },
    who: { mood: 'wary', say: 'CHAGATAI: The gate is open, then. But I won\'t ride behind his horn.\nOGEDEI: Nor will I ride behind his. There it is, clerk. That\'s the whole siege. Solve it.', choices: [
      { c: 'Two gates, one hour', t: 'Two gates, in the same hour. Neither of you follows. Each of you will hear the other one arrive.', to: 'end', d: { a: -20, t: 16, r: 22, w: 14 }, how: 'A way out with no loser', why: 'Neither could give in to the other. So you found a plan where nobody had to. Look for the step that costs nobody their pride.' },
      { c: 'Admit doubt', t: 'I don\'t know. I do know that the hill is frozen now, and that in two weeks it will be mud.', to: 'end', d: { a: -8, t: 10, r: 12, w: 4 }, how: 'Honest limits, shared pressure', why: 'You did not pretend to have an answer. You reminded them that something outside the tent was more urgent than they were.' },
      { c: 'Take turns', t: 'You could take turns. One day each.', to: 'end', d: { a: 8, t: 2, r: -6 }, how: 'Fair, but it won\'t work', why: 'It feels fair to split it evenly. But each of them would still have to obey the other half the time, and that was the problem.' },
      { c: 'The heir commands', t: 'Prince Ogedei is the heir. He should command.', to: 'dead', d: { a: 60 }, how: 'A rule that settles nothing', why: 'It was the one sentence that Chagatai had been waiting five months for somebody to say.' },
    ] },
    end: { mood: 'wary', say: [[s => s.p.t + s.p.r >= 54, 'OGEDEI: Two gates, then. My brother will be louder.\nCHAGATAI: My brother will be late. ...We asked Qaracha everything. Then we killed him. A man ought to be loyal to something. Write that down too.'], 'CHAGATAI: Useless. Send him south to our father, with the reports.'], end: s => s.p.t + s.p.r >= 54 ? 'won' : 'scraped' },
    dead: { mood: 'rage', say: 'CHAGATAI: Say that again. Say it ONCE more.', end: 'dead' },
  },
},
// ------------------------------------------------------------------ 7. BUKHARA
{
  id: 'books', lv: 12, trial: true, timed: 28, who: 'scholar', title: 'The Chests of Books', place: 'Bukhara, beside the great mosque. February 1220', set: 'bukhara',
  intro: ['The Khan crossed a desert that nobody crosses, and came out behind the Shah\'s whole army. Bukhara opened its gates in three days.', 'They have emptied the book chests in the mosque so that the horses can eat out of them. Now the wooden streets have caught fire.', 'You have one handcart, and perhaps a quarter of an hour. An old man is trying to lift a chest.'],
  start: 'lift',
  nodes: {
    lift: { mood: 'worried', say: 'Not me! Don\'t pull at me! THEM! Forty years, I have looked after these. Some of them, there is only one. One, in the whole world! Take the other end!', choices: [
      { c: 'Join him', t: 'I write too. Show me the ones that there is only one of.', to: 'door', d: { a: -20, t: 18, r: 14 }, how: 'Step into his world', why: 'Everybody else had shouted that he should leave them. You asked which ones. He could let go of some, because you had understood all of them.' },
      { c: 'They are only books', t: 'They\'re only books! Come on, old man!', to: 'clutch', d: { a: 20, t: -10 }, how: 'Making it small', why: 'You were trying to save his life. You told him that what he had done with it was nothing.' },
      { c: 'Carry him', t: '(Pick him up. He weighs nothing.)', to: 'clutch', d: { a: 18, t: -8 }, how: 'Rescue by force', why: 'It would have been the quickest way, if he had not been holding on to a pillar.' },
      { c: '...', t: '(Look at the fire.)', silent: true, to: 'clutch', d: { a: 10, t: -4 }, how: 'Watching it come', why: 'You both knew how long there was. Only one of you was using it.' },
    ] },
    clutch: { last: true, mood: 'anger', say: 'Then leave me here with them! I have read these to three generations. I will not walk out past them with my hands empty!', choices: [
      { c: 'Not empty', t: 'Then not empty. Choose two. I\'ll carry the books, and you carry yourself.', to: 'door', d: { a: -28, t: 18, r: 14 }, how: 'Listen for the condition', why: 'He did not say that he would not leave. He said "with my hands empty". You heard the part that you could change.' },
      { c: 'Give up on him', t: 'Then burn with them.', to: 'dead', d: { a: 60 }, how: 'Giving up on him, slowly', why: 'You were angry, so you stayed to say it. The roof did not wait.' },
      { c: '...', t: '(Stand there.)', silent: true, to: 'dead', d: { a: 60 }, how: 'Freezing', why: 'A quarter of an hour is a very short time to spend deciding.' },
    ] },
    door: { mood: 'grave', say: 'Wait. Listen. ...That\'s the rug seller\'s house. He has four children in there, and the door is burning. This cart can\'t go both ways. Can it?', choices: [
      { c: 'The door', t: 'No. It can\'t. The door first. The books can\'t shout.', to: 'side', d: { a: -8, t: 14, r: 18, w: 4 }, set: { savedFamily: true }, how: 'Say the choice out loud', why: 'You did not pretend that you could do both. You said what you were choosing and what it would cost, and then neither of you had to wonder.' },
      { c: 'Split up', t: 'You push the cart to the gate. I\'ll take the door. Go. GO!', to: 'side', d: { a: 2, t: 14, r: 10, w: 4 }, set: { savedFamily: true, savedBooks: true }, how: 'Split the work', why: 'You wanted both, so you asked an old man for more than he had. He will get as far as the well with it.' },
      { c: 'The books', t: 'The books. There will be other children. There won\'t be other copies.', to: 'side', d: { a: 14, t: -10, r: -2 }, set: { savedBooks: true }, how: 'A sum that comes out right', why: 'You could defend it for an hour. He had loved those books more than anybody alive, and he could not look at you.' },
      { c: '...', t: '(You can\'t choose.)', silent: true, to: 'side', d: { a: 8, t: -12, r: -8 }, how: 'Not choosing', why: 'The fire chose both.' },
    ] },
    side: { mood: 'wary', say: 'You\'ve burned your hands. Sit. ...You came in here with them. I saw you. Whose side are you on, my boy?', choices: [
      { c: 'Admit it', t: 'I came in with them. I don\'t know how to come in any other way.', to: 'end', d: { a: -10, t: 20, r: 12 }, how: 'The answer that does not make you look good', why: 'He had already seen it. You could have dressed it up, and he would have thanked you and never believed another word.' },
      { c: 'Yours', t: 'Yours.', to: 'end', d: { a: 6, t: -10, r: -8, s: 8 }, how: 'The answer he would like', why: 'You are wearing their coat. He is old, but he is not blind.' },
      { c: 'The living', t: 'The side of anyone who\'s still breathing tonight. Drink this.', to: 'end', d: { a: -8, t: 14, r: 8, w: 4 }, how: 'Answer with what you will do next', why: 'You did not claim to be good. You gave him water, and that was a kind of answer.' },
      { c: '...', t: '(Look at your hands.)', silent: true, to: 'end', d: { t: 6 }, how: 'No answer', why: 'He took that for shame, and he was not wrong. He put his hand on your shoulder.' },
    ] },
    end: { mood: 'soft', say: [[s => s.f.savedFamily && s.p.t + s.p.r >= 58, 'Then take this one. No, take it. It\'s about water. How it moves, and how to measure it. I think that it has been waiting for you.'], [s => s.f.savedFamily, 'Four children. Yes. It was the right way to go. ...Let me look at the smoke for a while.'], 'Forty years. And I am sitting on the ground, and I can hear that door. Go away, please.'], end: s => s.f.savedFamily && s.p.t + s.p.r >= 58 ? 'won' : 'scraped' },
    dead: { mood: 'fear', say: 'Look up. Look UP!', end: 'dead' },
  },
},
{
  id: 'stores', lv: 12, who: 'saran', title: 'The Woman Who Feeds Them', place: 'Outside the citadel of Bukhara, night', set: 'stores',
  intro: ['The city has fallen, but its citadel, the Ark, is still holding out. The army will be here for another week, and it has to eat.', 'There are forty pots and four hundred mouths, and one woman is counting all of it on a knotted cord. Sparks keep landing on her sacks.', 'You need her signature on a page. She has not looked up.'],
  clues: [
    { id: 'cord', label: 'The knotted cord', at: 'hand', text: 'She has started the same count three times. Somebody keeps interrupting her.' },
    { id: 'eyes', label: 'Her eyes', at: 'face', text: 'Red, from smoke and from no sleep. She isn\'t cold to you. She is worn out.' },
    { id: 'bowl', label: 'The full bowl', at: 'side', text: 'A bowl of broth, with a skin on it. She fed everybody, and forgot herself.' },
  ],
  read: { q: 'She is short with you. What is behind it?', options: [
    { t: 'She is overloaded, and you look like one more task', ok: true, why: 'People have wanted things from her since before dawn. You arrived with a piece of paper.' },
    { t: 'She looks down on clerks', why: 'She fed the prisoners before she fed the officers. She does not look down on anybody.' },
    { t: 'She is hiding something from you', why: 'She turned her back on you with the count still in her hand. That is not what hiding looks like.' },
  ] },
  start: 'hello',
  nodes: {
    hello: { mood: 'tired', say: 'If you want food, it\'s gone. If you want me to sign something, no. If you want to talk, go and find a goat.', choices: [
      { c: 'Fill the water skins', t: '(Pick up the empty water skins. Fill them. Bring them back. Say nothing.)', to: 'noticed', d: { a: -16, t: 18, r: 10, w: 4 }, how: 'Help before you ask', why: 'She had no attention left to give, so you did not ask her for any. You took a job off her instead.' },
      { c: 'Protect her count', t: 'You were counting. Finish it. I\'ll wait.', needs: 'cord', to: 'noticed', d: { a: -16, t: 16, r: 14 }, how: 'Protect somebody\'s focus', why: 'You were the first person all night who had not broken her count. To someone who is overloaded, that is a gift.' },
      { c: 'Use a big name', t: 'The judge Shigi Qutuqu sent me. You have to sign this.', to: 'bristle', d: { a: 20, t: -6, r: -4 }, how: 'Borrowed authority', why: '"You have to", in somebody else\'s name, only makes her push back. He judges people. She feeds them.' },
      { c: 'Show concern', t: 'You look terrible. When did you last sleep?', to: 'bristle', d: { a: 10, t: 2 }, how: 'Concern that sounds like criticism', why: 'You meant it kindly, but it began with how bad she looks. Say what you\'ll do, not how she seems.' },
    ] },
    bristle: { last: true, mood: 'anger', say: 'Did I ask you? I\'ve got four hundred bowls to fill at dawn, and the sky is on fire, and now I have opinions as well!', choices: [
      { c: 'Ask which pot', t: 'No, you didn\'t. Which of these needs scrubbing first?', to: 'noticed', d: { a: -20, t: 14, r: 6 }, how: 'A small question she can answer', why: 'You did not ask "how can I help?", which is one more thing to work out. She could answer this one by pointing.' },
      { c: 'Defend yourself', t: 'I was only being polite. There\'s no need to shout.', to: 'noticed', d: { a: 12, t: -8, r: -4 }, how: 'Making it about your feelings', why: 'Now she has to look after you, as well as the pots.' },
      { c: 'Threaten her', t: 'Sign it, or I\'ll report you.', to: 'dead', d: { a: 60 }, how: 'Threatening someone with four hundred friends', why: 'She feeds four hundred armed men. You were standing next to a fire, and you were alone.' },
    ] },
    noticed: { mood: 'tired', say: 'Hm. You\'ve done this before. Most men stand there until somebody hands them a spoon. So what is it that you want? Everybody wants something.', choices: [
      { c: 'The plain truth', t: 'Your name on a page. It says how many you feed. If it\'s wrong, they\'ll send you less.', to: 'count', d: { a: -10, t: 12, r: 14 }, how: 'Say what you want, and why it matters to her', why: 'She already knew that you wanted something. You told her what it was, and what she would get from it.' },
      { c: 'Notice the bowl', t: 'A signature. But eat that first, before it freezes. I can hold a spoon for you.', needs: 'bowl', to: 'count', d: { a: -14, t: 18, r: 8 }, how: 'Honest want, honest care', why: 'You answered her plainly, and you showed that you had seen her. If you hide what you want, people go hunting for it.' },
      { c: 'Nothing', t: 'Nothing! I only want to help.', to: 'count', d: { t: -12, r: -4, s: 6 }, how: 'The motive that nobody believes', why: 'She told you that everybody wants something. "Nothing" makes her wonder what you are hiding.' },
    ] },
    count: { mood: 'worried', say: 'Then I\'ll tell you what is wrong with your page. I\'m eleven sacks short, and I can\'t find them. If the judge finds it before I do, it\'s my hands that they\'ll tie.', choices: [
      { c: 'Check it with her', t: 'Can I see your count? You may well be right, and the carts are wrong.', to: 'end', d: { a: -10, t: 16, r: 18, w: 12 }, set: { savedSaran: true }, how: 'Doubt the problem, not the person', why: 'You started from the idea that she was good at this. She could look for the mistake without having to defend herself.' },
      { c: 'Stand with her', t: 'Then I\'ll stand next to you when he comes. You won\'t be alone in there.', to: 'end', d: { a: -10, t: 20, r: 8, w: 6 }, set: { savedSaran: true }, how: 'Stand with someone', why: 'Some problems can\'t be solved tonight. Not being alone with one is still worth a great deal.' },
      { c: 'Suggest a mistake', t: 'You\'re exhausted. You probably miscounted.', to: 'end', d: { a: 14, t: -8, r: 2, w: 2 }, how: 'The likely answer, badly put', why: 'You may be right. But she was frightened, and you gave her the blame before you offered her any help.' },
      { c: 'Falsify it', t: 'Write that they burned. Who is ever going to check?', to: 'end', d: { t: -4, r: -10, s: 20 }, set: { cookedBooks: true }, how: 'An easy fix with a long tail', why: 'It made tonight easier, and it put both your necks into one false number. Qutuqu reads numbers.' },
    ] },
    dead: { mood: 'anger', say: 'Did everybody hear that? This one is going to report me.', end: 'dead' },
    end: { mood: 'soft', say: [[s => s.p.t + s.p.r >= 56, 'There. There they are, look. Under the wet felt, all eleven of them. ...Sit. Eat something, before you fall over. When we get to Samarkand, look out for a man called Daud. He smiles too much.'], 'There\'s your name on your page. Now go and stand in somebody else\'s smoke.'], end: s => s.p.t + s.p.r >= 56 ? 'won' : 'scraped' },
  },
},
// ------------------------------------------------------------------ 8. SAMARKAND
{
  id: 'levy', lv: 13, trial: true, timed: 26, who: 'father', title: 'Fifty Names by Noon', place: 'Samarkand, March 1220. In front of the walls', set: 'levy',
  intro: ['Samarkand is the Shah\'s great city. It has eight iron gates, a huge garrison, and twenty war elephants.', 'The Mongols have a way of taking walls. They make the prisoners from the last city walk in front.', 'You hold the list for the first row. It needs fifty names by noon. A man has pushed his way to the front.'],
  start: 'son',
  nodes: {
    son: { mood: 'fear', say: 'That one. Third from the end. That\'s my son, he\'s fifteen. Take his name off. Put mine. Put mine TWICE!', choices: [
      { c: 'Draw him aside', t: 'Come here, away from the line. Tell me quietly.', to: 'whose', d: { a: -20, t: 16, r: 8 }, how: 'Change where you are standing', why: 'In front of the guards, you could only have said no. Three steps to one side, there was room for a different answer.' },
      { c: 'Say how it works', t: 'If I take him off, somebody else goes on.', to: 'whose', d: { a: 10, t: 2, r: 14 }, how: 'The real price, straight away', why: 'It was true, and he had to know it. But he was not ready for anyone else\'s child yet. He was still looking at his own.' },
      { c: 'Order him back', t: 'Get back in line!', to: 'sleeve', d: { a: 20, t: -10 }, how: 'The voice of the army', why: 'You did it because the guards were looking. He only saw another man in the same coat.' },
      { c: '...', t: '(Look down at the list.)', silent: true, to: 'sleeve', d: { a: 12, t: -8 }, how: 'Looking at the paper', why: 'It is easier to look at a name than at a father. He made sure that you had to look up.' },
    ] },
    sleeve: { last: true, mood: 'rage', say: 'You\'ve got a PEN! You bleed the same as we do and you\'ve got a pen! Look at me! LOOK at me!', choices: [
      { c: 'Your hand on his', t: '(Put your hand over his.) I\'m looking. Let go slowly, so that they turn away. Then we\'ll talk.', to: 'whose', d: { a: -28, t: 18, r: 10 }, how: 'Do what he asked, then ask him for something', why: 'He wanted to be looked at, so you did that first. Then you gave him an instruction that would keep both of you alive.' },
      { c: 'Pull away', t: 'I\'m not one of you.', to: 'dead', d: { a: 60 }, how: 'The cruellest true thing', why: 'He had nothing left to lose except the boy. The guards took a long time to pull him off you.' },
      { c: '...', t: '(Wait for the guards.)', silent: true, to: 'dead', d: { a: 60 }, how: 'Waiting for someone else to do it', why: 'They came. In that crowd, nobody was careful about which of you they were hitting.' },
    ] },
    whose: { mood: 'grave', say: 'Who would go, instead of him? ...No. Don\'t tell me. ...No. Tell me. God forgive me. Tell me his name.', choices: [
      { c: 'Carry it yourself', t: 'I won\'t. If I tell you, then you\'ll carry him as well. That part is mine.', to: 'noon', d: { a: -12, t: 22, r: 16 }, how: 'Keep the weight that is yours', why: 'He would have asked himself about that name every night. You could not take the choice away, but you could keep that.' },
      { c: 'Tell him', t: 'He\'s called Yusuf. He makes whistles.', to: 'noon', d: { a: 8, t: 4, r: 14 }, how: 'The whole truth, because he asked', why: 'He did ask. And you did not let Yusuf be nobody. It is a great deal to give a man at the end of his strength.' },
      { c: 'Dismiss it', t: 'Does it matter?', to: 'noon', d: { a: 16, t: -14, r: -8 }, how: 'As if it did not', why: 'It was the only decent question that anybody had asked all day.' },
      { c: '...', t: '(Shake your head.)', silent: true, to: 'noon', d: { a: 2, t: 8, r: 4 }, how: 'Not telling him', why: 'He understood that there was a name. He was grateful, and ashamed that he was.' },
    ] },
    noon: { mood: 'fear', say: 'That\'s the drum. It\'s noon. Whatever you\'re going to write, write it.', choices: [
      { c: 'Find another list', t: 'The ladder makers are short of hands. I\'ll write that he can saw. Show him how to hold one, on the way.', to: 'end', d: { a: -18, t: 18, r: 18, w: 8, s: 12 }, set: { sparedSon: true }, how: 'Look for a third list', why: 'You had been asked to choose between two deaths. You asked if those were really the only two lines on the page. There will still be fifty names. You wrote the last one yourself, and you know it.' },
      { c: 'Take the father', t: '(Cross out the boy. Write the father.)', to: 'end', d: { a: -12, t: 16, r: 8 }, set: { sparedSon: true, fatherWent: true }, how: 'The trade that he asked for', why: 'You gave a father what he begged for. It was the kindest thing on the page, and it was still that page.' },
      { c: 'Leave the list', t: '(Leave the list as it is.)', to: 'end', d: { a: 10, t: -14, r: 4 }, how: 'Touching nothing', why: 'You could say that you did not choose him. The list was in your hand.' },
      { c: '...', t: '(The pen won\'t move.)', silent: true, to: 'end', d: { a: 10, t: -10 }, how: 'The drum stops', why: 'If you do not write anything, the page keeps what is already on it.' },
    ] },
    end: { mood: 'grave', say: [[s => s.f.fatherWent, 'Thank you. Thank you. ...Don\'t let him watch.'], [s => s.f.sparedSon && s.p.t + s.p.r >= 58, 'A saw. He\'s never held a saw in his life. ...He\'ll learn. He\'ll learn by tonight. What do I owe you? No. What do I owe the other one?'], [s => s.f.sparedSon, 'He\'s out? He\'s out of it? Then I didn\'t see you, and you didn\'t see me.'], 'Then I\'ll walk next to him. There isn\'t a list for that.'], end: s => s.f.sparedSon && s.p.t + s.p.r >= 58 ? 'won' : 'scraped' },
    dead: { mood: 'rage', black: true, say: 'GUARD: Get him off! Get him... leave it. Leave them both.', end: 'dead' },
  },
},
{
  id: 'daud', lv: 13, who: 'daud', title: 'The Man Who Smiles', place: 'Samarkand, midnight. Beyond the firelight', set: 'daud',
  intro: ['The garrison rode out and was slaughtered. Then the city opened its gates. Thirty thousand craftsmen are being sorted into lines.', 'You bent a rule at Bukhara, and perhaps you bent one here at noon. You thought that nobody had seen.', 'Somebody puts a hand on your shoulder in the dark.'],
  clues: [
    { id: 'smile', label: 'His smile', at: 'face', text: 'It never reaches his eyes, and it stops the moment a guard walks past.' },
    { id: 'wrists', label: 'His wrists', at: 'hand', text: 'Raw rope marks, only days old. He was tied up until recently. Somebody let him loose for a reason.' },
    { id: 'look', label: 'Where he looks', at: 'back', text: 'He keeps checking one tent. Someone in there is waiting for him to come back with a name.' },
  ],
  read: { q: 'He is threatening you with a smile. Why?', options: [
    { t: 'He is terrified, and somebody is making him do this', ok: true, why: 'He has fresh rope marks, and there is a tent that he can\'t stop watching. He is selling you so that he will not be sold.' },
    { t: 'He enjoys having power over people', why: 'A man who is enjoying himself does not look over his shoulder every few breaths.' },
    { t: 'He wants money', why: 'He hasn\'t mentioned it. He keeps coming back to names.' },
  ] },
  start: 'hello',
  nodes: {
    hello: { mood: 'false', say: 'Friend! The man who counts. I hear things, you know. A line on a list that shouldn\'t be there. A number that doesn\'t quite add up. What a shame, if the judge heard them too.', choices: [
      { c: 'Name his fear', t: 'Those marks on your wrists are new. Who is asking you for names?', needs: 'wrists', to: 'crack', d: { a: -20, t: 20, r: 8 }, how: 'Speak to the fear, not the threat', why: 'A threat is often fear wearing armour. You answered what was underneath, and he had nothing left to push against.' },
      { c: 'Ask what he needs', t: 'What do you need, friend?', to: 'crack', d: { a: -12, t: 10, r: 10 }, how: 'A calm, open question', why: 'You did not flinch, and you did not fight. A threat works by getting a reaction. A question makes him explain himself.' },
      { c: 'Threaten back', t: 'Say one word, and I\'ll tell them what YOU have done.', to: 'hard', d: { a: 22, t: -8, r: 6 }, how: 'Matching the threat', why: 'Now there are two frightened men, and each of them needs the other one gone.' },
      { c: 'Plead', t: 'Please don\'t. I\'ll give you anything.', to: 'hard', d: { a: 6, r: -14, s: 6 }, how: 'Paying the first threat', why: 'You taught him that threatening you works. The price only goes up from here.' },
    ] },
    hard: { last: true, mood: 'anger', say: 'Careful. There is a man who listens to me. He wants one name by the morning. It doesn\'t have to be a true one.', choices: [
      { c: 'Sit with him', t: 'By the morning. Then you\'re out of time as well. Sit down. Let\'s think, both of us.', to: 'crack', d: { a: -22, t: 16, r: 8 }, how: 'Move to the same side', why: 'You heard the deadline inside the threat, and you made it a problem that you both had. "Both of us" does the work.' },
      { c: 'Attack', t: '(Take him by the throat.)', to: 'dead', d: { a: 70 }, how: 'Hands instead of words', why: 'He screamed. You turned a talk that you could win into a fight that you could not.' },
      { c: 'Call his bluff', t: 'Give them mine, then. See who they believe.', to: 'end', d: { a: 18, t: -10, r: 6, s: 20 }, set: { daudEnemy: true }, how: 'Calling the bluff', why: 'It was not a bluff. Somebody who is cornered will do the thing that hurts you both.' },
    ] },
    crack: { mood: 'fear', say: 'They had me on the rope for two days. They said, bring us a liar and you can eat. I\'ve got a daughter in the craftsmen\'s camp. What would you do? Tell me. What would YOU do?', choices: [
      { c: 'Ask her name', t: 'I\'d be as frightened as you are. What is her name?', to: 'offer', d: { a: -14, t: 20, r: 6 }, how: 'Acknowledge before you advise', why: 'He asked you a question, but he was not ready for an answer. He needed to know that you had heard about his daughter.' },
      { c: 'Ask his trade', t: 'What can you do, besides inform? They keep people who have skills.', to: 'offer', d: { a: -8, t: 10, r: 12, w: 4 }, how: 'Look for another way out', why: 'It was good, practical thinking. It came a little early, but it gave him somewhere to go.' },
      { c: 'Judge him', t: 'I would never sell another man.', to: 'offer', d: { a: 14, t: -12, r: 2 }, how: 'Judging from safety', why: 'You have written lists for the first row. He knows that. So do you.' },
    ] },
    offer: { mood: 'worried', say: 'I dyed cloth. For thirty years. Blue, mostly. Who needs blue, in a war?', choices: [
      { c: 'Find him work', t: 'A woman called Saran keeps four hundred sacks in her head, and she loses eleven at a time. Dye them for her. I\'ll take you there at dawn.', to: 'end', d: { a: -16, t: 20, r: 16, w: 10 }, set: { daudFriend: true }, how: 'Turn a rival into an ally', why: 'You gave him a better way to live than selling you. The safest enemy is one who no longer needs to be one.' },
      { c: 'Trade silence', t: 'I\'ll speak up for you, if you keep quiet about me.', to: 'end', d: { a: -8, t: 8, r: 10, w: 2 }, how: 'A fair trade', why: 'It is clear, and it will hold for now. A bargain lasts for as long as both sides need it. Loyalty lasts longer.' },
      { c: 'Dismiss him', t: 'Nobody does. You\'d better think of something.', to: 'end', d: { a: 18, t: -14, s: 14 }, set: { daudEnemy: true }, how: 'Closing the only door', why: 'He opened up to you, and you shut him out. A frightened man with no choices goes back to the first one he had.' },
    ] },
    dead: { mood: 'fear', say: 'Help! Here! He\'s the one! He\'s the liar you want!', end: 'dead' },
    end: { mood: 'soft', say: [[s => s.f.daudEnemy, 'Then I am sorry for you. I am, truly. Goodnight, friend.'], [s => s.f.daudFriend, 'Maryam. She\'s called Maryam, and she is six. I\'d already said your name to them, once. I\'ll go back now, and I\'ll unsay it.'], 'All right. I\'ll be quiet, for as long as you are.'], end: s => s.f.daudEnemy || s.p.t + s.p.r < 40 ? 'scraped' : 'won' },
  },
},
// ------------------------------------------------------------------ 9. NISHAPUR
{
  id: 'nishapur', lv: 14, who: 'tolui', title: 'The Widow\'s City', place: 'Nishapur, Iran. April 1221. The assault', set: 'nishapur', timed: 24,
  intro: ['In November an arrow from this wall killed the Khan\'s son-in-law. The army has come back for it.', 'Stones are flying both ways. You are in the open, and the man who is giving the orders has not slept.', 'Nobody here will wait while you think.'],
  clues: [
    { id: 'arrow', label: 'The broken arrow', at: 'hand', text: 'It is old, and black at the tip. It is not from today. He has carried it since November.' },
    { id: 'sister', label: 'The covered cart', at: 'back', text: 'His sister is inside it, the widow. He looks at it before every order that he gives.' },
    { id: 'shake', label: 'His jaw', at: 'face', text: 'Clenched, to stop it shaking. This is grief, dressed for war.' },
  ],
  read: { q: 'He wants the whole city dead. What is driving him?', options: [
    { t: 'Grief, and a promise that he made to his sister', ok: true, why: 'He looks at her cart before every order. He is trying to carry her pain, and this is the only way he knows.' },
    { t: 'He enjoys it', why: 'He has not looked at the walls with pleasure once. He looks at the cart.' },
    { t: 'He wants to impress his father', why: 'His father isn\'t here. His sister is.' },
  ] },
  start: 'wall',
  nodes: {
    wall: { mood: 'rage', say: 'Water man! Where does their water come in? I\'ll have the wall down, and then nothing in there will breathe. Not a DOG! Speak!', choices: [
      { c: 'Get him to cover', t: '(Point at the wall, then at him.) Get behind the cart first. You\'re in range. She\'s already lost one.', needs: 'sister', to: 'grief', d: { a: -24, t: 20, r: 12, w: 6 }, how: 'Care for the person inside the rage', why: 'You put his life first, and hers. Somebody in grief hears that before any argument.' },
      { c: 'Answer, then ask', t: 'From the north, underground. I\'ll show you. Who did you lose here?', to: 'grief', d: { a: -14, t: 14, r: 12, w: 4 }, how: 'Answer, then ask', why: 'You gave him the fact that he was shouting for. It earned you one question, and you asked the right one.' },
      { c: 'Condemn him', t: 'You can\'t kill a whole city! It\'s monstrous!', to: 'edge', d: { a: 28, t: -8, r: 2 }, how: 'Outrage, at a man in pain', why: 'You were right. But he heard "your grief is wrong", and rage defends grief. Being right did not save anybody.' },
      { c: '...', t: '(Say nothing.)', silent: true, to: 'edge', d: { a: 20, t: -6, r: -8 }, how: 'Freezing', why: 'In a crisis, silence looks like refusal. Even "the north side, let me check" would have held him.' },
    ] },
    edge: { last: true, mood: 'rage', say: 'Whose side are you standing on? Choose your next word as if it was the last one.', choices: [
      { c: 'With you', t: 'Yours. And hers. The water comes from the north. Let me say the rest when you can hear it.', to: 'grief', d: { a: -26, t: 14, r: 10 }, how: 'Answer the loyalty question first', why: 'He asked whose side you were on. Until that was settled, nothing else that you said could reach him.' },
      { c: 'With them', t: 'With the people in that city.', to: 'dead', d: { a: 60 }, how: 'The brave answer that saves nobody', why: 'It was honest, and it took courage. It also removed the only voice in the camp that might have saved some of them.' },
      { c: '...', t: '(Say nothing.)', silent: true, to: 'dead', d: { a: 60 }, how: 'Silence at the edge', why: 'He told you that it was the last word, and you did not use it.' },
    ] },
    grief: { mood: 'grave', say: 'Toquchar. My sister\'s husband. He taught her boy to ride. She asked me for this city. What am I supposed to tell her? That I was TIRED?', choices: [
      { c: 'Tell her you came', t: 'Tell her that you came. That is what she needed. There isn\'t a number in there that gives her back a husband.', to: 'plea', d: { a: -16, t: 18, r: 12 }, how: 'Separate the need from the demand', why: 'She asked for a city. What she needed was not to be alone with it. You answered the need.' },
      { c: 'What you have seen', t: 'I\'ve written the numbers since the Seventy Marshes. I have never once seen a number make anybody feel better.', to: 'plea', d: { a: -10, t: 18, r: 18 }, how: 'What you know, offered carefully', why: 'You did not compete with his grief, and you did not accuse him. You told him what is on the other side of revenge.' },
      { c: 'Be blunt', t: 'She\'ll get over it. Everybody loses somebody in a war.', to: 'plea', d: { a: 32, t: -20, r: -10 }, how: 'Making a loss ordinary', why: 'It is common, and it is the only one she has. If you make a loss smaller, people fight to make it big again.' },
      { c: '...', t: '(Say nothing. Stay beside him.)', silent: true, to: 'plea', d: { a: -8, t: 12 }, how: 'Quiet company', why: 'This time, silence worked. He was not asking for an answer. He was asking not to be alone with it.' },
    ] },
    plea: { mood: 'anger', say: 'The wall is going. When it falls, I give one order. If you\'ve got something to say, say it NOW!', choices: [
      { c: 'The craftsmen', t: 'The craftsmen. Four hundred of them, perhaps more. Let me go in with your men and bring them out by the hand.', to: 'end', d: { a: -8, t: 14, r: 18, w: 18 }, set: { craftsmen: true }, how: 'Ask for what can be given', why: 'You could not stop this, and if you had pretended that you could, everybody would have been lost. You asked for something he could grant in one breath.' },
      { c: 'One hour', t: 'Give them one hour to open the gate.', to: 'end', d: { a: 8, t: 4, r: 6, w: 6 }, how: 'A request without a reason', why: 'It was a decent request. But you did not say what he would gain by it, and there was no time left to explain.' },
      { c: 'Step back', t: 'Do what you want. I only count.', to: 'end', d: { a: -4, t: -4, r: -12 }, how: 'Stepping back', why: 'It kept you safe. It was also the one moment when you had his ear.' },
      { c: '...', t: '(Say nothing.)', silent: true, to: 'end', d: { r: -10 }, how: 'The moment passes', why: 'He held a door open for you for one breath. In a battle, it closes.' },
    ] },
    end: { mood: 'grave', say: [[s => s.f.craftsmen && s.p.t + s.p.r >= 58, 'Four hundred. By the hand. You\'ve got until the horns. If you\'re still inside after that, then you\'re one of them.'], 'You talk well. It changes nothing here. If you want to be useful, go in and tell my men which ones can make things. You\'ve got until the horns.'], end: s => s.f.craftsmen && s.p.t + s.p.r >= 58 ? 'won' : 'scraped' },
    dead: { mood: 'rage', say: 'Then go and stand with them.', end: 'dead' },
  },
},
{
  id: 'list', lv: 14, trial: true, timed: 26, who: 'archer', title: 'The Man Who Shot Toquchar', place: 'Inside Nishapur, before the horns', set: 'breach',
  intro: ['The wall is down. You are inside with a pen and a list. Whoever is on the list as a craftsman will be led out. Everyone else will not.', 'You are running. You have room for a few more names, and then the horns will sound.', 'A man steps out of a doorway and catches hold of your arm.'],
  start: 'carpenter',
  nodes: {
    carpenter: { mood: 'fear', say: 'Carpenter. I\'m a carpenter. Write it down. Look at my hands, look, I\'m a carpenter! Write it!', choices: [
      { c: 'Look at his fingers', t: '(Look at his fingers.) That comes from a bowstring. Tell me the truth, quickly, and I\'ll listen.', to: 'told', d: { a: -14, t: 16, r: 14 }, how: 'Say what you see, and leave the door open', why: 'You did not call him a liar. You showed him that the lie would not work, and in the same breath that the truth might.' },
      { c: 'Test him', t: 'What do you cut a joint with?', to: 'caught', d: { a: 14, t: -4, r: 6 }, how: 'A test he can only fail', why: 'You already knew the answer. It cost him time, and it cost him the last of his dignity.' },
      { c: 'Call him a liar', t: 'You\'re lying.', to: 'caught', d: { a: 20, t: -8 }, how: 'The accusation', why: 'You were right. Everybody would lie in that street. You had made it about that, when it was about the horns.' },
      { c: '...', t: '(Look at him.)', silent: true, to: 'caught', d: { a: 12, t: -4 }, how: 'No answer', why: 'He saw you look at his hands. He did not know what you had decided.' },
    ] },
    caught: { last: true, mood: 'fear', say: 'All right! ALL RIGHT! I was on the wall! In November! Do you know what that means? Do you know what I DID?', choices: [
      { c: 'Bring his voice down', t: 'Quietly. Yes, I think I do. Breathe. Tell me, and don\'t tell the street.', to: 'told', d: { a: -28, t: 18, r: 10 }, how: 'Lower your own voice first', why: 'He was about to shout himself to death. People drop to the level of whoever is speaking to them.' },
      { c: 'Call the guard', t: 'Guard! Over here!', to: 'done', d: { a: 10, t: -30, w: 6 }, set: { gaveArcher: true }, how: 'Handing him over', why: 'They took him to the covered cart. It did not stop the horns. It did not even delay them.' },
      { c: '...', t: '(Stand there.)', silent: true, to: 'dead', d: { a: 60 }, how: 'Freezing', why: 'Then you heard the horns. You were in a street in Nishapur, holding a pen, and after the horns nobody was asking about pens.' },
    ] },
    told: { mood: 'grave', say: 'There was a rider in good armour. I didn\'t know whose husband he was. I just shot. ...Is it me? Is all of this because of ME?', choices: [
      { c: 'Give blame its size', t: 'No. You shot one arrow. Other people gave this order, and they\'ll try to make it yours. Don\'t carry it for them.', to: 'name', d: { a: -18, t: 22, r: 14 }, how: 'Give blame its right size', why: 'You did not say that he had done nothing. You separated what he did from what was done in its name.' },
      { c: 'He was defending home', t: 'You were on your own wall, defending your own street.', to: 'name', d: { a: -12, t: 16, r: 10 }, how: 'Remind him of the reason', why: 'He had lost hold of it. In November it had been simple. You gave him November back.' },
      { c: 'Yes', t: 'Yes.', to: 'name', d: { a: 18, t: -12 }, how: 'The easy answer', why: 'It is what the men outside will say. It lets every one of them go home clean.' },
      { c: '...', t: '(You don\'t know what to say.)', silent: true, to: 'name', d: { a: 8, t: -4 }, how: 'No answer', why: 'He heard a yes.' },
    ] },
    name: { mood: 'worried', say: 'Put me down on it. Or don\'t. If they find out who I am, they\'ll kill the others for hiding me, won\'t they? All of them. I can count as well.', choices: [
      { c: 'Give him a life', t: 'Yes. They would. So you can\'t be an archer, not ever again. What did your father make? Be that. For the rest of your life.', to: 'end', d: { a: -14, t: 18, r: 18, s: 14 }, set: { sparedArcher: true }, how: 'Name the danger, and then take it', why: 'You put four hundred people at risk for one, and you did not hide that from him or from yourself. He will have to earn it every day.' },
      { c: 'Refuse, and stay', t: 'I can\'t. There are four hundred people behind you. I\'m sorry. I\'ll stay here with you until I have to run.', to: 'end', d: { a: -8, t: 14, r: 18, w: 6 }, set: { refusedArcher: true }, how: 'A refusal with a face', why: 'You said no, and you did not look away while you said it. He could have hated a list. He could not hate you.' },
      { c: 'Take him to Tolui', t: 'Come with me to Tolui. Tell him yourself.', to: 'end', d: { a: 14, t: -10, r: 4 }, set: { gaveArcher: true }, how: 'Hoping that somebody else will be kind', why: 'You knew who was in the cart. You told yourself that it was honest.' },
      { c: '...', t: '(The horns.)', silent: true, to: 'end', d: { a: 8, t: -8 }, set: { refusedArcher: true }, how: 'Running out of time', why: 'He saw it on your face, and he pushed you towards the gate.' },
    ] },
    end: { mood: 'soft', say: [[s => s.f.sparedArcher && s.p.t + s.p.r >= 56, 'Combs. He made combs. ...I swore that I would never make combs.'], [s => s.f.sparedArcher, 'Combs. Write combs. Quickly.'], [s => s.f.gaveArcher, 'She\'ll be in the cart, won\'t she? The wife. ...Yes. All right. I\'d want to see me, too.'], 'Four hundred. Good. That\'s a good number. ...Go on. That\'s the horns. RUN!'], end: s => (s.f.sparedArcher || s.f.refusedArcher) && s.p.t + s.p.r >= 56 ? 'won' : 'scraped' },
    done: { mood: 'still', black: true, say: 'GUARD: Her brother will want to see this one himself. ...Get out of here, clerk. That\'s the horns.', end: 'scraped' },
    dead: { mood: 'fear', black: true, say: 'GUARD: That\'s the horns. ...Sorry, clerk. Nobody said anything about clerks.', end: 'dead' },
  },
},
// ------------------------------------------------------------------ 10. THE INDUS
{
  id: 'bank', lv: 16, trial: true, timed: 28, who: 'captain', title: 'Eleven at the Water', place: 'The bank of the Indus, 24 November 1221', set: 'bank',
  intro: ['The Shah\'s son, Jalal al-Din, turned round here and fought, with thirty thousand men and a river behind him. He lost.', 'The order is that nobody on this bank is to be left alive. You are fifty years old. You have seen this order before.', 'A captain of a hundred has eleven boys on their knees at the edge of the water. His sword is already out.'],
  start: 'order',
  nodes: {
    order: { mood: 'coldanger', say: [[s => s.f.sparedBuqa, 'Water boy? ...It is. Look at you, you\'ve gone grey. It\'s Buqa. From the sands. ...No. Don\'t say it. I know what you\'re going to say. I\'ve got an order.'], 'Keep walking, clerk. I\'m a Kereit. Your lot finished off my brother in the sand at Khalakhaljid, when he couldn\'t stand up. I\'ve got an order here, and I don\'t mind it.'], choices: [
      { c: 'Remember the sand', t: 'You had one leg, and no idea how to be quiet. It\'s good to see you, Buqa.', if: s => s.f.sparedBuqa, to: 'word', d: { a: -26, t: 24, r: 12 }, how: 'Be glad to see him', why: 'He was braced for a sermon. You remembered him, and for a moment he was not a man with an order.' },
      { c: 'See how tired he is', t: 'I know that you have. How long have you been holding that sword up?', to: 'word', d: { a: -20, t: 16, r: 12 }, how: 'See the person before the order', why: 'He had been standing there for a long time, and he had not done it. You noticed that. He had not noticed it himself.' },
      { c: 'Say what they are', t: 'They\'re CHILDREN!', to: 'kneel', d: { a: 16, t: -4, r: 2 }, how: 'Telling him what he can see', why: 'He has eyes. You told him that he was a monster, and it is easier to be one after somebody has said it.' },
      { c: 'Pull rank', t: 'I sit with the Khan. Put that down.', to: 'kneel', d: { a: 22, t: -8, r: -6 }, how: 'Borrowed power', why: 'The order came from the Khan. You tried to frighten him with the thing that he was already afraid of.' },
      { c: '...', t: '(Say nothing.)', silent: true, to: 'kneel', d: { a: 10, t: -4 }, how: 'Saying nothing', why: 'He had been hoping that somebody would say something.' },
    ] },
    kneel: { last: true, mood: 'rage', say: 'Do you think I can\'t SEE what they are? Get out of my way, or get down there next to them!', choices: [
      { c: 'Kneel down', t: '(Kneel down next to them.)', to: 'word', d: { a: -24, t: 18, r: 24 }, how: 'Make him look at one face he knows', why: 'He had said it without meaning it. You did it without a word. Now there was somebody in the row that he would have to explain.' },
      { c: 'See his burden', t: 'You\'re right. You can see. And you\'re the one who has to do it. I\'m sorry.', to: 'word', d: { a: -24, t: 16, r: 10 }, how: 'Stop fighting him', why: 'Everybody was angry with him or afraid of him. You were the first one to say that it was a terrible thing to be asked to do.' },
      { c: 'Dare him', t: 'You wouldn\'t dare.', to: 'dead', d: { a: 60 }, how: 'A dare', why: 'It is the second time in your life that you have seen a man with an audience and only one way to look strong.' },
      { c: '...', t: '(Stand there.)', silent: true, to: 'dead', d: { a: 60 }, how: 'Freezing', why: 'You were in the way of an order. He was very tired, and there were already eleven.' },
    ] },
    word: { mood: 'grave', say: 'That one keeps saying the same word. Over and over. I haven\'t got the language. You have. What is he saying?', choices: [
      { c: 'Water', t: 'Water. He\'s saying water.', to: 'how', d: { a: -16, t: 20, r: 14 }, how: 'Translate it, and stop', why: 'You did not add a lesson. It was one plain word, and you let it stand in the air between you.' },
      { c: 'His mother', t: 'I think he\'s calling somebody. His mother.', to: 'how', d: { a: -8, t: 4, r: -2, s: 4 }, how: 'Improving on the truth', why: 'It moved him. It was not what the boy had said, and some part of him could tell.' },
      { c: 'It doesn\'t matter', t: 'It doesn\'t matter what he\'s saying.', to: 'how', d: { a: 12, t: -12, r: -6 }, how: 'Closing his ears for him', why: 'He had asked because he wanted a reason to stop. You gave him permission not to listen.' },
      { c: '...', t: '(You can\'t say it.)', silent: true, to: 'how', d: { a: 2, t: 2 }, how: 'No answer', why: 'Your face told him some of it.' },
    ] },
    how: { mood: 'worried', say: 'If they\'re breathing when the sun goes down, it\'s my neck. Mine, and ten of my men. I have sons. So don\'t tell me why. I KNOW why. Tell me how.', choices: [
      { c: 'Use the moment', t: 'An hour ago the Khan let a prince swim that river, because he was brave. The whole army saw it. Take them to him now, while he\'s still thinking about it.', to: 'end', d: { a: -16, t: 14, r: 22, w: 12 }, set: { sparedBank: true }, how: 'Find the moment when yes is easy', why: 'The same man will say yes or no depending on the hour. You had watched him for thirty-four years, and you knew which hour this was.' },
      { c: 'Give them a job', t: 'You lost sixty men today, and you\'ve got two hundred horses. Write these down as grooms. I\'ll sign it. If it\'s anybody\'s neck, it\'s mine as well.', to: 'end', d: { a: -16, t: 18, r: 14, w: 6, s: 8 }, set: { sparedBank: true }, how: 'Share the risk that you are asking for', why: 'He had told you what he was afraid of. You did not say that it would be fine. You put your own name underneath his.' },
      { c: 'Hide it', t: 'Say that you never saw them.', to: 'end', d: { a: 6, t: 2, r: -10, s: 18 }, how: 'A lie with a hundred witnesses', why: 'His whole company was standing there. You asked him to bet ten lives on nobody talking.' },
      { c: '...', t: '(You have no answer.)', silent: true, to: 'end', d: { a: 8, t: -6, r: -6 }, how: 'The sun goes down', why: 'He had asked for help, not for courage. He already had the courage.' },
    ] },
    end: { mood: 'soft', say: [[s => s.f.sparedBank && s.f.sparedBuqa, 'You gave me water, that night. I never found out your name. ...Well? What are you waiting for? You\'re the water boy. Give them some.'], [s => s.f.sparedBank && s.p.t + s.p.r >= 58, 'My brother was called Buqa. He was about their age. ...I would have liked it if he had met you, and not whoever he met. Take them. Go on, before I think.'], [s => s.f.sparedBank, 'Take them, then. All eleven. If anybody asks me, I\'ll give them your name first.'], 'Go away now. Please. You don\'t want to be standing here, and I don\'t want you to have seen me.'], end: s => s.f.sparedBank && s.p.t + s.p.r >= 58 ? 'won' : 'scraped' },
    dead: { mood: 'rage', say: 'Twelve, then.', end: 'dead' },
  },
},
{
  id: 'khan', lv: 16, who: 'khan', title: 'The Number', place: 'Above the Indus, evening', set: 'khan',
  intro: ['Jalal al-Din rode his horse off the cliff, in full armour, and swam. The Khan would not let anybody shoot. He pointed at him and said that every father should have a son like that.', 'Then the killing on the bank went on.', 'Now he is sitting by a fire on the cliff, mending a strap. You were sixteen when you first carried his water. He has asked for you, and for nobody else.'],
  clues: [
    { id: 'strap', label: 'The strap', at: 'hand', text: 'A thousand men would mend it for him. It is the one he had at the sands, and he has mended it himself every time.' },
    { id: 'eyes', label: 'His eyes', at: 'face', text: 'He is watching your hands and your breathing, not your words. He is waiting to see if you will perform.' },
    { id: 'seat', label: 'The empty cushion', at: 'side', text: 'It has been put beside him, not opposite him. That is where someone who speaks plainly would sit.' },
  ],
  read: { q: 'He is quiet, almost friendly. What does he want from you?', options: [
    { t: 'The truth, from the last person who might tell him', ok: true, why: 'Everybody near him has a reason to please him. An honest answer is the only thing that he can\'t order.' },
    { t: 'To hear that he has won', why: 'He has been told that all day. He sent all of them away.' },
    { t: 'To find out if you are still loyal', why: 'There were nineteen chiefs at the muddy water, and there was you. He stopped wondering about that a long time ago.' },
  ] },
  start: 'river',
  nodes: {
    river: { mood: 'still', say: 'He jumped. In his armour, with the horse. I told them not to shoot. ...You have written down every battle that I ever fought. What did you see today?', choices: [
      { c: 'The whole of it', t: 'A man who had lost everything, and who jumped. And you, wishing that he was yours. And then the bank.', to: 'number', d: { a: 2, t: 20, r: 22, w: 10 }, how: 'All of it, in order, with nothing underlined', why: 'You put the thing he was proud of next to the thing he was not, and you did not raise your voice at either one.' },
      { c: 'The hand on the arm', t: 'You put your hand on the archer\'s arm. I\'m going to write that down.', needs: 'eyes', to: 'number', d: { a: -10, t: 20, r: 14, w: 6 }, how: 'Notice the mercy', why: 'People do more of whatever is noticed. It was a small thing on a terrible day, and somebody had to say that they saw it.' },
      { c: 'A great victory', t: 'A great victory, Great Khan!', to: 'number', d: { a: 12, t: -16, r: -10 }, how: 'What everyone else said', why: 'He had sent away four hundred people who would say that.' },
      { c: 'Throw the bank at him', t: 'I saw what you did to his children.', to: 'sharp', d: { a: 24, t: 2, r: 8 }, how: 'The truth, thrown like a stone', why: 'You had every right. But he had opened the door a little way, and you kicked it.' },
    ] },
    sharp: { last: true, mood: 'coldanger', say: 'Careful, water boy. I have killed men I liked better, for less than that. Do you want to try again?', choices: [
      { c: 'Try again', t: 'Yes. I was angry, and I threw it at you. I saw all of it today, and I\'d like to tell you all of it.', to: 'number', d: { a: -26, t: 18, r: 16 }, how: 'Try again, honestly', why: 'He gave you a second chance. You did not take back what you had seen. You only took back the throwing.' },
      { c: 'Win the argument', t: 'You ASKED me what I saw!', to: 'dead', d: { a: 62 }, how: 'Winning the argument', why: 'You were correct. You were also correcting the most powerful man in the world, for the second time in a minute, at the top of a cliff.' },
    ] },
    number: { mood: 'still', say: 'There are not four of us left who were at the Seventy Marshes. You have kept the number. I know that you have. I have never asked you for it. How many?', choices: [
      { c: 'Names, not a number', t: 'I lost the number at Nishapur. After that I only wrote names, when I could get them. I can read you those.', to: 'said', d: { a: 2, t: 22, r: 24, w: 14 }, how: 'Where your knowledge ends', why: 'You could have made up a figure, and other people did. You told him it was too many to count, and that some of them had names.' },
      { c: 'Nobody left to say', t: 'There are places where nobody is left to tell me.', to: 'said', d: { a: 4, t: 18, r: 20, w: 10 }, how: 'An answer he can see', why: 'A number would have been easier for him. You gave him an empty street.' },
      { c: 'Make it smaller', t: 'Fewer than people say, lord.', to: 'said', d: { a: 14, t: -18, r: -10 }, how: 'Making it smaller', why: 'He had asked you because he thought that you would not do that.' },
      { c: 'Refuse', t: 'You don\'t want to know.', to: 'said', d: { a: 10, t: -4, r: 2 }, how: 'Deciding for him', why: 'He might not. But he asked, and it had taken him thirty-four years to do it.' },
    ] },
    said: { mood: 'grave', say: 'Hm. And when I am gone? When they speak about me, what will they say?', choices: [
      { c: 'Both things', t: 'Both things. That you made one law from sea to sea, and a girl could carry gold down any road. And that there are cities where the dogs have gone wild.', to: 'want', d: { a: 2, t: 20, r: 24, w: 12 }, how: 'Let both things be true', why: 'You did not flatter him, and you did not take revenge. People will argue for eight hundred years about which half to leave out. You did not leave out either.' },
      { c: 'Only for yourself', t: 'I don\'t know. I know what I\'ll say. That you listened, sometimes, when you didn\'t have to.', to: 'want', d: { a: -6, t: 20, r: 16, w: 8 }, how: 'Speak only for yourself', why: 'You could not answer for the whole world, so you answered for one person. It was small enough to believe.' },
      { c: 'The greatest', t: 'That you were the greatest man who ever lived!', to: 'want', d: { a: 14, t: -18, r: -14 }, how: 'Praise at the end', why: 'He asked the one person who had no reason to flatter him, and you did it anyway.' },
      { c: 'A murderer', t: 'That you were a murderer.', to: 'want', d: { a: 18, t: 4, r: 8 }, how: 'The verdict that you have carried', why: 'You are not wrong. But it is half an answer, and it nearly ended the talk before the only part that could still help somebody.' },
    ] },
    want: { mood: 'still', say: 'Thirty-four years. Chiefs have asked me for cities. You have never asked me for anything at all. So ask.', choices: [
      { c: 'Open the canals', t: 'Let the captives who can dig go home, and open the canals again. Nothing is growing behind us. Not even for you.', to: 'end', d: { a: -4, t: 16, r: 22, w: 18 }, set: { canals: true }, how: 'What you believe, in terms of what he needs', why: 'You asked for thousands of lives, and you gave him a reason that he could use himself. That is persuasion, and you did not give up anything that you believe.' },
      { c: 'The white stone', t: 'To go home. There\'s a white stone at the Seventy Marshes. I promised somebody that I would say a name there.', if: s => s.f.promise, to: 'end', d: { a: -10, t: 24, r: 14, w: 6 }, set: { home: true, kept: true }, how: 'Keep the first promise you made', why: 'You were sixteen, and it was the only thing you had to give. You have carried it past ten battles.' },
      { c: 'To go home', t: 'To go home.', if: s => !s.f.promise, to: 'end', d: { a: -6, t: 16, r: 8, w: 2 }, set: { home: true }, how: 'The simple truth', why: 'You did not dress it up. It is not an ambitious answer, but he believed it.' },
      { c: 'To disagree with him', t: 'To stay. And to tell you when I think that you\'re wrong.', to: 'end', d: { a: 2, t: 18, r: 20, w: 14 }, set: { adviser: true }, how: 'Offer the rare thing', why: 'Everyone offers him agreement. You offered the one thing that he is short of.' },
      { c: 'Gold', t: 'Gold, and land, and a title.', to: 'end', d: { a: 8, t: -6, r: -10, w: -4 }, how: 'Turning it into a bill', why: 'He would have given it to you years ago. He was hoping that you were going to say something else.' },
    ] },
    dead: { mood: 'coldanger', say: 'So I did. ...Guard.', end: 'dead' },
    end: { mood: 'still', say: [[s => s.p.t + s.p.r < 62, 'You are clever. I have a great many clever men. ...Go back to your lists.'], [s => s.f.canals, 'You asked for other people. Hm. ...Make a list of who can dig. Be exact, because Qutuqu will check it. Everyone who is on it goes home.'], [s => s.f.home, 'Then go. Take the good horse. ...I remember that marsh. I ran away from it. I never went back to see who had not. Say the name for me as well.'], [s => s.f.adviser, 'Then sit. Not there. Here. ...And tell me what is wrong with this strap.'], 'You\'ll have it. Everyone does, in the end. ...I thought that you would ask me for something harder.'], end: s => s.p.t + s.p.r < 62 ? 'scraped' : 'won' },
  },
},
]
