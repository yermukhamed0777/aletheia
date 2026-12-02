import assert from 'node:assert/strict';
import test from 'node:test';
import { selectEdition } from './select.mjs';

const old = {
  family: 'administration', revision: '1', approval: 'approved',
  effectiveFrom: '2024-01-01', effectiveUntil: '2025-01-01',
};
const current = {
  ...old, revision: '2', effectiveFrom: '2025-01-01', effectiveUntil: null,
};
const scope = { family: 'administration' };

test('selects adjacent editions on either side of the exclusive end date', () => {
  assert.equal(selectEdition([current, old], { ...scope, asOf: '2024-12-31' }).edition, old);
  assert.equal(selectEdition([old, current], { ...scope, asOf: '2025-01-01' }).edition, current);
  assert.equal(selectEdition([old], { ...scope, asOf: '2025-01-01' }).reason, 'no-edition');
});

test('an explicit old revision stays accessible as historical evidence', () => {
  assert.equal(selectEdition([current, old], { ...scope, revision: '1' }).edition, old);
  assert.equal(selectEdition([old], { ...scope, revision: '2' }).reason, 'no-edition');
});

test('refuses overlapping approvals and duplicate revision IDs', () => {
  const overlap = { ...current, effectiveFrom: '2024-11-01' };
  assert.equal(selectEdition([old, overlap], { ...scope, asOf: '2024-12-01' }).reason, 'ambiguous-edition');
  assert.equal(selectEdition([old, { ...current, revision: '1' }], { ...scope, revision: '1' }).reason, 'ambiguous-edition');
});

test('drafts are excluded and ambiguous approval or invalid metadata stops selection', () => {
  const date = { ...scope, asOf: '2025-01-01' };
  assert.equal(selectEdition([current, { ...current, approval: 'draft' }], date).edition, current);
  assert.equal(selectEdition([current, { ...current, approval: 'unknown' }], date).reason, 'unverified-edition');
  assert.equal(selectEdition([{ ...old, effectiveFrom: '2024-02' }], { ...scope, revision: '1' }).reason, 'unverified-edition');
  assert.equal(selectEdition([{ ...old, effectiveUntil: '2024-01-01' }], { ...scope, revision: '1' }).reason, 'unverified-edition');
});

test('rejects invalid dates, missing selectors, and mixed selector types', () => {
  for (const selector of [null, scope, { ...scope, asOf: '2025-02-29' }, { ...scope, revision: '2', asOf: '2025-01-01' }]) {
    assert.equal(selectEdition([old, current], selector).reason, 'invalid-selector');
  }
  assert.equal(selectEdition([old], { ...scope, asOf: '2024-02-29' }).edition, old);
});
