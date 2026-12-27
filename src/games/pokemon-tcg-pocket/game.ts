import type { Game } from '../types.ts';
import boosterPacks from './booster-packs/event.ts';

const game: Game = {
  slug: 'pokemon-tcg-pocket',
  title: 'Pokémon TCG Pocket',
  genre: 'Card game',
  summary: 'Free daily booster packs, very rare cards, and pack points that buy the card luck does not bring.',
  about:
    'Pokémon TCG Pocket is a free mobile version of the Pokémon Trading Card Game. You open digital booster packs, collect the cards and play short battles with 20-card decks.',
  links: {
    website: 'https://tcgpocket.pokemon.com/en-us/',
    ios: 'https://apps.apple.com/app/id6479970832',
    android: 'https://play.google.com/store/apps/details?id=jp.pokemon.pokemontcgp',
  },
  comingSoon: false,
  events: [boosterPacks],
  seoTitle: 'Pokémon TCG Pocket pack odds calculator',
  pitch: {
    heading: 'Pack odds made clear for Pokémon TCG Pocket',
    text: [
      'Chasing a rare card without knowing the odds is a long road. Here you see how likely each rarity really is, how many booster packs a card takes and how many days of opening that means for you.',
      'It is free, needs no account and works on your phone. Pick the card you want, enter your pack points and hourglasses, and plan your collection with confidence instead of hoping for the next pack.',
    ],
  },
};

export default game;
