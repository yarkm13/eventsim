import { dec, int, pct, plural } from '../../../lib/format.ts';
import { simulatedPct } from '../../../lib/simulated.ts';
import type { Analysis } from './exact.ts';
import { ALBUM_ROLLS, G4, G5, ROLLOVER, TIERS } from './rules.ts';
import type { PlanName, PlanResult, SimResult } from './simulate.ts';

export interface Advice {
  headline: string;
  details: string[];
}

export type VaultChoice = 'top' | 'middle' | 'either' | 'none';

/** Below this share of players a vault is not a real option. */
const RARELY = 0.05;

/** Which vault leaves the album fuller. A difference within three standard errors counts as none. */
export function chooseVault({ plans, difference: d }: SimResult): VaultChoice {
  if (Math.max(plans.middle.anyVault, plans.top.anyVault) < RARELY) return 'none';
  if (Math.abs(d.finish) > 3 * d.finishError && Math.abs(d.finish) >= 0.005) return d.finish > 0 ? 'middle' : 'top';
  if (Math.abs(d.missing) > 3 * d.missingError && Math.abs(d.missing) >= 0.05) return d.missing > 0 ? 'top' : 'middle';
  return 'either';
}

/** The plan the answer is about. */
export const bestPlan = (s: SimResult): PlanName => (chooseVault(s) === 'middle' ? 'middle' : 'top');

const rollover = `up to ${ROLLOVER.stars} unused stars turn into at most ${ROLLOVER.rolls} rolls when the album ends`;

export function advise(a: Analysis, s: SimResult | null): Advice {
  const p = a.params;
  if (a.missing === 0) {
    return {
      headline: 'Your album is complete. You need no more stickers.',
      details: [
        `The reward for a full album is reported as ${int(ALBUM_ROLLS)} rolls. New duplicates still give stars, and ${rollover}.`,
      ],
    };
  }
  if (p.wilds >= a.missing) {
    return {
      headline: `Your Wild Stickers are enough: you miss ${plural(a.missing, 'sticker')} and expect ${int(p.wilds)}.`,
      details: ['Use them last, because packs may still bring some of the missing stickers. Do not wait beyond the final day.'],
    };
  }
  const packsOnly = `Packs alone would leave ${stickers(a.missingByDay.at(-1)!)} missing on average on the last day.`;
  if (!s) return { headline: packsOnly, details: bottleneckLine(a) };

  const plan = s.plans[bestPlan(s)];
  const vault = chooseVault(s);
  return {
    headline: `${outlook(a, plan)} ${vaultHeadline(a, vault)}`.trim(),
    details: [
      ...(plan.finish >= 0.9 ? [] : [gapLine(a, plan)]),
      ...bottleneckLine(a),
      vaultLine(a, s, vault),
    ],
  };
}

const stickers = (n: number) => (n < 0.95 ? 'less than 1 sticker' : `about ${plural(Math.round(n), 'sticker')}`);

function outlook(a: Analysis, plan: PlanResult): string {
  if (plan.finish >= 0.9) return 'You will very likely finish the album in time.';
  if (plan.finish >= 0.5) return 'You will probably finish the album, but it is not safe.';
  if (plan.finish >= 0.1) return 'You can still finish the album, but more likely you will not.';
  const left = `${stickers(plan.meanMissing)} will still be missing.`;
  return a.days === 0 ? `The album ends unfinished: ${left}` : `At this pace you will not finish the album: ${left}`;
}

function vaultHeadline({ params: p, days }: Analysis, vault: VaultChoice): string {
  if (vault === 'top') return p.stars >= p.v3 ? `Open the ${int(p.v3)}-star vault now.` : `Save your stars for the ${int(p.v3)}-star vault.`;
  if (vault === 'either' && days === 0) return `Open the ${int(p.v2)}-star vault today.`;
  if (vault === 'middle') return `Open the ${int(p.v2)}-star vault whenever you can.`;
  return '';
}

function gapLine(a: Analysis, plan: PlanResult): string {
  const gold = plan.missingByTier[G4]! + plan.missingByTier[G5]!;
  const extra = a.params.trades > 0 || a.params.wilds > 0 ? 'more trades or Wild Stickers than you entered' : 'trades or Wild Stickers';
  const goldPart =
    gold < 0.05 ? '' : ` Of these, ${dec(gold)} are gold, which only packs, Wild Stickers or a Golden Blitz can bring.`;
  return `On average ${dec(plan.meanMissing)} stickers stay missing, so finishing takes ${extra}. 9 in 10 players in your position miss ${int(plan.p90Missing)} or fewer.${goldPart}`;
}

/** "gold stickers with 5 stars" */
function tierName(tier: number): string {
  const { stars, gold } = TIERS[tier]!;
  return `${gold ? 'gold ' : ''}stickers with ${plural(stars, 'star')}`;
}

function bottleneckLine({ bottleneck: b }: Analysis): string[] {
  if (!b) return ['You entered no packs, so nothing new arrives by itself.'];
  const which = b.missing === 1 ? 'it' : 'any given one of them';
  return [
    `The hardest part is ${tierName(b.tier)}: you miss ${int(b.missing)}, and the chance that your own packs bring ${which} by the last day is ${pct(b.each)}.`,
  ];
}

function vaultLine(a: Analysis, s: SimResult, vault: VaultChoice): string {
  const { params: p } = a;
  const { middle, top } = s.plans;
  if (vault === 'none') {
    const stars = int(a.starsByDay.at(-1)!);
    const small =
      a.starsByDay.at(-1)! >= p.v1
        ? ` That is enough for the ${int(p.v1)}-star vault, which holds only rolls.`
        : '';
    return `You will hold about ${stars} stars on the last day, too few for a vault with packs.${small}`;
  }
  if (vault === 'either' && a.days === 0) {
    return 'It is the last day, so the stars have no other use for this album. Kept, they turn into rolls instead.';
  }
  if (vault === 'either') {
    return 'Which vault you save for makes no clear difference to your album. Compare what they hold below.';
  }
  const [good, other, cost, otherCost] = vault === 'top' ? [top, middle, p.v3, p.v2] : [middle, top, p.v2, p.v3];
  const late = vault === 'top' && p.v2 < p.v3 ? ` If you are still short of ${int(p.v3)} on the last day, take the ${int(p.v2)}-star one.` : '';
  if (good.finish >= 0.02) {
    return `With the ${int(cost)}-star vault you finish ${simulatedPct(good.finish, s.players)} of the time, with the ${int(otherCost)}-star one ${simulatedPct(other.finish, s.players)}.${late}`;
  }
  return `Saving for the ${int(cost)}-star vault leaves ${dec(good.meanMissing)} stickers missing on average, against ${dec(other.meanMissing)} with the ${int(otherCost)}-star one.${late}`;
}
