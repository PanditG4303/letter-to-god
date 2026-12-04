import React, { memo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, GraduationCap, Plane, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { letterMeta } from '../data/letter.js';
import { getPhoto } from '../data/photos.js';
import { letterModel } from '../lib/letterModel.js';
import { LetterText } from './LetterText.jsx';
import { ScrapbookPhoto } from './ScrapbookPhoto.jsx';
import { Decorations } from './Sticker.jsx';
import { Heart, SantoriniDoodle, ScubaDoodle, Sparkle, Star } from './Doodles.jsx';
import { NarrationEffects } from './NarrationEffects.jsx';

const layoutPhotoClass = {
  intro: 'photo--cover',
  'photo-story': 'photo--french',
  journal: 'photo--journal',
  'better-man': 'photo--better-man',
  finale: 'photo--final',
};

function ReasonIllustration() {
  return (
    <div className="reason-illustration" aria-hidden="true">
      <div className="reason-side reason-side--small">
        <span className="reason-number">1000</span>
        <span className="reason-caption">reasons</span>
      </div>
      <span className="reason-vs">vs</span>
      <div className="reason-side reason-side--big">
        <span className="reason-number">10</span>
        <span className="reason-caption">thousands</span>
      </div>
    </div>
  );
}

function PostcardIllustration() {
  return (
    <div className="postcard-art" aria-hidden="true">
      <div className="postcard-art__stamp">
        <Star size={22} />
        <span>post</span>
      </div>
      <SantoriniDoodle className="postcard-art__scene" />
      <div className="postcard-art__lines">
        <span />
        <span />
        <span />
      </div>
      <ScubaDoodle className="postcard-art__diver" />
    </div>
  );
}

function StudyRoute() {
  return (
    <div className="study-route" aria-hidden="true">
      <span className="study-route__pin">
        <GraduationCap size={18} />
      </span>
      <span className="study-route__line" />
      <span className="study-route__pin study-route__pin--end">
        <Plane size={18} />
      </span>
    </div>
  );
}

function FinaleCard({ onReplay }) {
  return (
    <div className="closing-letters">
      <div className="closing-divider" aria-hidden="true">
        <span />
        <Heart size={30} />
        <span />
      </div>
      <p className="closing-thanks">{letterMeta.closing}</p>
      <p className="closing-always">{letterMeta.always}</p>
      <div className="closing-signature">
        <span className="closing-signature__text">{letterMeta.signature}</span>
        <svg
          className="closing-signature__flourish"
          viewBox="0 0 260 46"
          fill="none"
          aria-hidden="true"
        >
          <path d="M4 30c35-17 72-17 110-3 29 11 59 10 89-2 18-8 34-7 53 3" stroke="#65437f" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M206 12c7-4 13-4 18 1M218 24c3-2 6-2 9 0" stroke="#65437f" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </div>
      <button className="read-again" type="button" onClick={onReplay}>
        <RotateCcw size={17} aria-hidden="true" />
        <span>READ IT AGAIN</span>
        <span aria-hidden="true">💌</span>
      </button>
    </div>
  );
}

function MomentExtras({ moment, onReplay }) {
  switch (moment.layout) {
    case 'sticker-line':
      return (
        <div className="saiyaan-burst" aria-hidden="true">
          <Zap className="saiyaan-burst__bolt" size={74} />
          <Star size={34} className="saiyaan-burst__star" />
        </div>
      );
    case 'comparison':
      return <ReasonIllustration />;
    case 'route':
      return <StudyRoute />;
    case 'postcard':
      return <PostcardIllustration />;
    case 'finale':
      return <FinaleCard onReplay={onReplay} />;
    case 'better-man':
      return (
        <div className="confetti-field" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((piece) => (
            <span key={piece} style={{ '--i': piece }} />
          ))}
        </div>
      );
    case 'declaration':
      return (
        <div className="declaration-doodle" aria-hidden="true">
          <Sparkles size={31} />
          <span className="declaration-doodle__ring" />
          <Heart size={30} />
        </div>
      );
    case 'corrections':
      return (
        <div className="clock-doodle" aria-hidden="true">
          <span className="clock-doodle__face">
            <span className="clock-doodle__hand" />
            <span className="clock-doodle__hand clock-doodle__hand--short" />
          </span>
          <Sparkle size={26} />
        </div>
      );
    case 'date-spread':
      return (
        <div className="date-postmark" aria-hidden="true">
          <span className="date-postmark__line" />
          <strong>10:37</strong>
          <span className="date-postmark__line" />
        </div>
      );
    case 'first-sight':
      return (
        <div className="french-margin" aria-hidden="true">
          <span>french class</span>
          <span className="french-margin__rule" />
          <Sparkles size={22} />
        </div>
      );
    default:
      return null;
  }
}

function Moment({ moment, index, onReplay }) {
  const reduceMotion = useReducedMotion();
  const photo = getPhoto(moment.photo);
  const photoClass = layoutPhotoClass[moment.layout] || '';
  const isFinale = moment.layout === 'finale';

  return (
    <motion.section
      className={`letter-moment moment--${moment.layout} tone--${moment.tone}`}
      data-moment-id={moment.id}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 34, scale: 0.992 }
      }
      whileInView={
        reduceMotion
          ? undefined
          : { opacity: 1, y: 0, scale: 1 }
      }
      viewport={{ once: true, amount: 0.08, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1], delay: 0.02 }}
    >
      <Decorations items={moment.decor} seed={index} />
      <div className="moment-stage">
        {photo && !isFinale ? (
          <ScrapbookPhoto
            photo={photo}
            className={`moment-photo ${photoClass}`}
            priority={moment.layout === 'intro'}
          />
        ) : null}
        <div className="moment-paper">
          <div className="moment-paper__edge" aria-hidden="true" />
          <div className="moment-content">
            {moment.blocks.map((block) => (
              <LetterText key={block.id} block={block} />
            ))}
            <MomentExtras moment={moment} onReplay={onReplay} />
          </div>
          <div className="moment-paper__stitch" aria-hidden="true" />
        </div>
        {photo && isFinale ? (
          <ScrapbookPhoto
            photo={photo}
            className={`moment-photo ${photoClass}`}
          />
        ) : null}
      </div>
    </motion.section>
  );
}

function ReadingCue() {
  return (
    <div className="reading-cue" aria-hidden="true">
      <span>scroll gently</span>
      <ArrowDown size={16} />
    </div>
  );
}

export const Letter = memo(function Letter({ onReplay }) {
  return (
    <main className="letter" id="the-letter">
      <NarrationEffects />
      <h1 className="sr-only">{letterMeta.title}</h1>
      <div className="letter-start-mark" aria-hidden="true">
        <span className="letter-start-mark__line" />
        <span className="letter-start-mark__heart">♥</span>
        <span className="letter-start-mark__line" />
      </div>
      <ReadingCue />
      {letterModel.moments.map((moment, index) => (
        <Moment
          key={moment.id}
          moment={moment}
          index={index}
          onReplay={onReplay}
        />
      ))}
      <div className="letter-end-mark" aria-hidden="true">
        <span />
        <Heart size={26} />
        <span />
      </div>
    </main>
  );
});
