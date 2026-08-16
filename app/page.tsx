"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { FaGithub } from "react-icons/fa";
import results from "./backtest-results.json";

type Case = (typeof results.cases)[number];

const repoUrl = "https://github.com/wolfram-carbide/f-k-readability";
const downloadUrl = "/f-k-readability-skill.zip";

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
        <a className="wordmark" href="#top">f-k-readability</a>
        <div className="header-right">
          <nav aria-label="Main navigation">
            <a href="#results">Writing samples</a>
            <a href="#method">How it works</a>
            <a href={downloadUrl} download>Download</a>
          </nav>
          <span className="header-divider" aria-hidden="true" />
          <a className="creator-link" href="https://github.com/wolfram-carbide" rel="noreferrer" target="_blank">
            Created by abhirathsharma
          </a>
          <a className="github-link" href={repoUrl} rel="noreferrer" target="_blank" aria-label="View f-k-readability on GitHub" title="View on GitHub">
            <FaGithub aria-hidden="true" size={18} />
          </a>
        </div>
      </header>

      <section className="cinema-hero" id="top">
        <Image
          alt="Jeremy Irons in Margin Call, seated beneath the subtitle speak as you might to a young child or a golden retriever"
          className="hero-image"
          fill
          priority
          sizes="100vw"
          src="/margin-call-golden-retriever.png"
        />
        <div className="hero-shade" aria-hidden="true" />
        <div className="cinema-copy">
          <p className="eyebrow">A Flesch–Kincaid skill for Claude</p>
          <h1>Claude, speak as you might to a young child or a golden retriever</h1>
          <p className="lede">
            Tired of Claude&apos;s verbose output? Meet f-k-readability. Drop in a draft. The skill finds the point, clears the fog, and checks the facts. The default target is 70 (higher is better).
          </p>
          <p className="fk-note">F-K stands for Flesch–Kincaid. The name is harder to read than the output.</p>
          <div className="hero-actions">
            <a className="button hero-primary" href={downloadUrl} download>Download the skill</a>
            <a className="button hero-secondary" href="#results">See the evidence</a>
          </div>
        </div>
        <p className="still-credit">Still from <cite>Margin Call</cite> (2011)</p>
      </section>

      <section className="outcome" aria-labelledby="outcome-title">
        <h2 className="outcome-line" id="outcome-title">Three jobs, handled for every draft.</h2>
        <div className="promise" aria-label="How the skill improves a draft">
          <div><span>01</span><h3>Finds the point.</h3><p>The answer, next action, owner, and timing move up front.</p></div>
          <div><span>02</span><h3>Clears the fog.</h3><p>Long sentences get shorter. Useful terms stay. Jargon gets the boot.</p></div>
          <div><span>03</span><h3>Checks the facts.</h3><p>Numbers, duties, risks, exceptions, code, and clinical warnings stay put.</p></div>
        </div>
      </section>

      <section className="evidence" id="results">
        <header className="section-head">
          <div>
            <p className="eyebrow">The receipts</p>
            <h2>Writing samples: Before and After</h2>
          </div>
          <p>Thirteen deliberately dense drafts went in. The same scorer checked each one before and after. We also locked 51 facts, so a prettier score could not rewrite reality.</p>
        </header>

        <div className="stats" aria-label="Backtest summary">
          <div><strong>{results.caseCount}</strong><span>test prompts</span></div>
          <div><strong>{results.passedProtectionChecks}</strong><span>facts preserved</span></div>
          <div><strong>{results.caseCount - misses}</strong><span>hit the requested score</span></div>
          <div><strong>{misses}</strong><span>stopped to protect meaning</span></div>
        </div>

        <p className="picker-help">Pick your flavour of corporate fog. The number under each label is the score after rewriting.</p>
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
          <p className="eyebrow">F-K means Flesch–Kincaid</p>
          <h2 id="target-title">Customise your score. 70 is the default (higher is better).</h2>
          <p>A higher Flesch Reading Ease score is easier to read. Keep 70 for everyday work, go higher for public instructions, or lower for specialist text. The skill stops before simpler wording would damage the meaning.</p>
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
            <span>Prompt, ready to paste</span>
            <code>Use $f-k-readability. Aim for a Flesch Reading Ease score of {target} or higher.</code>
          </div>
        </div>
      </section>

      <section className="method" id="method">
        <header className="section-head">
          <div>
            <p className="eyebrow">What happens backstage</p>
            <h2>Four checks. Zero homework.</h2>
          </div>
          <p>You get the rewrite and a compact scorecard. The machinery stays out of your way.</p>
        </header>
        <ol className="method-list">
          <li><span>01</span><div><h3>Reads the room</h3><p>Identifies who will read the draft and what they need to decide or do.</p></div></li>
          <li><span>02</span><div><h3>Locks the facts</h3><p>Records every number, deadline, duty, warning, exception, and fixed term.</p></div></li>
          <li><span>03</span><div><h3>Rewrites and scores</h3><p>Puts the point first, shortens hard sentences, and measures the new draft.</p></div></li>
          <li><span>04</span><div><h3>Checks the meaning</h3><p>Compares the protected facts and reports the final score, including any miss.</p></div></li>
        </ol>
      </section>

      <section className="boundaries">
        <div>
          <p className="eyebrow">One sensible caveat</p>
          <h2>A score is useful. A score is not a lawyer.</h2>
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
        <div><p className="eyebrow">Skill, scorer, and tests included</p><h2>Less fog. Same facts.</h2></div>
        <div className="footer-actions">
          <a className="button primary" href={downloadUrl} download>Download the skill</a>
          <a className="text-link" href={repoUrl} rel="noreferrer" target="_blank">View source on GitHub ↗</a>
        </div>
      </footer>
    </main>
  );
}
