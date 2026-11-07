${targetLanguageLabel} source:
```${contextBlock}
${currentSource}```
${targetLanguageLabel} translation:
```${translation}```

Based on the source segment and machine translation surrounded with triple backticks, identify error types in the translation and classify them. The categories of errors are: accuracy (addition, mistranslation, omission, untranslated text), fluency (character encoding, grammar, inconsistency, punctuation, register, spelling), style (awkward), terminology (inappropriate for context, inconsistent use), non-translation, other, or no-error.
Each error is classified as one of three categories: critical, major, and minor. Critical errors inhibit comprehension of the text. Major errors disrupt the flow, but what the text is trying to say is still understandable. Minor errors are technically errors, but do not disrupt the flow or hinder comprehension.

Return exactly one JSON object, with no fences, prose, rationale, or extra fields:
{"b":"<used_correctly|missed_required_context|ignored_irrelevant_context|misused_context|unclear>","e":[["<minor|major|critical>","<allowed MQM class>","<non-empty target span>"]]}
Both "b" and "e" are required. Each error has exactly three elements. Use null instead of a target span when no target-side span exists, such as an omission. Use "e":[] if there are no errors.
