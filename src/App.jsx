import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { Envelope } from './components/Envelope.jsx';
import { Letter } from './components/Letter.jsx';
import { AccessSheet } from './components/AccessSheet.jsx';
import { AudioPlayer } from './components/AudioPlayer.jsx';
import { NarrationContext } from './context/NarrationContext.jsx';
import { useNarration } from './hooks/useNarration.js';
import { useBackgroundMusic } from './hooks/useBackgroundMusic.js';
import {
  checkAccessToken,
  hasUnsealedAccess,
  saveUnsealedAccess,
} from './config/access.js';

export default function App() {
  const [unlocked, setUnlocked] = useState(
    () => hasUnsealedAccess() || checkAccessToken()
  );
  const [gateOpen, setGateOpen] = useState(false);
  const [opening, setOpening] = useState(false);
  const [entered, setEntered] = useState(false);
  const [pauseMusicWithNarration, setPauseMusicWithNarration] = useState(true);
  const openTimerRef = useRef(null);
  const narrationStartedRef = useRef(false);
  const reduceMotion = useReducedMotion();

  const narration = useNarration();
  const music = useBackgroundMusic();

  useEffect(() => {
    if (!unlocked && checkAccessToken()) {
      saveUnsealedAccess();
      setUnlocked(true);
      const url = new URL(window.location.href);
      url.searchParams.delete('key');
      window.history.replaceState({}, '', url);
    }
  }, [unlocked]);

  useEffect(() => {
    const preventContextMenu = (event) => {
      if (event.target.closest('input, textarea, select')) return;
      event.preventDefault();
    };
    const preventImageDrag = (event) => {
      if (event.target instanceof HTMLImageElement) event.preventDefault();
    };
    const preventCasualCopy = (event) => {
      const active = document.activeElement;
      if (active && ['INPUT', 'TEXTAREA'].includes(active.tagName)) return;
      event.preventDefault();
    };
    document.addEventListener('contextmenu', preventContextMenu);
    document.addEventListener('dragstart', preventImageDrag);
    document.addEventListener('copy', preventCasualCopy);
    return () => {
      document.removeEventListener('contextmenu', preventContextMenu);
      document.removeEventListener('dragstart', preventImageDrag);
      document.removeEventListener('copy', preventCasualCopy);
    };
  }, []);

  useEffect(() => {
    if (!entered) return undefined;
    const timer = window.setTimeout(() => {
      if (narrationStartedRef.current) return;
      narrationStartedRef.current = true;
      narration.start();
    }, 700);
    return () => window.clearTimeout(timer);
    // The narration controls are intentionally stable for the life of the letter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered]);

  useEffect(() => {
    if (!entered) return;
    const shouldPause =
      pauseMusicWithNarration && narration.status === 'paused';
    music.setNarrationPaused(shouldPause);
  }, [
    entered,
    music.setNarrationPaused,
    narration.status,
    pauseMusicWithNarration,
  ]);

  useEffect(() => {
    if (!entered) return;
    music.setEnded(narration.status === 'ended');
  }, [entered, music.setEnded, narration.status]);

  useEffect(() => {
    if (!entered) return;
    const finale = narration.progress >= 92 && narration.status !== 'ended';
    music.setFinale(finale);
  }, [entered, music.setFinale, narration.progress, narration.status]);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const beginOpening = () => {
    if (opening || entered) return;
    setGateOpen(false);
    setOpening(true);
    // Unlock the audio element inside the click gesture so the recording can
    // start automatically once the letter is on screen.
    narration.prime();
    music.start();
    window.scrollTo({ top: 0, behavior: 'auto' });
    openTimerRef.current = window.setTimeout(() => {
      setOpening(false);
      setEntered(true);
      document.body.classList.add('letter-is-open');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, reduceMotion ? 900 : 2350);
  };

  const handleOpenRequest = () => {
    if (unlocked) {
      beginOpening();
    } else {
      setGateOpen(true);
    }
  };

  const handleUnlocked = () => {
    saveUnsealedAccess();
    setUnlocked(true);
    setGateOpen(false);
    beginOpening();
  };

  const handleReplay = useCallback(() => {
    music.start();
    music.setEnded(false);
    music.setFinale(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    narration.restart();
  }, [
    music.start,
    music.setEnded,
    music.setFinale,
    narration.restart,
    reduceMotion,
  ]);

  return (
    <MotionConfig reducedMotion="user">
      <NarrationContext.Provider value={narration}>
        <div className={`app ${entered ? 'app--letter' : 'app--envelope'}`}>
          <AnimatePresence mode="wait">
            {!entered ? (
              <motion.div
                key="envelope"
                className="app-view app-view--envelope"
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Envelope onOpen={handleOpenRequest} opening={opening} />
              </motion.div>
            ) : (
              <motion.div
                key="letter-view"
                className="app-view app-view--letter"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduceMotion ? 0.1 : 1.3, ease: 'easeOut' }}
              >
                <Letter onReplay={handleReplay} />
                <AudioPlayer
                  narration={narration}
                  music={music}
                  pauseMusicWithNarration={pauseMusicWithNarration}
                  setPauseMusicWithNarration={setPauseMusicWithNarration}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <AccessSheet
            open={gateOpen}
            onClose={() => setGateOpen(false)}
            onUnlock={handleUnlocked}
          />
        </div>
      </NarrationContext.Provider>
    </MotionConfig>
  );
}
