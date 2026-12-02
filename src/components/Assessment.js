import { useEffect, useRef, useState } from "react";
import { AlertCircle, Calculator, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { predictRisk } from "../api";
import { EMPTY_FORM, STEPS, isAnswered } from "../data/questions";
import { bmiCategory, calcBmi } from "../utils/risk";
import Result from "./Result";

function BmiField({ field, value, error, onChange }) {
  const [open, setOpen] = useState(false);
  const [cm, setCm] = useState("");
  const [kg, setKg] = useState("");
  const computed = calcBmi(cm, kg);
  const n = Number(value);
  const outOfRange = value !== "" && (n < 12 || n > 98);

  return (
    <div className={`q ${error || outOfRange ? "q-error" : ""}`} id={`q-${field.name}`}>
      <div className="q-text">
        <label className="q-label" htmlFor="in-bmi">
          {field.label}
        </label>
        <p className="q-help">{field.help}</p>
      </div>
      <div className="q-control bmi">
        <div className="bmi-line">
          <input
            id="in-bmi"
            type="number"
            inputMode="decimal"
            step="0.1"
            min="12"
            max="98"
            placeholder="e.g. 24.5"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={Boolean(error || outOfRange)}
          />
          <span className="bmi-note" aria-live="polite">
            {!outOfRange && bmiCategory(value)}
          </span>
        </div>
        <button
          type="button"
          className="link-btn"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <Calculator size={16} aria-hidden="true" />
          Calculate from height and weight
        </button>
        {open && (
          <div className="bmi-calc">
            <label>
              Height (cm)
              <input
                type="number"
                inputMode="decimal"
                min="80"
                max="250"
                value={cm}
                onChange={(e) => setCm(e.target.value)}
              />
            </label>
            <label>
              Weight (kg)
              <input
                type="number"
                inputMode="decimal"
                min="20"
                max="400"
                value={kg}
                onChange={(e) => setKg(e.target.value)}
              />
            </label>
            <button
              type="button"
              className="btn btn-small"
              disabled={!computed}
              onClick={() => {
                onChange(String(computed));
                setOpen(false);
              }}
            >
              {computed ? `Use BMI ${computed}` : "Enter both values"}
            </button>
          </div>
        )}
        {(error || outOfRange) && (
          <p className="q-err" role="alert">
            Enter a BMI between 12 and 98.
          </p>
        )}
      </div>
    </div>
  );
}

function Question({ field, value, error, onChange }) {
  if (field.type === "bmi") {
    return <BmiField field={field} value={value} error={error} onChange={onChange} />;
  }

  const labelId = `lbl-${field.name}`;
  const text = (
    <div className="q-text">
      {field.type === "select" || field.type === "days" ? (
        <label className="q-label" id={labelId} htmlFor={`in-${field.name}`}>
          {field.label}
        </label>
      ) : (
        <span className="q-label" id={labelId}>
          {field.label}
        </span>
      )}
      {field.help && <p className="q-help">{field.help}</p>}
    </div>
  );

  let control;
  if (field.type === "choice" || field.type === "scale") {
    control = (
      <div
        className={`seg-group ${field.type === "scale" ? "seg-scale" : ""}`}
        role="radiogroup"
        aria-labelledby={labelId}
      >
        {field.options.map((o) => (
          <label className="seg" key={o.value}>
            <input
              type="radio"
              name={field.name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    );
  } else if (field.type === "select") {
    control = (
      <select id={`in-${field.name}`} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="" disabled>
          Select an option
        </option>
        {field.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else {
    control = (
      <div className="days">
        <input
          id={`in-${field.name}`}
          type="range"
          min="0"
          max="30"
          step="1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <output htmlFor={`in-${field.name}`}>
          {value} {Number(value) === 1 ? "day" : "days"}
        </output>
      </div>
    );
  }

  return (
    <div className={`q ${error ? "q-error" : ""}`} id={`q-${field.name}`}>
      {text}
      <div className="q-control">
        {control}
        {error && (
          <p className="q-err" role="alert">
            Choose an answer.
          </p>
        )}
      </div>
    </div>
  );
}

export default function Assessment({
  form,
  setForm,
  step,
  setStep,
  result,
  setResult,
  sampleLoaded,
  onReset,
}) {
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [apiError, setApiError] = useState("");
  const panelRef = useRef(null);

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  useEffect(() => {
    if (!loading) {
      setSlow(false);
      return undefined;
    }
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, [loading]);

  const toPanel = () =>
    requestAnimationFrame(() => panelRef.current?.scrollIntoView?.({ block: "start" }));

  const focusField = (name) =>
    requestAnimationFrame(() => {
      const el = document.getElementById(`q-${name}`);
      const target = el?.querySelector("input, select") || el;
      target?.scrollIntoView?.({ block: "center" });
      target?.focus({ preventScroll: true });
    });

  const setValue = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: false } : e));
    setApiError("");
  };

  const missingIn = (fields) => fields.filter((f) => !isAnswered(f, form));
  const markMissing = (missing) =>
    setErrors(Object.fromEntries(missing.map((f) => [f.name, true])));

  const goNext = () => {
    const missing = missingIn(current.fields);
    if (missing.length) {
      markMissing(missing);
      focusField(missing[0].name);
      return;
    }
    setErrors({});
    setStep(step + 1);
    toPanel();
  };

  const goBack = () => {
    setErrors({});
    setStep(step - 1);
    toPanel();
  };

  const submit = async () => {
    for (let i = 0; i < STEPS.length; i += 1) {
      const missing = missingIn(STEPS[i].fields);
      if (missing.length) {
        setStep(i);
        markMissing(missing);
        focusField(missing[0].name);
        return;
      }
    }
    setLoading(true);
    setApiError("");
    try {
      const data = await predictRisk(form);
      setResult(data);
      toPanel();
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loading) return;
    if (isLast) submit();
    else goNext();
  };

  return (
    <section className="section assess" id="assess">
      <div className="wrap">
        <div className="section-head no-print">
          <h2>Your assessment</h2>
          <p>All 21 questions are required, because the model scores them together.</p>
        </div>

        <div className="panel" ref={panelRef}>
          {result ? (
            <Result
              result={result}
              form={form}
              onEdit={() => {
                setResult(null);
                setStep(STEPS.length - 1);
              }}
              onReset={() => {
                setErrors({});
                setApiError("");
                onReset();
              }}
            />
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <ol className="stepper" aria-label="Progress">
                {STEPS.map((s, i) => (
                  <li
                    key={s.id}
                    className={i === step ? "is-current" : i < step ? "is-done" : ""}
                    aria-current={i === step ? "step" : undefined}
                  >
                    <span className="stepper-bar" aria-hidden="true" />
                    {s.title}
                  </li>
                ))}
              </ol>

              {sampleLoaded && (
                <p className="notice" role="status">
                  Sample answers are loaded. They describe an example person, not you. Change any
                  answer, or go straight to the result.
                </p>
              )}

              <h3 className="step-title">{current.title}</h3>
              <p className="step-blurb">{current.blurb}</p>

              <div className="questions">
                {current.fields.map((f) => (
                  <Question
                    key={f.name}
                    field={f}
                    value={form[f.name] ?? EMPTY_FORM[f.name]}
                    error={Boolean(errors[f.name])}
                    onChange={(v) => setValue(f.name, v)}
                  />
                ))}
              </div>

              {apiError && (
                <div className="alert" role="alert">
                  <AlertCircle size={20} aria-hidden="true" />
                  <p>{apiError}</p>
                </div>
              )}
              {loading && slow && (
                <p className="notice" role="status">
                  The free server is waking up. The first request can take up to a minute.
                </p>
              )}

              <div className="form-nav">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={goBack}
                  disabled={step === 0 || loading}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                  Back
                </button>
                <span className="form-count">
                  Section {step + 1} of {STEPS.length}
                </span>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="spin" size={18} aria-hidden="true" />
                      Calculating
                    </>
                  ) : isLast ? (
                    "See my result"
                  ) : (
                    <>
                      Next
                      <ChevronRight size={18} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
