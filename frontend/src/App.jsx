
import { useState } from "react";
import "./App.css";

function App() {
  const [repoUrl, setRepoUrl] = useState("");
  const [repository, setRepository] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleImport(event) {
    event.preventDefault();

    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL.");
      return;
    }

    setLoading(true);
    setError("");
    setRepository(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/github/load", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: repoUrl.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to import repository.");
      }

      setRepository(data);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the backend. Make sure FastAPI is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">C</div>
          <div>
            <h2>CodeMentor</h2>
            <span>AI Coding Assistant</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <div className="nav-item active">
          <span>⌂</span> Dashboard
        </div>

        <div className="nav-item">
          <span>◈</span> Repositories
        </div>

        <div className="nav-item">
          <span>⌘</span> AI Code Chat
        </div>

        <div className="nav-item">
          <span>⚡</span> Debugger
        </div>

        <div className="nav-item">
          <span>◉</span> Code Review
        </div>

        <div className="nav-item">
          <span>▤</span> Viva Mode
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">CM</div>
          <div>
            <strong>Developer Workspace</strong>
            <span>Personal Project</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>Dashboard</strong>
          </div>
          <div className="system-status">
            <span className="status-dot"></span>
            AI Workspace
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <span className="eyebrow">YOUR AI DEVELOPMENT WORKSPACE</span>
            <h1>Understand your code.<br />
              <span>Build with intelligence.</span>
            </h1>
            <p>
              Import a GitHub repository and let AI help you understand,
              debug, and improve your code.
            </p>
          </div>
          <div className="hero-symbol">{"</>"}</div>
        </section>

        <section className="import-card">
          <div className="section-heading">
            <div>
              <span className="eyebrow">GET STARTED</span>
              <h2>Import a repository</h2>
              <p>Connect your GitHub project to start analyzing its code.</p>
            </div>
            <div className="github-symbol">GH</div>
          </div>

          <form onSubmit={handleImport}>
            <label htmlFor="repo-url">GitHub Repository URL</label>
            <div className="input-group">
              <span className="input-icon">↗</span>
              <input
                id="repo-url"
                type="url"
                placeholder="https://github.com/username/repository"
                value={repoUrl}
                onChange={(event) => setRepoUrl(event.target.value)}
              />
              <button type="submit" disabled={loading}>
                {loading ? "Importing..." : "Import Repository →"}
              </button>
            </div>
          </form>

          {error && <div className="error-message">{error}</div>}

          {loading && (
            <div className="loading-message">
              Connecting to GitHub and fetching repository information...
            </div>
          )}

          {repository && (
            <div className="repository-result">
              <div className="result-heading">
                <div className="result-icon">✓</div>
                <div>
                  <h3>{repository.full_name}</h3>
                  <span>Repository imported successfully</span>
                </div>
              </div>

              <p>{repository.description || "No description available."}</p>

              <div className="repository-stats">
                <div>
                  <span>Primary language</span>
                  <strong>{repository.language || "Not detected"}</strong>
                </div>
                <div>
                  <span>Stars</span>
                  <strong>{repository.stars}</strong>
                </div>
                <div>
                  <span>Default branch</span>
                  <strong>{repository.default_branch}</strong>
                </div>
              </div>

              <a
                className="repo-link"
                href={repository.url}
                target="_blank"
                rel="noreferrer"
              >
                View on GitHub ↗
              </a>
            </div>
          )}
        </section>

        <section className="features-section">
          <div className="section-title">
            <div>
              <span className="eyebrow">WHAT YOU CAN DO</span>
              <h2>Your coding toolkit</h2>
            </div>
            <span className="coming-label">FEATURES IN DEVELOPMENT</span>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon purple">⌘</div>
              <h3>AI Code Chat</h3>
              <p>Ask questions and understand your repository with AI.</p>
              <span>Coming next</span>
            </div>

            <div className="feature-card">
              <div className="feature-icon blue">⚡</div>
              <h3>Smart Debugger</h3>
              <p>Analyze code errors and understand possible fixes.</p>
              <span>Coming soon</span>
            </div>

            <div className="feature-card">
              <div className="feature-icon green">◈</div>
              <h3>Code Review</h3>
              <p>Identify code quality issues and improvement areas.</p>
              <span>Coming soon</span>
            </div>

            <div className="feature-card">
              <div className="feature-icon orange">▤</div>
              <h3>Viva Mode</h3>
              <p>Prepare project questions based on repository code.</p>
              <span>Coming soon</span>
            </div>
          </div>
        </section>

        <footer>
          CodeMentor LLM <span>•</span> Built for developers
        </footer>
      </main>
    </div>
  );
}

export default App;
