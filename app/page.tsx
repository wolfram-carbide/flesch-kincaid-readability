"use client";

import { useMemo, useState } from "react";
import results from "./backtest-results.json";

type Case = (typeof results.cases)[number];

const repoUrl = "https://github.com/wolfram-carbide/flesch-kincaid-readability";
const downloadUrl = "/flesch-kincaid-readability-skill.zip";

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

const presets = [
  { value: 60, label: "Specialist" },
  { value: 70, label: "Default" },
  { value: 80, label: "Public" },
  { value: 90, label: "Very easy" },
];

function Score({ value }: { value: number }) {
  return (
    <div className="score" aria-label={`Flesch Reading Ease score: ${value}`}>
      <span>Reading ease</span>
      <strong>{value.toFixed(1)}</strong>
    </div>
  );
}

function CaseStudy({ item }: { item: Case }) {
  const gain = item.afterScore - item.beforeScore;
  const metTarget = item.meetsTarget;

  return (
    <article className="case-study" aria-labelledby={`case-${item.id}`}>
      <header className="case-head">
        <div>
          <p className="eyebrow">Test {String(results.cases.indexOf(item) + 1).padStart(2, "0")} / {labels[item.id]}</p>
          <h3 id={`case-${item.id}`}>{item.audience}</h3>
          <p className="prompt">Prompt: {item.prompt}</p>
        </div>
        <div className="delta">Ease improved by {gain.toFixed(1)} points</div>
      </header>

      <div className="comparison">
        <section className="copy copy-before" aria-label="Source draft">
          <div className="copy-label">
            <span>Source draft</span>
            <Score value={item.beforeScore} />
          </div>
          <p>{item.before}</p>
          <footer>Estimated US grade: {item.beforeGrade.toFixed(1)}</footer>
        </section>
        <section className="copy copy-after" aria-label="Rewritten draft">
          <div className="copy-label">
            <span>Rewritten</span>
            <Score value={item.afterScore} />
          </div>
          <p>{item.after}</p>
          <footer>
            Estimated US grade: {item.afterGrade.toFixed(1)}
            {item.directional ? " / Short sample, so the score can move sharply" : ""}
          </footer>
        </section>
      </div>

      <div className="integrity">
        <div className={`result-status ${metTarget ? "passed" : "protected"}`}>
          {metTarget ? `Met the ${item.target}+ target` : `Stopped below ${item.target} to protect meaning`}
        </div>
        <div>
          <span>Checked after rewriting</span>
          <p>{item.protected.join(" · ")}</p>
          {"constraint" in item && item.constraint ? <p className="constraint">Why it stopped: {item.constraint}</p> : null}
        </div>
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
        <a className="wordmark" href="#top">Readability Lab</a>
        <nav aria-label="Main navigation">
          <a href="#results">Test results</a>
          <a href="#method">How it works</a>
          <a href={downloadUrl} download>Download</a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">A tested Codex skill for clearer AI writing</p>
          <h1>The skill turns dense AI writing into plain English.</h1>
          <p className="lede">
            Give it any draft. It finds the main point, rewrites the prose, and checks the result. If you do not choose a score, it uses 70. Critical facts stay intact.
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#results">Inspect the tests</a>
            <a className="button secondary" href={downloadUrl} download>Download the skill</a>
          </div>
        </div>
        <aside className="hero-score" aria-label="Default Flesch Reading Ease target is 70 or higher">
          <span>Default reading ease</span>
          <strong>70+</strong>
          <p>Higher scores are easier to read</p>
        </aside>
      </section>

      <section className="outcome" aria-labelledby="outcome-title">
        <div className="outcome-intro">
          <p className="eyebrow">What the skill does for you</p>
          <h2 id="outcome-title">It handles the editing.</h2>
          <p>You provide the draft. The skill makes it easier to read and returns the revised text with a short scorecard.</p>
        </div>
        <div className="promise" aria-label="How the skill improves a draft">
          <div><span>01</span><h3>It finds the decision.</h3><p>The answer, next action, owner, and timing move to the front.</p></div>
          <div><span>02</span><h3>It rewrites the prose.</h3><p>Long sentences become clear ones. Necessary terms stay; needless jargon goes.</p></div>
          <div><span>03</span><h3>It checks the facts.</h3><p>Numbers, duties, risks, exceptions, code, and clinical warnings stay unchanged.</p></div>
        </div>
      </section>

      <section className="evidence" id="results">
        <header className="section-head">
          <div>
            <p className="eyebrow">Before and after</p>
            <h2>See what changed.</h2>
          </div>
          <p>We gave the skill 13 deliberately dense drafts. Each test used the same scorer before and after. We also checked 51 facts that the rewrite was not allowed to change.</p>
        </header>

        <div className="stats" aria-label="Backtest summary">
          <div><strong>{results.caseCount}</strong><span>test prompts</span></div>
          <div><strong>{results.passedProtectionChecks}</strong><span>facts preserved</span></div>
          <div><strong>{results.caseCount - misses}</strong><span>hit the requested score</span></div>
          <div><strong>{misses}</strong><span>stopped to protect meaning</span></div>
        </div>

        <p className="picker-help">Choose a type of writing. The number under each label is its score after rewriting.</p>
        <div className="case-picker" role="group" aria-label="Choose a backtest case">
          {results.cases.map((entry) => (
            <button
              aria-pressed={entry.id === active}
              className={entry.id === active ? "active" : ""}
              key={entry.id}
              onClick={() => setActive(entry.id)}
              type="button"
            >
              {labels[entry.id]}
              <span>{entry.afterScore.toFixed(0)} ease</span>
            </button>
          ))}
        </div>

        <CaseStudy item={item} />
      </section>

      <section className="target-section" aria-labelledby="target-title">
        <div className="target-copy">
          <p className="eyebrow">Plain English by default</p>
          <h2 id="target-title">It uses 70 unless you ask for another score.</h2>
          <p>Most people can ignore this setting. Choose a lower score for specialist writing or a higher one for public instructions. The skill stops before simpler wording would damage the meaning.</p>
        </div>
        <div className="preset-panel">
          <div className="preset-buttons" role="group" aria-label="Choose a reading ease target">
            {presets.map((preset) => (
              <button
                aria-pressed={target === preset.value}
                className={target === preset.value ? "active" : ""}
                key={preset.value}
                onClick={() => setTarget(preset.value)}
                type="button"
              >
                <strong>{preset.value}+</strong>
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
          <div className="prompt-box">
            <span>Copy this prompt</span>
            <code>Use $flesch-kincaid-readability. Aim for a Flesch Reading Ease score of {target} or higher.</code>
          </div>
        </div>
      </section>

      <section className="method" id="method">
        <header className="section-head">
          <div>
            <p className="eyebrow">What happens behind the scenes</p>
            <h2>The skill runs four checks before it returns your text.</h2>
          </div>
          <p>You get the rewrite and a compact scorecard. The analysis stays out of your way.</p>
        </header>
        <ol className="method-list">
          <li><span>01</span><div><h3>It understands the reader</h3><p>The skill identifies who will read the draft and what they need to decide or do.</p></div></li>
          <li><span>02</span><div><h3>It locks the facts</h3><p>It records every number, deadline, duty, warning, exception, and fixed term.</p></div></li>
          <li><span>03</span><div><h3>It rewrites and scores</h3><p>It puts the point first, shortens hard sentences, and measures the new draft.</p></div></li>
          <li><span>04</span><div><h3>It checks the meaning</h3><p>It compares the protected facts and reports the final score, including any miss.</p></div></li>
        </ol>
      </section>

      <section className="boundaries">
        <div>
          <p className="eyebrow">What the score tells you</p>
          <h2>The score measures form. Expert review covers risk.</h2>
        </div>
        <div className="boundary-columns">
          <div><h3>The score can measure</h3><p>Sentence length, syllables per word, and an estimated US school grade.</p></div>
          <div><h3>The score cannot measure</h3><p>Truth, logic, tone, layout, prior knowledge, legal effect, or clinical safety.</p></div>
          <div className="review-note"><h3>Qualified review still matters</h3><p>A lawyer or clinician should review any legal or clinical rewrite before publication.</p></div>
        </div>
      </section>

      <section className="sources" aria-label="Sources and design references">
        <span>Built from</span>
        <a href="https://paulgraham.com/writing44.html" rel="noreferrer" target="_blank">Paul Graham: Writing, Briefly</a>
        <a href="https://service-manual.nhs.uk/content/how-we-write" rel="noreferrer" target="_blank">NHS: How we write</a>
        <a href="https://education.economist.com/blog/what-to-read/writing-with-style" rel="noreferrer" target="_blank">The Economist: Writing with style</a>
        <a href="https://github.com/pbakaus/impeccable" rel="noreferrer" target="_blank">Impeccable</a>
      </section>

      <footer className="footer">
        <div><p className="eyebrow">Skill, scorer, and tests included</p><h2>Install it once. Give it any draft.</h2></div>
        <div className="footer-actions">
          <a className="button primary" href={downloadUrl} download>Download the skill</a>
          <a className="text-link" href={repoUrl} rel="noreferrer" target="_blank">View source on GitHub ↗</a>
        </div>
      </footer>
    </main>
  );
}
