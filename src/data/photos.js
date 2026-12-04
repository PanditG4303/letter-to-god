/**
 * The four photographs and one short video used in the letter.
 * Replace the files in public/assets/images/ and edit the captions here.
 * Keeping every media reference in this one file makes swapping them easy.
 *
 * A `type: 'video'` entry renders as a muted, looping portrait clip with its
 * own pause/play control. An optional `aspect` overrides the default 4:5 frame.
 */
export const photoConfig = {
  'cover-photo': {
    src: '/assets/images/cover-photo.jpg',
    alt: 'The two of us outside, laughing as a bottle of water splashes between us',
    caption: 'for you.',
    note: 'us, being us',
    tilt: -4,
    tape: 'lavender',
  },
  'french-class': {
    src: '/assets/images/french-class.jpg',
    alt: 'The two of us in French class, where we first saw each other',
    caption: '18.09.2024, 10:37',
    note: 'the first-sight page',
    tilt: 3.5,
    tape: 'pink',
  },
  'memory-one': {
    src: '/assets/images/memory-one.mp4',
    type: 'video',
    poster: '/assets/images/memory-one-poster.jpg',
    alt: 'A short, silent clip of you walking through a mall past a robot',
    caption: 'somewhere along the journey',
    note: 'a moving memory',
    tilt: -5,
    tape: 'yellow',
    aspect: '9 / 16',
  },
  'memory-two': {
    src: '/assets/images/memory-two.jpg',
    alt: 'A group photo of us together with the people around us',
    caption: 'a favourite frame',
    note: 'our people',
    tilt: 4,
    tape: 'lavender',
    aspect: '4 / 3',
  },
  'final-photo': {
    src: '/assets/images/final-photo.jpg',
    alt: 'The two of us dressed up, smiling for the last page',
    caption: 'for the last page.',
    note: 'the final photo',
    tilt: -2,
    tape: 'pink',
  },
};

export const getPhoto = (key) => (key ? photoConfig[key] : null);
