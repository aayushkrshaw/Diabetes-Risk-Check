const ITEMS = [
  {
    q: "Is this a diagnosis?",
    a: "No. It estimates how closely your answers match people who reported diabetes. Only a blood test ordered by a doctor can show whether you have diabetes or prediabetes.",
  },
  {
    q: "Does the site store my answers?",
    a: "No. Your answers are sent to the prediction server to calculate the result, and the code does not save them.",
  },
  {
    q: "A lower estimate means I'm safe, right?",
    a: "Not necessarily. The model only sees 21 answers. It cannot see your blood sugar, family history or symptoms. If something worries you, see a doctor whatever the score says.",
  },
  {
    q: "Which kind of diabetes does it cover?",
    a: "The data does not separate types. Because type 2 is by far the most common form, the patterns the model learned mostly reflect type 2 risk.",
  },
  {
    q: "Will it work for people outside the US?",
    a: "It may be less accurate. The training survey is American, and risk differs between populations. Treat the result as a conversation starter with your doctor.",
  },
  {
    q: "Why does it ask about income and education?",
    a: "Both are linked to diabetes rates across a population, so the model uses them. They do not mean anything about you personally.",
  },
];

export default function Faq() {
  return (
    <section className="section no-print" id="faq">
      <div className="wrap split">
        <div className="section-head">
          <h2>Questions people ask</h2>
        </div>
        <div className="faq">
          {ITEMS.map((i) => (
            <details key={i.q}>
              <summary>{i.q}</summary>
              <p>{i.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
