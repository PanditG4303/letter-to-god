import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, LockKeyhole, Sparkles } from 'lucide-react';
import { envelope } from '../data/letter.js';
import {
  EnvelopeFlourish,
  Flower,
  Heart as HeartDoodle,
  Smiley,
  Sparkle,
  StampMark,
  Star,
  Tape,
  WaxHeart,
} from './Doodles.jsx';

function EnvelopeArt({ opening, reduceMotion }) {
  return (
    <motion.div
      className={`envelope-art${opening ? ' is-opening' : ''}`}
      initial={false}
      animate={
        opening
          ? {
              y: reduceMotion ? -8 : -26,
              scale: reduceMotion ? 1.01 : 1.035,
              rotate: reduceMotion ? 0 : -1.2,
            }
          : { y: 0, scale: 1, rotate: 0 }
      }
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="envelope-art__shadow"
        animate={opening ? { opacity: 0.08, scaleX: 0.82 } : { opacity: 0.22, scaleX: 1 }}
        transition={{ duration: 1 }}
      />
      <div className="envelope-art__body">
        <motion.div
          className="envelope-art__letter"
          initial={false}
          animate={
            opening
              ? { y: reduceMotion ? -30 : -190, opacity: 1, rotate: 0.3 }
              : { y: 18, opacity: 0.94, rotate: 0 }
          }
          transition={{ duration: 1.3, delay: opening ? 0.2 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="peeking-letter">
            <div className="peeking-letter__crest">
              <HeartDoodle size={24} />
            </div>
            <span className="peeking-letter__hand">just between us</span>
            <span className="peeking-letter__line" />
            <span className="peeking-letter__line peeking-letter__line--short" />
          </div>
        </motion.div>

        <div className="envelope-art__back" />
        <motion.div
          className="envelope-art__flap"
          initial={false}
          animate={opening ? { rotateX: reduceMotion ? -15 : -174 } : { rotateX: 0 }}
          transition={{ duration: reduceMotion ? 0.4 : 1.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="envelope-art__flap-lining" />
        </motion.div>

        <div className="envelope-art__pocket envelope-art__pocket--left" />
        <div className="envelope-art__pocket envelope-art__pocket--right" />
        <div className="envelope-art__pocket envelope-art__pocket--bottom" />

        <div className="envelope-art__address">
          <span className="envelope-art__to">{envelope.to}</span>
          <span className="envelope-art__rule" />
          {envelope.lines.map((line) => (
            <span key={line} className="envelope-art__line">
              {line}
            </span>
          ))}
        </div>

        <div className="envelope-art__stamp-wrap">
          <StampMark>
            <span className="stamp-heart">
              <Heart size={20} fill="currentColor" />
            </span>
          </StampMark>
          <span className="envelope-art__postmark">a little late, always honest</span>
        </div>

        <motion.div
          className="envelope-art__seal"
          animate={
            opening
              ? { scale: reduceMotion ? 1 : 0.7, opacity: 0, rotate: 14 }
              : { scale: 1, opacity: 1, rotate: 0 }
          }
          transition={{ duration: 0.45 }}
        >
          <WaxHeart size={62} />
        </motion.div>

        <span className="envelope-art__tape envelope-art__tape--one">
          <Tape color="lavender" />
        </span>
        <span className="envelope-art__tape envelope-art__tape--two">
          <Tape color="pink" />
        </span>

        <div className="envelope-art__sticker">
          <span className="warning-sticker">{envelope.warning}</span>
          <Smiley size={44} className="envelope-art__smiley" />
        </div>

        <EnvelopeFlourish className="envelope-art__flourish" />
      </div>

      <motion.div
        className="envelope-art__flying-hearts"
        animate={opening ? { opacity: 1 } : { opacity: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        aria-hidden="true"
      >
        <HeartDoodle size={26} />
        <Star size={20} />
        <HeartDoodle size={16} />
      </motion.div>
    </motion.div>
  );
}

function BackgroundDoodles({ reduceMotion }) {
  const float = reduceMotion
    ? {}
    : {
        y: [0, -12, 0],
        rotate: [0, 4, 0],
        transition: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
      };
  return (
    <div className="envelope-atmosphere" aria-hidden="true">
      <span className="envelope-atmosphere__blob envelope-atmosphere__blob--one" />
      <span className="envelope-atmosphere__blob envelope-atmosphere__blob--two" />
      <motion.span className="envelope-atmosphere__flower" animate={float}>
        <Flower size={70} color="#f7d6e5" />
      </motion.span>
      <motion.span
        className="envelope-atmosphere__star envelope-atmosphere__star--one"
        animate={reduceMotion ? {} : { ...float, transition: { ...float.transition, duration: 8.5 } }}
      >
        <Star size={30} />
      </motion.span>
      <motion.span
        className="envelope-atmosphere__star envelope-atmosphere__star--two"
        animate={reduceMotion ? {} : { ...float, transition: { ...float.transition, duration: 6.5, delay: 1 } }}
      >
        <Sparkle size={26} />
      </motion.span>
      <motion.span
        className="envelope-atmosphere__heart"
        animate={reduceMotion ? {} : { ...float, transition: { ...float.transition, duration: 9, delay: 0.7 } }}
      >
        <HeartDoodle size={37} />
      </motion.span>
      <span className="envelope-atmosphere__grain" />
      <Sparkles className="envelope-atmosphere__sparkles" size={22} />
    </div>
  );
}

export function Envelope({ onOpen, opening }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className={`envelope-scene${opening ? ' is-settling' : ''}`}>
      <BackgroundDoodles reduceMotion={reduceMotion} />
      <motion.div
        className="envelope-stage"
        animate={
          opening
            ? { opacity: reduceMotion ? 1 : [1, 1, 0], scale: reduceMotion ? 1 : 1.03 }
            : { opacity: 1, scale: 1 }
        }
        transition={{ duration: 2.2, times: [0, 0.76, 1] }}
      >
        <motion.p
          className="envelope-kicker"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: opening ? 0.4 : 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.1 }}
        >
          a very small website with a very big letter inside
        </motion.p>

        <EnvelopeArt opening={opening} reduceMotion={reduceMotion} />

        <motion.div
          className="envelope-open-wrap"
          animate={{ opacity: opening ? 0 : 1, y: opening ? 14 : 0 }}
          transition={{ duration: 0.45 }}
        >
          <button className="open-letter-button" type="button" onClick={onOpen} disabled={opening}>
            <LockKeyhole size={17} aria-hidden="true" />
            <span>{envelope.cta}</span>
            <span aria-hidden="true">💌</span>
          </button>
          <span className="envelope-privacy">one pair of eyes only</span>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {opening ? (
          <motion.div
            className="envelope-curtain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.1, delay: 1.35 }}
            aria-hidden="true"
          />
        ) : null}
      </AnimatePresence>
    </section>
  );
}
