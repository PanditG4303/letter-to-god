import { letterMoments } from '../data/letter.js';

const WORD_CHAR_RE = /[\p{L}\p{N}]/u;
const TERMINAL_RE = /[.!?]["'’”)\]]*$/u;
const EMOJI_RE = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u200D]/gu;
const LEADING_TRIM_RE = /^[^\p{L}\p{N}]+/u;
const TRAILING_TRIM_RE = /[^\p{L}\p{N}]+$/u;

const HINGLISH_MARKERS = new Set(
  `
  aagey aaj anjaane aap apne apni aur baat badal banaya bas bhi boht chaiye
  chale chali chalta chale chorr damnn dheere dikhata dilati dusro ek farak
  ghatiya gussa hai hain hoga hoge honge hota hoti hua hui hum isko jab jau
  kabhi kahi kahu kar karta karti karwa karwayegi kya kyuki lagta lagunga
  laye leke liya liye log lena mai maine mein meri mera mere mujhe milta
  milti muje na nahi naraz neend padi raha rahi rahe raat sakta sakti samajh
  se shaadi shayad tab tak tareeka tera tere teri toh tu tum tussi tujhe
  tujhse ulta wajah waqt yaar yrr zyada
  `.trim().split(/\s+/)
);

const LANGUAGE_BY_SCRIPT_RE = /[\u0900-\u097F]/u;

function stripEmoji(value) {
  return value.replace(EMOJI_RE, '').replace(/\s+/g, ' ').trim();
}

function cleanForCompare(value) {
  return value
    .replace(EMOJI_RE, '')
    .replace(LEADING_TRIM_RE, '')
    .replace(TRAILING_TRIM_RE, '')
    .toLowerCase();
}

function hasWordCharacter(value) {
  return WORD_CHAR_RE.test(value);
}

function tokenizeParagraph(text) {
  const matches = [...text.matchAll(/\S+/gu)];
  return matches.map((match, index) => {
    const raw = match[0];
    const speech = stripEmoji(raw);
    return {
      raw,
      speech,
      isWord: hasWordCharacter(speech),
      index,
    };
  });
}

function attachSentences(block) {
  const tokens = tokenizeParagraph(block.text);
  const sentences = [];
  let current = [];
  let sentenceIndex = 0;
  let wordInBlockIndex = 0;
  const words = [];

  const flush = () => {
    if (!current.length) return;
    const sentence = {
      id: `${block.id}-s${sentenceIndex}`,
      index: sentenceIndex,
      tokens: current,
      words: current.filter((token) => token.isWord),
    };
    sentences.push(sentence);
    sentenceIndex += 1;
    current = [];
  };

  tokens.forEach((token) => {
    const paragraphToken = { ...token };
    if (paragraphToken.isWord) {
      paragraphToken.wordIndex = wordInBlockIndex;
      paragraphToken.sentenceIndex = sentenceIndex;
      paragraphToken.sentenceId = `${block.id}-s${sentenceIndex}`;
      wordInBlockIndex += 1;
      words.push(paragraphToken);
    }
    current.push(paragraphToken);

    if (paragraphToken.isWord && TERMINAL_RE.test(paragraphToken.speech)) {
      flush();
    }
  });

  flush();

  // A block that starts or ends with decoration tokens can create an
  // empty-ish trailing sentence. Keep only sentences with actual text.
  const usefulSentences = sentences.filter((sentence) =>
    sentence.tokens.some((token) => token.raw.trim())
  );

  return { tokens, sentences: usefulSentences, words };
}

function markAccents(words, phrases = []) {
  if (!phrases.length) return;
  const normalized = words.map((word) => cleanForCompare(word.speech));

  phrases.forEach((phrase) => {
    const phraseParts = phrase
      .split(/\s+/)
      .map((part) => cleanForCompare(part))
      .filter(Boolean);
    if (!phraseParts.length) return;

    for (let start = 0; start <= normalized.length - phraseParts.length; start += 1) {
      const matches = phraseParts.every(
        (part, offset) => normalized[start + offset] === part
      );
      if (matches) {
        phraseParts.forEach((_, offset) => {
          words[start + offset].accent = true;
        });
      }
    }
  });
}

function detectLanguage(text) {
  if (LANGUAGE_BY_SCRIPT_RE.test(text)) return 'hi';
  const tokens = text
    .toLowerCase()
    .replace(/[^\p{L}\s']/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return 'en';
  const hinglishCount = tokens.filter((token) => HINGLISH_MARKERS.has(token)).length;
  return hinglishCount >= 1 ? 'hinglish' : 'en';
}

const MOOD_PAUSE = {
  tender: 680,
  soft: 470,
  warm: 300,
  joke: 130,
  firm: 330,
  bright: 260,
  normal: 360,
};

function punctuationPause(text) {
  if (/\?["'’”)\]]*$/.test(text)) return 180;
  if (/!["'’”)\]]*$/.test(text)) return 120;
  if (/\."[”’]?$/.test(text)) return 80;
  return 0;
}

function chunkSentence(sentenceWords, segmentBase) {
  const chunks = [];
  let current = [];
  let length = 0;

  const flush = () => {
    if (!current.length) return;
    chunks.push(current);
    current = [];
    length = 0;
  };

  sentenceWords.forEach((word) => {
    current.push(word);
    length += word.speech.length + 1;
    const endsClause = /[,;:—-]["'’”)\]]*$/u.test(word.speech);
    if ((length >= 150 && endsClause) || length >= 235) {
      flush();
    }
  });
  flush();

  return chunks.map((chunk, index) => {
    const speechText = chunk.map((word) => word.speech).join(' ').trim();
    const lastOfBlock = index === chunks.length - 1;
    return {
      ...segmentBase,
      id: `${segmentBase.sentenceId}-c${index}`,
      words: chunk,
      wordIds: chunk.map((word) => word.id),
      speechText,
      language: detectLanguage(speechText),
      isLastChunkOfSentence: lastOfBlock,
      estimatedMs: estimateSpeechMs(chunk, speechText),
    };
  });
}

function estimateSpeechMs(words, speechText) {
  const base = words.reduce((total, word) => {
    const punctuationBonus = /[,;:]$/.test(word.speech) ? 80 : 0;
    return total + 300 + Math.min(260, word.speech.length * 22) + punctuationBonus;
  }, 250);
  return Math.max(1000, base + Math.min(800, speechText.length * 2));
}

function createSegmentsForBlock(block) {
  const segments = [];
  block.sentences.forEach((sentence) => {
    const sentenceSegments = chunkSentence(sentence.words, {
      blockId: block.id,
      sentenceId: sentence.id,
      sentenceIndex: sentence.index,
      mood: block.mood,
      voiceStyle: block.style,
    });
    sentenceSegments.forEach((segment, index) => {
      const isLastOfSentence = index === sentenceSegments.length - 1;
      const isOnlySentence = block.sentences.length === 1;
      const isLastSentence =
        sentence.index === block.sentences[block.sentences.length - 1].index;
      const isBlockEnd = isLastOfSentence && isLastSentence;
      const isJoke = block.mood === 'joke';
      const betweenSentencePause = isLastOfSentence && !isBlockEnd
        ? isJoke
          ? 90
          : 170
        : 55;
      const pauseAfter = isBlockEnd
        ? MOOD_PAUSE[block.mood] ?? MOOD_PAUSE.normal
        : betweenSentencePause + punctuationPause(segment.speechText);
      segments.push({
        ...segment,
        isBlockEnd,
        pauseAfter,
        totalSentencesInBlock: block.sentences.length,
        isOnlySentence,
      });
    });
  });
  return segments;
}

function buildLetterModel(moments) {
  const blocks = [];
  const momentsWithBlocks = [];
  let totalWords = 0;
  let totalSentences = 0;

  moments.forEach((moment) => {
    const parsedParagraphs = moment.paragraphs.map((paragraph) => {
      const parsed = attachSentences(paragraph);
      markAccents(parsed.words, paragraph.accentPhrases);
      const block = {
        ...paragraph,
        ...parsed,
      };
      blocks.push(block);
      return block;
    });

    momentsWithBlocks.push({ ...moment, blocks: parsedParagraphs });
  });

  const words = [];
  blocks.forEach((block) => {
    block.words.forEach((word) => {
      word.id = `${block.id}-w${word.wordIndex}`;
      word.blockId = block.id;
      word.sentenceId = `${block.id}-s${word.sentenceIndex}`;
      if (word.accent === undefined) word.accent = false;
      word.ordinal = totalWords;
      word.blockStyle = block.style;
      words.push(word);
      totalWords += 1;
    });
    totalSentences += block.sentences.length;
  });

  const segments = blocks.flatMap(createSegmentsForBlock);
  let elapsedWordCount = 0;
  segments.forEach((segment) => {
    segment.startOrdinal = segment.words[0].ordinal;
    segment.endOrdinal = segment.words[segment.words.length - 1].ordinal;
    segment.startWordCount = elapsedWordCount;
    elapsedWordCount += segment.words.length;
    segment.totalWordsBefore = segment.startWordCount;
  });

  const wordToSegment = new Map();
  segments.forEach((segment) => {
    segment.words.forEach((word) => wordToSegment.set(word.id, segment.id));
  });

  const blockById = new Map(blocks.map((block) => [block.id, block]));
  const wordById = new Map(words.map((word) => [word.id, word]));
  const segmentById = new Map(segments.map((segment) => [segment.id, segment]));

  const finalBlockIds = momentsWithBlocks
    .slice(-1)
    .flatMap((moment) => moment.blocks.map((block) => block.id));

  return {
    moments: momentsWithBlocks,
    blocks,
    words,
    segments,
    blockById,
    wordById,
    segmentById,
    wordToSegment,
    totalWords,
    totalSentences,
    finalBlockIds,
  };
}

export const letterModel = buildLetterModel(letterMoments);
export const narrationSegments = letterModel.segments;
export const totalLetterWords = letterModel.totalWords;
