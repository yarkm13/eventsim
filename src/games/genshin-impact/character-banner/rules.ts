// The numbers of the Character Event Wish, kept in three groups by how far they can be trusted.
// Chances are in percent, as in the settings.

/** Day on which every source below was read. */
export const CHECKED = '2026-12-27';

export const URLS = {
  /** HoYoverse's probability page; read for the version 7.3 banner of 16 December 2026. */
  official: 'https://gs.hoyoverse.com/static/hk4e-official-gacha-probability-fe/index.html?lang=en-us',
  radiance: 'https://www.hoyolab.com/article/32168979',
  phase: 'https://www.hoyolab.com/article/45316185',
  curve: 'https://www.hoyolab.com/article/497840',
  streak: 'https://www.hoyolab.com/article/33220677',
  carryOver: 'https://www.hoyolab.com/article/39798396',
  income: 'https://allthings.how/genshin-impact-7-3-free-primogems/',
};

/** Published by HoYoverse (URLS.official). */
export const PUBLISHED = {
  /** A 5-star on a normal wish. */
  rate: 0.6,
  /** Wishes within which a 5-star is certain. */
  hard: 90,
  /** 5-stars per wish on average, guarantee included. */
  averageRate: 1.6,
  /** The featured character on an open 5-star, without Capturing Radiance. */
  openShare: 50,
  /** "Base probability" of Capturing Radiance on an open 5-star. */
  radiance: 0.018,
  /** The featured character on an open 5-star on average, Capturing Radiance included. */
  averageShare: 55,
  /** Featured 5-stars per wish on average, everything included. */
  averageFeatured: 1.103,
};

/** Lost rounds in a row after which Capturing Radiance is certain (URLS.official, URLS.radiance). */
export const CERTAIN_AFTER = 3;

/** Measured by players on about 25 million wishes, June 2021 (URLS.curve). HoYoverse does not publish it. */
export const MEASURED = {
  /** First wish after a 5-star with a raised chance. */
  softFrom: 74,
  /** Percentage points added by each wish from there on. */
  softStep: 6,
};

/** 50% plus the base chance of Capturing Radiance on the other 50%. */
const share = PUBLISHED.openShare + (100 - PUBLISHED.openShare) * (PUBLISHED.radiance / 100);

/**
 * Our reading. With the published base chance after 0 or 1 lost rounds and certainty after 3, only one chance is
 * unknown: the one after 2. It is set so that the average over all open rounds is the published 55%:
 * rounds per win = 1 + lost + lost^2 + lost^2 * lostAfterTwo = 1 / 55%.
 */
export const FITTED = { share: round3(share), shareAfterTwo: round3(fitAfterTwo(share / 100) * 100) };

function fitAfterTwo(chance: number): number {
  const lost = 1 - chance;
  return 1 - (100 / PUBLISHED.averageShare - 1 - lost - lost ** 2) / lost ** 2;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/** Primogems for one wish. */
export const PRIMOGEMS_PER_WISH = 160;

/** Usual length of one banner (URLS.phase: 9 to 30 June 2026). */
export const BANNER_DAYS = 21;
