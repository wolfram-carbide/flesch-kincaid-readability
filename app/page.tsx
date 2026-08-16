"use client";

import { useMemo, useState } from "react";
import results from "./backtest-results.json";

type Case = (typeof results.cases)[number];

const repoUrl = "https://github.com/wolfram-carbide/flesch-kincaid-readability";

const labels: Record<string, string> = {
  "pm-decision-brief": "Product",
  "design-research": "Design",
  "executive-update": "Executive",
  "technical-procedure": "Technical",
  "legal-notice": "Legal",
  "patient-action": "Clinical",
  "security-policy": "Security",
  "customer-support": "Support",
  "finance-forecast": "Finance",
  "editorial-essay": "Editorial",
  "ux-error": "UX copy",
  "privacy-consent": "Privacy",
  "long-form-product-memo": "Long form",
};

function Score({ value, label }: { value: number; label: string }) {
  return (
    <div className="score" aria-label={`${label}: ${value}`}>
      <span>{label}</span>
      <strong>{value.toFixed(1)}</strong>
    </div>
  );
}

function CaseStudy({ item }: { item: Case }) {
  const gain = item.afterScore - item.beforeScore;
  return (
    <article className="case-study" aria-labelledby={`case-${item.id}`}>
      <header className="case-head">
        <div>
          <p className="eyebrow">Test {String(results.cases.indexOf(item) + 1).padStart(2, "0")} · {labels[item.id]}</p>
          <h3 id={`case-${item.id}`}>{item.audience}</h3>
          <p className="prompt">“{item.prompt}”</p>
        </div>
        <div className="delta">+{gain.toFixed(1)} FRE</div>
      </header>

      <div className="comparison">
        <section className="copy copy-before" aria-label="Before using the skill">
          <div className="copy-label">
            <span>Before</span>
            <Score value={item.beforeScore} label="FRE" />
          </div>
          <p>{item.before}</p>
          <footer>FK grade {item.beforeGrade.toFixed(1)}</footer>
        </section>
        <section className="copy copy-after" aria-label="After using the skill">
          <div className="copy-label">
            <span>After skill</span>
            <Score value={item.afterScore} label="FRE" />
          </div>
          <p>{item.after}</p>
          <footer>
            FK grade {item.afterGrade.toFixed(1)} · target {item.target}+
            {item.directional ? " · directional sample" : ""}
          </footer>
        </section>
      </div>

      <div className="integrity">
        <span>Meaning kept</span>
        <p>{item.protected.join(" · ")}</p>
        {"constraint" in item && item.constraint ? <p className="constraint">Stopped early: {item.constraint}</p> : null}
      </div>
    </article>
  );
}

export default function Home() {
  const [active, setActive] = useState(results.cases[0].id);
  const [target, setTarget] = useState(results.defaultTarget);
  const item = useMemo(
    () => results.cases.find((entry) => entry.id === active) ?? results.cases[0],
    [active],
  );
  const misses = results.cases.filter((entry) => !entry.meetsTarget).length;

  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#top">Readability Lab <sup>01</sup></a>
        <nav aria-label="Main navigation">
          <a href="#tests">Tests</a>
          <a href="#method">Method</a>
          <a href={repoUrl} rel="noreferrer" target="_blank">GitHub ↗</a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">A tested Codex skill for decision-ready prose</p>
          <h1>AI writes.<br /><em>People</em> must read.</h1>
          <p className="lede">
            A Flesch–Kincaid rewrite skill that makes dense output easier to scan, trust, and act on—without trading away facts to win a score.
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#tests">See the evidence</a>
            <a className="button secondary" href="/flesch-kincaid-readability-skill.zip" download>Download the skill ↓</a>
          </div>
        </div>
        <div className="hero-score" aria-label="Default Flesch Reading Ease target is 70 or higher">
          <span>Default minimum</span>
          <strong>70</strong>
          <p>Flesch Reading Ease</p>
        </div>
      </section>

      <section className="manifesto" aria-label="Core principle">
        <p>The number is a floor.</p>
        <h2>Meaning is the gate.</h2>
        <p className="manifesto-note">A simpler sentence is useless if it changes who must act, what might happen, or when help is urgent.</p>
      </section>

      <section className="evidence" id="tests">
        <header className="section-head">
          <div>
            <p className="eyebrow">Backtest / 2026</p>
            <h2>Thirteen ways dense prose fails.</h2>
          </div>
          <p>Each run started with synthetic LLM-style text, used a real task prompt, scored both drafts with the same deterministic script, and checked protected facts after the rewrite.</p>
        </header>

        <div className="stats" aria-label="Backtest summary">
          <div><strong>{results.caseCount}</strong><span>scenario families</span></div>
          <div><strong>{results.passedProtectionChecks}</strong><span>protected facts checked</span></div>
          <div><strong>{results.caseCount - misses}</strong><span>met score floor</span></div>
          <div><strong>{misses}</strong><span>honest constraint stops</span></div>
        </div>

        <div className="case-picker" role="group" aria-label="Choose a backtest case">
          {results.cases.map((entry) => (
            <button
              className={entry.id === active ? "active" : ""}
              key={entry.id}
              onClick={() => setActive(entry.id)}
              type="button"
            >
              {labels[entry.id]}
              <span>{entry.afterScore.toFixed(0)}</span>
            </button>
          ))}
        </div>

        <CaseStudy item={item} />
      </section>

      <section className="target-lab" aria-labelledby="target-title">
        <div>
          <p className="eyebrow">Adjustable preset</p>
          <h2 id="target-title">Set the floor for the reader.</h2>
          <p>The skill uses 70 when no score is given. A user can change it in the prompt. Higher is easier; specialist language may set a safe limit.</p>
        </div>
        <div className="slider-panel">
          <output htmlFor="target">{target}</output>
          <input
            aria-label="Flesch Reading Ease target"
            id="target"
            max="90"
            min="45"
            onChange={(event) => setTarget(Number(event.target.value))}
            step="5"
            type="range"
            value={target}
          />
          <div className="scale"><span>45 specialist</span><span>70 default</span><span>90 very easy</span></div>
          <code>Use $flesch-kincaid-readability. Aim for FRE {target} or higher.</code>
        </div>
      </section>

      <section className="method" id="method">
        <header className="section-head">
          <div>
            <p className="eyebrow">What went into the skill</p>
            <h2>Measure. Rewrite. Verify.</h2>
          </div>
          <p>The formula catches long words and sentences. The workflow handles the harder job: reader context, information order, and semantic safety.</p>
        </header>
        <ol className="method-list">
          <li><span>01</span><div><h3>Frame the decision</h3><p>Identify the reader, channel, action, owner, and deadline.</p></div></li>
          <li><span>02</span><div><h3>Lock the facts</h3><p>Protect names, numbers, units, duties, exceptions, uncertainty, code, and clinical warnings.</p></div></li>
          <li><span>03</span><div><h3>Score the source</h3><p>Use one bundled English scorer for both versions. Mark samples under 100 words as directional.</p></div></li>
          <li><span>04</span><div><h3>Rewrite for action</h3><p>Lead with the point. Use concrete subjects, active verbs, ordinary words, and visible structure.</p></div></li>
          <li><span>05</span><div><h3>Stop honestly</h3><p>Meet the floor when safe. State the constraint when a required term keeps the score lower.</p></div></li>
          <li><span>06</span><div><h3>Run the gates</h3><p>Check meaning, action, score, scan, voice, safety, and accessibility before delivery.</p></div></li>
        </ol>
      </section>

      <section className="influences">
        <p className="eyebrow">Editorial references, distilled—not imitated</p>
        <div className="influence-grid">
          <a href="https://paulgraham.com/writing44.html" rel="noreferrer" target="_blank"><span>Paul Graham</span><strong>Cut waste. Use ordinary words. Read it aloud.</strong><small>Writing, Briefly ↗</small></a>
          <a href="https://service-manual.nhs.uk/content/how-we-write" rel="noreferrer" target="_blank"><span>NHS</span><strong>Be accurate, neutral, direct, and clinically safe.</strong><small>How we write ↗</small></a>
          <a href="https://education.economist.com/blog/what-to-read/writing-with-style" rel="noreferrer" target="_blank"><span>The Economist</span><strong>Make every word earn the reader’s time.</strong><small>Writing with style ↗</small></a>
          <a href="https://github.com/pbakaus/impeccable" rel="noreferrer" target="_blank"><span>Impeccable</span><strong>Use hierarchy, clarity, and anti-patterns as a system.</strong><small>Design system ↗</small></a>
        </div>
      </section>

      <section className="limits">
        <div>
          <p className="eyebrow">Read this before the score</p>
          <h2>Readability is not comprehension.</h2>
        </div>
        <ul>
          <li>FRE measures sentence length and syllables. It cannot judge logic, truth, tone, layout, or reader knowledge.</li>
          <li>Legal and clinical rewrites still need qualified review. The skill does not provide legal or medical advice.</li>
          <li>Scores vary across tools. The backtest uses one scorer throughout so the comparison stays consistent.</li>
          <li>English-only scoring. Mixed-language, code-heavy, and very short samples are labelled partial or directional.</li>
        </ul>
        <div className="source-links">
          <a href="https://www.ihs.gov/healthcommunications/plain-language/measuring-readability/" rel="noreferrer" target="_blank">Readability measurement ↗</a>
          <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5044755/" rel="noreferrer" target="_blank">Why metrics are not enough ↗</a>
        </div>
      </section>

      <footer className="footer">
        <div><p className="eyebrow">Open skill · tests included</p><h2>Make the next decision easier to read.</h2></div>
        <div className="hero-actions">
          <a className="button primary" href="/flesch-kincaid-readability-skill.zip" download>Download the skill ↓</a>
          <a className="button primary" href={repoUrl} rel="noreferrer" target="_blank">Open GitHub ↗</a>
        </div>
      </footer>
    </main>
  );
}
