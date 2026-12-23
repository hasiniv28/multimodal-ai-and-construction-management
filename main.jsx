import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";

function Main() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [query, setQuery] = useState("");
  const [files, setFiles] = useState([]);
  const [notice, setNotice] = useState("");

  const projectStats = useMemo(
    () => [
      { label: "Active projects", value: "08", detail: "Across all sites" },
      { label: "Open tasks", value: "24", detail: "Needs team attention" },
      { label: "Safety observations", value: "06", detail: "Review required" },
      { label: "Documents", value: "132", detail: "Stored project files" },
    ],
    []
  );

  function handleFiles(event) {
    setFiles(Array.from(event.target.files || []));
    setNotice("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!query.trim() && files.length === 0) {
      setNotice("Add a question or upload a site file first.");
      return;
    }
    setNotice(
      "Your input is ready. Connect your AI backend/API to process images, documents, audio or video and return real analysis."
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">CM</div>
        <div className="brand-name">ConstructIQ</div>
        <div className="brand-caption">MULTIMODAL CONSTRUCTION AI</div>
        <nav className="nav-list" aria-label="Main navigation">
          {["Overview", "AI Assistant", "Projects", "Tasks", "Site Safety", "Documents"].map((item) => (
            <button
              key={item}
              className={`nav-item ${activeTab === item ? "selected" : ""}`}
              onClick={() => setActiveTab(item)}
              type="button"
            >
              <span className="nav-dot" />
              {item}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="avatar">PM</div>
          <div>
            <strong>Project Manager</strong>
            <small>Construction team</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="eyebrow">CONSTRUCTION INTELLIGENCE PLATFORM</div>
            <h1>{activeTab}</h1>
          </div>
          <div className="topbar-right">
            <span className="status-pill"><i /> Workspace ready</span>
            <div className="profile-circle">PM</div>
          </div>
        </header>

        <section className="welcome-row">
          <div>
            <p className="eyebrow">WELCOME TO CONSTRUCTIQ</p>
            <h2>Build smarter. Manage better.</h2>
            <p className="muted">
              Bring site images, documents and project information together in one workspace.
            </p>
          </div>
          <div className="date-card">
            <span>WORKSPACE</span>
            <strong>Construction HQ</strong>
            <small>Multimodal project management</small>
          </div>
        </section>

        <section className="stats-grid" aria-label="Project summary">
          {projectStats.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
              <small>{stat.detail}</small>
            </article>
          ))}
        </section>

        <section className="content-grid">
          <article className="panel assistant-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">MULTIMODAL AI</p>
                <h3>Ask your construction assistant</h3>
                <p className="muted">Add a site question and attach supporting files.</p>
              </div>
              <div className="ai-symbol">✦</div>
            </div>

            <form onSubmit={handleSubmit}>
              <label className="field-label" htmlFor="question">What would you like to analyse?</label>
              <textarea
                id="question"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Example: Review this site photo for visible safety concerns..."
                rows="4"
              />
              <label className="upload-box" htmlFor="site-files">
                <span className="upload-icon">＋</span>
                <strong>Upload site files</strong>
                <span>Images, PDFs, audio or video (depending on backend support)</span>
                <input
                  id="site-files"
                  type="file"
                  multiple
                  accept="image/*,.pdf,audio/*,video/*"
                  onChange={handleFiles}
                />
              </label>
              {files.length > 0 && (
                <div className="file-list">
                  {files.map((file) => (
                    <div className="file-chip" key={`${file.name}-${file.lastModified}`}>
                      <span>▧</span> {file.name}
                    </div>
                  ))}
                </div>
              )}
              <button className="primary-button" type="submit">Prepare AI analysis <span>→</span></button>
              {notice && <p className="notice" role="status">{notice}</p>}
            </form>
          </article>

          <article className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">PROJECT CONTROL</p>
                <h3>Site activity</h3>
              </div>
              <span className="subtle-tag">Sample workspace</span>
            </div>
            <div className="activity-list">
              <div className="activity-item">
                <span className="activity-icon amber">!</span>
                <div><strong>Safety review</strong><small>Check uploaded site observations</small></div>
                <span className="activity-state">Review</span>
              </div>
              <div className="activity-item">
                <span className="activity-icon blue">▤</span>
                <div><strong>Drawing updates</strong><small>Review latest construction drawings</small></div>
                <span className="activity-state">Open</span>
              </div>
              <div className="activity-item">
                <span className="activity-icon green">✓</span>
                <div><strong>Daily progress</strong><small>Update site progress report</small></div>
                <span className="activity-state">Track</span>
              </div>
            </div>
            <div className="info-note">
              <strong>Integration note</strong>
              <p>This screen is the frontend. Connect your authorised AI model and project database in a backend to enable real predictions and saved project data.</p>
            </div>
          </article>
        </section>

        <footer className="footer">
          <span>ConstructIQ · Multimodal AI & Construction Management</span>
          <span>Frontend starter · Connect backend for live AI analysis</span>
        </footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Main />);
