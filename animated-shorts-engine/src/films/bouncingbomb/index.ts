// The bouncing bomb's FilmDef. The captions are the teardown's measured numbers (STYLE.md): one word at
// a time, held to the word, centred at 70.5% of the frame, leading the voice by 0.137 s, ~59 px caps.
// The font is ours (PILES.md): Special Elite, SIL OFL, loaded in Film.tsx as 'Typewriter'.
import { FilmDef, Word } from '../../types';
import { DURATION, Film } from './film';
import words from './words.json';

const words_ = words as Word[];

export const bounce: FilmDef = {
  id: 'Bounce',
  duration: DURATION,
  words: words_,
  voice: 'bouncingbomb/voice.wav',
  captions: {
    words: 1, // measured: one word a caption in all three of their videos
    y: 0.705, // measured: the caption's centre
    lead: 0.137, // measured: the caption comes up before the word is spoken
    font: 'Typewriter', // Special Elite (SIL OFL, licence in public/fonts)
    weight: 400,
    size: 78, // round 4: 72 px measured ~55; 78 should land at their ~59 px caps
    color: '#FCFBFB',
    stroke: 5,
    strokeColor: '#090507',
    shadow: '0px 3px 7px rgba(0,0,0,0.45)',
  },
  create: (canvas, o) => Film.create(canvas, o, 'day'),
};

/** The same film in the landscape long-form frame (1920x1080): the engine reads its size from the
 *  composition, so every loop fix lands here for free. The captions scale to the wider frame
 *  (~4.5% of its width, where the Shorts frame carries ~5.5%). */
export const bounceWide: FilmDef = {
  ...bounce,
  id: 'BounceWide',
  width: 1920,
  height: 1080,
  captions: { ...bounce.captions, size: 105, y: 0.78 },
};
