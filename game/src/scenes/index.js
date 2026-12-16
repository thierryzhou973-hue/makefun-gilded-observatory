// The three hunts, in escalating order: 7, then 9, then 11 differences,
// 27 in total, no scene reusing another scene's differences or artwork.
import { harbor } from './harbor.js';
import { market } from './market.js';
import { alpine } from './alpine.js';

export const SCENES = [harbor, market, alpine];
export const TOTAL_DIFFERENCES = SCENES.reduce((n, s) => n + s.differences.length, 0);
