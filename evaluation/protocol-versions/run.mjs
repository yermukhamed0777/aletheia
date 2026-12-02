import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const raw = readFileSync(new URL('./fixture.json', import.meta.url));
const fixture = JSON.parse(raw);
const retrievalSource = readFileSync(new URL('../../src/retrieval.js', import.meta.url), 'utf8');
const retrieval = vm.runInNewContext(`${retrievalSource}\nRetrieval`, { performance });
const index = retrieval.buildIndex(fixture.documents.map(document => ({ ...document, doc: document.id })));
const rows = fixture.cases.map(probe => {
  const result = retrieval.search(index, probe.query, { threshold: 0.6, lang: probe.lang });
  const top = result.hits[0];
  const quote = top?.chunk.lines[top.best.i]?.[probe.lang] ?? '';
  const versionPass = probe.expected === 'answer' ? top?.chunk.doc === probe.document : null;
  const citationPass = probe.expected === 'answer' ? versionPass && top.chunk.loc === probe.locator && quote.includes(probe.contains) : null;
  const refusalPass = probe.expected === 'abstain' ? result.status === 'abstain' : null;
  return { id: probe.id, status: result.status, reason: result.reason, document: top?.chunk.doc, quote, versionPass, citationPass, refusalPass };
});
const count = key => `${rows.filter(row => row[key] === true).length}/${rows.filter(row => row[key] !== null).length}`;
console.log(JSON.stringify({
  fixtureSHA256: createHash('sha256').update(raw).digest('hex'),
  mode: 'raw lexical retrieval; research baseline only',
  versionSelection: count('versionPass'),
  exactPrimaryCitation: count('citationPass'),
  refusal: count('refusalPass'),
  rows,
}, null, 2));
