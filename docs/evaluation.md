# Evaluation

The benchmark uses reference-free GEMBA-MQM-based judging adapted for Korean multi-turn context translation. The judge receives the canonical Korean conversation, target language, and participant translation. Only the current utterance is the translation target; prior turns support disambiguation and irrelevant-context rejection. Speech and ASR→LLM outputs are judged against the Korean reference, not their recognized transcripts, so recognition errors remain part of translation quality.

## Current Judge Configuration — October / November 2026

| Setting | Published value |
| --- | --- |
| Backend | `codex-oauth` (Codex Sign in with ChatGPT) |
| Saved model identity | `gpt-6-astra-effort-high` |
| Reasoning effort | `high` |
| Response verbosity | `low` — independent of reasoning effort |
| Prompt set | `gemba-mqm-context-v2-compact` |
| Source collection runs | `unified-15arm-astra-high-20261017-001`; `fullstack-9arm-current-20261107-001`; `fullstack-9arm-astra-high-20261008-001` |

Astra is the **judge**, not a translation participant. The canonical publications reuse saved Astra judgments; importing or rebuilding makes no translation, ASR, TTS, or judge requests. Current Experiment 2 is the publication-owned `fullstack-11arm-publication-20261107`, not an upstream collection run: eight cascades from the November nine-cascade source plus three all-in-one/direct systems from the October speech-input source. Its historical five cascades contribute **3,240** reused judgments (selected from the old six-cascade source's **3,888**); three November additions contribute **1,944**, and direct systems **1,931**. No records are rejudged. The November source retains its skipped old-judge audit disclosure (`oldJudgeAuditSkippedAtUserRequest: true`). The collection implementation lives in `prompt-ab-tester`; the older runner retained here does not implement its Codex OAuth judge backend. See [reproducibility](reproducibility.md).

## Severity Weights and Denominators

| Severity | Penalty |
| --- | ---: |
| Minor | 1 |
| Major | 5 |
| Critical | 25 |

The cell penalty is the sum of error weights; the leaderboard is the arithmetic mean over successfully judged cells. Lower is better. Failures and missing cells are never scored as zero.

- **Integrated comparison:** only the three speech-input headline rows are filtered to their own successfully judged current-utterance CER ≤ 5% subsets: Qwen 286 cells, Gemini 224, Soniox 357. The 12 text rows retain their existing 631-cell baseline means. This is a mixed-denominator conditional overview, **not** an all-15 matched comparison; exact conditions/counts are in `reports/summary-overall.penalty.primary.json`. The original unfiltered 631-cell common report and all-valid reports remain audit views. Underlying coverage is unchanged: 9,703 successful judgments / 9,720 expected cells, no failed judgments, 17 unresolved translations, `benchmarkValid: false`.
- **Current full-stack comparison:** [eleven speech-input systems](../experiments/2026-11-astra-fullstack-11-system/), **eight cascades + three all-in-one/direct**, ranked on **635 common successful cells** with **no CER filter**. Coverage is **7,115 / 7,128** translated and successfully judged cells, with **13 unresolved translations** (Gemini Live 8, Soniox direct 5), **zero judge failures**, and **zero unjudged successful translations**; `benchmarkValid: false`. The eight cascades contribute a complete **5,184** and direct systems **1,931**. All-valid means use 648 cells per cascade and Qwen direct, 640 Gemini direct, or 643 Soniox direct, not the matched 635 denominator. The generated [manifest](../experiments/2026-11-astra-fullstack-11-system/manifest.json) and root [assembly provenance](../experiments/2026-11-astra-fullstack-11-system/assembly-provenance.json) describe this publication selection, not source reports.
- **CER selection:** current-utterance CER ≤ 5% is inclusive, unrounded, trim-only, and based on Unicode-codepoint Levenshtein distance. Missing recognition and unsuccessful cells are excluded, never treated as clean or scored zero. In Experiment 1 this selection defines the three speech headline rows; it does not filter text rows or Experiment 2. Prior-context CER remains unconstrained, so selected speech scores are not ASR-free. Other shared/current-and-context CER subsets remain separately scoped diagnostics.

Current Experiment 2 reuses the same three direct systems' translations and judgments as Experiment 1 via the preserved [October speech-input source](../experiments/2026-10-astra-fullstack-9-system/). Its direct primary means are **unfiltered on 635 matched cells**, unlike Experiment 1's own-CER-conditioned speech rows; Experiment 1's scores remain unchanged. **Qwen3-ASR 0.6B → Gemma (`gemma26b-asr-qwen06`) is excluded from the current comparison**, with its evidence preserved in the [November nine-cascade source snapshot](../experiments/2026-11-astra-fullstack-9-system/). That source remains the nine-arm `fullstack-9arm-current-20261107-001`, with 648 matched cells, 5,832 / 5,832 successful judgments, and `benchmarkValid: true`, not an eleven-arm collection. The historical October six-cascade/three-direct source remains at 5,819 / 5,832 judgments and `benchmarkValid: false`. Its **50-current-clean/5-current-and-context-clean** diagnostics apply only to that old roster; no current eleven-system clean intersection is recomputed or inferred. The original [November source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) describes the Fun-ASR recognition snapshot, not all-eleven CER-conditioned quality.

## Compact Judge Output

The versioned system prompt, few-shot example, user template, class inventory, and JSON schema are preserved with each Astra experiment's input evidence. The original [November source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) records judge-assets SHA256 `1a558a309e9f4ac01c5e07ea890e1c9c0b99752c5b087043d066ef0cbaca77a1`; shared judge/runtime fingerprints do not prove identical translation prompts.

```json
{"b":"used_correctly","e":[["major","accuracy/mistranslation","incorrect span"]]}
```

- `b`: one context-behavior label from the list below.
- `e`: error tuples containing exactly severity, MQM class, and target span. A span is a non-whitespace string or `null` when no target-side span exists, such as an omission.
- `e: []`: no error. No rationale, explanation, source span, or model-computed score is requested.

Normalization expands tuples into error records, derives severity counts and the no-error flag, and computes the unchanged 1/5/25 penalty. The collector rejects malformed, incomplete, prose-wrapped, or schema-invalid annotations rather than converting them to zero penalties. Prompt set and model-plus-effort identity distinguish this score collection from historical judgments.

## Context Behavior Labels

- `used_correctly`
- `missed_required_context`
- `ignored_irrelevant_context`
- `misused_context`
- `unclear`

See `reports/context-behavior.*` in each experiment for counts and rates. These labels complement the penalty; they are not an additional penalty term.

## Historical Judges — Separate Result Collections

The September integrated/nine-stack publications and the August paired context ablation retain `google/gemini-3.7-flash:batch` judgments via OpenRouter Batch with the historical text-annotation contract: `Critical:` / `Major:` / `Minor:` sections and a trailing `contextBehavior:` line. Their prompt assets remain in `data/judge-prompts/gemba-mqm-context-v1/`. The archived April collection used Vertex `gemini-3.1-pro-preview` and its preserved earlier JSON contract.

The August ablation has **not** been rejudged with Astra. Its paired within-run result is historical evidence, not a current Astra score. Changing both the judge model and output prompt contract prevents attributing differences between publications solely to translation systems, history, or time. Do not pool or directly compare their absolute penalties.
