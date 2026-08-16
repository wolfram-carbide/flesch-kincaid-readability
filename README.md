# Flesch–Kincaid Readability

A Codex skill for turning dense AI or human prose into clear, decision-ready English. The default Flesch Reading Ease target is 70 (higher is better); users can set another floor without changing technical, legal, clinical, financial, or factual meaning.

[Explore the 13 before-and-after tests](https://readability-lab.wolframcarbide.chatgpt.site) · [Download the skill](https://readability-lab.wolframcarbide.chatgpt.site/flesch-kincaid-readability-skill.zip)

## Install

Copy `.agents/skills/flesch-kincaid-readability` into the same path in your project, or copy the skill folder to `~/.agents/skills/` for user-wide use.

Invoke it with:

```text
Use $flesch-kincaid-readability to rewrite this for a Flesch Reading Ease score of 70 or higher.
```

## What is included

- The skill and its decision-first rewrite workflow
- A deterministic English FRE and FK grade scorer
- Domain safeguards for product, design, executive, technical, legal, clinical, finance, support, security, privacy, and editorial work
- A 13-scenario backtest with protected-fact assertions
- A Sites artifact that documents every prompt and before/after result

## Test

```bash
python3 -m unittest -v tests/test_backtests.py
npm test
```

The score is a diagnostic, not proof of comprehension or safety. Legal and clinical material still needs qualified review.

## License

MIT. See `LICENSE`.
