function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

function validWindow(edition) {
  return isDate(edition.effectiveFrom) &&
    (edition.effectiveUntil === null ||
      (isDate(edition.effectiveUntil) && edition.effectiveFrom < edition.effectiveUntil));
}

export function selectEdition(editions, selector) {
  const { family, revision, asOf } = selector ?? {};
  const byRevision = revision !== undefined;
  const byDate = asOf !== undefined;
  if (typeof family !== 'string' || !family.trim() || byRevision === byDate ||
      (byRevision && (typeof revision !== 'string' || !revision.trim())) ||
      (byDate && !isDate(asOf))) return { reason: 'invalid-selector' };

  const candidates = editions.filter(edition => edition.family === family && edition.approval !== 'draft');
  const relevant = byRevision ? candidates.filter(edition => edition.revision === revision) : candidates;
  if (relevant.some(edition => edition.approval !== 'approved' || !validWindow(edition))) {
    return { reason: 'unverified-edition' };
  }
  const matches = byDate ? relevant.filter(edition =>
    edition.effectiveFrom <= asOf && (edition.effectiveUntil === null || asOf < edition.effectiveUntil)
  ) : relevant;
  if (matches.length !== 1) return { reason: matches.length ? 'ambiguous-edition' : 'no-edition' };
  return { edition: matches[0] };
}
