# Reproducibility

## What This Repository Reproduces

The canonical November integrated 22-system and November 11-system speech-input publications are **offline assemblies of saved translations and Astra-high judgments**, not fresh executions. Four original imports are preserved; current Experiment 2 is derived from the two speech-input source snapshots:

| Publication / source snapshot | Identity and role | Comparison |
| --- | --- | --- |
| [Current integrated 22 systems](../experiments/2026-11-astra-integrated-22-system/) | `unified-22arm-astra-high-20261125-001` | Mixed conditions: 19 text systems on their own valid cells (648; DeepL 644); speech own-current-CER ≤ 5% subsets of 286 / 224 / 357; 14,239 valid / 14,256 expected; `benchmarkValid: false` |
| [Historical October integrated 15 systems](../experiments/2026-10-astra-integrated-15-system/) | `unified-15arm-astra-high-20261017-001` — preserved; its 15 systems are carried unchanged into the 22-system run | Mixed conditions: 12 text means on 631 cells; speech own-current-CER ≤ 5% subsets; 9,703 valid / 9,720 expected |
| [Current 11 speech-input systems](../experiments/2026-11-astra-fullstack-11-system/) | `fullstack-11arm-publication-20261107` — generated publication ID, **not an upstream collection run** | Eight cascades + three all-in-one/direct; 635 matched successful cells, no CER filter; 7,115 valid / 7,128 expected; `benchmarkValid: false` |
| [Retained November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/) | `fullstack-9arm-current-20261107-001` — preserved nine-arm collection | Nine cascades; 648 matched cells; 5,832 valid / 5,832 expected; `benchmarkValid: true`; not current Experiment 2 |
| [Historical October speech-input systems](../experiments/2026-10-astra-fullstack-9-system/) | `fullstack-9arm-astra-high-20261008-001` | Six cascades + three direct; 635 matched cells; 5,819 valid / 5,832 expected; `benchmarkValid: false` |

The scripts below import saved evidence, rebuild publication tables/charts, and verify identities/hashes and recomputed summaries. They do **not** initialize translation/ASR/TTS providers, load local models, authenticate to a judge, retry historical failures, or spend model/API allowance. Experiment 1 retains 17 unresolved translations. Current Experiment 2 inherits the October direct systems' **13 unresolved translations** (Gemini Live 8, Soniox direct 5); its judge failures and unjudged successful translations are **zero**, and `benchmarkValid: false`. Both the October source and current Experiment 2 reuse Experiment 1's direct observations, not independent replications. Their primary direct means use **unfiltered matched 635 cells**, unlike Experiment 1's own-CER-conditioned speech scores.

Current Experiment 2 selects eight cascades from the November nine-cascade import, **excluding Qwen3-ASR 0.6B → Gemma (`gemma26b-asr-qwen06`) only from the current comparison**, with all source artifacts preserved. The old six-cascade source had **3,888** judgments reused without rejudging; the selected five contribute **3,240**, three November additions **1,944**, and the three saved October direct systems **1,931**. Thus the eight cascades are complete at **5,184 / 5,184**, while direct systems contribute **1,931 / 1,944**, for **7,115 / 7,128** overall. The original November source retains `oldJudgeAuditSkippedAtUserRequest: true` and the three addition IDs `gemma26b-asr-funmlt-q8-current`, `index35b-asr-funmlt-q8-current`, and `index35b-asr-gemini35`. Source assembly recorded zero new API calls and zero new cloud-ASR calls; importing/assembling the publication makes **no new calls or rejudgments**.

## Rebuild from the Published Evidence

Install the pinned project dependencies once from the repository root:

```bash
npm ci
```

Dependency installation may contact the package registry; the following report operations themselves use local saved evidence and do not require model credentials, `.env`, the sibling collection checkout, or a running model server:

```bash
npm run experiments:rebuild
npm run experiments:verify
```

- **`experiments:rebuild`** first verifies the four original imports (November and October integrated, October speech-input, November nine-cascade), then derives the current **11-system publication** and regenerates the reports/charts from saved canonical records and pinned inputs. It preserves the imported source directories/artifacts and does not rerun models.
- **`experiments:verify`** checks the original imports' source/local hash mappings and pinned judge/dataset identities, plus the generated publication's selection/provenance, coverage, and summaries recomputed from saved canonical records. It is an offline evidence check, not proof that a fresh provider run will behave identically.

Both commands operate on the current publication checkout by default. They also accept `--root <publication-root>` after `--` to select another publication tree. Keep saved evidence and input snapshots intact; derived reports are replaceable, source observations are not.

## Reimport from the Saved Collection Checkout

When the original saved `prompt-ab-tester` checkout is available, import the four original source collections (November and October integrated, October speech-input, November nine-cascade) and derive the 11-system publication with:

```bash
npm run experiments:import -- --source-root ../prompt-ab-tester
```

The importer reads existing artifacts from the four source-run directories under `output/`, the exact source runtime revision, compact judge prompts, and referenced Index production inputs/assets. The November nine-cascade source also supplies its original `experiment-summary.json` and `assembly-provenance.json`, imported under that source snapshot's `evidence/`. After preserving and verifying these four imports, the pipeline derives the 11-system publication, generating its own root `manifest.json` and `assembly-provenance.json` and normal `reports/` outputs. There is no eleven-arm upstream run to import. It does **not** invoke the source runner, translate, rejudge, regenerate audio, or modify the sibling source checkout. Missing required evidence is a missing prerequisite, not authorization to recollect it or substitute another run.

`--source-root` is an import-only option. Import also accepts `--root <publication-root>`; rebuild/verify require only the publication tree. For example, an alternate collection location can be selected without copying its whole harness into this repository:

```bash
npm run experiments:import -- --source-root /path/to/prompt-ab-tester --root /path/to/publication
```

Use the actual four saved source runs named above, not the October twenty-system union (`unified-20arm-astra-high-20261008-001`, a different roster from the current `unified-22arm-astra-high-20261125-001`), earlier 14-system snapshot alone, historical September Gemini-judged nine-stack collection, or Index 2B/9B experiments. The October integrated source appends only the saved Index 35B production deployment to the preserved 14-system Astra results; the November integrated source carries those 15 systems unchanged and appends seven text systems from separate translation-only runs and their Astra high rejudge-from-run judgments. Keep the October six-cascade/three-direct and November nine-cascade sources distinct and unchanged. In particular, `fullstack-9arm-current-20261107-001` remains nine arms; `fullstack-11arm-publication-20261107` identifies the derived publication, not an alias or renamed source collection.

## Artifact Map

The four original imported Astra directories retain pinned inputs and saved evidence. The derived 11-system directory separates its generated publication identity/provenance from selected canonical records and normal report outputs; original source reports remain in their original directories:

| Path within an experiment | Role |
| --- | --- |
| `README.md` | Setup, ranked results, coverage, and interpretation |
| `manifest.json` | Original imports: imported collection identity/configuration with private paths sanitized where needed; 11-system publication: **generated publication identity/participant selection**, not an upstream run manifest |
| `import-provenance.json` (original imports) | Source-to-publication mappings, source/local SHA256 values, and explicit transformations |
| `evidence/assembly-provenance.json` (integrated sources) | Source assembly lineage; for the 22-system source also the seven appended translation/judge run IDs and the 18 HTTP 429 judge rows re-requested before the final status-ok judgments |
| `assembly-provenance.json` (11-system publication root) | **Generated publication assembly**, selected cascade/direct source records, hashes, exclusion and reuse lineage; not an imported source report under `evidence/` |
| `inputs/runtime.json` | Exact Astra source runtime bytes, shared by these October/November sources; do not substitute the root historical dataset |
| `inputs/judge-prompts/gemba-mqm-context-v2-compact/` | Frozen compact prompt `manifest.json`, `system.md`, `user-template.md`, `few-shot-messages.json`, and `response-schema.json` |
| `evidence/translations.jsonl` | Saved canonical translations; selected source records in the 11-system publication |
| `evidence/judge-normalized.jsonl`, `evidence/judge-raw.jsonl` | Saved judged penalties/context behavior and raw responses, reused without rejudging |
| `evidence/translation-failures.jsonl`, `evidence/judge-failures.jsonl` | Preserved source attempt journals / selected publication journals, not directly unresolved counts |
| `evidence/translation-metrics.jsonl`, `evidence/judge-metrics.jsonl` | Captured historical usage/timing, not measurements made by import/assembly |
| `evidence/source-reports/` (original imports) | Source report names retained, including status, coverage, slices, recognition/latency reports; links to source evidence point to these original directories |
| `evidence/preparation.json` (October speech-input source) | Historical source-specific preparation, not 11-system completion evidence |
| `evidence/assembly-provenance.json` (November nine-cascade source) | Original six-reused/three-new source-run identities, hashes, carried counts, failure counts, and zero-call source assembly |
| `evidence/experiment-summary.json` (November nine-cascade source) | Original **nine-arm** ranking/complete coverage, reuse/audit disclosure, Fun-ASR recognition, November-addition stage timings, and measurement limits |
| `inputs/asr/local/`, `inputs/asr/gemini/` (November source) | Saved Fun-ASR and Gemini manifests/transcript exports, including current/context input identities |
| `evidence/new-cascades/`, `evidence/asr/` (November source) | Three-addition manifest/provenance and current Fun-ASR runtime/readiness, recognition summary, and collection status |
| `reports/reused-cascade-observations.json` (November nine-cascade source) | Original payload-preservation check against all six historical cascades: 3,888 rows per translation, judgment, and metric artifact; current publication selects five of those six |
| `reports/summary-overall.penalty.primary.json` (integrated only) | Headline means with `participant_id`, `participant_display_name`, `mean_penalty`, `samples`, and `condition`: 22-system text on own valid cells (October snapshot: 631 each); speech own-current-CER ≤ 5% subsets |
| `reports/primary-selected-cells.jsonl` (integrated only) | All selected participant-cell observations (22-system: 13,175; October: 8,439); the 867 selected speech rows also carry current reference/transcript and current/context CER |
| `reports/leaderboard.by-language.primary.json` (integrated only) | Language slices of the mixed-condition primary selections, retaining each row's own `samples` and `condition`; not matched across all systems |
| `reports/summary-overall.penalty.common-cell.json` | Integrated (both): unfiltered common-631 audit; October speech source: common-635; November nine-cascade source: common-648; **current 11-system publication: unfiltered matched-635 primary ranking** |
| `reports/summary-overall.penalty.json` | Each system's unfiltered all-valid mean using its own successful coverage, separate from matched-cell scores |
| `reports/leaderboard.by-language.common-cell.json` | Language slices of each explicitly scoped unfiltered common-cell set; integrated audit, speech-input matched primary |
| `reports/ranking-summary.json` | Rankings, identities, and coverage; integrated `primaryRanking`, `primaryIsMatchedComparison: false`, and `primarySelection` distinguish the conditional headline from unfiltered `commonCellRanking` / `availableCellRanking` |
| `reports/metric-capture-summary.json` (speech-input publications) | Derived captured translation/judge request metrics, not measured integrated ASR→MT latency |
| `assets/leaderboard.svg` | Current integrated: primary means in panels by deployment type; October integrated: mixed-denominator column chart; October speech source: matched-635; November nine-cascade source: matched-648; **current 11 systems: ASR × translation-model matrix of matched-635 means, with the three all-in-one systems below** |
| `reports/leaderboard.available.svg` | Available-result chart, not a substitute primary denominator |

The integrated experiment additionally retains Index production evidence under `evidence/index-production/` and a separately recomputed text-only view under `reports/text-only/`, including `summary-overall.penalty.common-cell.json`, `ranking-summary.json`, and `leaderboard.common-cell.svg`. That view uses **644 common text cells** in both integrated publications (12 text systems in October, 19 in November). Consult each import mapping for source-specific provider details and input assets rather than assuming every historical source file exists in every experiment.

The generated [11-system root assembly provenance](../experiments/2026-11-astra-fullstack-11-system/assembly-provenance.json) records the publication's selected source records and direct reuse with Experiment 1. Original source reports remain under the [November nine-cascade import](../experiments/2026-11-astra-fullstack-9-system/evidence/) and [October speech-input import](../experiments/2026-10-astra-fullstack-9-system/evidence/), not relabeled as eleven-arm source reports. Source report names are retained, but **not every imported file is byte-identical to its private source**: absolute machine paths/private fields may require explicit sanitization. Each original `import-provenance.json` records source/local hashes and the transformation. Do not describe sanitized JSON as an unchanged source-byte copy.

The integrated evidence includes `source-reports/participant-prompt-modality-provenance.json`, `ranking-common-cell-summary.json`, `translation-failures.unresolved.json`, and `latency-summary.json`. Speech selection is supported by `audio-current-cer-le5-astra-high.json` (all **1,944 full-grid speech records**, 648 per participant) and `audio-current-cer-le5-cells.jsonl` (**867 selected records with current reference/transcript**). The 22-system source carries these two files from the October snapshot with only the run identity retargeted (the speech translations and judgments are identical); the October-only `audio-current-cer-le5-comparison.json` keeps its 15-system diagnostic summaries.

Only the **historical October speech-input source** retains `fullstack-comparison.json`, `fullstack-current-cer-le5-comparison.json`, and `fullstack-current-cer-le5-cells.jsonl`, with that roster's all-nine/pairwise diagnostic scopes. That source has no `latency-by-participant.json`; its derived `reports/metric-capture-summary.json` describes saved request captures. The **November nine-cascade source** includes `evidence/source-reports/latency-by-participant.json`; its original `evidence/experiment-summary.json` separately reports Fun-ASR decode and November-addition MT timings. Neither supports claiming measured integrated pipeline latency. The old CER intersections are not current eleven-system diagnostics and are not recomputed or inferred. Captured evidence does not imply that all collection runtimes, model weights, or audio files are bundled for fresh execution.

In the [October speech-input source](../experiments/2026-10-astra-fullstack-9-system/), `preparation.json.expectedCells` is **5,832**, while `source-reports/run-status.json.totalExpected` is **5,819**, a legacy available-translation count. Its normalized coverage remains 5,819 successful translations/judgments and 13 unresolved translations. Preserve that distinction. The November nine-cascade source is complete at 5,832 / 5,832; the derived current 11-system publication has its own **7,128-cell design**, **7,115** successful judgments, and the direct sources' 13 unresolved translations.

The historical October `evidence/verification.json` is a preflight record, explicitly `liveRunNotYetStarted: true` with 3,888 cascade judgments pending at that earlier phase. Its `evidence/completion.json` records benchmark/report completion on October 8 with both exit codes zero; canonical judgments and final reports establish that source's historical 5,819-judgment result. These are not current eleven-system completion evidence. Use the generated publication's root assembly provenance and selected canonical records, together with the original source summaries/provenance; do not convert historical preflight/completion records into a new collection claim.

## Dataset and Judge Identity Checks

The November and October integrated sources, preserved October/November speech-input sources, and current November 11-system publication pin:

```text
dataset SHA256: 765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879
judge backend: codex-oauth
judge identity: gpt-6-astra-effort-high
judge reasoning effort: high
judge response verbosity: low
judge prompt version / set: gemba-mqm-context-v2-compact
```

The original [November source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) also records judge-assets SHA256 `1a558a309e9f4ac01c5e07ea890e1c9c0b99752c5b087043d066ef0cbaca77a1`.

The historical root runtime SHA256 is `9ab9e98752155a83cda100fc121f1b952474c82c1a20607887d9eb774855d110`. It has the same 216 IDs and Korean source text, but includes 648 `relativeTimeLabel` fields (43 non-null) removed in the Astra source revision. This is a metadata revision, not just JSON formatting. Keep both exact revisions; Astra verification must use each experiment's `inputs/runtime.json`. [Dataset explanation](dataset.md).

The manifest's shared translation-prompt name and judge/runtime fingerprints are not claims of identical participant translation prompts. Preserve native overrides and provider inputs. In Experiment 1, Index uses official hosted `Index-Translate-35B-A3B`, temperature 0, and the frozen production prompt, not the historical `puripuly-translation-latest.md` policy snapshot or a local 35B model. A future edited application prompt must not silently replace saved production requests/assets, and this condition must not be inferred for a new cascade from its model name alone.

## Reconstructing Experiment 1's Selection Independently

The published evidence supports reconstructing the selection without the sibling source checkout, a model call, or trusting an aggregate mean:

Use `experiments/2026-11-astra-integrated-22-system/`.

1. Read the pinned `inputs/runtime.json`, `manifest.json`, `evidence/translations.jsonl`, and `evidence/judge-normalized.jsonl`. Keep successful translations with `status: "ok"` Astra judgments; use source ID and target language to identify comparable cells and preserve each real participant ID. For **each of the 19 text primary rows**, average all of that system's own successful cells (648; DeepL 644). Do not restrict them to the all-22 631-cell intersection, the 644-cell text-only intersection, or a speech-clean intersection.
2. In `evidence/source-reports/audio-current-cer-le5-astra-high.json`, inspect each speech participant's full `cells` array (**648 each, 1,944 total**). Independently select rows with `translated: true`, `translationFailed: false`, `recognition: "available"`, `judgeStatus: "ok"`, and **unrounded `currentCer <= 0.05`**. Apply no `contextCer` condition and no cross-system/common-631 membership condition. Join `stableKey` to the canonical records' `stable_key`, rather than treating different participants' stable keys as interchangeable.
3. Cross-check the selected speech keys against `evidence/source-reports/audio-current-cer-le5-cells.jsonl`. Its 867 rows carry `current_reference`, `current_transcript`, `current_cer`, translation, and penalty. Match each reference to the pinned canonical current text; trim reference and transcript, split into Unicode codepoints, compute Levenshtein edit distance, and divide by trimmed reference codepoint length. Apply no case, punctuation, internal-whitespace, or Unicode normalization and no rounding before threshold comparison. The full-grid rows retain saved CER values but not transcripts; the selected JSONL independently supports recomputing CER for every retained speech row, not fresh transcription of rejected audio.
4. Average the canonical successful judgments' `summary.total_penalty` over each selected participant's keys; do not average precomputed language means. The exact speech means/counts must be **Qwen 1.167832167832168 / 286**, **Gemini 2.96875 / 224**, and **Soniox 3.5014005602240896 / 357**. Combine these with the 19 text rows, sort by mean, and retain each row's condition and sample count. This produces **13,175 participant-cell observations**, not an all-22 matched comparison.
5. Compare those keys, per-cell penalties, means, and counts with `reports/primary-selected-cells.jsonl`, `reports/summary-overall.penalty.primary.json`, and `reports/ranking-summary.json.primaryRanking`. The summary conditions are `own-available-successful` for text and `own-current-cer-le5-successful` for speech (the October snapshot used `unfiltered-all-system-common-631` for its 12 text rows). `primarySelection` records the scope, total selected observations, and evidence report; `primaryIsMatchedComparison` is **false**. Per-language reconstruction uses these same selected keys and the row-specific denominators in `leaderboard.by-language.primary.json`, not the old common-631 language report.

Boundary evidence makes the inclusive rule material: **6 Gemini and 3 Qwen selected cells have CER exactly 0.05**; Soniox has none at that boundary. The nearest rejected values are 0.05263157894736842 for Gemini and 0.050505050505050504 for Qwen/Soniox; rounding those values into 5% would change the selection. Selected rows with prior-context CER > 5% remain included: **133 Gemini, 161 Qwen, and 125 Soniox** (419 total). Applying a context threshold would implement a different condition.

## Reconstructing Current Experiment 2

Use `experiments/2026-11-astra-fullstack-11-system/`. Read its pinned inputs and **generated** `manifest.json`/root `assembly-provenance.json`; the publication ID must be `fullstack-11arm-publication-20261107`, not an upstream collection identity. Preserve all eleven actual participant IDs: the eight November-source cascades except `gemma26b-asr-qwen06`, plus the October-source `gemini35-live-translate-two-voice`, `qwen38-live-translate-two-voice`, and `soniox-translate-two-voice`. Compare selected canonical translations and `status: "ok"` normalized judgments with their records in the original imports, without modifying any source observation.

Intersect successful source-ID/target-language keys across **all eleven** to obtain **635** matched cells. Average canonical `summary.total_penalty` values directly on those keys and compare with `reports/summary-overall.penalty.common-cell.json`. Separately average each participant's own successful cells and compare with `reports/summary-overall.penalty.json`: 648 for each cascade/Qwen direct, 640 Gemini direct, 643 Soniox direct. These all-valid means need not equal the matched means. Confirm **7,115 / 7,128** overall, **5,184** cascade successes, **1,931** direct successes, **13** unresolved translations (Gemini 8, Soniox 5), zero judge failures/unjudged successes, and `benchmarkValid: false`. Do not apply Experiment 1's CER filter or transfer October's historical 50/5 clean intersections to the current roster.

Read the **root** `assembly-provenance.json` for publication selection, source identities/hashes, exclusion, and direct reuse with Experiment 1. Keep the old six-cascade source's **3,888** reused judgments distinct from the **3,240** selected historical-cascade judgments, **1,944** November additions, and **1,931** direct judgments. The original November [source assembly provenance](../experiments/2026-11-astra-fullstack-9-system/evidence/assembly-provenance.json) and [source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) retain their nine-arm scope and skipped old-judge audit. Publication assembly makes zero model/provider calls and no rejudgments; reuse does not create independent measurements.

## Reading Regenerated Results Correctly

- Integrated primary rank: **mixed denominators**, with the 19 text systems on their own valid cells (648; DeepL 644) and the three speech systems using their own current-CER ≤ 5% successful subsets (**Qwen 286, Gemini 224, Soniox 357**). It is not an all-22 matched comparison. The unfiltered common-631 ranking and language slices are audit views. All-valid counts are 640 Gemini Live, 644 DeepL, 643 Soniox, and 648 for every other participant; 17 unresolved translation failures remain, judge failures are zero, and `benchmarkValid: false` is unchanged.
- Current Experiment 2: **eight cascades + three all-in-one/direct systems**, **635 common successful keys**, **7,115 / 7,128** translations/judgments, **13 unresolved translations** (Gemini Live 8, Soniox direct 5), zero judge failures/unjudged successes, `benchmarkValid: false`. No CER filter is applied. Soniox STT→Gemma narrowly precedes Qwen3-ASR 1.7B→Gemma on matched 635, while their all-valid order differs; no statistical significance is claimed.
- Retained source snapshots: November remains **nine cascades**, **648** matched keys, **5,832 / 5,832** judgments, and `benchmarkValid: true`; October remains **six cascades + three direct systems**, **635** matched keys, **5,819 / 5,832** judgments, and `benchmarkValid: false`. Neither source is current Experiment 2. The direct observations are shared with Experiment 1 in both the October source and current publication, but their unfiltered matched-635 primary means differ from Experiment 1's own-CER-conditioned speech means.
- The 19-text-system intersection is **644 cells**, a separate matched text view. The October snapshot's shared-clean diagnostics do not replace the headline scores. The historical October roster's **50 current-clean / 5 current-and-context-clean** cells do not describe current Experiment 2. November's source recognition summary describes only the saved Fun-ASR snapshot; no current eleven-system clean-cell intersection is computed or inferred. Residual current errors and unconstrained prior-context CER prevent treating Experiment 1's own-current-clean scores as ASR-free quality.
- Canonical successful translations and `status: "ok"` judges resolve earlier attempt failures; journal line counts are not unresolved-failure counts. Missing/failed cells are excluded, never assigned zero penalty.
- Saved request timing, separate ASR timing, and direct speech session timing have different boundaries. No integrated ASR→LLM end-to-end latency is measured by adding stage durations or rebuilding reports. Unknown historical Astra USD costs remain unknown rather than zero.

## Fresh Collection Is a Different Task

The advanced collection harness is the separate **`prompt-ab-tester`** project. Its Astra backend uses Codex Sign in with ChatGPT access and the versioned compact prompts, with saved model-plus-effort identity `gpt-6-astra-effort-high`. Authentication, model availability, account allowance/credits, translation APIs, local assets, speech adapters, and audio pipelines belong to that collection environment. Fresh collection/rejudgment consumes model/provider usage and requires separate authorization; it is not part of these offline reproduction commands.

This publication repository retains an **older Gemini/Vertex/OpenRouter runner** and historical registries/configuration. That local runner does **not** implement the Astra source backend or all collection adapters. Do not pass `codex-oauth`/Astra flags to it and call that supported fresh reproduction. The historical `.env.example`, llama.cpp helpers, Papago bridge, and old `bench:cli` instructions are for older experiments, not prerequisites for offline Astra reports.

Even a correctly configured fresh source-harness run may differ because of provider drift, nondeterminism, model availability, TTS behavior, and automated judging. The reproducible deliverable here is the saved-evidence publication with explicit lineage, not a promise of identical future service outputs.

## Public Release Packaging

```bash
npm run release:public
npm run release:verify
```

The release builder copies the allowlisted publication tree under `output/public-release/`. Verification reads the packaged tree's own four preserved imports and generated **11-system publication**, recomputes summaries/charts, requires the source/historical artifacts actually published, and scans for private paths and credential-like content. It does not consult the sibling collection checkout or make model calls.

The historical August 12-arm collection retains `run-state.json`, not a `fork-prepared.json` artifact; the separate archived issue-1 fork retains its original fork-preparation evidence.

## Historical Publications

The [historical context study](../experiments/2026-08-gemini35-live-10p-highjudge/ablation/) remains high-effort `google/gemini-3.7-flash:batch`, not Astra. Preserve its 642 matched pairs and combined history-plus-policy condition; do not rejudge or relabel it while regenerating Astra reports.

Older collection/reproduction details remain with their original snapshots:

- [Historical October integrated 15-system comparison](../experiments/2026-10-astra-integrated-15-system/) — 12 text + 3 speech systems, text on 631 cells; its 15 systems are carried unchanged into current Experiment 1
- [Retained November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/) — unchanged nine-arm collection, 648 matched cells; not current Experiment 2
- [Historical October speech-input comparison](../experiments/2026-10-astra-fullstack-9-system/) — six cascades + three direct translators, 635 matched cells; not current November Experiment 2
- [September integrated 15-system comparison](../experiments/2026-09-integrated-15-system/)
- [September nine-stack full-stack comparison](../experiments/2026-09-fullstack/) — historical Gemini judge and 618 matched cells, separate from October Astra's 635
- [August high-judge comparison](../experiments/2026-08-gemini35-live-10p-highjudge/)
- [August issue-1 experiment and original reproduction instructions](../experiments/2026-08-issue1-milmmt-e4b-papago-deepseek-0731-archived/README.md#reproduction)
- [April context-v2 experiment](../experiments/2026-04-gemini-context-v2-archived/)

These paths are historical evidence, not alternative current leaderboards. Do not overwrite their source observations or mix their absolute penalties with current Astra results.
