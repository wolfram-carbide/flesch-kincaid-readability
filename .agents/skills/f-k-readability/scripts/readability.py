#!/usr/bin/env python3
"""Deterministic English Flesch Reading Ease and FK Grade scorer."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

WORD_RE = re.compile(r"[A-Za-z]+(?:['’][A-Za-z]+)?(?:-[A-Za-z]+)*|\d+(?:[.,]\d+)*")
SENTENCE_RE = re.compile(r"(?<=[.!?])(?:[\"'”’)]*)\s+|\n{2,}")
VOWELS = "aeiouy"
EXCEPTIONS = {
    "business": 2, "claude": 1, "every": 2, "flesch": 1, "queue": 1,
    "readability": 5, "people": 2, "science": 2, "software": 2,
    "medicine": 3, "finance": 2, "recipe": 3, "create": 2, "created": 3,
    "different": 3, "camera": 3, "family": 3, "hour": 1, "our": 1,
}


def syllables_in_word(raw: str) -> int:
    word = re.sub(r"[^a-z]", "", raw.lower())
    if not word:
        return 1
    if word in EXCEPTIONS:
        return EXCEPTIONS[word]
    if len(word) <= 3:
        return 1
    groups = 0
    previous_vowel = False
    for char in word:
        is_vowel = char in VOWELS
        if is_vowel and not previous_vowel:
            groups += 1
        previous_vowel = is_vowel
    if word.endswith("e") and not word.endswith(("le", "ye")) and groups > 1:
        groups -= 1
    if word.endswith("ed") and len(word) > 4 and word[-3] not in "td" and groups > 1:
        groups -= 1
    if word.endswith("es") and len(word) > 4 and word[-3] not in "sxz" and not word.endswith(("ches", "shes")) and groups > 1:
        groups -= 1
    return max(1, groups)


def split_sentences(text: str) -> list[str]:
    cleaned = re.sub(r"https?://\S+", " URL ", text)
    chunks = [part.strip() for part in SENTENCE_RE.split(cleaned) if WORD_RE.search(part)]
    return chunks or ([cleaned.strip()] if WORD_RE.search(cleaned) else [])


def analyse(text: str, target: float) -> dict:
    sentences = split_sentences(text)
    words = WORD_RE.findall(text)
    if not words:
        raise ValueError("No scorable English words found.")
    sentence_count = max(1, len(sentences))
    syllables = sum(syllables_in_word(word) for word in words)
    word_count = len(words)
    words_per_sentence = word_count / sentence_count
    syllables_per_word = syllables / word_count
    fre = 206.835 - 1.015 * words_per_sentence - 84.6 * syllables_per_word
    fk_grade = 0.39 * words_per_sentence + 11.8 * syllables_per_word - 15.59
    sentence_stats = []
    for sentence in sentences:
        sentence_words = WORD_RE.findall(sentence)
        if sentence_words:
            sentence_stats.append({
                "text": sentence,
                "words": len(sentence_words),
                "syllables": sum(syllables_in_word(word) for word in sentence_words),
            })
    hardest = sorted(
        sentence_stats,
        key=lambda item: (item["words"] + item["syllables"] / max(1, item["words"])),
        reverse=True,
    )[:3]
    distance = fre - target
    notes = []
    if word_count < 100:
        notes.append("Directional result: the sample has fewer than 100 words.")
    if any(re.search(r"https?://|`|\b[A-Z_]{3,}\b", line) for line in text.splitlines()):
        notes.append("URLs, code, or initialisms may distort the score.")
    if fre > 100 or fre < 0:
        notes.append("Scores can fall outside 0–100 for unusually easy or difficult text.")
    return {
        "flesch_reading_ease": round(fre, 1),
        "flesch_kincaid_grade": round(max(0, fk_grade), 1),
        "target": round(target, 1),
        "meets_target": fre >= target,
        "within_preferred_band": target <= fre <= min(100, target + 15),
        "distance_from_target": round(distance, 1),
        "counts": {"sentences": sentence_count, "words": word_count, "syllables": syllables},
        "averages": {
            "words_per_sentence": round(words_per_sentence, 1),
            "syllables_per_word": round(syllables_per_word, 2),
        },
        "hardest_sentences": hardest,
        "notes": notes,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", nargs="?", help="UTF-8 text file; reads stdin if omitted")
    parser.add_argument("--text", help="Text to score")
    parser.add_argument("--target", type=float, default=70.0, help="FRE target (default: 70)")
    parser.add_argument("--json", action="store_true", help="Emit JSON")
    args = parser.parse_args()
    if not 0 <= args.target <= 100:
        parser.error("--target must be between 0 and 100")
    return args


def main() -> int:
    args = parse_args()
    if args.text is not None:
        text = args.text
    elif args.path:
        text = Path(args.path).read_text(encoding="utf-8")
    else:
        text = sys.stdin.read()
    try:
        result = analyse(text, args.target)
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    if args.json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
    else:
        print(f"FRE {result['flesch_reading_ease']} (target {result['target']})")
        print(f"FK grade {result['flesch_kincaid_grade']}")
        print(f"{result['counts']['words']} words · {result['counts']['sentences']} sentences · {result['counts']['syllables']} syllables")
        print("Meets target floor:", "yes" if result["meets_target"] else "no")
        print("Within preferred band:", "yes" if result["within_preferred_band"] else "no")
        for note in result["notes"]:
            print("Note:", note)
        if result["hardest_sentences"]:
            print("Hardest sentences:")
            for item in result["hardest_sentences"]:
                print(f"- {item['words']} words: {item['text']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
