import { ArrowDown, FlaskConical } from "lucide-react";
import Gauge from "./Gauge";

export default function Hero({ onTrySample }) {
  return (
    <section className="hero no-print" id="top">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1>Check your diabetes risk in two minutes.</h1>
          <p className="lede">
            Answer 21 questions about your health and habits. A model trained on 253,680 health
            surveys estimates how closely your answers match people who reported diabetes, then
            tells you what to do with the result.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#assess">
              Start the assessment
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            <button type="button" className="btn btn-ghost" onClick={onTrySample}>
              <FlaskConical size={18} aria-hidden="true" />
              Try a sample profile
            </button>
          </div>
          <p className="fine">Free, with no sign-up. This site does not store your answers.</p>
        </div>

        <figure className="meter">
          <Gauge value={0.273} delay={500} />
          <div className="meter-read">
            <span className="meter-value">27%</span>
            <span className="meter-band">Moderate estimated risk</span>
          </div>
          <figcaption>
            Sample profile: age 65 to 69, BMI 32, high blood pressure, otherwise healthy habits.
            This is a real output from the model.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
