import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Heart, LoaderCircle, LockKeyhole } from 'lucide-react';
import { accessConfig, checkPassword } from '../config/access.js';

export function AccessSheet({ open, onClose, onUnlock }) {
  const [password, setPassword] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const restoreFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setError('');
    setChecking(false);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 120);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      const target = restoreFocusRef.current;
      if (target?.isConnected) {
        window.requestAnimationFrame(() => target.focus());
      }
    };
  }, [onClose, open]);

  useEffect(() => {
    if (!open) {
      setPassword('');
      setError('');
      setShakeKey(0);
    }
  }, [open]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (checking) return;
    if (!password.trim()) {
      setError('Type the little password first.');
      setShakeKey((key) => key + 1);
      return;
    }
    setChecking(true);
    setError('');
    const isCorrect = await checkPassword(password);
    setChecking(false);
    if (isCorrect) {
      setPassword('');
      onUnlock();
    } else {
      setError('That is not it. Very close, though — maybe the date?');
      setShakeKey((key) => key + 1);
      inputRef.current?.select();
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="access-scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            className="access-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="access-title"
            aria-describedby="access-desc"
            initial={{ opacity: 0, y: 24, scale: 0.97, rotate: -1 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -0.4 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            key={shakeKey}
          >
            <div className="access-sheet__pin" aria-hidden="true">
              <Heart size={19} fill="currentColor" />
            </div>
            <button
              className="icon-button access-sheet__back"
              type="button"
              onClick={onClose}
              aria-label="Back to the envelope"
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <span className="access-sheet__eyebrow">
              <LockKeyhole size={14} aria-hidden="true" /> sealed for one person
            </span>
            <h2 id="access-title">Before the flap opens.</h2>
            <p id="access-desc">
              This letter is private, so it has a tiny lock. If it is yours, you
              already know the date.
            </p>

            <form onSubmit={handleSubmit} className="access-form">
              <label className="access-form__label" htmlFor="letter-password">
                The little password
              </label>
              <div className={`access-input-wrap${error ? ' has-error' : ''}`}>
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  ref={inputRef}
                  id="letter-password"
                  type="password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError('');
                  }}
                  placeholder="ddmmyyyy"
                  autoComplete="current-password"
                  enterKeyHint="go"
                  spellCheck="false"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'access-error' : 'access-hint'}
                />
                <button
                  type="submit"
                  className="access-submit"
                  disabled={checking || !password.trim()}
                  aria-label="Unlock the letter"
                >
                  {checking ? (
                    <LoaderCircle size={18} className="spin" aria-hidden="true" />
                  ) : (
                    <ArrowRight size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
              <p className="access-form__hint" id="access-hint">
                Hint: {accessConfig.hint}
              </p>
              {error ? (
                <motion.p
                  className="access-form__error"
                  id="access-error"
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {error}
                </motion.p>
              ) : null}
              <button
                type="submit"
                className="access-unlock"
                disabled={checking || !password.trim()}
              >
                {checking ? 'checking…' : 'unlock this letter'}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>

            <div className="access-sheet__footnote">
              <span aria-hidden="true">♡</span> not for anyone else, not for search
              engines, not for screenshots.
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
