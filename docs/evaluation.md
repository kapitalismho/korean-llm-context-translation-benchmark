# Evaluation

The benchmark uses reference-free GEMBA-MQM-based judging adapted for Korean multi-turn context translation. The judge receives the canonical Korean conversation, target language, and participant translation. Only the current utterance is the translation target; prior turns support disambiguation and irrelevant-context rejection. Speech and ASR→LLM outputs are judged against the Korean reference, not their recognized transcripts, so recognition errors remain part of translation quality.

## Current Judge Configuration — December 2026

| Setting | Published value |
| --- | --- |
| Backend | `codex-oauth` (Codex Sign in with ChatGPT) |
| Saved model identity | `gpt-6-astra-effort-high` |
| Reasoning effort | `high` |
| Response verbosity | `low` — independent of reasoning effort |
| Prompt set | `gemba-mqm-context-v2-compact` |
| Current Experiment 1 run | `unified-25arm-astra-high-20261209-001` |
| Saved sources for Experiment 2 | `fullstack-9arm-current-20261107-001`; `fullstack-9arm-astra-high-20261008-001`; `unified-23arm-astra-high-20261204-001` (December Gemini Live rows, also used by Experiment 3) |

Astra is the **judge**, not a translation participant. Importing or rebuilding makes no translation, ASR, TTS, or judge requests. Current Experiment 2 is the publication-owned `fullstack-12arm-publication-20261204`, not an upstream run: it selects eight cascades from the November nine-cascade source, Qwen and Soniox direct from the October speech-input source, and both Gemini Live rows from the preserved [December 23-system snapshot](../experiments/2026-12-astra-integrated-23-system/). The November cascade source retains its skipped old-judge audit disclosure (`oldJudgeAuditSkippedAtUserRequest: true`). Experiment 3 reuses the same December Gemini Live judgments. The collection implementation lives in `prompt-ab-tester`; the historical runner retained here does not implement its Codex OAuth judge backend. See [reproducibility](reproducibility.md).

## Severity Weights and Denominators

| Severity | Penalty |
| --- | ---: |
| Minor | 1 |
| Major | 5 |
| Critical | 25 |

The cell penalty is the sum of error weights; the leaderboard is the arithmetic mean over successfully judged cells. Lower is better. Failures and missing cells are never scored as zero.

- **Integrated comparison:** [25 systems](../experiments/2026-12-astra-integrated-25-system/). The 21 text rows use each system's own successfully judged cells (648; DeepL 644). The four speech rows use their own successfully judged current-utterance CER ≤ 5% subsets: Qwen 286, Gemini 4 384, Gemini 3.5 264, and Soniox 357. These **14,895 selected observations** form a mixed-denominator overview, **not** an all-25 matched comparison. The unfiltered **637-cell** common report is an audit view. Coverage: **16,189 / 16,200** successful judgments, no failed judgments, **11** unresolved translations, `benchmarkValid: false`.
- **Speech-input comparison:** [12 systems](../experiments/2026-12-astra-fullstack-12-system/), **eight cascades + four all-in-one**, ranked on **641 common successful cells** with **no CER filter**. Coverage is **7,769 / 7,776** translated and successfully judged cells, with **7 unresolved translations** (Soniox 5, Gemini 4 Live 2), **zero judge failures**, and **zero unjudged successful translations**; `benchmarkValid: false`. The cascades contribute **5,184** valid judgments, and the direct systems **2,585**. All-valid means use 646 for Gemini 4 Live, 643 for Soniox direct, and 648 for every other system.
- **Paired study:** [Gemini Live 3.5 vs 4](../experiments/2026-12-gemini-live-translate-35-vs-4/) compares matched successful judgments from December Experiment 1, both unfiltered and on shared low-current-CER diagnostic subsets. The two Gemini 4 Japanese failures are excluded from the paired scores.
- **CER selection:** current-utterance CER ≤ 5% is inclusive, unrounded, trim-only, and based on Unicode-codepoint Levenshtein distance. Missing recognition and unsuccessful cells are excluded, never treated as clean or scored zero. Prior-context CER remains unconstrained; Experiment 1's own subsets and Experiment 3's matched diagnostic subsets are not ASR-free.

Current Experiment 2 reuses Experiment 1's four all-in-one systems' translations and judgments, not independent replications. Its direct primary means are **unfiltered on 641 matched cells**, unlike Experiment 1's own-CER-conditioned speech rows. **Qwen3-ASR 0.6B → Gemma (`gemma26b-asr-qwen06`) is excluded from the comparison**, with its evidence retained in the [November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/). The [November 22-system](../experiments/2026-11-astra-integrated-22-system/) and [November 11-system](../experiments/2026-11-astra-fullstack-11-system/) publications remain historical snapshots; they use the October Gemini 3.5 Live collection, not the December re-collection. The October speech source's **50-current-clean / 5-current-and-context-clean** diagnostics apply only to its original roster.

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
