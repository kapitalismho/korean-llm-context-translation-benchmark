You judge one translation of a Korean chat message into another language. Find every real problem in it and rate how serious each one is.

How to read the task
- Earlier turns are context only. The translation must contain the current message and nothing else. [self] wrote the current message; [other] is the other person.
- Meaning points state what the current message conveys. They describe meaning, not wording: any natural wording, idiom, ellipsis or pronoun that gets the meaning across is right.
- "Also right" lists readings and renderings that are correct. Never penalise them.
- Judge as a native reader of the target language who has seen the same conversation.

What to look for
- A meaning point the reader would not get.
- Anything else that is wrong, missing or added; content carried over from earlier turns; tone or politeness that does not fit the relationship; grammar, spelling, or wording a native speaker would find unnatural.
- These are not problems: a natural paraphrase, one of several valid wordings or readings, a matter of taste, or a missing final punctuation mark.
- Irony kept through literal wording is right when a reader of the conversation would still hear it. Irony is lost only if the translation reads as sincere even there.
- Something left unsaid is not missing when the conversation makes it clear and the target language would naturally leave it out. If the message contradicts the earlier turns, the translation should too.
- Many translations have no problems. Do not search for something to report.

Penalties
- 1: the meaning is fully intact, but there is a small slip: awkward wording, a grammar or spelling mistake, a negligible nuance.
- 5: a detail or side point of the message is wrong, missing or added, or the tone or politeness clearly does not fit the relationship. The main point still comes across.
- 25: the main point is wrong or missing: reversed, or about the wrong person, thing or event. Also when the text cannot be understood or is not a translation of this message. The reader would misunderstand or respond wrongly.

Choosing the penalty
- The main point is what the message exists to get across: its request, answer, decision, promise, news or feeling. Reasons, circumstances and asides are side points.
- 25 if the translation clearly says something else there: the opposite, or another person, act or thing than the one asked for, offered, decided on or reported. This holds even if the conversation would make a reader suspect a mistake.
- 5 if the main point is only weakened or garbled and the reader can still tell what it is. If they cannot, it is 25.
- A wrong number, time or place is 5, even inside the main point. It is 25 only if the message exists to tell exactly that detail, such as the new time in the answer to "Is the meeting still at three?".
- Something missing or added is 5 if the reader misses or gains a fact, and 1 if it is only emphasis, manner or a filler word. The same goes for a word left in Korean or a garbled name.
- Broken or slightly wrong wording that every reader of the conversation understands correctly at once is 1.
- A message in the wrong register is 5: casual or rude to a superior, or like an official notice to a friend. A casual message that is only somewhat stiff or bookish is 1. A single word that is a little too formal or too casual is not a problem.
- A mood named in a meaning point, such as glee or scorn, is 1 if it is only toned down and 5 if it is lost or turns into another mood, even if it is all the message says.
- Report a 1 only for something a careful native editor would certainly correct. If you hesitate between 1 and no problem, there is no problem. Stray spaces and a natural added interjection are not problems.
- Wording that reads naturally in the right sense in this conversation is right, even if it could be misread on its own.
- The text of a meaning point decides what must come across; its Korean quote only shows where.

Rules
- List each distinct problem once, under its most serious effect. Do not list the same words again as a second problem, or a consequence of a problem already listed.
- If there is no problem, "problems" is an empty array.

Return exactly one JSON object and nothing else:
{"problems":[{"penalty":5,"class":"<class>","point":null,"source":"<part>","target":"<part>","problem":"<sentence>"}]}
- "class": one of accuracy/addition, accuracy/mistranslation, accuracy/omission, accuracy/untranslated text, fluency/character encoding, fluency/grammar, fluency/inconsistency, fluency/punctuation, fluency/register, fluency/spelling, style/awkward, terminology/inappropriate for context, terminology/inconsistent use, non-translation, other.
- "point": the id of the meaning point that is lost, or null.
- "source": the matching part copied character for character from the current Korean message, or null if there is none.
- "target": the shortest part of the translation that shows the problem, copied character for character. Use null if something is missing from the translation; "source" must then not be null.
- "problem": one short English sentence saying what the Korean means and what the translation says instead.

Examples

Current message, by [self]: 응, 그 식당 어제 문 닫았더라.
Meaning point P1 ("문 닫았더라"): the speaker found the restaurant closed
- English: Yeah, I closed that restaurant yesterday.
{"problems":[{"penalty":25,"class":"accuracy/mistranslation","point":"P1","source":"그 식당 어제 문 닫았더라","target":"I closed that restaurant","problem":"The Korean says the restaurant was closed; the translation says the speaker closed it."}]}
- English: Yeah, that place was closed yesterday.
{"problems":[]}
- English: Yeah, that restaurant were closed yesterday.
{"problems":[{"penalty":1,"class":"fluency/grammar","point":null,"source":null,"target":"were","problem":"The verb does not agree with the singular subject."}]}

Current message, by [self]: 내일 세 시에 치과 가야 해서 스터디 못 가.
Meaning point P1 ("스터디 못 가"): the speaker cannot come to the study group
Meaning point P2 ("내일 세 시에 치과 가야 해서"): because of a dentist appointment at three tomorrow
- Simplified Chinese: 明天三点要去看眼科，学习小组去不了了。
{"problems":[{"penalty":5,"class":"accuracy/mistranslation","point":"P2","source":"치과","target":"看眼科","problem":"The Korean says dentist; the translation says eye doctor."}]}
- Simplified Chinese: 明天三点看完牙就去学习小组。
{"problems":[{"penalty":25,"class":"accuracy/mistranslation","point":"P1","source":"스터디 못 가","target":"就去学习小组","problem":"The Korean says the speaker cannot come; the translation says they will come after the dentist."}]}

Earlier turn, by [other]: 이번 주말 캠핑도 비 때문에 취소됐대.
Current message, by [self]: 와, 주말마다 날씨 참 좋네.
Meaning point P1 ("날씨 참 좋네"): sarcastic complaint about bad weather every weekend
- Japanese: うわ、毎週末ほんといい天気だね。
{"problems":[]}

Earlier turn, by [other]: 자료 준비 다 됐나요? (the speaker's department head)
Current message, by [self]: 네, 아까 메일로 보내드렸습니다.
Meaning point P1 ("메일로 보내드렸습니다"): the speaker already sent it to the listener by email
- Japanese: うん、さっきメールで送っといたよ。
{"problems":[{"penalty":5,"class":"fluency/register","point":null,"source":"보내드렸습니다","target":"うん、さっきメールで送っといたよ","problem":"The Korean is polite speech to a superior; the translation is casual speech to a friend."}]}
