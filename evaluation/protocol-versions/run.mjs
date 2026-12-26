import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { selectEdition } from './select.mjs';

const holdout = process.argv.includes('--holdout');
const evidenceQuery = process.argv.includes('--evidence-query');
if (evidenceQuery && !holdout) throw new Error('--evidence-query requires --holdout');
const raw = readFileSync(new URL(holdout ? './evidence-holdout.json' : './fixture.json', import.meta.url));
const fixture = JSON.parse(raw);
const retrievalSource = readFileSync(new URL('../../src/retrieval.js', import.meta.url), 'utf8');
const retrieval = vm.runInNewContext(`${retrievalSource}\nRetrieval`, { performance });
const documents = fixture.documents.map(document => ({ ...document, doc: document.id }));
const index = retrieval.buildIndex(documents);
const scoped = holdout || process.argv.includes('--scoped');
const scopeRaw = scoped && !holdout ? readFileSync(new URL('./scopes.json', import.meta.url)) : null;
const scopes = scopeRaw ? JSON.parse(scopeRaw) : null;
const rows = fixture.cases.map(probe => {
  let selectedIndex = index;
  let selection;
  if (scoped) {
    const selector = holdout ? probe.selector : scopes.selectors[probe.id];
    if (!selector) throw new Error(`Missing selector for ${probe.id}`);
    selection = selectEdition(holdout ? fixture.editions : scopes.editions, selector);
    if (selection.edition) {
      const selected = documents.filter(document => document.doc === selection.edition.document);
      if (!selected.length) throw new Error(`Missing source for ${probe.id}`);
      selectedIndex = retrieval.buildIndex(selected);
    }
  }
  const query = evidenceQuery ? probe.evidenceQuery : probe.query;
  if (typeof query !== 'string' || !query.trim()) throw new Error(`Missing query for ${probe.id}`);
  const result = selection?.reason ? { status: 'abstain', reason: selection.reason, hits: [] } :
    retrieval.search(selectedIndex, query, { threshold: 0.6, lang: probe.lang });
  const top = result.hits[0];
  const quote = top?.chunk.lines[top.best.i]?.[probe.lang] ?? '';
  const versionPass = probe.expected === 'answer' ? top?.chunk.doc === probe.document : null;
  const citationPass = probe.expected === 'answer' ? versionPass && top.chunk.loc === probe.locator && quote.includes(probe.contains) : null;
  const refusalPass = probe.expected === 'abstain' ? result.status === 'abstain' && result.hits.length === 0 : null;
  const scopePass = scoped && probe.expected === 'answer' ? selection.edition?.document === probe.document : null;
  return { id: probe.id, status: result.status, reason: result.reason, scopedDocument: selection?.edition?.document, document: top?.chunk.doc, quote, scopePass, versionPass, citationPass, refusalPass };
});
const count = key => `${rows.filter(row => row[key] === true).length}/${rows.filter(row => row[key] !== null).length}`;
console.log(JSON.stringify({
  fixtureSHA256: createHash('sha256').update(raw).digest('hex'),
  mode: evidenceQuery ? 'explicit edition scope plus separate evidence query; research only' :
    scoped ? 'explicit edition scope plus original question; research only' : 'raw lexical retrieval; research baseline only',
  ...(scopeRaw ? { scopeSHA256: createHash('sha256').update(scopeRaw).digest('hex') } : {}),
  ...(scoped ? { scopeSelection: count('scopePass') } : {}),
  versionSelection: count('versionPass'),
  exactPrimaryCitation: count('citationPass'),
  refusal: count('refusalPass'),
  rows,
}, null, 2));
