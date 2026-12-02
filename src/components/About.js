import { BANDS } from "../utils/risk";

const FACTS = [
  ["Training data", "253,680 responses to the CDC's Behavioral Risk Factor Surveillance System (Diabetes Health Indicators dataset)"],
  ["Inputs", "21 answers: health history, lifestyle, wellbeing, access to care, age, sex, BMI, education and income"],
  ["Model", "Random forest with 50 trees, maximum depth 10 (scikit-learn)"],
  ["Target", "Whether the respondent reported a diabetes diagnosis"],
];

const METRICS = [
  ["Accuracy", "86.4%", "Share of 50,736 held-out respondents classified correctly"],
  ["ROC AUC", "0.82", "How well scores rank people who reported diabetes above those who did not"],
  ["Recall at 50%", "9%", "Share of reported diabetes cases flagged at the standard cutoff"],
];

export default function About() {
  return (
    <section className="section about no-print" id="model">
      <div className="wrap">
        <div className="section-head">
          <h2>About the model</h2>
          <p>What it learned from, how well it works, and where it falls short.</p>
        </div>

        <div className="about-grid">
          <dl className="facts">
            {FACTS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <div>
            <h3>Held-out test results</h3>
            <ul className="metrics">
              {METRICS.map(([name, value, note]) => (
                <li key={name}>
                  <span className="metric-value">{value}</span>
                  <span className="metric-name">{name}</span>
                  <span className="metric-note">{note}</span>
                </li>
              ))}
            </ul>
            <p className="small">
              The model catches few cases at the usual 50% cutoff because only 14% of respondents
              reported diabetes. So the site shows a graded risk band instead of a yes or no label.
            </p>
          </div>
        </div>

        <h3 className="bands-title">How the risk bands read</h3>
        <div className="table-wrap">
          <table className="bands">
            <thead>
              <tr>
                <th scope="col">Band</th>
                <th scope="col">Model score</th>
                <th scope="col">Reported diabetes in the data</th>
              </tr>
            </thead>
            <tbody>
              {Object.values(BANDS).map((b) => (
                <tr key={b.key} className={`band-${b.key}`}>
                  <th scope="row">
                    <i aria-hidden="true" />
                    {b.label}
                  </th>
                  <td>{b.range}</td>
                  <td>{b.observed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="bands-title">Limits to keep in mind</h3>
        <ul className="limits">
          <li>
            The survey is from the United States. Risk patterns differ elsewhere. For example,
            people of South Asian descent tend to develop type 2 diabetes at lower BMI.
          </li>
          <li>
            Diabetes in the data is self-reported. Undiagnosed diabetes is missing, and prediabetes
            counts as no diabetes.
          </li>
          <li>
            The model finds patterns, not causes. It cannot say why your score is what it is.
          </li>
          <li>
            Band rates come from the full dataset, including the rows the model trained on, so they
            are a guide rather than a guarantee.
          </li>
        </ul>
      </div>
    </section>
  );
}
