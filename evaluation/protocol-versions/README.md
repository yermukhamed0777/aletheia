# Protocol-version retrieval baseline

Run `node evaluation/protocol-versions/run.mjs` from the repository root. The runner uses the actual retrieval engine and a fixed fictional administrative corpus. It scores the top retrieved passage for version and exact citation and records whether unsupported or ambiguous queries produce no hit.

The 2026-12-02 baseline selected the correct version and exact citation in 1 of 6 answerable cases and returned no hit for all 6 unsupported or ambiguous cases. This measures retrieval only. The browser answer flow and real documents require separate evaluation.

Use this fixture to reproduce the failures while developing effective-date and version selection. Keep it stable when comparing changes and add independently written cases for a separate check.

## Explicit edition prototype

Run `node --test evaluation/protocol-versions/select.test.mjs` to verify the selection rules and `node evaluation/protocol-versions/run.mjs --scoped` to run the prototype alongside the same frozen questions. The scoped run receives fictional, separately supplied edition metadata and a trusted family and date or revision. Dates use inclusive starts and exclusive ends. A confirmed historical revision can be selected explicitly. Unknown approvals, gaps and overlaps return a refusal.

With explicit metadata, edition selection succeeds in 6 of 6 answerable cases. Using the original questions and fixed lexical threshold against each selected edition yields 0 of 6 exact citations and preserves 6 of 6 refusals. All six answerable cases stop at low coverage. The original questions still contain revision wording and natural-language terms that the lexical matcher does not support well in a one-edition search.

## Separate evidence queries

Run the same 12-case English, Russian and Kazakh library-operations fixture in two modes. Both modes use the same edition selector, retrieval engine, citation checks and lexical threshold of 0.6.

| Command | Correct edition selected | Exact citations | Refusals |
| --- | --- | --- | --- |
| `node evaluation/protocol-versions/run.mjs --holdout` | 6/6 | 0/6 | 6/6 |
| `node evaluation/protocol-versions/run.mjs --holdout --evidence-query` | 6/6 | 6/6 | 6/6 |

The fixture uses a different fictional corpus from the baseline. Its short evidence queries were supplied by the fixture author. They omit date and revision wording because the selector already handles it. They keep the words describing the requested evidence, including the late-fee terms in the unsupported probes, and exclude expected answer text. The edition gate refused all three overlapping-approval queries. The lexical gate refused the three fee questions with no supporting evidence.

The comparison measures retrieval with supplied queries. Automatic rewriting, independent assessment, browser use and real-document performance remain unverified. Before wiring a rewriter into the app, freeze a new set with independently authored paraphrases and closely related unsupported intents so a rewrite can be checked for dropped conditions.
