import { useState } from "react";
import "./App.css";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

function buildFileTree(files) {
  const root = {};

  files.forEach((file) => {
    const parts = file.path.split("/");
    let current = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;

      if (isFile) {
        current[part] = {
          type: "file",
          path: file.path,
        };
      } else {
        if (!current[part]) {
          current[part] = {
            type: "folder",
            children: {},
          };
        }

        current = current[part].children;
      }
    });
  });

  return root;
}

function FileTree({ tree, onSelect, selectedPath, searchTerm }) {
  return (
    <div className="file-tree">
      {Object.entries(tree)
        .sort((a, b) => {
          if (a[1].type !== b[1].type) {
            return a[1].type === "folder" ? -1 : 1;
          }
          return a[0].localeCompare(b[0]);
        })
        .map(([name, item]) => {
          if (item.type === "folder") {
            return (
              <details className="tree-folder" open key={name}>
                <summary>
                  <span className="tree-icon">DIR</span>
                  {name}
                </summary>

                <div className="folder-children">
                  <FileTree
                    tree={item.children}
                    onSelect={onSelect}
                    selectedPath={selectedPath}
                    searchTerm={searchTerm}
                  />
                </div>
              </details>
            );
          }

          return (
            <button
              key={item.path}
              className={`tree-file ${
                selectedPath === item.path ? "selected" : ""
              }`}
              onClick={() => onSelect(item.path)}
              title={item.path}
            >
              <span className="tree-icon">FILE</span>
              <span className="tree-file-name">{name}</span>
            </button>
          );
        })}
    </div>
  );
}
function getLanguage(language) {
  const languages = {
    Python: "python",
    Java: "java",
    JavaScript: "javascript",
    JSX: "jsx",
    TypeScript: "typescript",
    TSX: "tsx",
    "C++": "cpp",
    C: "c",
    "C/C++ Header": "cpp",
    "C++ Header": "cpp",
    "C#": "csharp",
    Go: "go",
    Rust: "rust",
    PHP: "php",
    Ruby: "ruby",
    Swift: "swift",
    Kotlin: "kotlin",
    HTML: "html",
    CSS: "css",
    SQL: "sql",
  };

  return languages[language] || "text";
}
function App() {
  const [repoUrl, setRepoUrl] = useState("");
  const [repository, setRepository] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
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
    setSelectedFile(null);
    setSearchTerm("");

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

      if (data.source_files?.length > 0) {
        setSelectedFile(data.source_files[0]);
      }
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

  function handleFileSelect(path) {
    const file = repository.source_files?.find(
      (item) => item.path === path
    );

    setSelectedFile(file || {
      path,
      name: path.split("/").pop(),
      language: "Unsupported",
      content: null,
    });
  }

  const visibleFiles = repository
    ? repository.files.filter((file) =>
        file.path.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const fileTree = buildFileTree(visibleFiles);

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
          <span>DB</span> Dashboard
        </div>
        <div className="nav-item">
          <span>RE</span> Repositories
        </div>
        <div className="nav-item">
          <span>AI</span> AI Code Chat
        </div>
        <div className="nav-item">
          <span>DB</span> Debugger
        </div>
        <div className="nav-item">
          <span>CR</span> Code Review
        </div>
        <div className="nav-item">
          <span>VM</span> Viva Mode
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
            <h1>
              Understand your code.
              <br />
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
              <span className="input-icon">URL</span>
              <input
                id="repo-url"
                type="url"
                placeholder="https://github.com/username/repository"
                value={repoUrl}
                onChange={(event) => setRepoUrl(event.target.value)}
              />
              <button type="submit" disabled={loading}>
                {loading ? "Importing..." : "Import Repository"}
              </button>
            </div>
          </form>

          {error && <div className="error-message">{error}</div>}

          {loading && (
            <div className="loading-message">
              Connecting to GitHub and extracting repository source code...
            </div>
          )}

          {repository && (
            <div className="repository-result">
              <div className="result-heading">
                <div className="result-icon">OK</div>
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
                <div>
                  <span>Total files</span>
                  <strong>{repository.total_files}</strong>
                </div>
                <div>
                  <span>Source files</span>
                  <strong>{repository.total_source_files}</strong>
                </div>
              </div>

              <a
                className="repo-link"
                href={repository.url}
                target="_blank"
                rel="noreferrer"
              >
                View repository on GitHub
              </a>
            </div>
          )}
        </section>

        {repository && (
          <section className="explorer-section">
            <div className="section-title">
              <div>
                <span className="eyebrow">SOURCE CODE</span>
                <h2>Repository Explorer</h2>
              </div>
              <span className="file-count">
                {repository.total_source_files} source files
              </span>
            </div>

            <div className="explorer-layout">
              <div className="explorer-sidebar">
                <div className="explorer-sidebar-heading">
                  <strong>EXPLORER</strong>
                  <span>{repository.name}</span>
                </div>

                <input
                  className="file-search"
                  type="text"
                  placeholder="Search files..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />

                {visibleFiles.length > 0 ? (
                  <FileTree
                    tree={fileTree}
                    onSelect={handleFileSelect}
                    selectedPath={selectedFile?.path}
                    searchTerm={searchTerm}
                  />
                ) : (
                  <p className="empty-files">No matching files found.</p>
                )}
              </div>

              <div className="code-panel">
                {selectedFile ? (
                  <>
                    <div className="code-toolbar">
                      <div>
                        <strong>{selectedFile.name}</strong>
                        <span>{selectedFile.language}</span>
                      </div>
                      <span className="code-status">
                        {selectedFile.content !== null
                          ? "Source loaded"
                          : "Preview unavailable"}
                      </span>
                    </div>

                    <div className="code-file-path">
                      {selectedFile.path}
                    </div>

                    {selectedFile.content !== null ? (
                      <SyntaxHighlighter
  language={getLanguage(selectedFile.language)}
  style={oneDark}
  showLineNumbers={true}
  wrapLongLines={false}
  customStyle={{
    margin: 0,
    padding: "20px",
    background: "#0e0f16",
    fontSize: "12px",
    lineHeight: "1.8",
    minHeight: "100%",
  }}
  lineNumberStyle={{
    color: "#666879",
    minWidth: "35px",
    paddingRight: "15px",
  }}
>
  {selectedFile.content}
</SyntaxHighlighter>
                    ) : (
                      <div className="empty-code">
                        Source code preview is not available for this file.
                        <br />
                        This file may not be in the supported source-code
                        extensions.
                      </div>
                    )}
                  </>
                ) : (
                  <div className="empty-code">
                    Select a file from the explorer to view its source code.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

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
              <div className="feature-icon purple">AI</div>
              <h3>AI Code Chat</h3>
              <p>Ask questions and understand your repository with AI.</p>
              <span>Coming next</span>
            </div>

            <div className="feature-card">
              <div className="feature-icon blue">DB</div>
              <h3>Smart Debugger</h3>
              <p>Analyze code errors and understand possible fixes.</p>
              <span>Coming soon</span>
            </div>

            <div className="feature-card">
              <div className="feature-icon green">CR</div>
              <h3>Code Review</h3>
              <p>Identify code quality issues and improvement areas.</p>
              <span>Coming soon</span>
            </div>

            <div className="feature-card">
              <div className="feature-icon orange">VM</div>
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
