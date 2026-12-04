import React from 'react';
import {
  ArrowDoodle,
  Flower,
  Heart,
  Smiley,
  Sparkle,
  StampMark,
  Star,
  Tape,
} from './Doodles.jsx';

const SLOTS = [
  { top: '-1.4rem', left: '-0.6rem', rotate: -7 },
  { top: '12%', right: '-1.2rem', rotate: 8 },
  { bottom: '-1.6rem', right: '13%', rotate: -4 },
  { bottom: '20%', left: '-1.5rem', rotate: 6 },
];

function DoodleSun({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="presentation" aria-hidden="true">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((rotation) => (
        <path
          key={rotation}
          d="M32 8v7"
          stroke="#65437f"
          strokeWidth="2.2"
          strokeLinecap="round"
          transform={`rotate(${rotation} 32 32)`}
        />
      ))}
      <circle cx="32" cy="32" r="12" fill="#e7f64d" stroke="#352c3b" strokeWidth="2" />
      <path d="M26 31c1 2 3 2 4 0M36 31c1 2 3 2 4 0M27 36c3 4 8 4 11 0" fill="none" stroke="#352c3b" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TicketDoodle({ size = 92 }) {
  return (
    <span className="ticket-doodle" style={{ width: size }} aria-hidden="true">
      <span className="ticket-doodle__edge" />
      <span className="ticket-doodle__star">✦</span>
      <span className="ticket-doodle__line" />
      <span className="ticket-doodle__line ticket-doodle__line--short" />
    </span>
  );
}

function PercentDoodle({ size = 82 }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 90 70" fill="none" role="presentation" aria-hidden="true">
      <path d="M12 58 68 10" stroke="#65437f" strokeWidth="3" strokeLinecap="round" />
      <circle cx="21" cy="19" r="9" stroke="#352c3b" strokeWidth="2.4" />
      <circle cx="63" cy="48" r="9" stroke="#352c3b" strokeWidth="2.4" />
      <path d="M72 12c4 3 5 7 2 10M83 7c1 3 0 5-2 6" stroke="#e7f64d" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function SplitDoodle({ width = 100 }) {
  return (
    <svg width={width} height="38" viewBox="0 0 100 38" fill="none" role="presentation" aria-hidden="true">
      <path d="M3 31c26-15 48-14 68-7 10 4 19 2 26-4" stroke="#65437f" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M49 18V4M49 4l-4 7M49 4l5 7" stroke="#65437f" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DoodleByType({ type, index }) {
  switch (type) {
    case 'smiley':
      return <Smiley size={64} tone={index % 2 ? 'pink' : 'yellow'} />;
    case 'heart':
      return <Heart size={48} />;
    case 'star':
      return <Star size={42} />;
    case 'flower':
      return <Flower size={58} />;
    case 'sparkle':
      return <Sparkle size={38} color={index % 2 ? '#65437f' : '#b88fd1'} />;
    case 'sun':
      return <DoodleSun size={56} />;
    case 'ticket':
      return <TicketDoodle size={97} />;
    case 'arrow':
      return <ArrowDoodle size={95} curve="loop" />;
    case 'arrow-curly':
      return <ArrowDoodle size={98} curve="curly" />;
    case 'arrow-doodle':
      return <ArrowDoodle size={92} curve="down" />;
    case 'arrow-dashed':
      return <ArrowDoodle size={96} curve="right" />;
    case 'doodle-underline':
      return (
        <svg width="150" height="20" viewBox="0 0 150 20" fill="none" role="presentation" aria-hidden="true">
          <path d="M5 12c29-6 55-7 82-4 22 2 38 1 59-3" stroke="#e7f64d" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    case 'doodle-split':
      return <SplitDoodle />;
    case 'doodle-percent':
      return <PercentDoodle size={78} />;
    case 'postcard-stamp':
      return <StampMark><Heart size={25} color="#f2a9c7" /></StampMark>;
    default:
      return <Sparkle size={32} />;
  }
}

export function Decorations({ items = [], seed = 0 }) {
  if (!items.length) return null;
  return (
    <div className="moment-decorations" aria-hidden="true">
      {items.map((type, index) => {
        if (type === 'tape') {
          return (
            <span
              key={`${type}-${index}`}
              className="decor decor--tape"
              style={{ '--decor-delay': `${index * -1.2}s` }}
            >
              <Tape color={seed % 2 ? 'pink' : 'lavender'} />
            </span>
          );
        }
        const slot = SLOTS[index % SLOTS.length];
        return (
          <span
            key={`${type}-${index}`}
            className={`decor decor--${type}`}
            style={{
              top: slot.top,
              left: slot.left,
              right: slot.right,
              bottom: slot.bottom,
              '--rot': `${slot.rotate}deg`,
              '--decor-delay': `${(seed + index) * -0.8}s`,
            }}
          >
            <DoodleByType type={type} index={index} />
          </span>
        );
      })}
    </div>
  );
}
