import { useEffect, useRef } from "react";
import { Pencil, Printer, RotateCcw, Stethoscope } from "lucide-react";
import { BASELINE, TIPS, bandFor, factorsFrom } from "../utils/risk";
import Gauge from "./Gauge";

function compareToAverage(p) {
  const r = p / BASELINE;
  const avg = `${(BASELINE * 100).toFixed(1)}%`;
  if (r >= 1.15) return `That is about ${r.toFixed(1)} times the ${avg} average in the training data.`;
  if (r <= 0.5) return `That is well below the ${avg} average in the training data.`;
  if (r <= 0.85) return `That is below the ${avg} average in the training data.`;
  return `That is close to the ${avg} average in the training data.`;
}

export default function Result({ result, form, onEdit, onReset }) {
  const headingRef = useRef(null);
  const p = result.probability.diabetes;
  const band = bandFor(p);
  const factors = factorsFrom(form);
  const tipKeys = [...new Set(factors.map((f) => f.tip).filter(Boolean))];
  const percent = (p * 100).toFixed(p < 0.1 ? 1 : 0);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className={`result band-${band.key}`}>
      <div className="result-top">
        <div className="result-main">
          <h3 tabIndex={-1} ref={headingRef} className="result-band">
            {band.label}
          </h3>
          <p className="result-headline">{band.headline}</p>
          <p className="result-percent" aria-live="polite">
            <span>{percent}%</span> estimated probability
          </p>
          <p className="result-compare">{compareToAverage(p)}</p>
          <p className="result-observed">
            In the training data, people who scored in this band reported diabetes {band.observed}.
          </p>
        </div>
        <div className="result-gauge">
          <Gauge value={p} delay={150} />
        </div>
      </div>

      <div className="result-cols">
        <section>
          <h4>What stood out in your answers</h4>
          {factors.length ? (
            <ul className="factor-list">
              {factors.map((f) => (
                <li key={f.text}>{f.text}</li>
              ))}
            </ul>
          ) : (
            <p>Nothing in your answers matched the common risk factors this tool checks.</p>
          )}
          <p className="small">
            This list restates your own answers. The model weighs all 21 together, so it is not a
            breakdown of the score.
          </p>
        </section>

        <section>
          <h4>What you can work on</h4>
          {tipKeys.length ? (
            <dl className="tips">
              {tipKeys.map((k) => (
                <div key={k}>
                  <dt>{TIPS[k].title}</dt>
                  <dd>{TIPS[k].body}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p>
              Keep up regular activity, vegetables and fruit, and routine check-ups. They protect
              against diabetes at any risk level.
            </p>
          )}
        </section>
      </div>

      <div className="next-steps">
        <Stethoscope size={22} aria-hidden="true" />
        <div>
          <h4>Next steps</h4>
          <p>
            Only a blood test can show whether you have diabetes or prediabetes. Ask a doctor about a
            fasting glucose or HbA1c test, especially if your band is moderate or higher.
            {band.key === "low" && " A lower estimate does not rule diabetes out."}
          </p>
          <p>
            See a doctor soon if you notice constant thirst, frequent urination, unexplained weight
            loss, blurred vision, unusual tiredness, or sores that heal slowly.
          </p>
        </div>
      </div>

      <p className="disclaimer">
        This is an educational estimate from a statistical model. It is not a diagnosis and does not
        replace medical advice.
      </p>

      <div className="result-actions no-print">
        <button type="button" className="btn btn-primary" onClick={onEdit}>
          <Pencil size={18} aria-hidden="true" />
          Edit my answers
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" />
          Print or save as PDF
        </button>
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          <RotateCcw size={18} aria-hidden="true" />
          Start over
        </button>
      </div>
    </div>
  );
}
