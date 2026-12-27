import type { RarityResult } from './exact.ts';

const article = (name: string) => (/^[EI]/.test(name) ? 'an' : 'a');

/** "the Mythic item", or "one particular Legendary item" when there are several. */
export const itemName = ({ name, items }: Pick<RarityResult, 'name' | 'items'>): string =>
  items === 1 ? `the ${name} item` : `one particular ${name} item`;

export const anItem = (name: string): string => `${article(name)} ${name} item`;
