import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Gauge,
  LoaderCircle,
  Mic,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';

function formatMinutes(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '0 min';
  const minutes = Math.max(1, Math.round(ms / 60000));
  return `${minutes} min`;
}

function playerStatus(narration) {
  if (!narration.supported) return 'narration unavailable';
  switch (narration.status) {
    case 'loading':
      return 'warming up the recording';
    case 'paused':
      return 'paused · no rush';
    case 'error':
      return 'narration needs a tap';
    case 'ended':
      return 'the last word';
    case 'playing':
      return 'reading to you';
    default:
      return 'ready when you are';
  }
}

function Waveform({ active }) {
  return (
    <span className={`waveform${active ? ' is-active' : ''}`} aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
        <span key={bar} style={{ '--bar': bar }} />
      ))}
    </span>
  );
}

function Toggle({ checked, onChange, label, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      className={`switch${checked ? ' is-on' : ''}`}
      onClick={() => onChange(!checked)}
      aria-label={label}
    >
      <span className="switch__thumb" />
    </button>
  );
}

export function AudioPlayer({
  narration,
  music,
  pauseMusicWithNarration,
  setPauseMusicWithNarration,
}) {
  const [expanded, setExpanded] = useState(false);

  const handlePrimary = () => {
    if (narration.status === 'playing' || narration.status === 'loading') {
      narration.pause();
    } else if (narration.status === 'paused' || narration.status === 'error') {
      narration.resume();
    } else {
      narration.start();
    }
  };

  const handleMusicToggle = () => {
    if (!music.isStarted) {
      music.start();
      music.setMuted(false);
      return;
    }
    music.toggleMuted();
  };

  const primaryIsPause =
    narration.status === 'playing' || narration.status === 'loading';
  const musicIsOff = music.isMuted || !music.isStarted;
  const percent = Math.round(narration.progress);

  return (
    <aside className={`audio-player${expanded ? ' is-expanded' : ''}`} aria-label="Letter narration and music">
      {expanded ? (
          <div className="audio-settings">
            <div className="audio-settings__head">
              <div>
                <span className="audio-settings__eyebrow">the quiet controls</span>
                <h2>Narration &amp; music</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setExpanded(false)}
                aria-label="Close narration settings"
              >
                <ChevronDown size={18} />
              </button>
            </div>

            {!narration.supported ? (
              <p className="audio-note audio-note--error">
                This browser cannot play the narration recording. The letter is still
                completely readable — only the voice is unavailable.
              </p>
            ) : null}

            <div className="audio-settings__grid">
              <div className="audio-control">
                <div className="audio-control__label">
                  <Mic size={15} aria-hidden="true" />
                  Narration
                </div>
                <div className="recording-card">
                  <span className="recording-card__icon" aria-hidden="true">
                    <Mic size={18} />
                  </span>
                  <span className="recording-card__copy">
                    <strong>Raj · recorded narration</strong>
                    <small>
                      Your MP3, {formatMinutes(narration.duration * 1000)} · no browser voice
                    </small>
                  </span>
                </div>
                <p className="audio-control__hint">
                  The letter is read by the recording you supplied. Word highlighting
                  follows timings taken from that recording.
                </p>
                <button
                  type="button"
                  className="audio-text-button"
                  onClick={narration.restart}
                  disabled={!narration.supported}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  Start from the beginning
                </button>
              </div>

              <div className="audio-control">
                <div className="audio-control__label">
                  <Gauge size={15} aria-hidden="true" />
                  Speed
                  <span className="audio-value">{narration.rate.toFixed(2)}×</span>
                </div>
                <input
                  className="audio-range"
                  type="range"
                  min="0.75"
                  max="1.25"
                  step="0.05"
                  value={narration.rate}
                  onChange={(event) => narration.setRate(event.target.value)}
                  aria-label="Narration speed"
                  disabled={!narration.supported}
                />
                <div className="audio-control__scale">
                  <span>slow</span>
                  <span>natural</span>
                  <span>quick</span>
                </div>
                <p className="audio-control__hint">
                  Slowing it down keeps the recorded voice natural; the highlighting
                  stays in step.
                </p>
              </div>

              <div className="audio-control">
                <div className="audio-control__label">
                  <Waves size={15} aria-hidden="true" />
                  Narration volume
                  <span className="audio-value">
                    {Math.round(narration.narrationVolume * 100)}%
                  </span>
                </div>
                <input
                  className="audio-range"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={narration.narrationVolume}
                  onChange={(event) =>
                    narration.setNarrationVolume(event.target.value)
                  }
                  aria-label="Narration volume"
                />
                <p className="audio-control__hint">
                  Balance the recorded voice against the quiet soundtrack underneath.
                </p>
                <div className={`sync-state sync-state--${narration.syncMode}`}>
                  <span className="sync-state__dot" />
                  {narration.status === 'ended'
                    ? 'reading complete'
                    : narration.status === 'loading'
                      ? 'word sync · loading the recording'
                      : narration.timingSource === 'estimated'
                        ? 'word-by-word · estimated pacing'
                        : 'word-by-word · timed to the recording'}
                </div>
              </div>

              <div className="audio-control">
                <div className="audio-control__label">
                  <Music2 size={15} aria-hidden="true" />
                  Background music
                  <span className="audio-value">{musicIsOff ? 'off' : `${music.volume}%`}</span>
                </div>
                <input
                  className="audio-range"
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={music.volume}
                  onChange={(event) => music.setVolume(event.target.value)}
                  aria-label="Background music volume"
                  disabled={!music.supported}
                />
                <div className="audio-control__scale">
                  <span>barely there</span>
                  <span>20% max</span>
                </div>
                <div className="audio-inline-option">
                  <div>
                    <span>Pause music with narration</span>
                    <small>keeps the room quiet while you pause</small>
                  </div>
                  <Toggle
                    checked={pauseMusicWithNarration}
                    onChange={setPauseMusicWithNarration}
                    label="Pause music when narration is paused"
                  />
                </div>
                <button
                  type="button"
                  className="audio-text-button"
                  onClick={handleMusicToggle}
                >
                  {musicIsOff ? (
                    <Volume2 size={13} aria-hidden="true" />
                  ) : (
                    <VolumeX size={13} aria-hidden="true" />
                  )}
                  {musicIsOff ? 'Turn music on' : 'Mute music'}
                </button>
                {music.error ? (
                  <p className="audio-control__hint audio-control__hint--warning">
                    {music.error}
                  </p>
                ) : null}
              </div>
            </div>

            {narration.error ? (
              <p className="audio-note audio-note--error" role="alert">
                {narration.error}
              </p>
            ) : null}

            <div className="audio-settings__foot">
              <span>
                <span className="audio-settings__status-dot" />
                {playerStatus(narration)}
              </span>
              <span>
                {narration.currentOrdinal >= 0
                  ? `${Math.min(narration.currentOrdinal + 1, narration.totalWords).toLocaleString()} / ${narration.totalWords.toLocaleString()} words`
                  : `${narration.totalWords.toLocaleString()} words to go`}
              </span>
            </div>
          </div>
        ) : null}

      <div className="audio-player__bar">
        <button
          type="button"
          className={`audio-primary${primaryIsPause ? ' is-playing' : ''}`}
          onClick={handlePrimary}
          disabled={!narration.supported}
          aria-label={
            primaryIsPause
              ? 'Pause narration'
              : narration.status === 'ended'
                ? 'Restart narration'
                : 'Play narration'
          }
        >
          {narration.status === 'loading' ? (
            <LoaderCircle size={20} className="spin" aria-hidden="true" />
          ) : primaryIsPause ? (
            <Pause size={19} fill="currentColor" aria-hidden="true" />
          ) : (
            <Play size={19} fill="currentColor" aria-hidden="true" />
          )}
        </button>

        <div className="audio-player__centre">
          <div className="audio-player__topline">
            <span className="audio-player__label">
              <Waveform active={primaryIsPause} />
              {playerStatus(narration)}
            </span>
            <span className="audio-player__progress-text">
              {narration.status === 'ended'
                ? 'complete'
                : `${percent}% · ~${formatMinutes(narration.estimatedRemainingMs)} left`}
            </span>
          </div>
          <div
            className="audio-player__track"
            role="slider"
            tabIndex={narration.supported ? 0 : -1}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={`${percent}% of the narration`}
            aria-label="Narration position"
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              if (!rect.width) return;
              narration.seek?.((event.clientX - rect.left) / rect.width);
            }}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
              event.preventDefault();
              const seconds = (narration.duration || 540) * 0.02;
              const direction = event.key === 'ArrowRight' ? 1 : -1;
              narration.seek?.(
                Math.min(
                  1,
                  Math.max(
                    0,
                    narration.progress / 100 + (direction * seconds) / (narration.duration || 540)
                  )
                )
              );
            }}
          >
            <span
              className="audio-player__track-fill"
              style={{ width: `${percent}%` }}
            />
            <span
              className="audio-player__track-dot"
              style={{ left: `${percent}%` }}
            />
          </div>
        </div>

        <div className="audio-player__actions">
          <button
            type="button"
            className="icon-button"
            onClick={narration.restart}
            disabled={!narration.supported}
            aria-label="Restart narration from the beginning"
            title="Restart narration"
          >
            <RotateCcw size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`icon-button${musicIsOff ? ' is-muted' : ''}`}
            onClick={handleMusicToggle}
            aria-label={musicIsOff ? 'Turn music on' : 'Turn music off'}
            aria-pressed={!musicIsOff}
            title={musicIsOff ? 'Turn music on' : 'Turn music off'}
          >
            {musicIsOff ? (
              <VolumeX size={17} aria-hidden="true" />
            ) : (
              <Volume2 size={17} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="icon-button audio-player__settings-button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-label={expanded ? 'Close narration and music settings' : 'Open narration and music settings'}
          >
            {expanded ? (
              <ChevronDown size={18} aria-hidden="true" />
            ) : (
              <Settings2 size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {!expanded ? (
        <button
          type="button"
          className="audio-player__mobile-expand"
          onClick={() => setExpanded(true)}
          aria-label="Show settings"
          aria-expanded={false}
        >
          <ChevronUp size={15} aria-hidden="true" />
        </button>
      ) : null}
    </aside>
  );
}
