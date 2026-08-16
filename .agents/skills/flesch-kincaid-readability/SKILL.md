---
name: flesch-kincaid-readability
description: Rewrite English prose from an LLM or human author into clear, decision-ready text while measuring Flesch Reading Ease and Flesch–Kincaid Grade Level. Use for simplifying, clarifying, editing, or auditing emails, briefs, product requirements, UX copy, executive updates, technical documentation, policies, contracts, consent text, patient information, reports, and other prose. Default to a Flesch Reading Ease target of 70, let the user override it, and preserve technical, legal, clinical, and factual meaning even when a perfect score is unsafe.
---

# Flesch–Kincaid Readability

Turn dense prose into text a busy reader can understand and act on. Treat the score as a constraint, not the goal. Preserve meaning first.

## Set the target

Use **Flesch Reading Ease (FRE) 70 as the minimum** when the user gives no target. State the default in one short line and invite an override without pausing the work: `I’ll aim for FRE 70 or higher; tell me if you want a different score.`

Interpret a bare number as FRE unless the user explicitly asks for a grade level. Use these presets when useful:

- `85` — broad public, onboarding, patient actions
- `70` — default plain English, product and business writing
- `60` — informed professional audience
- `50` — specialist or terminology-heavy material

Accept targets from 0 to 100. Treat the target as a floor, not an exact mark. Prefer the range from the target to 15 points above it, but accept clearer natural text outside that range. Do not inflate a score with fragments, repetitive wording, or lost detail.

## Run the workflow

1. **Frame the job.** Identify the reader, their decision or action, the channel, and any fixed length. Infer these when obvious. Do not block on questions unless a wrong assumption could cause harm.
2. **Protect meaning.** List the facts that cannot change: names, dates, amounts, units, doses, deadlines, negation, probability, permissions, duties, exceptions, defined terms, code, commands, and quotations.
3. **Measure the source.** Run `scripts/readability.py` on the English prose. Exclude code, tables of raw values, URLs, citations, navigation, and legal boilerplate that the user did not ask to change.
4. **Rewrite for decisions.** Put the conclusion, required action, owner, and deadline first. Use ordinary words, concrete subjects, active verbs, short paragraphs, and descriptive headings. Explain necessary jargon once. Vary sentence length so the prose sounds natural.
5. **Measure and iterate.** Score the revision. First shorten or split the hardest sentences; then replace needless long words; then remove repetition. Stop when the text meets the target or further edits would harm meaning, tone, or natural rhythm. Do not keep simplifying once the threshold is met.
6. **Audit meaning.** Compare the protected facts with the revision. Check every number, condition, warning, exception, and modal verb such as `must`, `may`, `can`, `will`, and `should`.
7. **Deliver.** Lead with the revised text. Then give a compact scorecard with source FRE, revised FRE, target, FK grade, and any limitation.

## Preserve the right things

- Keep domain terms that readers need to recognise in a contract, interface, diagnosis, standard, API, or policy. Explain them; do not disguise them with a vague synonym.
- Keep uncertainty and evidence strength. Never turn `may` into `will`, `associated with` into `causes`, or an estimate into a fact.
- Keep legal scope and clinical safety. Never delete qualifications, contraindications, consent language, eligibility rules, or escalation steps to raise a score.
- Keep the author's point of view and appropriate tone. Plain does not mean childish, blunt, chirpy, or generic.
- Keep code, formulas, identifiers, and verbatim quotations unchanged unless the user asks to edit them.

For specialised work, read [references/domain-playbooks.md](references/domain-playbooks.md). For scoring details and known limits, read [references/measurement.md](references/measurement.md).

## Use the scorer

Score pasted text:

```bash
python3 scripts/readability.py --target 70 --text "Text to score."
```

Score a file as JSON:

```bash
python3 scripts/readability.py --target 70 --json path/to/file.txt
```

The script returns FRE and FK grade, counts, distance from the target, confidence notes, and the hardest sentences. For text under 100 words, label the score `directional` because a small edit can move it sharply.

## Apply the quality gates

Do not claim success unless all applicable gates pass:

- `meaning`: every protected fact and relationship is intact
- `action`: the reader can tell what happens next, who owns it, and when
- `score`: revised FRE meets or exceeds the target, or the limitation is stated
- `scan`: headings, paragraphs, and lists reveal the structure
- `voice`: the prose sounds natural when read aloud
- `safety`: no legal, clinical, financial, privacy, or security safeguard was weakened
- `access`: acronyms are expanded on first use and links or labels make sense out of context

## Handle edge cases

- **Very short UI copy:** report the score as directional; optimise comprehension, label–control fit, and action clarity.
- **Non-English or mixed-language text:** do not present the English formula as valid. Offer a plain-language rewrite and label the score unavailable or partial.
- **Lists and headings:** score the prose, but evaluate the full artifact for scanability.
- **Dense required terminology:** keep the terms and target the surrounding syntax. Report the closest honest score.
- **Conflicting request:** if the user asks for a score that would make the text inaccurate, explain the constraint and return the clearest safe version.
- **Style imitation:** extract useful principles such as ordinary words, conversational rhythm, ruthless cutting, front-loaded facts, and precise jargon. Do not claim to reproduce a publication or living writer's voice.

## Return this shape

```markdown
[Rewritten text]

Scorecard: FRE 48 → 71 (target 70); FK grade 12.4 → 7.2.
Notes: Preserved [important terms or limitation].
```

Omit the source score when no source text exists. Keep the scorecard shorter than the rewritten text unless the user asks for an audit.
