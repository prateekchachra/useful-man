// Battles one to five, 1187 to 1215. See story.js for the format.
export const SCENES1 = [
// ------------------------------------------------------------------ 1. DALAN BALJUT
{
  id: 'reeds', lv: 2, trial: true, timed: 26, who: 'nergui', title: 'In the Reeds', place: 'Dalan Baljut, the Seventy Marshes. Around 1187', set: 'reeds',
  intro: ['You are sixteen. You carry water for a young chief called Temujin, and today he lost.', 'You are up to your chest in a marsh. Riders are searching the reeds with spears.', 'The boy beside you cannot stop crying.'],
  start: 'cry',
  nodes: {
    cry: { mood: 'fear', say: 'I can\'t. I can\'t stop. My brother is in the water and he isn\'t getting up. They\'ll hear me. I can\'t stop.', choices: [
      { c: 'Breathe with him', t: '(Take his hand.) With me. In. Now out. Slower than that. Again.', to: 'spear', d: { a: -22, t: 16, r: 8 }, how: 'Lend him your calm', why: 'You did not ask him to stop. You gave his body something to copy. Fear spreads between people, and so does a slow breath.' },
      { c: 'Order him quiet', t: 'Be quiet! Be quiet or we both die!', to: 'louder', d: { a: 18, t: -6 }, how: 'An order he cannot follow', why: 'He had already told you that he could not stop. Now he is frightened of you as well.' },
      { c: 'Cover his mouth', t: '(Clamp your hand over his mouth.)', to: 'louder', d: { a: 22, t: -10 }, how: 'Force', why: 'It might stop the sound for a moment. But a child who cannot breathe fights, and water is loud.' },
      { c: 'Tell him a lie', t: 'Your brother is only resting. He is fine.', to: 'spear', d: { a: -4, t: -12 }, how: 'A lie he can see through', why: 'He saw his brother fall. You told him something he knew was false, at the moment he most needed somebody to trust.' },
      { c: '...', t: '(Say nothing. Listen to the hooves.)', silent: true, to: 'louder', d: { a: 10, t: -4 }, how: 'Leaving him alone with it', why: 'You were frightened too, and you looked away. He felt that.' },
    ] },
    louder: { last: true, mood: 'fear', say: 'Let me go! He\'s right THERE! Nekun! NEKUN!', choices: [
      { c: 'Open your hands', t: '(Show him your empty hands.) I\'m sorry. I\'m scared too. Look at my face. Not at the water. At me.', to: 'spear', d: { a: -28, t: 16, r: 8 }, how: 'Say your own fear first', why: 'He stopped being the only frightened person there. And you gave his eyes somewhere to go.' },
      { c: 'Run', t: '(Leave him. Run for the far bank.)', to: 'dead', d: { a: 50 }, how: 'Leaving', why: 'The riders were watching for reeds that moved.' },
      { c: '...', t: '(Do nothing.)', silent: true, to: 'dead', d: { a: 50 }, how: 'Freezing', why: 'He called his brother\'s name three times. They only needed two.' },
    ] },
    spear: { mood: 'worried', say: 'One of them got off his horse. He\'s putting his spear in the reeds. In, and out. He\'s coming this way. Do we run? Tell me. Do we run?', choices: [
      { c: 'Give him a job', t: 'No. We count. Every time the spear goes in, say the number in your head. Tell me after.', to: 'rope', d: { a: -14, t: 14, r: 12, w: 4 }, how: 'Give fear a job', why: 'A frightened mind needs somewhere to stand. A number is small enough to hold.' },
      { c: 'Show him first', t: 'Under the water, with a reed to breathe. I\'ll go first, so you can see that it works.', to: 'rope', d: { a: -10, t: 18, r: 10, w: 4 }, how: 'Show, then ask', why: 'You did not ask him to do something you had not done. That is the quickest way to be believed.' },
      { c: 'Run', t: 'Yes. Now! Run!', to: 'dead', d: { a: 40 }, how: 'Handing him your panic', why: 'He asked you to be the calm one. You gave him your fear, and he ran with it.' },
      { c: '...', t: '(Say nothing. Hold him still.)', silent: true, to: 'rope', d: { a: 8, t: -2 }, how: 'Holding on', why: 'The spear went in a hand\'s width from his face. He never forgot that you did not answer him.' },
    ] },
    rope: { mood: 'grave', say: 'They\'ve got a rope. They\'re taking everybody who can stand. My brother is still in the water. If we go with them, who stays with him?', choices: [
      { c: 'Promise to remember', t: 'I\'ll remember the place. The third bend, by the white stone. One day I\'ll come back, and I\'ll say his name there.', to: 'end', d: { a: -14, t: 22, r: 14, w: 4 }, set: { promise: true }, how: 'A promise you can keep', why: 'You could not give him his brother. You gave him a place and a name, and somebody else who would carry them.' },
      { c: 'Say it bare', t: 'He is dead, Nergui. We have to go.', to: 'end', d: { a: 10, t: 2, r: 4 }, how: 'The fact, with nothing around it', why: 'It was true and he already knew it. What he asked was who would stay.' },
      { c: 'Lie again', t: 'He\'ll catch up with us later.', to: 'end', d: { a: 4, t: -16, r: -6 }, how: 'A kindness that will not last the night', why: 'He will wait for his brother until dark. Then he will know that you lied, and why.' },
      { c: '...', t: '(Say nothing. Stand with him until he is ready.)', silent: true, to: 'end', d: { a: -6, t: 12 }, how: 'Quiet company', why: 'There was nothing to say, and you did not pretend there was. You stayed next to him.' },
    ] },
    end: { mood: 'grave', say: [[s => s.p.t + s.p.r >= 58, 'Nekun. His name is Nekun. Say it, so I know you\'ve got it. ...All right. I can walk now.'], 'Don\'t hold my hand. I can walk by myself.'], end: s => s.p.t + s.p.r >= 58 ? 'won' : 'scraped' },
    dead: { mood: 'fear', black: true, say: 'RIDER: Here! Two of them, in the reeds!', end: 'dead' },
  },
},
{
  id: 'dalan', lv: 2, who: 'jamukha', title: 'The Blood Brother', place: 'Dalan Baljut, dusk', set: 'dalan',
  intro: ['There are seventy captives, and there are cauldrons on the fires. You understand what the cauldrons are for.', 'The man who won today is Jamukha. He and Temujin once swore to be brothers.', 'He is walking along the rope. He stops in front of you and the boy.'],
  clues: [
    { id: 'belt', label: 'His belt', at: 'belt', text: 'Gold, and older than the rest of his clothes. It was a gift. Temujin wears one just like it.' },
    { id: 'chiefs', label: 'Behind him', at: 'back', text: 'His own chiefs. They are looking at the cauldrons, and then at each other. Not one of them is looking at him.' },
    { id: 'hand', label: 'His hand', at: 'hand', text: 'He keeps touching an old scar on his palm. It is where they cut it to mix their blood.' },
  ],
  read: { q: 'He won today, and he is furious. What is he really angry about?', options: [
    { t: 'He beat his brother, and it did not feel like winning', ok: true, why: 'He is still wearing the gift. Everything he shouts today is aimed at one person, and that person is not here.' },
    { t: 'He hates all of Temujin\'s people', why: 'He has not looked at any of you as if you were somebody. He keeps asking about him.' },
    { t: 'He wants you to tell him where Temujin went', why: 'He has not asked once. The whole steppe knows which gorge it was.' },
  ] },
  start: 'found',
  nodes: {
    found: { mood: 'rage', say: 'Look at them. My brother\'s people! He ran into a gorge like a fox, and I am standing HERE, and still my own chiefs won\'t look at me. Why won\'t they look at me? You. Water boy. Speak, or you go in with the others!', choices: [
      { c: 'Give him the win', t: '(Hands open. Eyes low.) You won today. Nobody here can say that you didn\'t.', to: 'brother', d: { a: -22, t: 6, r: 8 }, how: 'Give him what is already his', why: 'He was shouting to be told that he had won. It was true, it cost you nothing, and he could stop shouting for it.' },
      { c: 'Say what you see', t: 'They are looking at the fires, lord. I think they are wondering who will be next.', needs: 'chiefs', to: 'brother', d: { a: -14, t: 10, r: 18, w: 4 }, how: 'Report what you see, not what he is', why: 'You never called him cruel. You told him what his chiefs were looking at, and he could work out the rest himself.' },
      { c: 'Calm him', t: 'Please, lord. Calm down.', to: 'heated', d: { a: 16, t: -2, r: -4 }, how: 'Telling him to calm down', why: '"Calm down" tells an angry person that their anger is the problem. Now they have to defend that as well.' },
      { c: 'Accuse him', t: 'Because you are boiling people alive!', to: 'heated', d: { a: 26, r: 4 }, how: 'Right, in front of everyone', why: 'It was true. You said it before the very people whose respect he was losing, so he could not afford to hear it.' },
      { c: 'Praise him', t: 'Great Jamukha! Lion of the whole world!', to: 'brother', d: { a: -4, t: -8, r: -8 }, how: 'Praise that is too big', why: 'He knows what you are, and why you said it. Loud praise from a frightened person sounds like fear.' },
    ] },
    heated: { last: true, mood: 'rage', say: 'A boy who carries buckets is going to tell ME what I am?', choices: [
      { c: 'Hand back control', t: 'No, lord. I spoke because I was afraid. You decide what happens here, not me.', to: 'brother', d: { a: -26, t: 6, r: 4 }, how: 'Repair it quickly', why: 'A plain apology, with no "but" in it. Giving back control matters most to somebody who feels he has lost it.' },
      { c: 'Let him finish', t: '(Say nothing. Lower your head. Let him finish.)', to: 'brother', d: { a: -14, t: 3, r: 3 }, how: 'Let it burn out', why: 'Anger needs fuel. A silence that is not sulking gives it none.' },
      { c: 'Dare him', t: 'Do it, then, if you\'re so brave!', to: 'dead', d: { a: 60 }, how: 'A dare', why: 'You left him one way to look strong in front of his chiefs, and it was the cauldron.' },
    ] },
    brother: { mood: 'anger', say: 'We cut our palms together, he and I. We slept under one blanket. Then he left in the night, and he took half my people with him. What would YOU call that?', choices: [
      { c: 'Notice the belt', t: 'You\'re still wearing his belt.', needs: 'belt', to: 'ask', d: { a: -20, t: 20, r: 12 }, how: 'Notice what he kept', why: 'You said six words and no opinion. He told you about the hate. You had seen the other part, and now he knew that somebody had.' },
      { c: 'Name the loss', t: 'I would call it losing a brother.', to: 'ask', d: { a: -16, t: 16, r: 8 }, how: 'Name the hurt under the anger', why: 'Anger is often grief that has nowhere to go. You answered the grief, and the anger had less to do.' },
      { c: 'Defend Temujin', t: 'He must have had his reasons.', to: 'cold', d: { a: 18, t: -8 }, how: 'Defending the person who hurt him', why: 'It may even be fair. But he had just told you he was wounded, and you took the other side.' },
      { c: 'Agree with the hate', t: 'A traitor! A dog! You should hate him!', to: 'ask', d: { a: 6, t: -8, r: -6 }, how: 'Feeding the fire', why: 'He may insult his brother. When you did it, he heard a stranger insult his family.' },
    ] },
    cold: { last: true, mood: 'coldanger', say: 'Reasons. Everyone on this steppe has heard his reasons. I asked what YOU would call it.', choices: [
      { c: 'Go back to him', t: 'I answered for him, and you were telling me about you. It must have been a terrible morning, when you woke up.', to: 'ask', d: { a: -24, t: 14, r: 8 }, how: 'Go back and pick it up', why: 'You had stepped over what he said. You went back for it. Missing something is forgivable if you show that you noticed.' },
      { c: 'Shrink', t: 'I\'m nobody, lord. I don\'t know anything.', to: 'ask', d: { a: -6, r: -6 }, how: 'Making yourself small', why: 'It is safe for one breath. But he is deciding whether you are worth keeping.' },
    ] },
    ask: { mood: 'wary', say: 'Hm. There are two left on this rope. You, and the little one. My captains want it finished. Give me a reason to stop. One that I can say out loud.', choices: [
      { c: 'A story of strength', t: 'Say that you let two go, so the whole steppe would hear it from people who were here. They\'ll hear that you could have. And that you stopped.', to: 'end', d: { a: -10, t: 12, r: 18, w: 12 }, set: { stopped: true }, how: 'Let him stop without losing', why: 'He could not stop because you wanted him to. You gave him a way to stop that looked like power.' },
      { c: 'Your use', t: 'I know every spring from here to the Onon. How deep, and how sweet. Your horses drink before you do.', to: 'end', d: { a: -8, t: 10, r: 14, w: 10 }, how: 'Be specific about your use', why: '"I am useful" is a claim. "Your horses drink" is a reason. You put what you know in terms of what he needs.' },
      { c: 'Offer yourself', t: 'Take me. Let the little one go.', to: 'end', d: { a: -6, t: 14, r: 12, w: 4 }, how: 'Offer what it costs you', why: 'He admired it. It told him what you were worth, but it gave him nothing he could say to his captains.' },
      { c: 'Anything', t: 'Please. I\'ll do anything at all.', to: 'end', d: { t: 2, r: -8 }, how: 'Offering everything', why: 'It sounds generous, but it leaves him to do the thinking. Offer one clear thing.' },
      { c: 'Threaten revenge', t: 'Temujin will come back and kill you for this.', to: 'dead', d: { a: 60 }, how: 'Threatening from a rope', why: 'You had nothing to threaten him with except the name that hurt him most.' },
    ] },
    end: { mood: 'grave', say: [[s => s.p.t + s.p.r >= 52, 'Cut them loose. Go and find him, water boy. Tell him that I still have the belt. ...No. Don\'t tell him that.'], 'Get them out of my sight. I am tired of all of your faces.'], end: s => s.p.t + s.p.r >= 52 ? 'won' : 'scraped' },
    dead: { mood: 'rage', say: 'Put him in with the others.', end: 'dead' },
  },
},
// ------------------------------------------------------------------ 2. KHALAKHALJID SANDS
{
  id: 'kereit', lv: 3, trial: true, timed: 26, who: 'buqa', title: 'The One Who Is Still Breathing', place: 'Khalakhaljid Sands, night. 1203', set: 'dunes',
  intro: ['Sixteen years later. Temujin was betrayed by his oldest ally, and today his army broke on these dunes.', 'You have been sent out with water to find which of the bodies are yours. A sergeant follows you with a spear, for the ones who are not.', 'One of theirs opens his eyes.'],
  start: 'beg',
  nodes: {
    beg: { mood: 'fear', say: 'No. No, please. Please. I can\'t feel my leg. I didn\'t want to come here. They said ride, so I rode. Don\'t. Please don\'t.', choices: [
      { c: 'Put the knife down', t: '(Lay your knife on the sand, where he can see it.) I have water. That\'s all I have in my hands.', to: 'name', d: { a: -26, t: 20, r: 8 }, how: 'Let him see your hands', why: 'He could not hear anything while he was watching the knife. You took away what he was looking at.' },
      { c: 'Kill him', t: '(Kneel on his chest. Do it quickly. This is war.)', to: 'done', d: { a: 10, t: -20, w: 2 }, set: { killedBuqa: true }, how: 'Doing what is expected', why: 'Nobody will ever blame you for it. He had asked you a question, and you answered it before you had listened.' },
      { c: 'Hush him', t: 'Quiet! Do you want him to hear you?', to: 'panic', d: { a: 16, t: -2 }, how: 'Giving him one more fear', why: 'You meant to protect him. What he heard was that somebody worse was coming.' },
      { c: '...', t: '(Stand there and look at him.)', silent: true, to: 'panic', d: { a: 10, t: -6 }, how: 'Standing over somebody', why: 'You did not know what to do. From the ground, it looked as if you were choosing where to put the knife.' },
    ] },
    panic: { last: true, mood: 'fear', say: 'He\'s coming. There\'s a man coming with a spear. Oh God. Oh God. Kill me or help me, do SOMETHING!', choices: [
      { c: 'Ask his name', t: 'Look at me. Not at him. What\'s your name?', to: 'name', d: { a: -26, t: 16, r: 6 }, how: 'One small question', why: 'It is the easiest question in the world, and it made him a person again, to both of you.' },
      { c: 'Walk away', t: '(Walk away. Let the sergeant find him.)', to: 'left', d: { a: 10, t: -20 }, set: { leftBuqa: true }, how: 'Letting it be somebody else', why: 'You did not hurt him. You also knew exactly what would happen when you stopped looking.' },
      { c: '...', t: '(Do nothing.)', silent: true, to: 'dead', d: { a: 50 }, how: 'Freezing', why: 'The sergeant found you standing over a living enemy with a knife in your belt. He asked whose side you were on, and you had no answer ready.' },
    ] },
    name: { mood: 'worried', say: 'Buqa. I\'m Buqa. My mother keeps goats by the Tuul. There\'s nobody else, it\'s only her. ...He\'s nearly here. What are you going to tell him?', choices: [
      { c: 'That he is ours', t: 'That you\'re one of ours. Put that cross inside your coat, and don\'t say a word.', to: 'serge', d: { a: -8, t: 18, r: 4, s: 12 }, how: 'A lie, to save a life', why: 'If it is found out, there will be two of you on the sand. You weighed that, and you said it. Know what a lie costs before you spend it.' },
      { c: 'Tell him the price', t: 'That you know where your camp is. It keeps you alive tonight. It might kill your friends tomorrow. You should know that before you nod.', to: 'serge', d: { a: 4, t: 6, r: 16, w: 6 }, how: 'Say what it will cost', why: 'You could have let him find out later. You told him the price while he could still refuse to pay it.' },
      { c: 'The truth', t: 'The truth. You\'re hurt, and I\'m taking you in.', to: 'serge', d: { a: -8, t: 14, r: 12 }, how: 'Stand next to him', why: 'It is not a clever plan. But he will not be alone when the man with the spear arrives.' },
      { c: '...', t: '(Say nothing. You don\'t know.)', silent: true, to: 'serge', d: { a: 8, t: -6 }, how: 'No answer', why: 'Even "I don\'t know yet" would have been something to hold on to.' },
    ] },
    serge: { mood: 'fear', say: 'SERGEANT: Water boy. That one is breathing. Is he ours?', choices: [
      { c: 'He is now', t: 'He is now. We lost half our riders today, and this one can ride. He\'ll owe you his life. Do you want the horse to go home empty?', to: 'end', d: { a: -10, t: 14, r: 14, w: 12 }, set: { sparedBuqa: true }, how: 'Turn mercy into a need', why: 'The sergeant had no room left for pity tonight. He did have room for a rider. You asked in the only language he had left.' },
      { c: 'Make him look', t: 'I gave him water. If you want him dead, do it while he\'s looking at you.', to: 'end', d: { a: 10, t: 14, r: 12, s: 6 }, set: { sparedBuqa: true }, how: 'Take away the distance', why: 'It is harder to kill a face than a shape. It worked. With another sergeant, it might have been your last sentence.' },
      { c: 'Appeal to his heart', t: 'He\'s only a boy! Have a heart!', to: 'end', d: { a: 12, t: 6, r: -6 }, how: 'Asking for a feeling he has put away', why: 'He put it away this morning so that he could do this job. You asked him to take it out again in front of his men.' },
      { c: 'Step aside', t: 'Do what you like.', to: 'left', d: { a: 10, t: -24, r: -10 }, set: { leftBuqa: true }, how: 'Stepping aside', why: 'He had told you his name by then.' },
      { c: '...', t: '(Say nothing.)', silent: true, to: 'left', d: { a: 10, t: -20 }, set: { leftBuqa: true }, how: 'Silence is an answer', why: 'The sergeant asked you a question. He took your silence for the answer, and so did Buqa.' },
    ] },
    end: { mood: 'worried', say: [[s => s.f.sparedBuqa && s.p.t + s.p.r >= 58, 'Why did you do that? I wouldn\'t have done it for you. I wouldn\'t. ...I will now.'], [s => s.f.sparedBuqa, 'He\'s gone. He\'s really gone. Don\'t let go of my arm.'], 'SERGEANT: Hearts are for people who won. Put him on the cart. If he dies on the way, that is your heart, and not mine.'], end: s => s.f.sparedBuqa && s.p.t + s.p.r >= 58 ? 'won' : 'scraped' },
    done: { mood: 'still', black: true, say: 'SERGEANT: Good. That\'s one. There are a lot more. Keep going.', end: 'scraped' },
    left: { mood: 'still', black: true, say: 'SERGEANT: Not ours. ...Don\'t look back, boy. It doesn\'t help.', end: 'scraped' },
    dead: { mood: 'fear', black: true, say: 'SERGEANT: No answer? Then you\'re not ours either.', end: 'dead' },
  },
},
{
  id: 'sands', lv: 3, who: 'temujin', title: 'Three Empty Saddles', place: 'Khalakhaljid Sands, first light', set: 'sands',
  intro: ['He has made everyone stand in lines so that he can count who is left.', 'One day the whole world will know him as Genghis Khan. This morning he is a chief who lost.', 'He calls you over. You carried the water, so you saw the faces.'],
  clues: [
    { id: 'row', label: 'Behind him', at: 'back', text: 'He has counted the same row three times. He keeps stopping at the same gap.' },
    { id: 'saddles', label: 'The saddles', at: 'side', text: 'Three saddles with nobody to sit in them. He will not let anybody move them.' },
    { id: 'reins', label: 'His hand', at: 'hand', text: 'He has the reins wrapped so tightly around his fist that the fingers are white.' },
  ],
  read: { q: 'He is cold and sharp with everyone. What is behind it?', options: [
    { t: 'He is terrified for his son, and thinks he may not show it', ok: true, why: 'One of the saddles belongs to Ogedei. He is seventeen. Coldness is what fear looks like in a man everybody is watching.' },
    { t: 'He blames his men for losing', why: 'He has thanked each one of them as he counted. It is himself he will not look at.' },
    { t: 'He is planning his revenge', why: 'He has not mentioned the enemy at all. He keeps looking at the road.' },
  ] },
  start: 'count',
  nodes: {
    count: { mood: 'coldanger', say: 'You went down the whole line last night. Everyone here tells me that it was not so bad. So I am asking the water boy. Who is missing?', choices: [
      { c: 'What you know', t: 'I don\'t have all of it yet. Of the ones close to you, three haven\'t come in. Boorchu. Boroqul. And your son.', to: 'wait', d: { a: -12, t: 18, r: 20, w: 6 }, how: 'Say what you know, and where it stops', why: 'You did not soften it, and you did not add to it. He had been given comfort all morning. He needed a floor to stand on.' },
      { c: 'Take the counting', t: 'You\'ve counted that row three times. Let me count. You watch the road.', needs: 'row', to: 'wait', d: { a: -20, t: 20, r: 12, w: 6 }, how: 'Take the weight, not the authority', why: 'You saw what he was really doing, and you made room for it without saying so in front of his men.' },
      { c: 'Reassure him', t: 'It isn\'t so many, lord. It will be all right.', to: 'sharp', d: { a: 16, t: -14, r: -6 }, how: 'Comfort in place of an answer', why: 'He had just told you that everyone was doing this. You did it as well.' },
      { c: 'Call it a disaster', t: 'It was a disaster, lord.', to: 'sharp', d: { a: 14, r: 2 }, how: 'A verdict in place of a fact', why: 'He asked who. You told him what to feel about it.' },
    ] },
    sharp: { last: true, mood: 'coldanger', say: 'I have a hundred men who can tell me how I should feel. I asked you for names.', choices: [
      { c: 'Give the names', t: 'Boorchu. Boroqul. Ogedei. I\'ll have the rest for you by sunrise.', to: 'wait', d: { a: -22, t: 14, r: 16, w: 4 }, how: 'Answer the question that was asked', why: 'Three names, and a time when he will have more. In a crisis that is worth more than any speech.' },
      { c: 'Explain yourself', t: 'I only meant to help, lord.', to: 'wait', d: { a: 6, t: -4, r: -8 }, how: 'Making it about your intentions', why: 'He had to stop and look after your feelings, and he had none to spare.' },
      { c: 'Blame him', t: 'You led them here!', to: 'dead', d: { a: 60 }, how: 'Saying what he is already saying to himself', why: 'He had been thinking it since midnight. When you said it aloud in front of his army, he could not leave it there.' },
    ] },
    wait: { mood: 'worried', say: 'If Ogedei is dead, then the other two are dead beside him. They would never have left each other. ...Talk to me, water boy. Not about the battle.', choices: [
      { c: 'Share a little', t: 'I lost somebody at the Seventy Marshes. I still look for him when I count.', to: 'horse', d: { a: -12, t: 20, r: 10 }, how: 'Share a little, and then stop', why: 'You let him know that he was not the only one. Then you stopped, so it did not become about you.' },
      { c: 'Watch the road', t: '(Say nothing. Stand beside him and watch the road.)', to: 'horse', d: { a: -12, t: 16, r: 6 }, how: 'Look where he is looking', why: 'Sometimes "talk to me" means "stay here". You heard which one it was.' },
      { c: 'Promise', t: 'He\'ll live. I\'m sure of it.', to: 'horse', d: { a: 8, t: -14, r: -6 }, how: 'A promise you do not own', why: 'You cannot know it, and he knows that you cannot. It comforts the person who says it.' },
      { c: 'Warn him', t: 'The men are watching. Don\'t let them see you like this.', to: 'horse', d: { a: 16, t: -10, r: 2 }, how: 'Policing a feeling', why: 'He knew. He was holding himself up with both hands, and you added a weight.' },
    ] },
    horse: { mood: 'fear', say: 'A horse. There are two on it. Boroqul has blood all down his mouth, he... it isn\'t his. He has been sucking the wound clean all night long. My son is grey. He\'s GREY. What do I do?', choices: [
      { c: 'One thing to do', t: 'Hold his hand, and talk to him. He knows your voice. I\'ll bring fire and an iron for the wound.', to: 'cup', d: { a: -18, t: 18, r: 14, w: 12 }, how: 'Give a frightened person one thing to do', why: 'He commands an army, and he had no idea what to do with his hands. You gave him the one job that nobody else could do.' },
      { c: 'Run for help', t: 'I don\'t know. I know who does. Stay with him, and I\'ll run.', to: 'cup', d: { a: -10, t: 14, r: 12, w: 8 }, how: 'Not knowing, usefully', why: 'You did not pretend. You said what you would do instead, and then you were already doing it.' },
      { c: 'Leave it to heaven', t: 'Nothing, lord. It\'s up to heaven now.', to: 'cup', d: { a: 12, t: -4, r: -8 }, how: 'Taking his hands away', why: 'It may be true. But someone who can do nothing feels all of it.' },
      { c: 'Call for revenge', t: 'Ride after them! Kill them all for this!', to: 'cup', d: { a: 10, t: -6, r: -10 }, how: 'Turning fear into orders', why: 'Anger would have been easier for him than fear. It would also have taken him away from his son.' },
    ] },
    cup: { mood: 'grave', say: 'He\'ll live. ...Nineteen chiefs, out of all of them. Nineteen, and a hole full of muddy water. I am going to drink it with them and swear to share the bitter with the sweet. You\'re the one holding the cup. What do YOU want?', choices: [
      { c: 'To drink last', t: 'To drink last. After I\'ve seen that everybody had some.', to: 'end', d: { a: -8, t: 16, r: 20, w: 16 }, set: { baljuna: true }, how: 'Show who you are in something small', why: 'You could have told him that you were loyal. You answered with what you would do, and he could see it.' },
      { c: 'Not to be afraid', t: 'Never to be as frightened as I was last night.', to: 'end', d: { a: -6, t: 18, r: 8, w: 6 }, how: 'The honest answer', why: 'It was not a noble answer, but he had just had the same night. He knew that it was true.' },
      { c: 'To be a chief', t: 'To be a chief, lord.', to: 'end', d: { a: 8, t: -4, r: -8 }, how: 'Asking for the prize', why: 'There may have been a day for it. It was not the day that he had nineteen left.' },
      { c: 'Nothing', t: 'Nothing at all, lord.', to: 'end', d: { t: -10, r: -4 }, how: 'The answer nobody believes', why: 'Everybody wants something. If you say "nothing", he has to wonder what you are hiding.' },
    ] },
    end: { mood: 'grave', say: [[s => s.p.t + s.p.r >= 74, 'Then drink. You were here. One day ten thousand men will say that they drank this water with me. I will know who did.'], 'Fill the skins. We leave before the sun is on us.'], end: s => s.p.t + s.p.r >= 74 ? 'won' : 'scraped' },
    dead: { mood: 'coldanger', say: 'Take him away from my son.', end: 'dead' },
  },
},
// ------------------------------------------------------------------ 3. CHAKIRMAUT
{
  id: 'cliff', lv: 4, trial: true, timed: 28, who: 'qutu', title: 'At the Foot of the Cliff', place: 'Mount Naqu, Chakirmaut, before dawn. 1204', set: 'cliff',
  intro: ['One year later the last great rival on the steppe, the Naiman, was surrounded on this mountain.', 'In the night they tried to climb down it in the dark. They fell on top of one another.', 'You have been sent to count them. One of them is looking at you.'],
  start: 'knife',
  nodes: {
    knife: { mood: 'fear', say: 'You. Are you Naiman? ...No. Mongol. Good. That\'s quicker. I can\'t feel anything below my chest. You\'ve got a knife. Please.', choices: [
      { c: 'Kneel and stay', t: '(Kneel where he can see your face.) I\'m here. I\'m not going anywhere.', to: 'talk', d: { a: -20, t: 18, r: 8 }, how: 'Stay before you decide', why: 'He asked for the end because he thought the only other thing was to lie there alone. You changed that first.' },
      { c: 'Say he will live', t: 'You\'ll be all right. The healers are coming.', to: 'hurt', d: { a: 14, t: -14 }, how: 'False hope', why: 'You said it to make it bearable, for you. He is the one who has to lie there and know.' },
      { c: 'Do it', t: '(Do it quickly, as he asked.)', to: 'done', d: { a: -10, t: 4 }, set: { eased: true }, how: 'Doing what he asked', why: 'Some people would call it mercy, and some would not. You did not ask his name. You will wish that you had.' },
      { c: '...', t: '(Stand there with the lamp.)', silent: true, to: 'hurt', d: { a: 8, t: -4 }, how: 'A light, and nobody behind it', why: 'From where he was lying, he could not see your face at all.' },
    ] },
    hurt: { last: true, mood: 'coldanger', say: 'Don\'t do that. I\'ve told that same lie to dying men. I know what it sounds like.', choices: [
      { c: 'Take it back', t: 'You\'re right. You are dying, and I\'m sorry. What do you need?', to: 'talk', d: { a: -24, t: 18, r: 14 }, how: 'The truth, with a hand held out', why: 'You said the word that everybody avoids, and then you did not leave. That is the difference between honest and cruel.' },
      { c: 'Go on counting', t: '(Stand up. There are hundreds of them. Go on counting.)', to: 'left', d: { a: 10, t: -20 }, set: { leftQutu: true }, how: 'Going back to the numbers', why: 'There were hundreds, and you could not have stayed with them all. You could have stayed with one.' },
      { c: 'Search him', t: '(Go through his coat for silver while he talks.)', to: 'dead', d: { a: 60 }, how: 'Treating him as already dead', why: 'His legs were finished. His right hand was not, and he had a knife under him too.' },
      { c: '...', t: '(Look away.)', silent: true, to: 'left', d: { a: 8, t: -16 }, set: { leftQutu: true }, how: 'Looking away', why: 'He saw you do it.' },
    ] },
    talk: { mood: 'tired', say: 'Qutu. That\'s me. I\'ve got a little girl. She thinks that I\'ve gone to mend a saddle. ...Is it light yet?', choices: [
      { c: 'Ask about her', t: 'Nearly. Tell me about her.', to: 'proper', d: { a: -16, t: 20, r: 8 }, how: 'Follow him to where he wants to be', why: 'He did not want to be at the bottom of a cliff. For a moment you let him be at home.' },
      { c: 'A last message', t: 'Nearly. What would you like her to be told?', to: 'proper', d: { a: -12, t: 16, r: 14 }, how: 'Give him one last thing to do', why: 'He could not move, but he could still be her father. You found the part of him that was not broken.' },
      { c: 'Ask for his khan', t: 'Where is your khan hiding? Tell me that first.', to: 'proper', d: { a: 16, t: -14, r: -6, w: 4 }, how: 'Using the moment', why: 'He had just given you his daughter. You asked him for something to sell.' },
      { c: '...', t: '(Take his hand. Say nothing.)', silent: true, to: 'proper', d: { a: -10, t: 14 }, how: 'A hand', why: 'He could still feel that. It was enough of an answer.' },
    ] },
    proper: { mood: 'grave', say: 'It\'s starting to hurt now. That\'s the bad part, isn\'t it? You\'ve still got the knife. I\'m asking you properly this time.', choices: [
      { c: 'Do as he asks', t: '(Put your forehead against his. Do as he asks.)', to: 'end', d: { a: -10, t: 16, r: 12 }, set: { eased: true, stayed: true }, how: 'What he asked for', why: 'No lesson makes this one easy. You listened first, so it was his choice, and not your hurry.' },
      { c: 'Stay with him', t: 'I can\'t. I\'m sorry. But I won\'t leave. We\'ll wait for the light together.', to: 'end', d: { a: -8, t: 18, r: 12 }, set: { stayed: true }, how: 'Your limit, and what is left', why: 'You were honest about what you could not do, and then you gave him everything on this side of it.' },
      { c: 'Tell him it is wrong', t: 'It would be wrong. You know it would.', to: 'end', d: { a: 14, t: -10, r: -6 }, how: 'A rule at the wrong moment', why: 'You may believe it, and you may be right. He did not need to be corrected. He needed someone to stay.' },
      { c: '...', t: '(Say nothing. You don\'t know what is right.)', silent: true, to: 'end', d: { a: 4, t: 2 }, how: 'Not knowing', why: 'Nobody would. You could still have told him that you did not know.' },
    ] },
    end: { mood: 'soft', say: [[s => s.f.stayed && s.p.t + s.p.r >= 54, 'There it is. Look. It\'s getting light. ...She has a red coat. You\'ll know her by that.'], 'Go on, then. Go and do your counting.'], end: s => s.f.stayed && s.p.t + s.p.r >= 54 ? 'won' : 'scraped' },
    done: { mood: 'still', black: true, say: 'SERGEANT: How many is that? ...Water man. I asked how many.', end: 'scraped' },
    left: { mood: 'still', black: true, say: 'QUTU: Is it light yet? ...Is anybody there?', end: 'scraped' },
    dead: { mood: 'coldanger', say: 'Come closer. That\'s it. ...I wasn\'t going to go alone.', end: 'dead' },
  },
},
{
  id: 'seal', lv: 4, who: 'tatatunga', title: 'The Man with the Seal', place: 'The Naiman camp, morning', set: 'seal',
  intro: ['The Naiman are finished. Their khan is dead, and Temujin is about to rule every tribe on the steppe.', 'A clerk was caught in the wreck of the camp, holding on to something small. He will not open his hand.', 'The guards are losing patience. You are the one they send in before they stop asking.'],
  clues: [
    { id: 'seal', label: 'His sleeve', at: 'belt', text: 'A gold seal, pushed up inside it. Two men could take it from him. He knows that too.' },
    { id: 'ink', label: 'His hands', at: 'hand', text: 'Black in every crack. It is ink, forty years of it. You have never seen anybody with hands like that.' },
    { id: 'look', label: 'His eyes', at: 'face', text: 'He is watching the dead being carried down from the hill. He is looking for one face.' },
  ],
  read: { q: 'He would rather lose the hand than open it. Why?', options: [
    { t: 'He was trusted with it, and that trust is all he has left', ok: true, why: 'His king, his camp and his work are gone. He still has the job, for as long as his hand is closed.' },
    { t: 'He wants to sell it', why: 'He was caught because he stayed. A thief would have been a day away by now.' },
    { t: 'He is too frightened to move', why: 'His hand is the only part of him that is not shaking.' },
  ] },
  start: 'hand',
  nodes: {
    hand: { mood: 'coldanger', say: 'Cut it off, if that is what you came for. My khan told me to keep this until I could give it back to him. I have not seen my khan. So I am still at work.', choices: [
      { c: 'Take back the demand', t: 'Then I won\'t ask you for it. What is it for?', to: 'use', d: { a: -20, t: 12, r: 14, w: 2 }, how: 'Take the demand off the table', why: 'Everybody had pulled at the hand. You let go of it. Now he could talk, because he was no longer guarding anything from you.' },
      { c: 'See his work', t: 'That\'s forty years of ink. I\'ve never met anyone who can write.', needs: 'ink', to: 'use', d: { a: -18, t: 18, r: 14 }, how: 'See what he is, not what he has', why: 'They were all looking at the gold. You looked at the person holding it, and at the thing he was proud of.' },
      { c: 'Tell him it is over', t: 'Your khan is dead. Hand it over.', to: 'grip', d: { a: 20, t: -10, r: -4 }, how: 'Hitting him with the news', why: 'He was still looking for him among the bodies. You told him that his work was over and his king was dead in one breath.' },
      { c: 'Share the danger', t: 'Give it to me, or they\'ll kill us both.', to: 'use', d: { a: 10, t: -2, r: -6 }, how: 'Your danger, on his shoulders', why: 'It was true. But he had already decided to die for it, so there was nothing there to frighten him with.' },
    ] },
    grip: { last: true, mood: 'grave', say: 'Then I am holding it for a dead man. It weighs the same.', choices: [
      { c: 'Tell him how', t: 'I said that badly. I saw him on the hill. His men had covered his face with a coat. Somebody loved him.', to: 'use', d: { a: -26, t: 20, r: 10 }, how: 'Give the news again, properly', why: 'The first time, it was a fact to push him with. This time it was something he could keep.' },
      { c: 'Give him time', t: 'Then I\'ll wait. Take as long as you like.', to: 'use', d: { a: -12, t: 8, r: 6 }, how: 'Time', why: 'A person who has just lost everything cannot be hurried. You were the first one today who did not try.' },
      { c: 'Pull his fingers', t: '(Take hold of his fingers and pull.)', to: 'dead', d: { a: 60 }, how: 'Force', why: 'He shouted, and the guards came in to end it. They did not stop to ask which of you was the prisoner.' },
    ] },
    use: { mood: 'wary', say: 'It means that a word is the king\'s word, even when the king is not in the room. Grain goes out. Silver comes in. A stranger who lives a month away believes it. Do your people have that?', choices: [
      { c: 'Admit the gap', t: 'No. We have good memories, and we have shouting.', to: 'serve', d: { a: -10, t: 14, r: 14 }, how: 'Admit the gap lightly', why: 'You did not defend your side, and you did not grovel. It is easy to teach somebody who can laugh at what they lack.' },
      { c: 'The boy\'s brother', t: 'When I was sixteen I promised a boy that I\'d remember where his brother lay. I\'m starting to forget the place. Could you have kept that for me?', if: s => s.f.promise, to: 'serve', d: { a: -16, t: 24, r: 16, w: 4 }, how: 'Show him why it matters to you', why: 'He had only ever been asked what writing could do for kings. You asked if it could hold one dead child.' },
      { c: 'Boast', t: 'We don\'t need it. We won.', to: 'serve', d: { a: 14, t: -8, r: -12 }, how: 'Winning instead of learning', why: 'He knows who won. You were offered the most useful thing in that whole camp, and you stepped over it.' },
      { c: 'Doubt it', t: 'It sounds like a very good way to cheat people.', to: 'serve', d: { a: 2, t: 2, r: 10 }, how: 'An honest doubt', why: 'It was a little rude, and it was a real question. He has spent his life stopping exactly that, and he respected it.' },
    ] },
    serve: { mood: 'grave', say: 'Your Temujin asked me the same thing. Then he asked if I would teach his sons to read. I served the man he killed. If I say yes, what does that make me?', choices: [
      { c: 'Someone who keeps', t: 'Someone who keeps what he\'s given. You kept it for him. You\'d keep it for us in the same way.', to: 'you', d: { a: -12, t: 18, r: 18, w: 8 }, how: 'Loyalty is a habit, not a side', why: 'He was afraid that he would be betraying himself. You showed him that the best part of him could come along.' },
      { c: 'Both halves', t: 'To some people, a traitor. And the reason that something of theirs is left.', to: 'you', d: { a: -4, t: 14, r: 18, w: 6 }, how: 'Give him both halves', why: 'He would not have believed the good half alone. You said the hard part, so he could trust the rest.' },
      { c: 'Alive', t: 'Alive.', to: 'you', d: { a: -4, t: 4, r: 8 }, how: 'One word', why: 'It is a fair answer, and it is a survivor\'s answer. He had been asking about something larger.' },
      { c: 'Call him lucky', t: 'Lucky. Take it, and stop thinking.', to: 'you', d: { a: 12, t: -8, r: -8 }, how: 'Rushing past the question', why: 'He showed you the thing he was most ashamed of, and you told him to be quick about it.' },
    ] },
    you: { mood: 'still', say: 'And you? You carry water. Why do you look at the ink like that?', choices: [
      { c: 'To keep the names', t: 'Because I count the dead, and I can\'t keep their names. Teach me.', to: 'end', d: { a: -8, t: 18, r: 20, w: 18 }, set: { names: true }, how: 'Say the real reason', why: 'It is hard to refuse someone who tells you exactly what they need, and why. You had never said it aloud before.' },
      { c: 'To be safe', t: 'Because people who write don\'t get sent to the front.', to: 'end', d: { t: 10, r: 4, w: 8 }, how: 'Honest, and a little small', why: 'He liked that you said it. It is still a reason that is only about you.' },
      { c: 'For the money', t: 'There must be a lot of money in it.', to: 'end', d: { t: -6, r: -10, w: 4 }, how: 'The wrong thing to admire', why: 'He had just nearly died for something that he could have sold.' },
      { c: 'Pretend not to care', t: 'I wasn\'t looking at anything.', to: 'end', d: { t: -12, r: -4 }, how: 'Hiding what you want', why: 'He had seen you look. You turned down the offer before he could make it.' },
    ] },
    end: { mood: 'soft', say: [[s => s.p.t + s.p.r >= 72, 'Give me your hand. No, the other one. This first stroke is called a tooth. It looks like one. Now make it a hundred times. ...And then we will write down that boy, and everybody else.'], 'You hold a pen the way you hold a bucket. Come back tomorrow. We will see if you can be taught.'], end: s => s.p.t + s.p.r >= 72 ? 'won' : 'scraped' },
    dead: { mood: 'grave', black: true, say: 'GUARD: That\'s enough. Take the hand. Take both of them.', end: 'dead' },
  },
},
// ------------------------------------------------------------------ 4. YEHULING
{
  id: 'envoy', lv: 7, who: 'mingan', title: 'The Envoy Who Stayed', place: 'Wild Fox Ridge, on the road to China. 1211', set: 'ridge',
  intro: ['He is Genghis Khan now, and you can write. Between his army and the great cities of the Jin there is one mountain pass, and a very large army standing in it.', 'The enemy has sent an officer, under a flag, to deliver an insult.', 'You are the clerk who has to write it down. He is sweating, and it is a cold morning.'],
  clues: [
    { id: 'plaque', label: 'His belt', at: 'belt', text: 'The badge of a Jin officer. He has rubbed it with his thumb so often that the gold has gone.' },
    { id: 'escort', label: 'Behind him', at: 'back', text: 'His escort is waiting far up the hill. He told them to stand where they could not hear.' },
    { id: 'letter', label: 'The letter', at: 'hand', text: 'The insult he was sent to read out. It is still folded. He is saying it from memory, and very fast.' },
  ],
  read: { q: 'He is shouting an insult that he doesn\'t seem to believe. What is happening?', options: [
    { t: 'He has already decided to change sides, and he is ashamed of it', ok: true, why: 'He left his witnesses up the hill. He is doing his duty loudly, one last time, so that he can say he did it.' },
    { t: 'He is trying to start a fight', why: 'He keeps looking at the pen, and not at the guards. He wants something written down.' },
    { t: 'He is afraid of being killed', why: 'Envoys are safe here, and he knows that. He is safer in this tent than he will be at home tonight.' },
  ] },
  start: 'letter',
  nodes: {
    letter: { mood: 'coldanger', say: 'I am sent to ask why a herdsman has climbed over the Emperor\'s wall! There. I have said it. Write that I said it. Write that I said it LOUDLY!', choices: [
      { c: 'Let it be done', t: 'I\'ve written it. Nobody can ever say that you didn\'t deliver it.', to: 'coat', d: { a: -20, t: 14, r: 14, w: 2 }, how: 'Let him finish his duty', why: 'He had to be done with being their officer before he could be anything else. You gave him the receipt.' },
      { c: 'He can speak freely', t: 'It\'s written. And your men are too far away to hear anything more.', needs: 'escort', to: 'coat', d: { a: -18, t: 20, r: 12 }, how: 'Show him the door, and don\'t push', why: 'You let him know that you had seen, and that it was safe. You did not say the word. That was for him to say.' },
      { c: 'Guess out loud', t: 'You\'ve come to change sides, haven\'t you?', to: 'bristle', d: { a: 24, t: -4 }, how: 'Saying it before he does', why: 'You were right. But it was the hardest sentence of his life, and you said it for him as if it were gossip.' },
      { c: 'Be outraged', t: 'The Khan will have your head for that!', to: 'bristle', d: { a: 16, t: -8 }, how: 'Taking the bait', why: 'The insult was never the message. You fought the paper, and missed the person holding it.' },
    ] },
    bristle: { last: true, mood: 'rage', say: 'I am an officer of the Jin! My father is buried behind that wall! Who are YOU to say a thing like that to me?', choices: [
      { c: 'Strike it out', t: 'Nobody. I used to carry water. I heard more than you said, and I\'m striking it out.', to: 'coat', d: { a: -26, t: 16, r: 10 }, how: 'Un-say it', why: 'He needed it not to have been said. You could not do that, but you could cross it out while he watched.' },
      { c: 'Put down the pen', t: '(Put down your pen. Wait.)', to: 'coat', d: { a: -14, t: 6, r: 6 }, how: 'Stop the record', why: 'As long as you were writing, he was performing. When you stopped, he could too.' },
      { c: 'Mention the escort', t: 'Your escort will hear you shouting.', to: 'dead', d: { a: 60 }, how: 'True, and it sounded like a threat', why: 'You had just shown him that you could destroy him with one word to the men on the hill. So he made sure that you could not.' },
    ] },
    coat: { mood: 'worried', say: 'I am not even one of them. I\'m Khitan. They took my grandfather\'s country, and they gave him a uniform. I have worn it for thirty years. If I take it off now, what have I been?', choices: [
      { c: 'Honour the years', t: 'A man who kept his word, for as long as there was somebody there to keep it to.', to: 'price', d: { a: -14, t: 18, r: 16, w: 4 }, how: 'Give the past its dignity', why: 'Nobody can walk away from thirty years if you tell him they were worthless. You let him take them with him.' },
      { c: 'Ask what changed', t: 'What did they do, for you to be standing here?', to: 'price', d: { a: -10, t: 14, r: 12 }, how: 'Ask for the last straw', why: 'He has gone over it alone for a year. Saying it to someone made it a reason, and no longer only a shame.' },
      { c: 'Mock it', t: 'A fool for thirty years. And from today, free.', to: 'price', d: { a: 16, t: -10, r: -4 }, how: 'Half a kindness', why: 'You meant the second half. He only heard the first.' },
      { c: 'Offer him gold', t: 'You\'ll be rich with us.', to: 'price', d: { a: 10, t: -12, r: -12 }, how: 'Bribing a conscience', why: 'He asked if he was still an honourable man. You told him what he would be paid.' },
    ] },
    price: { mood: 'grave', say: 'The pass at Badger\'s Mouth. I know how they are standing. I know where there are no horses. If I tell you, then men who taught me to ride will die of it. How many?', choices: [
      { c: 'Tell him the truth', t: 'A great many. I won\'t tell you anything else. People say that fewer die in a short battle than in a long one. I don\'t know if that\'s true.', to: 'horns', d: { a: -6, t: 22, r: 20, w: 8 }, how: 'Refuse the comfortable lie', why: 'He would have found out by tonight. You let him choose with his eyes open, and so the choice was his.' },
      { c: 'Name some names', t: 'Name the ones who would put down their arms. I\'ll write them first, and I\'ll carry the page to the Khan myself.', to: 'horns', d: { a: -12, t: 16, r: 18, w: 14 }, set: { page: true }, how: 'Give him something he can do about it', why: 'You could not make it clean. You found the one part of it that he could change, and you put your own name to it.' },
      { c: 'Promise mercy', t: 'None. We\'ll be merciful.', to: 'horns', d: { a: 4, t: -18, r: -12, s: 8 }, how: 'A promise that was not yours to make', why: 'He has seen what the army left behind on the road. Now he knows that you will lie when it is convenient.' },
      { c: 'Wave it away', t: 'That isn\'t your problem any more.', to: 'horns', d: { a: 14, t: -10, r: -8 }, how: 'Waving it away', why: 'It is the only thing he is thinking about. You told him to stop, as if he had not been trying.' },
    ] },
    horns: { mood: 'fear', say: 'They\'re sounding the horns on the ridge. If I ride back up there now, nobody will ever know that I thought about it. Say one thing to me, clerk. Only one.', choices: [
      { c: 'Leave it with him', t: 'Whichever it is, do it with your own hand. I\'ll wait here.', to: 'end', d: { a: -12, t: 16, r: 18, w: 10 }, how: 'Leave the choice with him', why: 'If you had pushed him, he could have blamed you for it for the rest of his life. People stand by what they chose themselves.' },
      { c: 'Stay', t: 'Stay.', to: 'end', d: { a: -6, t: 12, r: 8, w: 6 }, how: 'One word', why: 'It was warm, and it was short. It was also your wish, and not quite an answer to his.' },
      { c: 'Close the door', t: 'It\'s too late to go back.', to: 'end', d: { a: 8, t: -4, r: -4, w: 4 }, how: 'Shutting the door for him', why: 'It might have been true. But he came with you like a prisoner, and not like a man who had decided.' },
      { c: 'Use the paper', t: 'If you go back, I\'ll have to write down that you were here.', to: 'dead', d: { a: 60 }, how: 'Blackmail', why: 'Until then he had been choosing. You turned the last clear moment he had into a trap.' },
    ] },
    end: { mood: 'grave', say: [[s => s.p.t + s.p.r >= 74, 'Give me the pen. ...Here. This is where the line is thin. And these are the names. You said that you would carry them.'], 'I will talk to your Khan, and to nobody else. Move out of my way.'], end: s => s.p.t + s.p.r >= 74 ? 'won' : 'scraped' },
    dead: { mood: 'rage', say: 'A spy! He tried to buy an officer of the Jin! You all heard him!', end: 'dead' },
  },
},
{
  id: 'bones', lv: 7, trial: true, timed: 26, who: 'shun', title: 'The Dead Man Who Blinked', place: 'Badger\'s Mouth, after the battle', set: 'bones',
  intro: ['The pass broke. Chroniclers say that the dead lay along the road for a hundred li, which is about fifty kilometres.', 'You are walking beside the cart that collects them, counting. The order is that nobody is to be found alive.', 'One of the dead men blinks.'],
  start: 'blink',
  nodes: {
    blink: { mood: 'fear', say: 'Don\'t say anything. Please. Don\'t look at me. Look over there. They walk past if nobody looks.', choices: [
      { c: 'Look away', t: '(Look away. Go on pulling arrows.) Don\'t move. How long have you been under there?', to: 'deal', d: { a: -24, t: 20, r: 8 }, how: 'Do what he asked, first', why: 'He had worked out how to stay alive, and he told you. You trusted that he knew more about it than you did.' },
      { c: 'Call it out', t: 'Here! There\'s a live one here!', to: 'done', d: { a: 10, t: -30, w: 4 }, set: { calledShun: true }, how: 'Doing your job', why: 'It was the order. Nobody will ever ask you about it. That is a different thing from it being all right.' },
      { c: 'Tell him to run', t: 'Get up! Quick! Run!', to: 'panic', d: { a: 18, t: 2 }, how: 'Your courage, his legs', why: 'He had been lying still for nine hours. There was open ground on every side, and he was the one who would have had to cross it.' },
      { c: '...', t: '(Stare at him.)', silent: true, to: 'panic', d: { a: 12, t: -4 }, how: 'The one thing he asked you not to do', why: 'You were surprised. So was the guard who saw your face.' },
    ] },
    panic: { last: true, mood: 'fear', say: 'They\'re looking. Your face, it\'s your FACE, you\'re looking straight at me!', choices: [
      { c: 'Sit down and eat', t: '(Sit down on the cart with your back to him. Take out some bread. Eat.)', to: 'deal', d: { a: -28, t: 18, r: 14 }, how: 'Let your body tell the lie', why: 'People read what you do long before they listen. A bored man eating bread has found nothing.' },
      { c: 'Snap at him', t: 'Shut up! I\'m thinking!', to: 'dead', d: { a: 60 }, how: 'Losing your head aloud', why: 'You shouted at a corpse, in front of a guard.' },
      { c: '...', t: '(Stand there.)', silent: true, to: 'dead', d: { a: 60 }, how: 'Freezing', why: 'The guard came over to see what a clerk could find so interesting. There is a rule for people who hide the enemy.' },
    ] },
    deal: { mood: 'worried', say: 'I haven\'t got any money. But I know something. There are four thousand men coming up the south road with grain, and they have no scouts. I can tell you which road. Is that enough? For one person?', choices: [
      { c: 'Refuse to know', t: 'Don\'t tell me. If I know it, I have to write it down.', to: 'cart', d: { a: -10, t: 18, r: 16 }, set: { kept4000: true }, how: 'Refuse a price that you do not want paid', why: 'He was ready to sell four thousand people to buy one. You did not let fear do the bargaining for him.' },
      { c: 'Ask what he can do', t: 'I can\'t buy you with that. What can you do? Mend, cook, dig?', to: 'cart', d: { a: -8, t: 12, r: 14, w: 4 }, how: 'Look for another coin', why: 'He had offered the worst thing he owned because he thought it was the only thing. You asked what else was in his pockets.' },
      { c: 'Take the deal', t: 'Tell me the road. I\'ll get you out.', to: 'cart', d: { a: -4, t: -4, r: -6, w: 20 }, set: { column: true }, how: 'Four thousand for one', why: 'The Khan will praise you for it. Shun will live, and he will know the number for the rest of his life. So will you.' },
      { c: '...', t: '(Say nothing.)', silent: true, to: 'cart', d: { a: 8, t: -6 }, how: 'No answer', why: 'He could not tell if you were thinking about it, or about how to give him up.' },
    ] },
    cart: { mood: 'fear', say: 'The cart goes to the pit by the stream. Doesn\'t it? Nobody guards a pit at night. ...You\'d have to know that I was on it.', choices: [
      { c: 'Drive it yourself', t: 'Lie still until the second stop. I\'ll drive it myself. Take the coat off the man next to you. He won\'t mind.', to: 'end', d: { a: -14, t: 20, r: 12, s: 12 }, set: { sparedShun: true }, how: 'A plan with your own name in it', why: 'You did not only wish him luck. You put yourself where you would be caught with him, and he knew what that was worth.' },
      { c: 'Bring him in', t: 'Come into the camp as a labourer. You\'d live. You wouldn\'t go home.', to: 'end', d: { a: -6, t: 12, r: 14, w: 6 }, set: { sparedShun: true }, how: 'The safer half of a rescue', why: 'You told him what it would not include. Half a rescue is easier to accept when nobody calls it a whole one.' },
      { c: 'It is too risky', t: 'I can\'t. I have a place here now, and I could lose it.', to: 'end', d: { a: 10, t: -10, r: 2 }, how: 'An honest no', why: 'You told him the truth, at least. You had a place because somebody once took a risk like this one for you.' },
      { c: '...', t: '(Say nothing. The cart moves on.)', silent: true, to: 'end', d: { a: 8, t: -12 }, how: 'Letting the cart decide', why: 'It was going to move whether you spoke or not. You let it answer for you.' },
    ] },
    end: { mood: 'soft', say: [[s => s.f.sparedShun && s.p.t + s.p.r >= 58, 'What do I call you? ...No. Better not. I\'ll just tell them that there was somebody.'], [s => s.f.sparedShun, 'All right. All right. I\'m dead. I\'m a dead man. I can do that.'], 'Then walk on. Please. Walk like you were walking before.'], end: s => s.f.sparedShun && s.p.t + s.p.r >= 58 ? 'won' : 'scraped' },
    done: { mood: 'still', black: true, say: 'GUARD: Good eyes, clerk. ...What? He was already dead. They all are.', end: 'scraped' },
    dead: { mood: 'fear', black: true, say: 'GUARD: Hiding one, are you? Get on the cart with him.', end: 'dead' },
  },
},
// ------------------------------------------------------------------ 5. ZHONGDU
{
  id: 'gate', lv: 9, trial: true, timed: 28, who: 'mother', title: 'Forty Sacks', place: 'Under the walls of Zhongdu, now Beijing. Spring 1215', set: 'zhongdu',
  intro: ['The capital of the Jin has been shut in for most of a year. The wall is twelve metres high, and nobody can climb it. So the army waits, and lets hunger do it.', 'You are bringing forty sacks of grain along the ditch. They are counted and sealed, for soldiers who are hungry and sick as well.', 'A woman has crawled out through the drain.'],
  start: 'hand',
  nodes: {
    hand: { mood: 'tired', say: 'Sir. Sir. One handful. It isn\'t for me. I\'ve got two inside. I had three.', choices: [
      { c: 'Get her out of sight', t: 'Come here, behind the cart. They can\'t see you from the wall here. Or from our side.', to: 'market', d: { a: -18, t: 18, r: 8 }, how: 'Safety before anything else', why: 'There were archers above her and soldiers behind you. Before you decided what to give her, you made sure that she would be alive to take it.' },
      { c: 'It is counted', t: 'I can\'t. It\'s counted.', to: 'beg', d: { a: 8, t: -6 }, how: 'Hiding behind the number', why: 'It was true. But you gave her a rule to argue with, when what she had shown you was two children.' },
      { c: 'Cut a sack open', t: '(Cut a sack open for her, there in the road.)', to: 'crowd', d: { a: 24, t: 10 }, how: 'Kindness that did not look round', why: 'She was not the only one in the drain. You showed a starving city that there was food, and that there was not enough.' },
      { c: '...', t: '(Say nothing. You can\'t look at her.)', silent: true, to: 'beg', d: { a: 8, t: -8 }, how: 'Looking away', why: 'It is what most people did, and it is what she was used to.' },
    ] },
    beg: { mood: 'anger', say: 'Then count me. Go on! You\'re a counting man, count ME. What am I? Am I less than a sack?', choices: [
      { c: 'Buy a moment', t: 'No. You\'re not. Give me a moment. I\'m thinking about how, not about whether.', to: 'market', d: { a: -18, t: 20, r: 10 }, how: 'Say which question you are on', why: 'She had been fighting for a yes. You gave her the yes in one word, and she could stop fighting and help you think.' },
      { c: 'Warn her', t: 'If you stay here, they\'ll shoot you.', to: 'market', d: { a: 6, t: -2, r: 2 }, how: 'A danger she already knew', why: 'She came out knowing it. That should have told you how bad it is inside.' },
      { c: 'Quote the rules', t: 'There are rules. I didn\'t make them.', to: 'crowd', d: { a: 18, t: -10 }, how: 'Nobody\'s fault', why: 'Everybody in this war says that. She raised her voice so that you would have to hear her, and then others heard it as well.' },
      { c: '...', t: '(Say nothing.)', silent: true, to: 'market', d: { a: 8, t: -8 }, how: 'No answer', why: 'She had asked if she was worth less than a sack. Silence was the worst answer you could have given.' },
    ] },
    crowd: { last: true, mood: 'fear', say: 'They heard. They\'re all coming out, look, they\'re ALL coming. They\'ll tread on each other! Stop them!', choices: [
      { c: 'One clear order', t: 'Sit down! Everyone who sits will eat! Sit down, and pass it back!', to: 'market', d: { a: -26, t: 14, r: 16, w: 6 }, how: 'One clear instruction, said twice', why: 'A crowd in a panic cannot reason, but it can do one simple thing. You gave them something they could do, and a reason to do it.' },
      { c: 'Throw the grain', t: '(Throw the grain into the crowd.)', to: 'dead', d: { a: 60 }, how: 'Feeding the panic', why: 'Everybody ran to the same place. The archers on both sides saw a mob at the wall, and they did what archers do.' },
      { c: '...', t: '(Stand there.)', silent: true, to: 'dead', d: { a: 60 }, how: 'Freezing', why: 'The first ones reached the cart, and then the ones behind them did.' },
    ] },
    market: { mood: 'grave', say: 'My neighbour says that there is meat in the market again. There aren\'t any animals left in there. Do you understand me? I won\'t go to that market. So you tell me what I do.', choices: [
      { c: 'Write them in', t: 'Bring them out through the drain tonight. I\'ll write you all down as kitchen hands. In this army, if you\'re written down, you\'re alive.', to: 'three', d: { a: -14, t: 18, r: 18, w: 6, s: 8 }, set: { sparedMother: true }, how: 'Use the power that you do have', why: 'You could not lift the siege. You had a pen, and a list that nobody else read. You looked at what was in your own hand.' },
      { c: 'Your own bread', t: '(Give her your own bread, all of it.) Eat this now. Slowly, or it will hurt you.', to: 'three', d: { a: -14, t: 18, r: 8 }, set: { bread: true }, how: 'Give what is yours', why: 'It was not enough, and you both knew that. But it was yours, so nobody could count it, and she could stand up again.' },
      { c: 'Lose a sack', t: 'Take one sack. I\'ll write that it was wet, and that it rotted.', to: 'three', d: { a: -12, t: 16, s: 18 }, set: { falseSack: true, bread: true }, how: 'A false line for a good reason', why: 'It fed three people for a month. It also put a lie on a page that a very careful man will read one day.' },
      { c: 'Say sorry', t: 'I\'m sorry. I\'m so sorry.', to: 'three', d: { a: 8, t: -6, r: -6 }, how: 'Sorry, and nothing after it', why: 'You meant it. She could not carry it home and cook it.' },
      { c: '...', t: '(Say nothing.)', silent: true, to: 'three', d: { a: 6, t: -8 }, how: 'No answer', why: 'She had told you the worst thing she knew, and she was alone with it again.' },
    ] },
    three: { mood: 'worried', say: 'There\'s my husband\'s father as well. He can\'t walk any more. If I bring three, will you take three?', choices: [
      { c: 'Say what you can\'t do', t: 'I can hide two small ones and their mother in a kitchen. I can\'t hide a man who can\'t stand up. I won\'t tell you that I can.', to: 'end', d: { a: -6, t: 14, r: 22, w: 4 }, how: 'The cruel truth, in time', why: 'It was the worst sentence you have ever said. If you had promised, she would have found out at the drain with all of them behind her.' },
      { c: 'Promise anyway', t: 'Bring him. I\'ll find a way.', to: 'end', d: { a: -10, t: 14, r: -2, s: 16 }, how: 'A promise made on credit', why: 'You had no way, and you said that you would find one. She will plan her whole night around it.' },
      { c: 'Leave him', t: 'Leave him there.', to: 'end', d: { a: 12, t: -10, r: 2 }, how: 'True, without the weight', why: 'It is what will have to happen. You said it as if you were talking about a cupboard.' },
      { c: '...', t: '(Shake your head.)', silent: true, to: 'end', d: { a: 2, t: 2, r: 4 }, how: 'A small no', why: 'She understood you. It was kinder than a lie, and lonelier than words.' },
    ] },
    end: { mood: 'grave', say: [[s => (s.f.sparedMother || s.f.bread) && s.p.t + s.p.r >= 58, 'Two, then. ...He will say the same as you did. He has been giving them his share for a month, and he thinks I don\'t know. Tonight. At the drain. Don\'t be late.'], 'I have to go back now. They get frightened when I\'m gone.'], end: s => (s.f.sparedMother || s.f.bread) && s.p.t + s.p.r >= 58 ? 'won' : 'scraped' },
    dead: { mood: 'fear', black: true, say: 'GUARD: Archers! At the ditch! All of them!', end: 'dead' },
  },
},
{
  id: 'judge', lv: 10, who: 'qutuqu', title: 'The Judge\'s Page', place: 'Zhongdu, June 1215. The city is burning', set: 'judge',
  intro: ['The gates have opened. The city will burn for a month.', 'In the middle of it one man has set up a table, and he is writing down what was in the treasury. Shigi Qutuqu writes everything down.', 'He has sent for you by name.'],
  clues: [
    { id: 'book', label: 'The register', at: 'hand', text: 'Ruled by hand, and every line is filled. He trusts what is written more than what is said.' },
    { id: 'pause', label: 'His silence', at: 'face', text: 'He leaves a gap after every answer. People hurry to fill it, and that is when they say too much.' },
    { id: 'second', label: 'The second page', at: 'side', text: 'Your name is already on it, with notes beside it. He is asking about things that he knows.' },
  ],
  read: { q: 'He is calm, and he gives nothing away. What does he value?', options: [
    { t: 'Accuracy, including "I don\'t know"', ok: true, why: 'He is checking your words against a page. A gap does no harm. A false line does.' },
    { t: 'Obedience', why: 'He did not notice your bow. He noticed that your dates did not match.' },
    { t: 'Clever arguments', why: 'He has heard thousands of them. He stops writing when they begin.' },
  ] },
  start: 'ask',
  nodes: {
    ask: { mood: 'calm', say: [[s => s.f.falseSack, 'In the spring you took forty sacks along the ditch. Your page says that one of them rotted. It had not rained for nineteen days. Explain that to me. Take the time you need.'], 'In the spring you took forty sacks along the ditch, past a starving city. I would like to hear about them. Take the time you need.'], choices: [
      { c: 'Own the false line', t: 'It didn\'t rot. I gave it to a woman from the drain, and then I wrote a lie. Nobody else knew.', if: s => s.f.falseSack, to: 'silk', d: { a: -6, t: 20, r: 20, s: -20, w: 4 }, set: { falseSack: false, confessed: true }, how: 'Own it, before you are asked twice', why: 'He already knew. He was finding out if you would say it. You also made sure that nobody else would pay for it.' },
      { c: 'Facts, in order', t: 'Forty went out, and forty came in. I walked behind them. A woman stopped me, and what I gave her was my own.', if: s => !s.f.falseSack, to: 'silk', d: { a: -4, t: 18, r: 18, w: 6, s: -10 }, how: 'Facts in order, with the odd part left in', why: 'It was short, and easy to check. You told him about the woman before he could ask, and that made the rest of it believable.' },
      { c: 'Ask what is unclear', t: 'I think that you have the answer on that page. Show me what doesn\'t agree, and I\'ll tell you why.', needs: 'second', to: 'silk', d: { t: 10, r: 14 }, how: 'Put both of you on the same side of the page', why: 'You stopped being the thing he was checking. For a moment you were two people looking at a number.' },
      { c: 'Blame confusion', t: 'It was all confusion, lord. Who can say how anything happened?', to: 'silk', d: { a: 12, t: -10, r: -8, s: 14 }, how: 'Fog', why: 'To somebody who works in facts, vagueness looks like hiding.' },
      { c: 'Praise him', t: 'Wise judge, your fairness is known from here to the sea.', to: 'silk', d: { a: 14, t: -6, r: -10 }, how: 'Flattery in place of an answer', why: 'It might please a vain man. An exact man only hears that you did not answer him.' },
    ] },
    silk: { mood: 'calm', say: 'The keeper of this treasury came to me last night. He brought silk with gold thread in it. Very fine. He said, nobody has counted it yet. What do you suppose I told him?', choices: [
      { c: 'Whose it is', t: 'That yesterday it was the Emperor\'s and today it is the Khan\'s. And that it was never yours.', to: 'weigh', d: { a: -8, t: 14, r: 20, w: 8 }, how: 'Follow the rule to where it leads', why: 'He was not fishing for praise. He wanted to know if you could think the way that he does. The old books say this is close to what he answered.' },
      { c: 'Admit the pull', t: 'I don\'t know. I know that I would have looked at it for a long time.', to: 'weigh', d: { a: -6, t: 20, r: 10, w: 4 }, how: 'Admit the temptation', why: 'He trusts a man who knows where he is weak. It is the others that he has to watch.' },
      { c: 'Assume the worst', t: 'You took it. Everybody does.', to: 'weigh', d: { a: 18, t: -10, r: -8 }, how: 'Assuming that he is like the rest', why: 'It is the one thing he has built his whole life not to be.' },
      { c: 'Defer', t: 'Whatever you said, lord, it was wise.', to: 'weigh', d: { t: -8, r: -12 }, how: 'Hiding behind his rank', why: 'He asked what you think. If you hand the question back, you either have no view or are afraid to have one.' },
    ] },
    weigh: { mood: 'calm', say: 'A man was beaten until he confessed that he had started the fire in the palace. It is a neat confession. It is complete. What is it worth?', choices: [
      { c: 'Nothing', t: 'Nothing. If you beat me, I would tell you that I had started it.', to: 'page', d: { a: -6, t: 16, r: 18, w: 8 }, how: 'Say the uncomfortable truth', why: 'It was a risk. But he had asked for a judgement, and a careful one was the respectful answer. He is said to have thrown out confessions like that.' },
      { c: 'Ask for evidence', t: 'I don\'t know this case. Who saw him? What was he carrying?', to: 'page', d: { t: 12, r: 16, w: 8 }, how: 'Ask for evidence', why: 'You did not guess what he wanted to hear. You asked what he would have asked.' },
      { c: 'Insult the law', t: 'As much as your law is. Nothing!', to: 'dead', d: { a: 90 }, how: 'Contempt for what he built', why: 'He would have accepted almost any criticism of the case. You spat on the one thing he has given his life to.' },
      { c: 'Hand it back', t: 'It\'s worth whatever you decide, lord.', to: 'page', d: { t: -6, r: -12 }, how: 'Giving the question back', why: 'He has a hundred people who will agree with him. He did not send for you to be one more.' },
    ] },
    page: { mood: 'grave', say: 'I have been told to write down what was taken out of this city. I have not been told to write down who was in it. ...You look as if you want to say something.', choices: [
      { c: 'Ask for one page', t: 'Leave one page empty at the back. You needn\'t say what it is for. I\'ll fill it.', to: 'end', d: { a: -6, t: 18, r: 18, w: 14 }, set: { names: true }, how: 'Make it small enough to say yes to', why: 'You did not ask him to defy anybody. You asked for one page. Large things often begin as something too small to refuse.' },
      { c: 'Someone should', t: 'Somebody ought to write it.', to: 'end', d: { t: 8, r: 8, w: 4 }, how: 'A wish without a name on it', why: 'He agreed with you. Then you both looked at the empty chair where "somebody" was sitting.' },
      { c: 'Not our work', t: 'It\'s not our work, lord.', to: 'end', d: { t: -4, r: -8 }, how: 'Stepping back', why: 'He had left a door open for you, which he almost never does.' },
      { c: 'Shame him', t: 'You should be ashamed.', to: 'end', d: { a: 18, t: -4, r: 2 }, how: 'A stone thrown at an open window', why: 'He was already looking at it. That was why he had said it to you.' },
    ] },
    dead: { mood: 'calm', say: 'I will write that down as well. It will be the last line on your page.', end: 'dead' },
    end: { mood: 'calm', say: [[s => s.g.s >= 80, 'I have written that you were not truthful, three times. It is a short page. Take him out.'], [s => s.p.t + s.p.r >= 74, 'I have written: "Counts. Truthful. Asked for a page." You will go west with the army. There is a Shah who has killed our envoys, and there will be a great deal to count.'], 'I have written: "Counts. Uncertain." Don\'t make me come back to this page.'], end: s => s.g.s >= 80 ? 'dead' : s.p.t + s.p.r >= 74 ? 'won' : 'scraped' },
  },
},
]
