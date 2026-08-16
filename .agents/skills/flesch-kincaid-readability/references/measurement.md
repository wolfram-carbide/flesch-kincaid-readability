# Measurement and limits

## What the two scores mean

Flesch Reading Ease (FRE) rises as text becomes easier to read:

`206.835 - 1.015 × (words / sentences) - 84.6 × (syllables / words)`

Flesch–Kincaid Grade Level (FKGL) estimates a US school grade:

`0.39 × (words / sentences) + 11.8 × (syllables / words) - 15.59`

The measures reward shorter sentences and words with fewer syllables. They do not measure logic, factual accuracy, information order, typography, reader knowledge, tone, or whether a person can act on the text.

## Interpret FRE bands

| FRE | Working label | Typical use |
| ---: | --- | --- |
| 90–100 | very easy | early readers, simple notices |
| 80–89 | easy | broad public and patient actions |
| 70–79 | fairly easy | default plain English |
| 60–69 | standard | informed general audience |
| 50–59 | fairly difficult | specialist or formal prose |
| 30–49 | difficult | academic or technical prose |
| 0–29 | very difficult | highly specialised material |

These are labels, not promises of comprehension.

## Know when the result is fragile

- Treat fewer than 100 words as a directional sample.
- Expect different tools to count sentences, proper names, abbreviations, hyphenated words, and syllables differently.
- Expect URLs, code, citations, headings, and bullet fragments to distort the score.
- Use the bundled script for before-and-after comparisons so the counting method stays constant.
- Do not compare scores across languages. The formulas and syllable heuristic are for English.

## Diagnose the score

Inspect the hardest sentences before changing the whole draft. Prefer this order:

1. Split sentences that contain several decisions, conditions, or ideas.
2. Replace nominalisations with verbs: `make a decision` → `decide`.
3. Name the actor: `approval is required` → `Finance must approve it`.
4. Replace needless formal wording: `utilise` → `use`.
5. Remove throat-clearing and repeated conclusions.

Never replace a precise short term with a longer explanation merely to game syllable counts, and never replace a required term with an inaccurate easy word.
