import { useCallback, useEffect, useRef, useState } from 'react';
import { letterModel, narrationSegments, totalLetterWords } from '../lib/letterModel.js';
import narrationTimings from '../data/narrationTimings.json';

export const NARRATION_AUDIO_SRC = '/assets/audio/narration.mp3';

const WORDS = letterModel.words;
const TIMING_DURATION = Number(narrationTimings.duration) || 540;
const CLOCK_UPDATE_MS = 160;

function estimateTimings(duration) {
  const totalEstimated = narrationSegments.reduce(
    (total, segment) => total + segment.estimatedMs + segment.pauseAfter,
    0
  );
  const scale = duration / Math.max(1, totalEstimated);
  let clock = 0;
  const times = [];

  narrationSegments.forEach((segment) => {
    const weights = segment.words.map((word) => {
      const punctuation = /[,;:]$/.test(word.speech) ? 55 : 0;
      return 150 + Math.min(230, word.speech.length * 18) + punctuation;
    });
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0) || 1;
    const span = Math.max(240, segment.estimatedMs) * scale;

    segment.words.forEach((_, index) => {
      const start =
        clock + (weights.slice(0, index).reduce((sum, weight) => sum + weight, 0) / totalWeight) * span;
      const end = Math.min(
        duration - 0.05,
        clock +
          (weights.slice(0, index + 1).reduce((sum, weight) => sum + weight, 0) / totalWeight) *
            span
      );
      times.push([start, Math.max(start + 0.06, end)]);
    });

    clock += span + segment.pauseAfter * scale;
  });

  const last = times[times.length - 1];
  if (last) last[1] = duration;
  return times;
}

const TIMINGS_AVAILABLE =
  Array.isArray(narrationTimings.words) &&
  narrationTimings.words.length === WORDS.length &&
  narrationTimings.words.every(
    (pair) => Array.isArray(pair) && Number.isFinite(pair[0]) && Number.isFinite(pair[1])
  );

const TIMINGS = TIMINGS_AVAILABLE
  ? narrationTimings.words
  : estimateTimings(TIMING_DURATION);

function findTimingIndex(time) {
  if (!TIMINGS.length) return 0;
  if (time <= TIMINGS[0][0]) return 0;
  let low = 0;
  let high = TIMINGS.length - 1;
  let found = 0;
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (TIMINGS[middle][0] <= time) {
      found = middle;
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return found;
}

function isAudioSupported() {
  return typeof window !== 'undefined' && Boolean(window.HTMLAudioElement);
}

export function useNarration() {
  const [supported] = useState(isAudioSupported);
  const [status, setStatusState] = useState(() =>
    isAudioSupported() ? 'idle' : 'unsupported'
  );
  const [narrationVolume, setNarrationVolumeState] = useState(1);
  const [rate, setRateState] = useState(0.9);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(TIMING_DURATION);
  const [currentWordId, setCurrentWordId] = useState(null);
  const [currentSentenceId, setCurrentSentenceId] = useState(null);
  const [currentBlockId, setCurrentBlockId] = useState(null);
  const [currentOrdinal, setCurrentOrdinal] = useState(-1);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);

  const audioRef = useRef(null);
  const statusRef = useRef(status);
  const volumeRef = useRef(narrationVolume);
  const rateRef = useRef(rate);
  const progressRef = useRef(0);
  const durationRef = useRef(TIMING_DURATION);
  const scaleRef = useRef(1);
  const ordinalRef = useRef(-1);
  const lastProgressPaintRef = useRef(0);
  const tickerRef = useRef(0);
  const completedRef = useRef(false);
  const intentRef = useRef('pause');
  const primingRef = useRef(false);
  const primedRef = useRef(false);
  const resumeAfterPrimeRef = useRef(false);

  const updateStatus = useCallback((nextStatus) => {
    statusRef.current = nextStatus;
    setStatusState(nextStatus);
  }, []);

  const syncToTime = useCallback((mediaTime, force = false) => {
    const clamped = Math.max(0, Math.min(durationRef.current, Number(mediaTime) || 0));
    const contentTime = clamped / Math.max(0.01, scaleRef.current);
    const index = findTimingIndex(contentTime);
    const word = WORDS[index];

    if (word && index !== ordinalRef.current) {
      ordinalRef.current = index;
      setCurrentWordId(word.id);
      setCurrentSentenceId(word.sentenceId);
      setCurrentBlockId(word.blockId);
      setCurrentOrdinal(index);
    }

    const now = performance.now();
    if (
      force ||
      now - lastProgressPaintRef.current > CLOCK_UPDATE_MS ||
      clamped >= durationRef.current - 0.05
    ) {
      lastProgressPaintRef.current = now;
      progressRef.current = (clamped / Math.max(0.01, durationRef.current)) * 100;
      setProgress(Math.min(100, Math.max(0, progressRef.current)));
    }
  }, []);

  const stopTicker = useCallback(() => {
    if (tickerRef.current) {
      window.cancelAnimationFrame(tickerRef.current);
      tickerRef.current = 0;
    }
  }, []);

  const startTicker = useCallback(() => {
    stopTicker();
    const tick = () => {
      const audio = audioRef.current;
      if (!audio) return;
      syncToTime(audio.currentTime);
      if (!audio.paused && !audio.ended) {
        tickerRef.current = window.requestAnimationFrame(tick);
      }
    };
    tickerRef.current = window.requestAnimationFrame(tick);
  }, [stopTicker, syncToTime]);

  const markEnded = useCallback(() => {
    const audio = audioRef.current;
    stopTicker();
    intentRef.current = 'pause';
    syncToTime(durationRef.current, true);
    setProgress(100);
    setCompleted(true);
    completedRef.current = true;
    updateStatus('ended');
    if (audio) {
      const lastIndex = WORDS.length - 1;
      const lastWord = WORDS[lastIndex];
      if (lastWord) {
        ordinalRef.current = lastIndex;
        setCurrentWordId(lastWord.id);
        setCurrentSentenceId(lastWord.sentenceId);
        setCurrentBlockId(lastWord.blockId);
        setCurrentOrdinal(lastIndex);
      }
    }
  }, [stopTicker, syncToTime, updateStatus]);

  const resetProgress = useCallback(() => {
    ordinalRef.current = -1;
    progressRef.current = 0;
    setProgress(0);
    setCurrentWordId(null);
    setCurrentSentenceId(null);
    setCurrentBlockId(null);
    setCurrentOrdinal(-1);
    setCompleted(false);
    completedRef.current = false;
    lastProgressPaintRef.current = 0;
  }, []);

  const playFromCurrent = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    intentRef.current = 'play';
    setError('');
    updateStatus('loading');
    const attempt = audio.play();
    if (!attempt?.then) {
      updateStatus('playing');
      startTicker();
      return;
    }
    attempt
      .then(() => {
        if (intentRef.current !== 'play') {
          audio.pause();
          return;
        }
        updateStatus('playing');
        syncToTime(audio.currentTime, true);
        startTicker();
      })
      .catch((reason) => {
        if (reason?.name === 'AbortError') return;
        updateStatus('paused');
        if (reason?.name === 'NotAllowedError') {
          setError('Your browser paused the recording. Press play once and it will continue.');
        } else {
          setError('The narration recording could not start. Press play to try again.');
        }
      });
  }, [startTicker, syncToTime, updateStatus]);

  useEffect(() => {
    if (!supported) return undefined;
    const audio = document.createElement('audio');
    audio.id = 'narration-audio';
    audio.hidden = true;
    audio.preload = 'auto';
    audio.src = NARRATION_AUDIO_SRC;
    audio.volume = volumeRef.current;
    audio.playbackRate = rateRef.current;
    audio.setAttribute('playsinline', '');
    audio.setAttribute('aria-hidden', 'true');
    document.body.appendChild(audio);
    audioRef.current = audio;

    const onLoadedMetadata = () => {
      const realDuration = Number(audio.duration);
      if (Number.isFinite(realDuration) && realDuration > 0) {
        durationRef.current = realDuration;
        scaleRef.current = realDuration / Math.max(0.01, TIMING_DURATION);
        setDuration(realDuration);
      }
      setReady(true);
    };
    const onCanPlay = () => setReady(true);
    const onPlaying = () => {
      if (primingRef.current) return;
      updateStatus('playing');
      syncToTime(audio.currentTime, true);
      startTicker();
    };
    const onPause = () => {
      if (primingRef.current || completedRef.current) return;
      if (statusRef.current === 'playing' || statusRef.current === 'loading') {
        updateStatus('paused');
      }
      stopTicker();
    };
    const onWaiting = () => {
      if (intentRef.current !== 'play' || primingRef.current) return;
      updateStatus('loading');
    };
    const onTimeUpdate = () => {
      if (!audio.paused && !audio.ended) syncToTime(audio.currentTime);
    };
    const onSeeking = () => syncToTime(audio.currentTime, true);
    const onEnded = () => markEnded();
    const onError = () => {
      updateStatus('error');
      setError('The narration recording could not load. The letter is still readable.');
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('seeking', onSeeking);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    audio.load();

    return () => {
      stopTicker();
      audio.pause();
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('seeking', onSeeking);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.removeAttribute('src');
      audio.load();
      audio.remove();
      audioRef.current = null;
    };
  }, [markEnded, startTicker, stopTicker, supported, syncToTime, updateStatus]);

  useEffect(() => {
    return () => {
      stopTicker();
    };
  }, [stopTicker]);

  const prime = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || primedRef.current || primingRef.current) return;
    primingRef.current = true;
    resumeAfterPrimeRef.current = false;
    const wasMuted = audio.muted;
    audio.muted = true;
    const attempt = audio.play();
    if (!attempt?.then) {
      primingRef.current = false;
      audio.pause();
      audio.currentTime = 0;
      audio.muted = wasMuted;
      return;
    }
    attempt
      .then(() => {
        primedRef.current = true;
        audio.pause();
        audio.currentTime = 0;
        audio.muted = wasMuted;
        primingRef.current = false;
        if (resumeAfterPrimeRef.current) {
          resumeAfterPrimeRef.current = false;
          playFromCurrent();
        }
      })
      .catch(() => {
        audio.muted = wasMuted;
        primingRef.current = false;
        audio.pause();
        audio.currentTime = 0;
        if (resumeAfterPrimeRef.current) {
          resumeAfterPrimeRef.current = false;
          updateStatus('paused');
          setError('Your browser paused the recording. Press play once and it will continue.');
        }
      });
  }, [playFromCurrent, updateStatus]);

  const start = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !supported) {
      setError('This browser cannot play the narration recording.');
      updateStatus('unsupported');
      return;
    }
    if (statusRef.current === 'playing' || statusRef.current === 'loading') return;
    if (primingRef.current) {
      resumeAfterPrimeRef.current = true;
      return;
    }

    const shouldRestart =
      completedRef.current ||
      statusRef.current === 'ended' ||
      audio.currentTime >= durationRef.current - 0.15;
    if (shouldRestart) {
      audio.currentTime = 0;
      resetProgress();
    }
    playFromCurrent();
  }, [playFromCurrent, resetProgress, supported, updateStatus]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (statusRef.current !== 'playing' && statusRef.current !== 'loading') return;
    intentRef.current = 'pause';
    audio.pause();
    stopTicker();
    updateStatus('paused');
  }, [stopTicker, updateStatus]);

  const resume = useCallback(() => {
    if (!audioRef.current) return;
    if (statusRef.current === 'ended') {
      audioRef.current.currentTime = 0;
      resetProgress();
    }
    playFromCurrent();
  }, [playFromCurrent, resetProgress]);

  const restart = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    stopTicker();
    audio.currentTime = 0;
    resetProgress();
    setError('');
    playFromCurrent();
  }, [playFromCurrent, resetProgress, stopTicker]);

  const seek = useCallback(
    (fraction) => {
      const audio = audioRef.current;
      if (!audio) return;
      const next = Math.min(0.999, Math.max(0, Number(fraction) || 0));
      const target = next * durationRef.current;
      audio.currentTime = target;
      syncToTime(target, true);
      if (statusRef.current === 'ended') {
        setCompleted(false);
        completedRef.current = false;
        updateStatus('paused');
      }
    },
    [syncToTime, updateStatus]
  );

  const setRate = useCallback((value) => {
    const next = Math.min(1.25, Math.max(0.75, Number(value)));
    rateRef.current = next;
    setRateState(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
      if ('preservesPitch' in audioRef.current) audioRef.current.preservesPitch = true;
    }
  }, []);

  const setNarrationVolume = useCallback((value) => {
    const next = Math.min(1, Math.max(0, Number(value)));
    volumeRef.current = next;
    setNarrationVolumeState(next);
    if (audioRef.current) audioRef.current.volume = next;
  }, []);

  const estimatedTotalMs = duration * 1000;
  const estimatedRemainingMs = Math.max(0, estimatedTotalMs * (1 - progress / 100));
  const canPlay = supported && status !== 'loading';
  const isPlaying = status === 'playing' || status === 'loading';
  const isPaused = status === 'paused' || status === 'error';
  const hasEnded = status === 'ended';
  const hasStarted = status !== 'idle' && status !== 'unsupported';

  return {
    supported,
    ready,
    rate,
    setRate,
    narrationVolume,
    setNarrationVolume,
    status,
    syncMode:
      status === 'ended'
        ? 'complete'
        : TIMINGS_AVAILABLE
          ? 'timed'
          : 'estimated',
    timingSource: TIMINGS_AVAILABLE ? 'recording' : 'estimated',
    error,
    duration,
    currentWordId,
    currentSentenceId,
    currentBlockId,
    currentOrdinal,
    completed,
    progress,
    estimatedRemainingMs,
    estimatedTotalMs,
    totalWords: totalLetterWords,
    canPlay,
    isPlaying,
    isPaused,
    hasEnded,
    hasStarted,
    start,
    pause,
    resume,
    restart,
    prime,
    seek,
  };
}
