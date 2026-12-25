// "SCE to AUX" FilmDef. The captions are the channel's frozen spec (STYLE.md, film one's calibration):
// one word at a time, Special Elite, ~59 px caps, leading the voice by 0.137 s, at 70.5% of the frame.
import { FilmDef, Word } from '../../types';
import { DURATION, Film } from './film';
import words from './words.json';

const words_ = words as Word[];

const captions = {
  words: 1, // measured: one word a caption in all of their videos
  y: 0.705, // measured: the caption's centre
  lead: 0.137, // measured: the caption comes up before the word is spoken
  font: 'Typewriter', // Special Elite (SIL OFL, licence in public/fonts) — the channel's caption font
  weight: 400,
  size: 78, // film one round 4: 72 px measured ~55; 78 lands at their ~59 px caps
  color: '#FCFBFB',
  stroke: 5,
  strokeColor: '#090507',
  shadow: '0px 3px 7px rgba(0,0,0,0.45)',
};

export const sce: FilmDef = {
  id: 'Sce',
  duration: DURATION,
  words: words_,
  voice: 'sce/voice.wav',
  captions,
  create: (canvas, o) => Film.create(canvas, o, 'day'),
};

/** The landscape long-form cut of the same film. */
export const sceWide: FilmDef = {
  ...sce,
  id: 'SceWide',
  width: 1920,
  height: 1080,
  captions: { ...captions, size: 105, y: 0.78 },
};
