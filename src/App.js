import { useState } from "react";
import About from "./components/About";
import Assessment from "./components/Assessment";
import Faq from "./components/Faq";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import { EMPTY_FORM, SAMPLE_FORM, STEPS } from "./data/questions";
import "./App.css";

export default function App() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [sampleLoaded, setSampleLoaded] = useState(false);

  const loadSample = () => {
    setForm(SAMPLE_FORM);
    setResult(null);
    setStep(STEPS.length - 1);
    setSampleLoaded(true);
    document.getElementById("assess")?.scrollIntoView?.();
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setResult(null);
    setStep(0);
    setSampleLoaded(false);
  };

  return (
    <>
      <a className="skip-link" href="#assess">
        Skip to the assessment
      </a>
      <Header />
      <main>
        <Hero onTrySample={loadSample} />
        <HowItWorks />
        <Assessment
          form={form}
          setForm={setForm}
          step={step}
          setStep={setStep}
          result={result}
          setResult={setResult}
          sampleLoaded={sampleLoaded}
          onReset={reset}
        />
        <About />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
