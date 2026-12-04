import React from 'react';

export function Smiley({ size = 68, tone = 'yellow', className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 80 80"
      role="presentation"
      aria-hidden="true"
    >
      <path
        d="M40 5C22 5 8 18 7 38c-1 20 12 35 32 37 19 1 34-12 35-31C75 24 61 6 40 5Z"
        fill={tone === 'pink' ? '#f7d6e5' : tone === 'lavender' ? '#ebddf8' : '#e7f64d'}
        stroke="#352c3b"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M25 33c1.5-3.2 5.4-3.3 7 .2M49 33c1.4-3.2 5.3-3.3 6.9.2"
        fill="none"
        stroke="#352c3b"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M24 48c5 8 23 10 32 0"
        fill="none"
        stroke="#352c3b"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path d="M17 48c2-2 4-1 6 3M63 47c-2-2-4-1-5 3" fill="none" stroke="#df8fae" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Heart({ size = 54, color = '#f2a9c7', className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="presentation"
      aria-hidden="true"
    >
      <path
        d="M32 55C17 45 9 36 11 25c1.8-9 13-13 20-4 6-10 19-7 21 3 2.3 11-7 21-20 31Z"
        fill={color}
        stroke="#352c3b"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path d="M21 24c2-4 7-4 9-1" fill="none" stroke="#fff8ee" strokeWidth="2" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

export function Star({ size = 40, color = '#e7f64d', className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="presentation"
      aria-hidden="true"
    >
      <path
        d="m24 4 4.8 13.1L43 19l-11 9.1L35.5 43 24 35.1 12 43.5 15.2 28 4 19l14.1-1.9L24 4Z"
        fill={color}
        stroke="#352c3b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Flower({ size = 62, color = '#dcc2f3', className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 80 80"
      role="presentation"
      aria-hidden="true"
    >
      <g transform="translate(40 36)">
        {[0, 60, 120, 180, 240, 300].map((rotation) => (
          <ellipse
            key={rotation}
            cx="0"
            cy="-19"
            rx="11"
            ry="18"
            fill={color}
            stroke="#352c3b"
            strokeWidth="1.5"
            transform={`rotate(${rotation})`}
          />
        ))}
        <circle r="9" fill="#e7f64d" stroke="#352c3b" strokeWidth="2" />
        <path d="M45 54c4 8 4 14 0 20" fill="none" stroke="#5f7f67" strokeWidth="2" strokeLinecap="round" />
        <path d="M45 65c-8 1-12 4-13 10 7 0 12-3 13-10Z" fill="#aec9a7" stroke="#5f7f67" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

export function Sparkle({ size = 35, className = '', color = '#65437f' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="presentation"
      aria-hidden="true"
    >
      <path d="M20 3c1 10 4 15 14 17-10 2-13 7-14 17-1-10-4-15-14-17C16 18 19 13 20 3Z" fill={color} stroke="#352c3b" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowDoodle({ size = 90, curve = 'down', className = '' }) {
  const paths = {
    down: 'M8 5c20 15 40 14 57 6M52 6l14 5-8 13',
    up: 'M8 54c18-14 39-20 62-14M56 33l15 7-9 12',
    right: 'M5 58c16-3 38-12 70-32M62 20l14 5-6 14',
    loop: 'M10 32c2-24 45-27 54-5 7 18-17 27-28 13-8-11 5-20 14-9',
    curly: 'M9 64c9-29 28-47 58-44M51 12l16 8-11 13',
  };
  return (
    <svg
      className={className}
      width={size}
      height={size * 0.72}
      viewBox="0 0 80 58"
      fill="none"
      role="presentation"
      aria-hidden="true"
    >
      <path
        d={paths[curve] || paths.down}
        stroke="#65437f"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function UnderlineDoodle({ width = 220, color = '#e7f64d', className = '' }) {
  return (
    <svg
      className={className}
      width={width}
      height="16"
      viewBox="0 0 220 16"
      preserveAspectRatio="none"
      role="presentation"
      aria-hidden="true"
    >
      <path d="M3 10c31-6 56-7 92-4 32 2 66-1 122-4" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" opacity=".85" />
      <path d="M6 12c47-3 104-4 185-2" fill="none" stroke="#65437f" strokeWidth="1.2" strokeLinecap="round" opacity=".48" />
    </svg>
  );
}

export function Tape({ className = '', color = '#ebddf8' }) {
  return <span className={`washi-tape washi-tape--${color} ${className}`} aria-hidden="true" />;
}

export function StampMark({ className = '', children }) {
  return (
    <span className={`postage-stamp ${className}`} aria-hidden="true">
      <span className="postage-stamp__inner">{children || <Heart size={24} color="#f2a9c7" />}</span>
    </span>
  );
}

export function SantoriniDoodle({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 420 190"
      role="presentation"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="420" height="190" rx="12" fill="#cce3ef" />
      <circle cx="333" cy="45" r="24" fill="#e7f64d" opacity=".9" />
      <path d="M0 128c75-13 134 8 210 0 74-9 134-4 210 2v60H0v-62Z" fill="#9ac6da" />
      <path d="M0 151c87-7 160 10 242 1 70-7 114 3 178 5" fill="none" stroke="#fffdf6" strokeWidth="2" opacity=".7" />
      <path d="M81 127h88v34H81z" fill="#fffdf6" />
      <path d="M91 127v-37h35v37M119 90h42v57" fill="#fffdf6" />
      <path d="M126 90h35v8c0 10-8 17-17.5 17S126 108 126 98v-8Z" fill="#5a8fbd" />
      <circle cx="105" cy="108" r="4" fill="#5a8fbd" />
      <circle cx="145" cy="114" r="4" fill="#5a8fbd" />
      <path d="M185 127v-53h45v53" fill="#fffdf6" />
      <path d="M192 74h31v8c0 9-7 15-15.5 15S192 91 192 82v-8Z" fill="#5a8fbd" />
      <path d="M270 127V82h34v45M278 82V63h18v19M315 127V96h41v31" fill="#f7efe4" />
      <path d="M321 96h29v8c0 8-6.5 14-14.5 14S321 112 321 104v-8Z" fill="#7aa8c4" />
      <path d="M44 111c4-9 12-13 20-10 2 7-5 14-20 10Z" fill="#87a778" />
      <path d="M45 110c-2-10 0-20 5-27M45 100l-8-9M46 93l10-7" fill="none" stroke="#58745d" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ScubaDoodle({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 120"
      role="presentation"
      aria-hidden="true"
      fill="none"
    >
      <path d="M7 88c27-9 51 6 75 2 31-6 61-3 111 7" stroke="#83b0c8" strokeWidth="2" strokeLinecap="round" />
      <path d="M33 36c22-8 44-3 63 2 14 3 31-4 53 0" stroke="#a5c8d6" strokeWidth="1.4" strokeDasharray="3 7" strokeLinecap="round" />
      <path d="M63 64h17c5 0 8 5 8 10v8H54c-5 0-7-3-7-8v-2c0-4 5-8 16-8Z" fill="#f4c8d8" stroke="#352c3b" strokeWidth="2" />
      <circle cx="67" cy="76" r="7" fill="#a5d7e8" stroke="#352c3b" strokeWidth="2" />
      <path d="M81 68h5M88 62c8 2 13 9 13 17M37 66c-8 0-14 2-20 7" stroke="#352c3b" strokeWidth="2" strokeLinecap="round" />
      <path d="M95 86c11 13 23 16 38 8" stroke="#5a8fbd" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="4 5" />
      <path d="M151 47c5 0 8 4 8 8s-4 8-8 8-8-4-8-8 3-8 8-8Z" fill="#e7f64d" stroke="#352c3b" strokeWidth="2" />
      <path d="M159 55c7-4 12-2 13 2" stroke="#352c3b" strokeWidth="2" strokeLinecap="round" />
      <circle cx="149" cy="52" r="1.4" fill="#352c3b" />
      <circle cx="48" cy="34" r="4" stroke="#65437f" strokeWidth="1.5" />
      <circle cx="43" cy="21" r="2.4" stroke="#65437f" strokeWidth="1.4" />
      <circle cx="54" cy="16" r="1.7" stroke="#65437f" strokeWidth="1.2" />
      <path d="M19 36c5-8 11-10 15-8M25 44c3-2 6-3 9-2" stroke="#65437f" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function EnvelopeFlourish({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 320 26" fill="none" role="presentation" aria-hidden="true">
      <path d="M4 15c48-8 75 6 116 1 33-4 45-11 92-3 33 6 55 2 101-4" stroke="#65437f" strokeWidth="1.2" strokeLinecap="round" opacity=".55" />
      <path d="M139 5c5-3 10-3 14 1M168 4c5-3 10-2 13 2" stroke="#65437f" strokeWidth="1.2" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

export function WaxHeart({ size = 46, className = '' }) {
  return (
    <span className={`wax-heart ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <Heart size={size * 0.62} color="#ef9fbd" />
    </span>
  );
}
