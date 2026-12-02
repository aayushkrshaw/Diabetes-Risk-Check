const REPO = process.env.REACT_APP_REPO_URL;

export default function Footer() {
  return (
    <footer className="site-footer no-print">
      <div className="wrap footer-inner">
        <p>
          Educational tool only. It does not diagnose, treat or replace advice from a qualified
          health professional. In an emergency, contact your local emergency services.
        </p>
        <p className="footer-built">
          Built with React, Flask and scikit-learn.
          {REPO && (
            <>
              {" "}
              <a href={REPO} target="_blank" rel="noreferrer">
                View the source
              </a>
            </>
          )}
        </p>
      </div>
    </footer>
  );
}
