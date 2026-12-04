import { useEffect, useRef } from 'react';
import { useNarration } from '../context/NarrationContext.jsx';

/**
 * The recording owns the timing. We mirror its current word into the letter
 * using data attributes, avoiding a re-render of thousands of words.
 */
export function NarrationEffects() {
  const {
    currentWordId,
    currentSentenceId,
    currentOrdinal,
    status,
    completed,
  } = useNarration();
  const lastOrdinalRef = useRef(-1);
  const scrollLockRef = useRef(0);

  useEffect(() => {
    if (!currentWordId) {
      if (status === 'loading' || status === 'playing' || completed) {
        document
          .querySelectorAll('.letter-word.is-current, .letter-word.is-spoken')
          .forEach((word) => word.classList.remove('is-current', 'is-spoken'));
        document
          .querySelectorAll('.letter-sentence.is-active-sentence')
          .forEach((sentence) => sentence.classList.remove('is-active-sentence'));
      }
      lastOrdinalRef.current = -1;
      return;
    }

    const current = document.querySelector(
      `.letter-word[data-word-id="${CSS.escape(currentWordId)}"]`
    );
    if (!current) return;

    const activeSentence = document.querySelector(
      '.letter-sentence.is-active-sentence'
    );
    if (activeSentence && activeSentence !== current.closest('.letter-sentence')) {
      activeSentence.classList.remove('is-active-sentence');
    }
    current.closest('.letter-sentence')?.classList.add('is-active-sentence');

    document.querySelectorAll('.letter-word.is-current').forEach((word) => {
      if (word !== current) {
        word.classList.remove('is-current');
        word.classList.add('is-spoken');
      }
    });

    if (currentOrdinal >= lastOrdinalRef.current) {
      const block = current.closest('.letter-block');
      if (block) {
        block.querySelectorAll('.letter-word').forEach((word) => {
          const ordinal = Number(word.dataset.wordOrdinal);
          if (ordinal <= currentOrdinal) word.classList.add('is-spoken');
        });
      }
    }

    current.classList.add('is-current', 'is-spoken');
    lastOrdinalRef.current = currentOrdinal;
  }, [completed, currentOrdinal, currentSentenceId, currentWordId, status]);

  useEffect(() => {
    if (completed) {
      document.querySelectorAll('.letter-word').forEach((word) => {
        word.classList.add('is-spoken');
        word.classList.remove('is-current');
      });
      document
        .querySelectorAll('.letter-sentence.is-active-sentence')
        .forEach((sentence) => sentence.classList.remove('is-active-sentence'));
    }
  }, [completed]);

  useEffect(() => {
    if (status !== 'playing' || !currentSentenceId) return;
    const now = performance.now();
    if (now - scrollLockRef.current < 900) return;

    const sentence = document.querySelector(
      `.letter-sentence[data-sentence-id="${CSS.escape(currentSentenceId)}"]`
    );
    if (!sentence) return;
    const block = sentence.closest('.letter-block') || sentence;
    const rect = block.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const topSafe = 110;
    const bottomSafe = viewportHeight - 185;
    const isComfortable = rect.top >= topSafe && rect.bottom <= bottomSafe;
    if (isComfortable) return;

    scrollLockRef.current = now;
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    block.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  }, [currentSentenceId, status]);

  return null;
}
