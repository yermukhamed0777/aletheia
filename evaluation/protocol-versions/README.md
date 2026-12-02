# Protocol-version retrieval baseline

Run `node evaluation/protocol-versions/run.mjs` from the repository root. The runner uses the actual retrieval engine and a fixed fictional administrative corpus. It scores the top retrieved passage for version and exact citation and records whether unsupported or ambiguous queries produce no hit.

The 2026-12-02 baseline selected the correct version and exact citation in 1 of 6 answerable cases and returned no hit for all 6 unsupported or ambiguous cases. This measures retrieval only. The browser answer flow and real documents require separate evaluation.

Use this fixture to reproduce the failures while developing effective-date and version selection. Keep it stable when comparing changes and add independently written cases for a separate check.
