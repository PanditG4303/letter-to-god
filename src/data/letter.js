const p = (id, text, style = 'body', mood = 'normal', extra = {}) => ({
  id,
  text,
  style,
  mood,
  ...extra,
});

export const envelope = {
  to: 'TO: KAIRU KI MAALKIN',
  lines: [
    'Over explain kardu toh maafi.',
    'One little letter. Okay, not so little.',
  ],
  warning: 'WARNING: Certified overthinker inside.',
  cta: 'OPEN YOUR LETTER',
};

export const letterMeta = {
  recipient: 'Kairu Ki Maalkin',
  title: 'A little letter, for Kairu Ki Maalkin',
  closing: 'THANK YOU, KAIRU KI MAALKIN.',
  always: 'Always rooting for you.',
  signature: '— Your certified overthinker.',
};

export const letterMoments = [
  {
    id: 'opening',
    layout: 'intro',
    tone: 'cream',
    photo: 'cover-photo',
    decor: ['tape', 'smiley', 'sparkle', 'flower'],
    paragraphs: [
      p(
        'over-explain',
        'OVER EXPLAIN KARDU TOH MAAFI.',
        'display',
        'tender'
      ),
      p(
        'one-time-website',
        'Ye website na transfer hogi na record na copy, just one time.',
        'annotation',
        'soft'
      ),
      p(
        'to-person',
        'To the person who completely understood me, for me.',
        'hand',
        'tender'
      ),
    ],
  },
  {
    id: 'thank-yous',
    layout: 'gratitude',
    tone: 'lavender',
    decor: ['smiley', 'star', 'arrow'],
    paragraphs: [
      p(
        'thank-thor',
        'Thank you for being the one who kept me above (sometimes otherwise Thor lol).',
        'check',
        'warm'
      ),
      p(
        'thank-stupid',
        'Thank you for making me realise I\'m not that stupid.',
        'check',
        'tender'
      ),
      p(
        'thank-you',
        'Thank you for being YOU (Beck / Stockholm LOL).',
        'check',
        'joke'
      ),
    ],
  },
  {
    id: 'inspired',
    layout: 'paper',
    tone: 'pink',
    decor: ['tape', 'heart', 'doodle-underline'],
    paragraphs: [
      p(
        'inspired-first',
        'Regarding all your thankful statements, it was never me who did all of this. You are the one who inspired me at first place.',
        'body',
        'soft'
      ),
      p(
        'admit-ego',
        'Admit nahi karna tha mujhe ye shit. Ego.',
        'sticky-pink',
        'joke'
      ),
      p('but-true', "But it's true.", 'hand-big', 'tender'),
    ],
  },
  {
    id: 'the-roast',
    layout: 'paper-edge',
    tone: 'cream',
    decor: ['tape', 'arrow-curly', 'sparkle'],
    paragraphs: [
      p(
        'never-wanted',
        'I never wanted to do things like I did. I was just showing that roast and hate towards you just not to go at that station.',
        'body',
        'soft'
      ),
      p(
        'same-assumption',
        'Like as you said you got 1000 reasons not to be together, same I assumed in our first meet.',
        'body',
        'soft'
      ),
      p(
        'you-were-right',
        "You were right. I'm not a person who steps back. You are a person who is very controlling and hold back.",
        'body',
        'firm'
      ),
      p('yeah-right', 'Yeah, you were right.', 'hand', 'soft'),
    ],
  },
  {
    id: 'first-contact',
    layout: 'date-spread',
    tone: 'violet',
    decor: ['ticket', 'star', 'tape'],
    paragraphs: [
      p(
        'remember-eye-contact',
        'Do you remember our first eye contact?',
        'hand-big',
        'tender'
      ),
      p('i-do', 'I do.', 'whisper', 'tender'),
      p('the-date', 'It was 18th September 2024, 10:37.', 'date', 'tender'),
      p(
        'french-class',
        'French class, sir ne mujhe bulaya aagey.',
        'body',
        'warm'
      ),
    ],
  },
  {
    id: 'saiyaan',
    layout: 'sticker-line',
    tone: 'yellow',
    decor: ['star', 'sparkle'],
    paragraphs: [
      p(
        'saiyaan',
        '(SAIYAAAAANNNNNNNNNN damn.)',
        'sticker-giant',
        'joke'
      ),
    ],
  },
  {
    id: 'first-sight',
    layout: 'photo-story',
    tone: 'cream',
    photo: 'french-class',
    decor: ['tape', 'heart', 'arrow'],
    paragraphs: [
      p(
        'saw-first-time',
        'I saw you for the first time.',
        'hand-big',
        'tender'
      ),
      p(
        'pink-shirt',
        'Wo teri chatak si pink shirt mein sitting behind the podium.',
        'body',
        'soft'
      ),
      p(
        'beauty-brain',
        'First thought I got was BEAUTY WITH BRAIN.',
        'annotation',
        'bright',
        { accentPhrases: ['BEAUTY WITH BRAIN'] }
      ),
      p(
        'topper',
        "Then, ohh maybe she's the topper of class.",
        'body',
        'warm'
      ),
      p(
        'boyfriend',
        'But she definitely got a boyfriend.',
        'note-lavender',
        'joke'
      ),
      p(
        'overthinker',
        'Bla bla bla. Overthinker.',
        'hand',
        'joke'
      ),
      p('hold-again', 'And then I HOLD myself again.', 'body', 'firm'),
    ],
  },
  {
    id: 'team',
    layout: 'note-stack',
    tone: 'pink',
    decor: ['smiley', 'arrow-doodle', 'star'],
    paragraphs: [
      p(
        'sih-team',
        'SIH time I asked Khushal to ask you for the team.',
        'sticky-yellow',
        'warm'
      ),
      p(
        'maybe-friends',
        'Not only because you were talented, but because I thought maybe this way we can be friends.',
        'body',
        'soft'
      ),
    ],
  },
  {
    id: 'mirage',
    layout: 'paper',
    tone: 'cream',
    decor: ['tape', 'flower', 'sparkle'],
    paragraphs: [
      p(
        'jokes-mirage',
        'Aur tabse lekar abhi tak jitne jokes maarey hai society mein, ya in front of others, are just a mirage.',
        'body',
        'soft'
      ),
      p(
        'i-remember',
        "For I know that you don't remember. I do.",
        'hand-big',
        'tender'
      ),
      p(
        'new-living',
        'You think that you learned a new way of living through me.',
        'body',
        'soft'
      ),
      p(
        'first-place',
        'But I should be the one to say that on first place.',
        'body',
        'tender'
      ),
      p('changed-man', '(CHANGED MANNNN LOL.)', 'sticky-yellow', 'joke'),
    ],
  },
  {
    id: 'journey',
    layout: 'journal',
    tone: 'lavender',
    photo: 'memory-one',
    decor: ['tape', 'heart', 'star'],
    paragraphs: [
      p(
        'felt-same',
        'Along the journey, the way I felt about and with you, I never felt the same with anyone.',
        'body',
        'tender'
      ),
      p(
        'thing-i-like',
        'Like you are the person who gave me that thing which I like.',
        'body',
        'soft'
      ),
      p(
        'mehenge-tohfe',
        '(Mehenge tohfe pasand hai mujhe, jab aana toh waqt leke aana.)',
        'gift-tag',
        'joke'
      ),
    ],
  },
  {
    id: 'nobody',
    layout: 'statement',
    tone: 'pink',
    decor: ['heart', 'sparkle', 'tape'],
    paragraphs: [
      p(
        'remembered-everything',
        'Remembered every fuckin thing you did for me.',
        'hand',
        'tender'
      ),
      p(
        'kisi-aur-ne-nahi',
        'Kisi aur ne aaj tak nahi kiya.',
        'body',
        'soft'
      ),
      p(
        'nobody',
        'I said again: NOBODY in my entire life made me feel worthy.',
        'statement-strong',
        'tender',
        { accentPhrases: ['NOBODY'] }
      ),
      p(
        'one-baje',
        'Kon karta hai ki, oh tu akela hai, 1 baje tak baat kar hi leti hu?',
        'sticky-lavender',
        'soft'
      ),
    ],
  },
  {
    id: 'station',
    layout: 'paper-edge',
    tone: 'cream',
    decor: ['tape', 'arrow', 'flower'],
    paragraphs: [
      p(
        'station-baat',
        'And you talking about that station wali baat.',
        'body',
        'soft'
      ),
      p(
        'stayed-at-first',
        'At first you stayed at that time jab aisi halat mein mujhe log bas gussa samajh ke chorr dete hai.',
        'body',
        'tender'
      ),
      p('result-note', '(Jab result aya tha.)', 'annotation', 'soft'),
      p(
        'only-you',
        'Only you are the one who understood me.',
        'hand-big',
        'tender'
      ),
    ],
  },
  {
    id: 'insecurities',
    layout: 'paper',
    tone: 'cream',
    decor: ['tape', 'smiley', 'sparkle'],
    paragraphs: [
      p(
        'triggered-insecurities',
        'I know I triggered your insecurities many times (unwillingly, anjaane mein).',
        'body',
        'soft'
      ),
      p(
        'and-you-too',
        'And you have too, but I learned to deal with them.',
        'body',
        'soft'
      ),
      p(
        'thanks-bhagwaan',
        '(THANKS TO YOU BHAGWAAN JI LOL.)',
        'sticky-yellow',
        'joke'
      ),
      p(
        'points-remember',
        'Mujhe yaad hai tere kuch points.',
        'hand',
        'warm'
      ),
    ],
  },
  {
    id: 'commitment',
    layout: 'paper-slim',
    tone: 'violet',
    decor: ['tape', 'heart'],
    paragraphs: [
      p(
        'commitment-matters',
        'Commitment matters to me. I admit it, yeah, sometime.',
        'body',
        'firm'
      ),
      p(
        'honesty-more',
        'But honesty matters to me more than commitment.',
        'annotation',
        'tender'
      ),
    ],
  },
  {
    id: 'proud-weaky',
    layout: 'stamp-moment',
    tone: 'pink',
    decor: ['star', 'arrow'],
    paragraphs: [
      p(
        'insecure-insaan',
        'Agar itna insecure ya attachment issue wala insaan hota, toh shayad life mein aaj jo hu wo bhi nahi kar paata.',
        'body',
        'soft'
      ),
      p(
        'proud-weaky',
        '(PROUD OF YOU WEAKY.)',
        'stamp-pink',
        'warm'
      ),
    ],
  },
  {
    id: 'age-gap',
    layout: 'paper-split',
    tone: 'cream',
    decor: ['tape', 'doodle-split', 'flower'],
    paragraphs: [
      p(
        'age-gap',
        'And regarding that age gap, umm yup, that can be a problem.',
        'body',
        'soft'
      ),
      p(
        'settled-mens',
        'But for you I think that you think settled mens.',
        'note-lavender',
        'joke'
      ),
      p(
        'settled-financial',
        'For me settled is just independence financially. Bas.',
        'body',
        'firm'
      ),
      p(
        'settled-now',
        'And that I think, wo toh mai abhi ho jau toh settled hona thodi hota hai?',
        'hand',
        'joke'
      ),
    ],
  },
  {
    id: 'study',
    layout: 'route',
    tone: 'lavender',
    decor: ['arrow-dashed', 'star', 'ticket'],
    paragraphs: [
      p(
        'matrix-life',
        'I also never wanted that MATRIX life and you made me realize that.',
        'body',
        'soft'
      ),
      p(
        'study-abroad',
        'But the thing I was really confused about is STUDY ABROAD.',
        'annotation',
        'firm',
        { accentPhrases: ['STUDY ABROAD'] }
      ),
      p(
        'you-study',
        'You wanted to study further because you can.',
        'body',
        'soft'
      ),
      p(
        'my-plan',
        "I can't. If I want to, then I have to do it on my own after job ya side by side. That is my plan.",
        'body',
        'firm'
      ),
      p(
        'phd-route',
        'Otherwise I will just go for 6 month extended, get a hons. degree, skip the master, give UGC and take direct PhD.',
        'note-route',
        'warm'
      ),
    ],
  },
  {
    id: 'settle-marriage',
    layout: 'fun-split',
    tone: 'cream',
    decor: ['smiley', 'sparkle', 'arrow'],
    paragraphs: [
      p(
        'settle-wont-allow',
        "I wanted to study but my SETTLE won't allow me that.",
        'body',
        'joke'
      ),
      p(
        'shaadi-28',
        'Mazak hota hai bas class mein 28 se pehle koi karwa nahi sakta meri shaadi.',
        'sticky-yellow',
        'joke'
      ),
      p('hehehe-kamina', '(HEHEHE KAMINA.)', 'hand-big', 'joke'),
    ],
  },
  {
    id: 'never-angry',
    layout: 'paper',
    tone: 'cream',
    decor: ['tape', 'heart', 'flower'],
    paragraphs: [
      p(
        'never-makes-angry',
        'Aur ek baat sach kahu toh you never makes me angry. Never.',
        'body',
        'tender'
      ),
      p(
        'never-hate',
        'I can never hate you as you mentioned the more you know me the more you will hate me.',
        'body',
        'tender'
      ),
      p(
        'another-layer',
        'The more I know you, hate jo kabhi tha nahi, even ek layer aur hat gayi.',
        'body',
        'soft'
      ),
      p(
        'gussa-naraz',
        'Gussa dilati hai but naraz nahi hota mai.',
        'hand',
        'warm'
      ),
    ],
  },
  {
    id: 'ragebait',
    layout: 'stamp-line',
    tone: 'yellow',
    decor: ['star', 'sparkle'],
    paragraphs: [
      p(
        'certified-ragebaiter',
        '(CERTIFIED RAGEBAITER.)',
        'stamp-yellow',
        'joke'
      ),
    ],
  },
  {
    id: 'smart-maturity',
    layout: 'paper-edge',
    tone: 'pink',
    decor: ['tape', 'smiley', 'heart'],
    paragraphs: [
      p(
        'smart-inside',
        "You think me as a very smart person for world but I don't see you as immature.",
        'body',
        'soft'
      ),
      p(
        'never-asked-maturity',
        'And I never asked for maturity in anyone like in apne aap mein bhi kabhi nahi yaar.',
        'body',
        'soft'
      ),
      p(
        'need-clarity',
        'And let me clear one thing again for you because you need clarity, communication and time to think.',
        'hand',
        'firm'
      ),
    ],
  },
  {
    id: 'reasons',
    layout: 'comparison',
    tone: 'lavender',
    decor: ['tape', 'star', 'arrow-doodle'],
    paragraphs: [
      p(
        'thousand-reasons',
        'Yes, there are 1000 reasons to be not together.',
        'compare-bad',
        'firm'
      ),
      p(
        'ten-thousand-kool-frands',
        'BUT there are 10 THOUSANDS of reasons to be that KOOL FRANDS which we both kinda always wanted.',
        'compare-good',
        'bright',
        { accentPhrases: ['10 THOUSANDS', 'KOOL FRANDS'] }
      ),
      p(
        'count-on-them',
        'Like kabhi bhi in life we can count on them.',
        'body',
        'soft'
      ),
      p(
        'free-therapy',
        '(Yeah agar free ki therapy chaiye rahegi toh obviously Nawda aaunga LOL.)',
        'sticky-yellow',
        'joke'
      ),
    ],
  },
  {
    id: 'friendship',
    layout: 'journal',
    tone: 'cream',
    decor: ['tape', 'heart', 'star'],
    paragraphs: [
      p(
        'reason-involve-me',
        'And the reason will involve me I think I thought the same.',
        'body',
        'soft'
      ),
      p(
        'always-friend',
        'I always want to be friend with you, never with that bad intent or anything which will make you feel kitna ghatiya aadmi hai.',
        'body',
        'tender'
      ),
      p(
        'types-of-persons',
        'Because I know the type of persons you had in your life.',
        'body',
        'soft'
      ),
      p(
        'never-like-them',
        "I'll never be like them, Stockholm. 😜",
        'hand-big',
        'joke'
      ),
    ],
  },
  {
    id: 'assumption',
    layout: 'quote',
    tone: 'violet',
    decor: ['tape', 'sparkle', 'flower'],
    paragraphs: [
      p(
        'proud-assumption-wrong',
        "And I'm very proud and happy to say your assumption is wrong here.",
        'body',
        'warm'
      ),
      p('when-you-said', 'When you said:', 'annotation', 'soft'),
      p(
        'quote-surety',
        '"The surety of you staying loving and not hating me was the one reason you thought."',
        'pull-quote',
        'tender'
      ),
      p('that-assumption', 'That is an assumption.', 'hand-big', 'firm'),
      p('never-hate-anyone', 'I never hate on anyone.', 'body', 'firm'),
    ],
  },
  {
    id: 'self-doubt',
    layout: 'paper',
    tone: 'cream',
    decor: ['tape', 'smiley', 'arrow-curly'],
    paragraphs: [
      p(
        'doubt-myself',
        'The only person that I doubt the most and get upset is myself.',
        'body',
        'tender'
      ),
      p('me-nawaab', 'Me (hum khud nawaab sala).', 'hand', 'joke'),
      p(
        'change-habit',
        'Isko bhi badlunga, but jab tak sahi tareeka nahi milta is aadat ko badalne ka.',
        'body',
        'soft'
      ),
      p(
        'directly-nahi',
        'Directly nahi kar sakta na warna dusro ko blame karne lagunga. Wo nahi.',
        'body',
        'firm'
      ),
      p(
        'try-best',
        'I will try my best to change this bad habit of mine.',
        'hand-big',
        'tender'
      ),
    ],
  },
  {
    id: 'denial',
    layout: 'percent',
    tone: 'pink',
    decor: ['tape', 'star', 'doodle-percent'],
    paragraphs: [
      p(
        'denial-1000',
        'And I think we both go into this denial because of those 1000 reasons. Me too kahi na kahi for sure.',
        'body',
        'soft'
      ),
      p(
        'not-that-way',
        'But I think we should not think it that way.',
        'body',
        'soft'
      ),
      p(
        'one-percent',
        'If there is 1% bad thing, we still have 99 good to see.',
        'stat-good',
        'tender',
        { accentPhrases: ['99 good'] }
      ),
      p(
        'tune-positive',
        '(TUNE HI POSITIVE BANAYA HAI.)',
        'stamp-pink',
        'warm'
      ),
    ],
  },
  {
    id: 'last-one',
    layout: 'paper-edge',
    tone: 'cream',
    decor: ['tape', 'arrow', 'smiley'],
    paragraphs: [
      p('and-last-one', 'And the last one.', 'hand-big', 'soft'),
      p(
        'thought-affected',
        "Someone saying something didn't affect me that much which my thought did.",
        'body',
        'soft'
      ),
      p(
        'if-together',
        "It's not ki hum saath honge toh kitna affect karega.",
        'body',
        'soft'
      ),
      p(
        'ranchorr',
        'Agar karta toh mai (RANCHORR BC) cut off hi kardeta.',
        'sticky-yellow',
        'joke'
      ),
      p(
        'not-care',
        "But I don't care what they think.",
        'hand-big',
        'firm'
      ),
    ],
  },
  {
    id: 'society',
    layout: 'paper',
    tone: 'cream',
    decor: ['tape', 'flower', 'sparkle'],
    paragraphs: [
      p(
        'one-of-ten',
        'Like you said it first, mujhe tujhe ulta batana pad raha hai ki 10 mein se 1 bolta hai ki hum saath sahi nahi hai kyuki mai toxic HO SAKTA HU.',
        'body',
        'firm'
      ),
      p(
        'doesnt-define',
        "That doesn't define me ki mai toxic hu.",
        'body',
        'firm'
      ),
      p(
        'nine-say-fine',
        'But baaki ke 9 ye bhi toh keh rahe hain ki tum dono hi thik ho saath mein.',
        'body',
        'soft'
      ),
      p(
        'my-overthinking',
        'Tujhe kya lagta hai meri overthinking buddhi itna nahi soch sakti ki baaki logo ke bhi toh assumptions honge?',
        'body',
        'joke'
      ),
      p(
        'duniya-kya',
        "And I don't care yrr ki duniya kya kahti hai.",
        'hand',
        'firm'
      ),
    ],
  },
  {
    id: 'bahadurgarh',
    layout: 'dark-note',
    tone: 'dark',
    decor: ['tape', 'star'],
    photo: null,
    paragraphs: [
      p(
        'farak-padta',
        'Mujhe farak padta hai ki meri wajah se tere upar kabhi ki baat na aaye.',
        'body',
        'tender'
      ),
      p(
        'bahadurgarh-secret',
        "That's why Bahadurgarh mein I never wanted ki tujhe pata bhi chale wo baat.",
        'body',
        'soft'
      ),
      p(
        'psycho-thought',
        'Because tujhe mere liye bura lagta and you would have thought me as a psycho.',
        'body',
        'soft'
      ),
      p(
        'mera-haq',
        'Kyuki mera kya haq banta hai?',
        'hand-big',
        'tender'
      ),
      p(
        'as-a-friend',
        '(AND I DID IT AS A FRIEND.)',
        'stamp-yellow',
        'firm'
      ),
      p(
        'no-ehsaan',
        'Maine kabhi koi ehsaan nahi kiya hai.',
        'body',
        'firm'
      ),
      p(
        'stop-thinking',
        'So gurllll stop thinking like that ohk.',
        'hand-big',
        'joke'
      ),
    ],
  },
  {
    id: 'favour',
    layout: 'paper',
    tone: 'cream',
    decor: ['tape', 'smiley', 'arrow-curly'],
    paragraphs: [
      p(
        'did-more',
        "Tujhse zyada kiya hoga maine bohto ke liye intentionally unintentionally. I don't care.",
        'body',
        'soft'
      ),
      p(
        'favour-care',
        'Ohk, toh ye favour ki tu aise dikhata hai ya care karta hai?',
        'body',
        'joke'
      ),
      p(
        'priority-bond',
        'Ohk I AKSEPT ki I have a priority bond for you, but that is for my close ones also.',
        'sticky-lavender',
        'soft'
      ),
      p(
        'not-insecure',
        'Ab agar insecurity wo point hai toh damn that proves I\'m not insecure.',
        'hand',
        'firm'
      ),
    ],
  },
  {
    id: 'learned-no',
    layout: 'learned',
    tone: 'lavender',
    decor: ['tape', 'smiley', 'star'],
    paragraphs: [
      p(
        'self-doubt-fades',
        'Self doubt ki aadat I think dheere dheere chali jayegi.',
        'body',
        'soft'
      ),
      p(
        'situation-only-one',
        'Jaise padi thi kyuki tab situation ki wajah se laga tha ki I am the only one.',
        'body',
        'soft'
      ),
      p(
        'in-control',
        'Which is in my control. Mai apne aap ko hi badal sakta hu.',
        'body',
        'firm'
      ),
      p(
        'kabhi-na',
        'Kabhi kisi ko NA na kehna.',
        'hand',
        'tender'
      ),
      p(
        'taught-no',
        'You taught me to say NO. Care for myself first.',
        'lesson',
        'tender',
        { accentPhrases: ['NO', 'Care for myself first'] }
      ),
    ],
  },
  {
    id: 'better-man',
    layout: 'better-man',
    tone: 'pink',
    photo: 'memory-two',
    decor: ['heart', 'star', 'tape'],
    paragraphs: [
      p(
        'bet-on-that',
        'I can bet on that:',
        'annotation',
        'firm'
      ),
      p(
        'better-man',
        'YOU DEFINITELY MADE ME A BETTER MAN.',
        'poster',
        'tender'
      ),
      p(
        'changes-in-you',
        'AND I THINK (think kya definitely) TERE ANDAR BHI KUCH TO CHANGES LAYE HONGE MAINE HEHE.',
        'hand',
        'joke'
      ),
    ],
  },
  {
    id: 'compatibility',
    layout: 'paper-split',
    tone: 'cream',
    decor: ['tape', 'flower', 'arrow'],
    paragraphs: [
      p(
        'last-part-got',
        'And regarding that last part, OHK I got it.',
        'body',
        'soft'
      ),
      p(
        'definitely-compatible',
        'Definitely we are compatible.',
        'hand-big',
        'tender'
      ),
      p(
        'friends-best',
        'But for friends can be best friends (wo tere upar hai).',
        'body',
        'soft'
      ),
      p(
        'relationship-situations',
        'But for relationship our situations and those 1000 reasons are also correct kahi nahi kahi.',
        'body',
        'soft'
      ),
      p(
        'personal-thoughts',
        'But that is our personal thoughts.',
        'body',
        'soft'
      ),
      p(
        'not-society',
        "It's nothing to take with the SOCIETY ya college ya friends.",
        'annotation',
        'firm'
      ),
      p(
        'our-decision',
        'It\'s our decision always.',
        'hand-big',
        'tender'
      ),
    ],
  },
  {
    id: 'forever',
    layout: 'forever',
    tone: 'lavender',
    decor: ['tape', 'heart', 'sparkle', 'flower'],
    paragraphs: [
      p(
        'thank-forever',
        'BUT I will always thank you, forever.',
        'body',
        'tender'
      ),
      p('for-trusting', 'For trusting in me.', 'thank-line', 'tender'),
      p(
        'for-who-am-i',
        'For making me realise who am I.',
        'thank-line',
        'tender'
      ),
      p(
        'for-feeling',
        'And for this feeling I was never aware of that I can also experience.',
        'thank-line',
        'soft'
      ),
      p(
        'rona-nahi',
        '(ROna nahi BC apne liya bol raha hu.)',
        'sticky-pink',
        'joke'
      ),
    ],
  },
  {
    id: 'no-hesitation',
    layout: 'declaration',
    tone: 'cream',
    decor: ['tape', 'star', 'smiley'],
    paragraphs: [
      p(
        'no-hesitation',
        'THERE IS NO HESITATION FROM MY SIDE.',
        'declaration',
        'firm'
      ),
      p(
        'strong-besharam',
        'I know tussi ta strong ho aur besharam bhi (LOL).',
        'hand',
        'joke'
      ),
      p(
        'waha-se-bhi-nahi',
        'Toh waha se bhi nahi hogi.',
        'body',
        'soft'
      ),
      p(
        'fun-mode',
        'Again wahi fun wale mode me hi rehte hai.',
        'hand-big',
        'warm'
      ),
    ],
  },
  {
    id: 'corrections',
    layout: 'corrections',
    tone: 'violet',
    decor: ['ticket', 'arrow-doodle', 'star'],
    paragraphs: [
      p(
        'things-to-correct',
        'Things which need to be corrected are:',
        'annotation',
        'firm'
      ),
      p(
        'raat-lambi-baatein',
        'I think raat mein boht lambi baatein ho jaati hai.',
        'body',
        'soft'
      ),
      p(
        'sleep-cycle',
        'Reason maybe mujhe neend nahi aati ya teri sleep cycle kharab hai.',
        'body',
        'soft'
      ),
      p(
        'expensive',
        'But it can be ki I enjoy talking to you because as I said earlier you give me that thing which is expensive:',
        'route-to-time',
        'tender'
      ),
      p(
        'time',
        'TIME.',
        'time-word',
        'tender'
      ),
      p(
        'not-attachment',
        "And for that note, it's not attachment.",
        'hand',
        'soft'
      ),
    ],
  },
  {
    id: 'santorini',
    layout: 'postcard',
    tone: 'cream',
    photo: null,
    decor: ['postcard-stamp', 'star', 'sun'],
    paragraphs: [
      p(
        'future-unknown',
        "But as friends don't know ki life mein aagey kya hoga mera.",
        'body',
        'soft'
      ),
      p('relationship-wagera', 'Relationship wagera.', 'hand', 'soft'),
      p(
        'santorini-trip',
        'Agar single raha, nahi bhi raha, toh bhi will definitely take you on trip to SANTORINI.',
        'postcard-line',
        'bright',
        { accentPhrases: ['SANTORINI'] }
      ),
      p(
        'scuba-diving',
        'And I hope tu mujhe scuba diving karwayegi.',
        'underwater',
        'warm',
        { accentPhrases: ['scuba diving'] }
      ),
      p('lol', '(LOL.)', 'hand', 'joke'),
    ],
  },
  {
    id: 'finale',
    layout: 'finale',
    tone: 'final',
    photo: 'final-photo',
    decor: ['heart', 'star', 'sparkle', 'flower'],
    paragraphs: [
      p(
        'four-words',
        'And thanks for those 4 words you said for me.',
        'body',
        'tender'
      ),
      p(
        'never-knew-qualities',
        'I never knew that I had these qualities.',
        'body',
        'tender'
      ),
      p(
        'final-thanks',
        'THANK YOU KAIRU KI MAALKIN (HAHA).',
        'final-sign',
        'tender'
      ),
    ],
  },
];
