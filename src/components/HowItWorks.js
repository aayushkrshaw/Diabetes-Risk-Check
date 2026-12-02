const STEPS = [
  {
    title: "Answer four short sections",
    body: "Basics, health history, lifestyle, and wellbeing. Each question uses plain language and a hint where the wording matters.",
  },
  {
    title: "The model compares you with 253,680 people",
    body: "A random forest trained on a large US health survey scores how closely your answers match people who said they have diabetes.",
  },
  {
    title: "Read your result and next steps",
    body: "You get a risk band, how it compares with the average, the answers that raised it, and what to ask your doctor.",
  },
];

export default function HowItWorks() {
  return (
    <section className="section no-print" id="how">
      <div className="wrap split">
        <div className="section-head">
          <h2>How it works</h2>
          <p>No account, no blood test, no jargon. It takes about two minutes.</p>
        </div>
        <ol className="sequence">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="seq-n" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
