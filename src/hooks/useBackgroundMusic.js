import { useCallback, useEffect, useRef, useState } from 'react';

const CHORD_DURATION = 9.5;
const SCHEDULE_AHEAD = 5;
const DEFAULT_VOLUME = 7;

/*
 * An original, slow ambient loop: warm pads, soft felt-piano notes and an
 * occasional bell. Everything is synthesised in the browser with Web Audio.
 * No audio files, samples or third-party melodies are used.
 */
const PROGRESSION = [
  {
    name: 'Fmaj7',
    pad: [174.61, 220.0, 261.63, 329.63],
    melody: [349.23, 523.25, 440.0, 659.25],
  },
  {
    name: 'Dm7',
    pad: [146.83, 174.61, 220.0, 261.63],
    melody: [293.66, 440.0, 349.23, 523.25],
  },
  {
    name: 'Bbmaj7',
    pad: [116.54, 146.83, 174.61, 220.0],
    melody: [233.08, 349.23, 293.66, 440.0],
  },
  {
    name: 'Cadd9',
    pad: [130.81, 196.0, 293.66, 329.63],
    melody: [261.63, 392.0, 329.63, 523.25],
  },
  {
    name: 'Fmaj7',
    pad: [174.61, 220.0, 261.63, 329.63],
    melody: [349.23, 523.25, 440.0, 698.46],
  },
  {
    name: 'Am7',
    pad: [110.0, 164.81, 196.0, 261.63],
    melody: [220.0, 329.63, 261.63, 440.0],
  },
  {
    name: 'Bbmaj7',
    pad: [116.54, 146.83, 174.61, 220.0],
    melody: [233.08, 349.23, 293.66, 466.16],
  },
  {
    name: 'Cadd9',
    pad: [130.81, 196.0, 293.66, 329.63],
    melody: [261.63, 392.0, 329.63, 587.33],
  },
];

function buildImpulseResponse(context) {
  const seconds = 3.8;
  const length = Math.floor(context.sampleRate * seconds);
  const impulse = context.createBuffer(2, length, context.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = impulse.getChannelData(channel);
    for (let index = 0; index < length; index += 1) {
      const decay = Math.pow(1 - index / length, 3.1);
      data[index] = (Math.random() * 2 - 1) * decay * 0.65;
    }
  }
  return impulse;
}

export function useBackgroundMusic() {
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  const [isMuted, setIsMuted] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [error, setError] = useState('');
  const [supported, setSupported] = useState(true);

  const volumeRef = useRef(volume);
  const mutedRef = useRef(isMuted);
  const startedRef = useRef(false);
  const narrationPausedRef = useRef(false);
  const finaleRef = useRef(false);
  const endedRef = useRef(false);
  const contextRef = useRef(null);
  const masterRef = useRef(null);
  const musicBusRef = useRef(null);
  const filterRef = useRef(null);
  const schedulerRef = useRef(null);
  const nextChordTimeRef = useRef(0);
  const chordIndexRef = useRef(0);
  const activeNodesRef = useRef(new Set());

  const targetGain = useCallback(() => {
    if (!startedRef.current || mutedRef.current || narrationPausedRef.current) {
      return 0;
    }
    if (endedRef.current) return 0;
    const ui = Math.min(20, Math.max(0, volumeRef.current));
    const base = (ui / 100) * 0.82;
    return Math.min(0.2, base * (finaleRef.current ? 1.28 : 1));
  }, []);

  const applyGain = useCallback(
    (fadeSeconds = 0.8) => {
      const context = contextRef.current;
      const master = masterRef.current;
      if (!context || !master) return;
      const now = context.currentTime;
      const target = targetGain();
      const current = master.gain.value;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, current), now);
      master.gain.linearRampToValueAtTime(
        Math.max(0.0001, target),
        now + fadeSeconds
      );
    },
    [targetGain]
  );

  const registerNode = useCallback((node) => {
    activeNodesRef.current.add(node);
    node.addEventListener?.('ended', () => {
      activeNodesRef.current.delete(node);
    });
  }, []);

  const playPad = useCallback(
    (context, time, duration, frequencies) => {
      const bus = musicBusRef.current;
      if (!bus) return;

      frequencies.forEach((frequency, index) => {
        const pan = context.createStereoPanner?.();
        if (pan) pan.pan.value = (index - (frequencies.length - 1) / 2) * 0.24;

        const gain = context.createGain();
        const attack = 2.6 + index * 0.18;
        const release = 3.8;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.021, time + attack);
        gain.gain.setValueAtTime(0.021, time + duration);
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          time + duration + release
        );

        const tone = context.createOscillator();
        tone.type = index % 2 === 0 ? 'triangle' : 'sine';
        tone.frequency.setValueAtTime(frequency, time);
        tone.detune.setValueAtTime((index % 2 === 0 ? -1 : 1) * 4, time);

        const overtone = context.createOscillator();
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(frequency * 2, time);
        const overtoneGain = context.createGain();
        overtoneGain.gain.value = 0.09;

        tone.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        if (pan) {
          gain.connect(pan);
          pan.connect(bus);
        } else {
          gain.connect(bus);
        }

        const stopAt = time + duration + release + 0.1;
        tone.start(time);
        overtone.start(time);
        tone.stop(stopAt);
        overtone.stop(stopAt);
        registerNode(tone);
        registerNode(overtone);
      });
    },
    [registerNode]
  );

  const playPianoNote = useCallback(
    (context, time, frequency, velocity = 0.035, panValue = 0) => {
      const bus = musicBusRef.current;
      if (!bus) return;

      const pan = context.createStereoPanner?.();
      if (pan) pan.pan.value = panValue;

      const gain = context.createGain();
      const noteFilter = context.createBiquadFilter();
      noteFilter.type = 'lowpass';
      noteFilter.frequency.setValueAtTime(1900, time);
      noteFilter.Q.value = 0.45;

      const duration = 3.6;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(velocity, time + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      const fundamental = context.createOscillator();
      fundamental.type = 'sine';
      fundamental.frequency.setValueAtTime(frequency, time);

      const body = context.createOscillator();
      body.type = 'triangle';
      body.frequency.setValueAtTime(frequency, time);
      body.detune.setValueAtTime(-3, time);
      const bodyGain = context.createGain();
      bodyGain.gain.value = 0.22;

      const shimmer = context.createOscillator();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(frequency * 2.004, time);
      const shimmerGain = context.createGain();
      shimmerGain.gain.value = 0.08;

      fundamental.connect(gain);
      body.connect(bodyGain);
      bodyGain.connect(gain);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(gain);
      gain.connect(noteFilter);
      if (pan) {
        noteFilter.connect(pan);
        pan.connect(bus);
      } else {
        noteFilter.connect(bus);
      }

      const stopAt = time + duration + 0.05;
      fundamental.start(time);
      body.start(time);
      shimmer.start(time);
      fundamental.stop(stopAt);
      body.stop(stopAt);
      shimmer.stop(stopAt);
      registerNode(fundamental);
      registerNode(body);
      registerNode(shimmer);
    },
    [registerNode]
  );

  const playBell = useCallback(
    (context, time, frequency, velocity = 0.008) => {
      const bus = musicBusRef.current;
      if (!bus) return;
      const gain = context.createGain();
      const pan = context.createStereoPanner?.();
      if (pan) pan.pan.value = 0.35;
      const duration = 5;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(velocity, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      const tone = context.createOscillator();
      tone.type = 'sine';
      tone.frequency.setValueAtTime(frequency, time);
      const harmonic = context.createOscillator();
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(frequency * 2.01, time);
      const harmonicGain = context.createGain();
      harmonicGain.gain.value = 0.17;
      tone.connect(gain);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(gain);
      if (pan) {
        gain.connect(pan);
        pan.connect(bus);
      } else {
        gain.connect(bus);
      }
      tone.start(time);
      harmonic.start(time);
      const stopAt = time + duration + 0.1;
      tone.stop(stopAt);
      harmonic.stop(stopAt);
      registerNode(tone);
      registerNode(harmonic);
    },
    [registerNode]
  );

  const scheduleChord = useCallback(
    (context, time, chordIndex) => {
      const chord = PROGRESSION[chordIndex % PROGRESSION.length];
      playPad(context, time + 0.12, CHORD_DURATION + 1.4, chord.pad);

      const phrase = chordIndex % 4;
      const melodyOffsets = [
        [0.9, 3.4, 6.4],
        [1.2, 4.1, 7.1],
        [0.8, 3.1, 5.9],
        [1.4, 4.5, 7.4],
      ][phrase];
      melodyOffsets.forEach((offset, noteIndex) => {
        const scaleIndex = (chordIndex + noteIndex + phrase) % chord.melody.length;
        playPianoNote(
          context,
          time + offset,
          chord.melody[scaleIndex],
          noteIndex === 0 ? 0.033 : 0.021,
          noteIndex % 2 === 0 ? -0.17 : 0.19
        );
      });

      if (chordIndex % 3 === 1) {
        playBell(
          context,
          time + 7.6,
          chord.melody[(chordIndex + 2) % chord.melody.length] * 2,
          0.0068
        );
      }
    },
    [playBell, playPad, playPianoNote]
  );

  const scheduleAhead = useCallback(() => {
    const context = contextRef.current;
    if (!context || context.state !== 'running') return;
    const horizon = context.currentTime + SCHEDULE_AHEAD;
    if (nextChordTimeRef.current < context.currentTime - 1.5) {
      nextChordTimeRef.current = context.currentTime + 0.2;
    }
    while (nextChordTimeRef.current < horizon) {
      scheduleChord(
        context,
        nextChordTimeRef.current,
        chordIndexRef.current
      );
      nextChordTimeRef.current += CHORD_DURATION;
      chordIndexRef.current += 1;
    }
  }, [scheduleChord]);

  const ensureGraph = useCallback(() => {
    if (contextRef.current) return contextRef.current;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setSupported(false);
      setError('Web Audio is not available in this browser.');
      return null;
    }

    const context = new AudioContextClass();
    const master = context.createGain();
    master.gain.value = 0.0001;
    master.connect(context.destination);

    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2300;
    filter.Q.value = 0.4;

    const musicBus = context.createGain();
    musicBus.gain.value = 1;
    musicBus.connect(filter);

    const dry = context.createGain();
    dry.gain.value = 0.92;
    filter.connect(dry);
    dry.connect(master);

    const reverb = context.createConvolver();
    try {
      reverb.buffer = buildImpulseResponse(context);
    } catch {
      // If impulse creation fails, dry audio still works.
    }
    const wet = context.createGain();
    wet.gain.value = 0.22;
    filter.connect(reverb);
    reverb.connect(wet);
    wet.connect(master);

    contextRef.current = context;
    masterRef.current = master;
    filterRef.current = filter;
    musicBusRef.current = musicBus;
    return context;
  }, []);

  const beginScheduler = useCallback(() => {
    const context = contextRef.current;
    if (!context || schedulerRef.current) return;
    nextChordTimeRef.current = context.currentTime + 0.25;
    scheduleAhead();
    schedulerRef.current = window.setInterval(scheduleAhead, 300);
  }, [scheduleAhead]);

  const start = useCallback(() => {
    if (startedRef.current) {
      if (contextRef.current?.state === 'suspended') {
        contextRef.current.resume().catch(() => {});
      }
      return;
    }
    const context = ensureGraph();
    if (!context) return;
    setIsStarted(true);
    startedRef.current = true;
    endedRef.current = false;
    setError('');

    const kickoff = () => {
      try {
        context.resume();
      } catch {
        // The click should already have unlocked audio; if not, controls retry.
      }
      applyGain(4.2);
      beginScheduler();
    };
    if (context.state === 'suspended') {
      context
        .resume()
        .then(kickoff)
        .catch(() => {
          setError('Tap the music control once to wake the audio engine.');
        });
    } else {
      kickoff();
    }
  }, [applyGain, beginScheduler, ensureGraph]);

  const setVolume = useCallback(
    (value) => {
      const next = Math.min(20, Math.max(0, Number(value)));
      volumeRef.current = next;
      setVolumeState(next);
      if (next > 0 && mutedRef.current) {
        mutedRef.current = false;
        setIsMuted(false);
      }
      applyGain(0.18);
    },
    [applyGain]
  );

  const setMuted = useCallback(
    (value) => {
      const next = Boolean(value);
      mutedRef.current = next;
      setIsMuted(next);
      if (!next && startedRef.current) {
        contextRef.current?.resume().catch(() => {});
      }
      applyGain(1);
    },
    [applyGain]
  );

  const toggleMuted = useCallback(() => {
    setMuted(!mutedRef.current);
  }, [setMuted]);

  const setNarrationPaused = useCallback(
    (paused) => {
      narrationPausedRef.current = Boolean(paused);
      applyGain(paused ? 0.7 : 1.1);
    },
    [applyGain]
  );

  const setFinale = useCallback(
    (isFinale) => {
      if (finaleRef.current === Boolean(isFinale)) return;
      finaleRef.current = Boolean(isFinale);
      applyGain(5);
    },
    [applyGain]
  );

  const setEnded = useCallback(
    (isEnded) => {
      if (endedRef.current === Boolean(isEnded)) return;
      endedRef.current = Boolean(isEnded);
      applyGain(isEnded ? 8 : 3);
    },
    [applyGain]
  );

  useEffect(() => {
    return () => {
      if (schedulerRef.current) {
        clearInterval(schedulerRef.current);
        schedulerRef.current = null;
      }
      activeNodesRef.current.forEach((node) => {
        try {
          node.stop?.();
        } catch {
          // Nodes that already ended are safe to ignore.
        }
      });
      activeNodesRef.current.clear();
      if (contextRef.current && contextRef.current.state !== 'closed') {
        contextRef.current.close().catch(() => {});
      }
      contextRef.current = null;
    };
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      const context = contextRef.current;
      if (!context || !startedRef.current) return;
      if (document.visibilityState === 'visible') {
        if (context.state === 'suspended') {
          context.resume().catch(() => {});
        }
        nextChordTimeRef.current = Math.max(
          nextChordTimeRef.current,
          context.currentTime + 0.2
        );
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return {
    volume,
    setVolume,
    isMuted,
    setMuted,
    toggleMuted,
    isStarted,
    supported,
    error,
    start,
    setNarrationPaused,
    setFinale,
    setEnded,
  };
}
