// The one place that decides whether an asset may be integrated. No clock: the caller passes today's date.
import {AXES, TARGET} from './schema.mjs';

/**
 * @param {object} a manifest asset entry
 * @param {{today: string, urgent?: boolean, reason?: string, rollback?: string, modelOk?: boolean}} o
 * @returns {{verdict: 'PASS'|'HOLD'|'REJECT_TO_STAGING', reasons: string[], override: object|null}}
 */
export function gate(a, o) {
  const why = [], s = a.review?.scores || {}, axes = AXES.filter(k => !(k === 'locomotion' && s[k] === null && ['PROP', 'WPN'].includes(a.kind)));
  const low = axes.filter(k => Number.isFinite(s[k]) && s[k] < TARGET);
  if (low.length) return {verdict: 'REJECT_TO_STAGING', reasons: low.map(k => `${k} scored ${s[k]}, below ${TARGET}`), override: null};
  const un = axes.filter(k => !Number.isFinite(s[k]));
  if (un.length) why.push(`not scored: ${un.join(', ')}`);
  if (!a.review?.evidence?.length) why.push('no evidence (render or test) attached');
  if (!a.review?.approved_by) why.push('owner has not approved it');
  if (!o.modelOk) why.push('only the blockout stub exists: no final model at target_paths.module');
  let override = null;
  if (o.today < a.quarantine_until) {
    if (o.urgent && o.reason && o.rollback) override = {flag: 'URGENT_CIRCUMSTANCES_ONLY', reason: o.reason, rollback: o.rollback, on: o.today};
    else why.push(o.urgent ? 'the urgent override needs both --reason and --rollback' : `3-day hold runs until ${a.quarantine_until}`);
  }
  return {verdict: why.length ? 'HOLD' : 'PASS', reasons: why, override: why.length ? null : override};
}
