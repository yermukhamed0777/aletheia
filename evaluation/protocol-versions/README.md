# Protocol-version retrieval baseline

Run `node evaluation/protocol-versions/run.mjs` from the repository root. The runner uses the actual retrieval engine and a fixed fictional administrative corpus. It scores the top retrieved passage for version and exact citation and records whether unsupported or ambiguous queries produce no hit.

The 2026-12-02 baseline selected the correct version and exact citation in 1 of 6 answerable cases and returned no hit for all 6 unsupported or ambiguous cases. This measures retrieval only. The browser answer flow and real documents require separate evaluation.

Use this fixture to reproduce the failures while developing effective-date and version selection. Keep it stable when comparing changes and add independently written cases for a separate check.

## Explicit edition prototype

Run `node --test evaluation/protocol-versions/select.test.mjs` to verify the selection rules and `node evaluation/protocol-versions/run.mjs --scoped` to run the prototype alongside the same frozen questions. The scoped run receives fictional, separately supplied edition metadata and a trusted family and date or revision. Dates use inclusive starts and exclusive ends. A confirmed historical revision can be selected explicitly. Unknown approvals, gaps and overlaps return a refusal.

With explicit metadata, edition selection succeeds in 6 of 6 answerable cases. Using the original questions and fixed lexical threshold against each selected edition yields 0 of 6 exact citations and preserves 6 of 6 refusals. All six answerable cases stop at low coverage. The original questions still contain revision wording and natural-language terms that the lexical matcher does not support well in a one-edition search. Follow up by testing a separate evidence query on held-out cases while keeping the edition and confidence gates in place. This prototype is research tooling outside the browser flow.
