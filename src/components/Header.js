import { useEffect, useState } from "react";
import { checkHealth } from "../api";

function Logo() {
  return (
    <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="var(--brand)" />
      <path d="M32 12c7 9.5 12 16 12 23a12 12 0 0 1-24 0c0-7 5-13.5 12-23z" fill="var(--on-brand)" />
      <path
        d="M26 36h5l2.5-5 3 9 2-4h2"
        fill="none"
        stroke="var(--brand)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const STATUS_TEXT = {
  checking: "Waking model server",
  online: "Model server online",
  offline: "Model server offline",
};

export default function Header() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;
    checkHealth().then((ok) => {
      if (!cancelled) setStatus(ok ? "online" : "offline");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <header className="site-header no-print">
      <div className="wrap header-inner">
        <a className="brand" href="#top" aria-label="Diabetes Risk Check, home">
          <Logo />
          <span>Diabetes Risk Check</span>
        </a>
        <nav className="nav" aria-label="Sections">
          <a href="#how">How it works</a>
          <a href="#assess">Assessment</a>
          <a href="#model">The model</a>
          <a href="#faq">FAQ</a>
        </nav>
        <span className={`status status-${status}`} role="status">
          <i aria-hidden="true" />
          {STATUS_TEXT[status]}
        </span>
      </div>
    </header>
  );
}
