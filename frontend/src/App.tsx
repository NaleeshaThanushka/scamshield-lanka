
import { useState } from "react";
import "./App.css";

type AnalysisResult = {
  risk_level: "Low" | "Medium" | "High";
  risk_score: number;
  indicators: string[];
  explanation: string;
  urls_found: string[];
  method: string;
};

function App() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyzeMessage() {
    if (!message.trim()) {
      setError("Please enter a message to analyze.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: message.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Analysis failed. Please try again.");
      }

      const data: AnalysisResult = await response.json();
      setResult(data);
    } catch {
      setError(
        "Cannot connect to the server. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app">
      <nav className="navbar">
        <a className="brand" href="/">
          <span className="brand-icon">S</span>
          <span>
            ScamShield <strong>Lanka</strong>
          </span>
        </a>

        <span className="nav-status">
          <span className="status-dot" />
          Protection tool
        </span>
      </nav>

      <section className="hero">
        <div className="eyebrow">
          <span>●</span> DIGITAL SAFETY FOR SRI LANKA
        </div>

        <h1>
          Think before
          <br />
          <span>you click.</span>
        </h1>

        <p className="hero-description">
          Check suspicious messages, links and offers.
          Understand the warning signs before you take action.
        </p>
      </section>

      <section className="analyzer">
        <div className="section-heading">
          <div>
            <h2>Message Analyzer</h2>
            <p>Paste a suspicious SMS, email or WhatsApp message.</p>
          </div>

          <span className="input-label">TEXT ANALYSIS</span>
        </div>

        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Paste your suspicious message here..."
          maxLength={5000}
        />

        <div className="input-footer">
          <span>{message.length} / 5000 characters</span>
          <button
            className="analyze-button"
            onClick={analyzeMessage}
            disabled={loading}
          >
            {loading ? "Analyzing..." : "Analyze message →"}
          </button>
        </div>

        {error && <p className="error-message">{error}</p>}
      </section>

      {result && (
        <section className="result-card">
          <div className="result-header">
            <div>
              <span className="result-label">ANALYSIS RESULT</span>
              <h2>Risk assessment</h2>
            </div>

            <span
              className={`risk-badge ${result.risk_level.toLowerCase()}`}
            >
              {result.risk_level} Risk
            </span>
          </div>

          <div className="score-row">
            <div>
              <span className="score-number">
                {result.risk_score}
              </span>
              <span className="score-total"> / 100</span>
            </div>

            <span className="score-caption">Risk indicator score</span>
          </div>

          <div className="score-track">
            <div
              className={`score-fill ${result.risk_level.toLowerCase()}`}
              style={{ width: `${result.risk_score}%` }}
            />
          </div>

          <p className="explanation">{result.explanation}</p>

          <div className="indicators">
            <h3>Detected warning signs</h3>

            {result.indicators.length > 0 ? (
              <ul>
                {result.indicators.map((indicator) => (
                  <li key={indicator}>{indicator}</li>
                ))}
              </ul>
            ) : (
              <p>No known warning patterns detected.</p>
            )}
          </div>

          {result.urls_found.length > 0 && (
            <div className="url-warning">
              <strong>Links detected</strong>
              <p>
                Avoid opening suspicious links until you
                independently verify the sender and website.
              </p>
              {result.urls_found.map((url) => (
                <div className="detected-url" key={url}>
                  {url}
                </div>
              ))}
            </div>
          )}

          <div className="safety-note">
            <strong>Stay safe</strong>
            <p>
              Never share your OTP, PIN or password.
              Contact the organization using its official
              website or phone number if you are unsure.
            </p>
          </div>

          <p className="method-note">
            Detection method: {result.method}
          </p>
        </section>
      )}

      <footer className="footer">
        <p>
          ScamShield Lanka · A digital safety project
        </p>
        <p>
          This tool provides risk indicators, not a guarantee
          that a message is safe or fraudulent.
        </p>
      </footer>
    </main>
  );
}

export default App;
