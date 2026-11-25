# Dataset

Dataset ID: `gemba-mqm-context-v1`.

The dataset contains Korean conversational context translation samples. Runtime samples live in `data/datasets/gemba-mqm-context-v1/runtime.json`; authoring assets live in `data/datasets/gemba-mqm-context-v1.authoring/`.

## Published Runtime Revisions

The October integrated publication and November 11-system speech-input publication pin the exact source `inputs/runtime.json` inside each experiment. The preserved October speech-input and November nine-cascade source snapshots retain the same Astra revision:

| Revision | SHA-256 | Purpose |
| --- | --- | --- |
| Astra (October / November) | `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879` | [Current integrated comparison](../experiments/2026-11-astra-integrated-22-system/inputs/runtime.json), [October integrated snapshot](../experiments/2026-10-astra-integrated-15-system/inputs/runtime.json), [current 11-system comparison](../experiments/2026-11-astra-fullstack-11-system/inputs/runtime.json), [November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/inputs/runtime.json), [October speech-input source](../experiments/2026-10-astra-fullstack-9-system/inputs/runtime.json) |
| Historical public runtime | `9ab9e98752155a83cda100fc121f1b952474c82c1a20607887d9eb774855d110` | Root `data/datasets/gemba-mqm-context-v1/runtime.json`; retained for historical runner/authoring reproduction |

Both contain the same 216 sample IDs, Korean source texts, speaker roles, ordering, and context classifications. The Astra revision omits `relativeTimeLabel` from context and current turns. The historical public runtime has 648 such fields, including 43 non-null time labels. Removing only those fields makes the parsed datasets equal; this is a metadata revision, **not** merely a formatting or line-ending difference.

Use the experiment-local snapshot when reproducing Astra scores, recognition evidence, or prompt inputs. Current Experiment 2's generated publication manifest retains this dataset fingerprint; its eight cascades + three all-in-one/direct systems have **7,128** expected cells, **7,115** valid judgments, and **635** unfiltered matched successful cells. The selected direct observations are shared with Experiment 1, whose own-CER-conditioned speech selection remains unchanged. Shared dataset identity does not establish identical translation prompts or transfer the historical October **50-current-clean / 5-current-and-context-clean** intersections to the eleven-system roster; no current clean intersection is inferred. The November source's 648 matched cells belong only to its preserved nine-cascade snapshot. Do not overwrite historical dataset fingerprints or claim that all publications used byte-identical input metadata. Freezing the root authoring workspace does not reconstruct the pinned Astra bytes.

## Runtime Schema

Each runtime item includes:

- `sampleId`
- `contextTurnCount`: `1`, `2`, or `3`
- `speakerMode`: `single` or `dyadic`
- `contextExpectation`: `use` or `ignore`
- `primaryPhenomenon`
- `secondaryPhenomena`
- `contextTurns`
- `currentSource`

The translation target is always `currentSource.sourceText`. Prior turns are context only.

## Context Expectations

`use` samples require prior context to produce a faithful translation. `ignore` samples include stale, irrelevant, misleading, or nonliteral context that should not be copied into the current translation.

## Phenomena

The v1 dataset covers referent resolution, ellipsis completion, register carryover, pragmatic intent resolution, addressivity, false-lead traps, topic-shift independence, and metadata nonliteral resistance. `primaryPhenomenon` identifies the main trap for each sample, while `secondaryPhenomena` records additional context features.

## Authoring Assets

The authoring workspace preserves the construction process, including batch files, locked metadata, intended interpretations, common failure modes, and validation notes. Use these commands to inspect or regenerate authoring artifacts:

```bash
npm run dataset:context:validate-scaffold
npm run dataset:context:validate-authored
npm run dataset:context:freeze
```

The public release includes authoring assets so researchers can inspect how each context trap was designed.
