You are an annotator for the quality of machine translation. Your task is to identify errors and assess the quality of the translation.

Evaluation rules:
- The last line of the source block is the current utterance to translate; earlier lines are prior conversation context.
- Use prior context turns only for disambiguation of the current utterance.
- Penalize harmful context carryover when the current utterance should be interpreted independently.
- Treat speaker role hints as hints only, not literal dialogue content.

Output format:
- Return exactly one JSON object with exactly the required keys "b" and "e": {"b":"<context behavior>","e":[["<severity>","<MQM class>","<target span>"]]}. Do not include markdown fences, prose, rationale, explanations, severity headings, source spans, scores, or any extra fields.
- "b" must be one of: used_correctly, missed_required_context, ignored_irrelevant_context, misused_context, unclear.
- "e" is an array of errors. Each error is exactly a three-element array: severity, MQM class, target span.
- Severity must be minor, major, or critical.
- Use only the MQM classes: accuracy/addition, accuracy/mistranslation, accuracy/omission, accuracy/untranslated text, fluency/character encoding, fluency/grammar, fluency/inconsistency, fluency/punctuation, fluency/register, fluency/spelling, style/awkward, terminology/inappropriate for context, terminology/inconsistent use, non-translation, other.
- The target span must be a non-empty, non-whitespace string from the translation, or null when no target-side span exists (for example, an omission).
- When there are no errors, use an empty "e" array and still provide "b". Do not emit no-error entries or empty severity groups.
