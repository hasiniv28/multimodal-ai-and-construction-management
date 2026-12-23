import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownToLine, ArrowRight, ArrowUpRight, Building2, ClipboardCheck, CloudUpload,
  FileText, FolderOpen, HardHat, LayoutDashboard, Menu, Plus, Send, ShieldCheck,
  Sparkles, Trash2, X,
} from "lucide-react";
import { assistantAccept, assistantTypes, documentAccept, documentTypes, fileError, maxFileSize } from "./lib/media.js";
import "./styles.css";

const tabs = [
  ["overview", "Overview", LayoutDashboard],
  ["assistant", "AI Assistant", Sparkles],
  ["projects", "Projects", Building2],
  ["tasks", "Tasks", ClipboardCheck],
  ["safety", "Site Safety", ShieldCheck],
  ["documents", "Documents", FolderOpen],
];
const emptyWorkspace = { projects: [], tasks: [], observations: [], documents: [] };

function currentTab() {
  const slug = location.hash.slice(1);
  return tabs.some(([id]) => id === slug) ? slug : "overview";
}

async function api(path, body) {
  const response = await fetch(`/api/${path}`, body instanceof FormData
    ? { method: "POST", body }
    : body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
      : undefined);
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || "The service is unavailable. Please try again.");
  return data;
}

function Section({ title, description, action, children }) {
  return <section className="panel">
    <div className="section-heading"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>
    {children}
  </section>;
}

function Overview({ workspace, loaded }) {
  const { projects, tasks, observations, documents } = workspace;
  const stats = [
    ["projects", "Active projects", projects.filter((project) => project.progress < 100).length, "Across all sites", Building2, "blue"],
    ["tasks", "Open tasks", tasks.filter((task) => !task.done).length, "Awaiting completion", ClipboardCheck, "violet"],
    ["safety", "Safety observations", observations.filter((item) => !item.done).length, "Pending review", ShieldCheck, "amber"],
    ["documents", "Documents", documents.length, "In your library", FileText, "green"],
  ];
  return <>
    <section className="hero">
      <div className="hero-content">
        <p className="eyebrow"><span /> CONSTRUCTION INTELLIGENCE</p>
        <h2>Build smarter.<br />Manage better.</h2>
        <p>Track progress, review site safety, and get answers from your project files in one workspace.</p>
        <a className="button hero-button" href="#assistant"><Sparkles size={17} /> Ask AI Assistant <ArrowRight size={17} /></a>
      </div>
    </section>
    <div className="stats-grid">
      {stats.map(([id, label, value, detail, Icon, tone]) => <a className="stat-card" key={id} href={`#${id}`}>
        <div className="stat-top"><span className={`tile ${tone}`}><Icon size={20} /></span><ArrowUpRight size={17} /></div>
        <p>{label}</p><strong>{loaded ? value : "—"}</strong><small>{detail}</small>
      </a>)}
    </div>
    <div className="overview-grid">
      <Section title="Project progress" description="Completion across your project portfolio" action={<a className="text-link" href="#projects">View projects <ArrowRight size={15} /></a>}>
        {projects.length ? <div className="progress-list">{projects.slice(0, 4).map((project) => <div key={project.id}>
          <div className="progress-label"><strong>{project.name}</strong><span>{project.progress}%</span></div>
          <progress value={project.progress} max="100" aria-label={project.name} />
          <small>{project.phase}</small>
        </div>)}</div> : <p className="empty">{loaded ? "Add a project to track its progress here." : "Project data appears here when the workspace is available."}</p>}
      </Section>
      <Section title="Site activity" description="Shortcuts for your next site review">
        <div className="activity-list">
          {[
            ["safety", ShieldCheck, "amber", "Safety review", "Review site observations"],
            ["documents", FileText, "blue", "Drawing updates", "Open the document library"],
            ["projects", Building2, "green", "Daily progress", "Update project completion"],
          ].map(([id, Icon, tone, title, detail]) => <a key={id} href={`#${id}`}>
            <span className={`tile ${tone}`}><Icon size={18} /></span><span><strong>{title}</strong><small>{detail}</small></span><ArrowRight size={16} />
          </a>)}
        </div>
      </Section>
    </div>
  </>;
}

function UploadBox({ id, accept, description, onSelect, disabled, multiple }) {
  return <label className={`upload-box ${disabled ? "disabled" : ""}`} htmlFor={id}
    onDragOver={(event) => event.preventDefault()}
    onDrop={(event) => {
      event.preventDefault();
      if (!disabled) onSelect(Array.from(event.dataTransfer.files));
    }}>
    <CloudUpload size={24} />
    <strong>Choose files or drag them here</strong>
    <small>{description}</small>
    <input id={id} type="file" accept={accept} multiple={multiple} disabled={disabled}
      onChange={(event) => {
        onSelect(Array.from(event.target.files));
        event.target.value = "";
      }} />
  </label>;
}

function Assistant({ safety = false, saveObservation, savingBlocked = false }) {
  const [question, setQuestion] = useState("");
  const [files, setFiles] = useState([]);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const types = safety ? documentTypes : assistantTypes;
  const prompts = ["Review visible safety risks", "Summarize a project document", "Draft a progress update"];

  function selectFiles(selection) {
    const next = [...files, ...selection];
    const problem = selection.map((file) => fileError(file, types)).find(Boolean);
    if (problem || next.length > 5 || next.reduce((total, file) => total + file.size, 0) > maxFileSize) {
      setMessage(problem || "Attach up to five files with a combined size of 4 MB.");
      return;
    }
    setFiles(next);
    setMessage("");
  }

  async function submit(event) {
    event.preventDefault();
    if (safety ? !files.length : !question.trim() && !files.length) {
      setMessage(safety ? "Attach a site image or PDF to analyse." : "Enter a question or attach a file.");
      return;
    }
    setBusy(true);
    setMessage("");
    setAnswer("");
    setSaved(false);
    const body = new FormData();
    body.set("question", question.trim());
    body.set("mode", safety ? "safety" : "assistant");
    files.forEach((file) => body.append("files", file));
    try {
      setAnswer((await api("assistant", body)).answer);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <Section title={safety ? "Analyse site evidence" : "Ask your construction assistant"}
    description={safety ? "Review visible hazards in site photos and safety PDFs. A site supervisor should verify the findings." : "Ask a construction question or attach project material for analysis."}>
    {!safety && <div className="prompt-list">{prompts.map((prompt) => <button className="secondary" key={prompt} type="button" disabled={busy} onClick={() => setQuestion(prompt)}>{prompt}</button>)}</div>}
    <form className="stack" onSubmit={submit}>
      <label> {safety ? "What should the review focus on?" : "Your question"}
        <textarea rows="4" value={question} maxLength={4000} disabled={busy} onChange={(event) => setQuestion(event.target.value)}
          placeholder={safety ? "Example: Check the work area for fall and access hazards." : "Example: Summarize the key decisions in this meeting record."} />
      </label>
      <UploadBox id={safety ? "safety-files" : "assistant-files"} accept={safety ? documentAccept : assistantAccept} multiple disabled={busy}
        description={safety ? "JPG, PNG, WebP and PDF · 4 MB total" : "Images, PDFs, MP3, WAV, M4A and MP4 · 4 MB total"} onSelect={selectFiles} />
      {!!files.length && <ul className="attachments">{files.map((file, index) => <li key={index}>
        <FileText size={16} /><span>{file.name}</span><button type="button" className="icon-button" aria-label={`Remove ${file.name}`} disabled={busy}
          onClick={() => { setFiles(files.filter((_, i) => i !== index)); setMessage(""); }}><X size={16} /></button>
      </li>)}</ul>}
      <div><button className="button primary" disabled={busy}><Send size={16} /> {busy ? "Analysing…" : safety ? "Analyse safety" : "Run analysis"}</button></div>
    </form>
    {message && <p className="notice" role="alert">{message}</p>}
    {busy && <p role="status" className="empty">Reviewing your request and attachments…</p>}
    {answer && <div className="response" aria-live="polite">
      <h3><Sparkles size={18} /> AI analysis</h3>
      <div className="answer">{answer}</div>
      {safety && <button type="button" className="secondary" disabled={saved || busy || savingBlocked} onClick={async () => {
        setBusy(true);
        setMessage("");
        try {
          await saveObservation(answer.slice(0, 2000));
          setSaved(true);
        } catch (error) {
          setMessage(error.message);
        } finally {
          setBusy(false);
        }
      }}>{saved ? "Saved to observations" : answer.length > 2000 ? "Save first 2,000 characters" : "Save as observation"}</button>}
    </div>}
  </Section>;
}

function ProjectRow({ project, mutate, busy }) {
  const [progress, setProgress] = useState(project.progress);
  useEffect(() => setProgress(project.progress), [project.progress]);
  return <article className="data-row">
    <span className="tile blue"><Building2 size={20} /></span>
    <div className="row-main"><strong>{project.name}</strong><small>{project.phase} · {project.progress}% complete</small>
      <progress value={project.progress} max="100" aria-label={`${project.name} completion`} />
    </div>
    <form className="row-actions" onSubmit={(event) => {
      event.preventDefault();
      mutate({ kind: "project", id: project.id, progress: Number(progress) }).catch(() => {});
    }}>
      <input type="number" min="0" max="100" required value={progress} aria-label={`${project.name} progress percentage`} onChange={(event) => setProgress(event.target.value)} />
      <button className="secondary" disabled={busy || progress === "" || Number(progress) === project.progress}>Update</button>
    </form>
  </article>;
}

function Projects({ projects, mutate, busy }) {
  return <Section title="Project portfolio" description="Add projects and update their completion percentage.">
    <form className="inline-form" onSubmit={(event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      mutate({ kind: "project", name: data.get("name"), phase: data.get("phase") }).then(() => form.reset()).catch(() => {});
    }}>
      <label>Project name<input name="name" placeholder="e.g. Northbank Exchange" maxLength="120" required /></label>
      <label>Phase<input name="phase" placeholder="e.g. Foundation" maxLength="120" required /></label>
      <button className="button primary" disabled={busy}><Plus size={17} /> Add project</button>
    </form>
    <div className="data-list">{projects.length ? projects.map((project) => <ProjectRow key={project.id} project={project} mutate={mutate} busy={busy} />) : <p className="empty">No projects recorded.</p>}</div>
  </Section>;
}

function Checklist({ items, mutate, busy, safety = false }) {
  const kind = safety ? "observation" : "task";
  return <Section title={safety ? "Safety observations" : "Task register"} description={safety ? "Record findings and mark them reviewed after site verification." : "Add team actions and track completion."}>
    <form className="inline-form" onSubmit={(event) => {
      event.preventDefault();
      const form = event.currentTarget;
      mutate({ kind, title: new FormData(form).get("title") }).then(() => form.reset()).catch(() => {});
    }}>
      <label>{safety ? "Observation" : "Task description"}<input name="title" placeholder={safety ? "e.g. Verify guardrails at the east stairwell" : "e.g. Confirm delivery window"} maxLength={safety ? 2000 : 120} required /></label>
      <button className="button primary" disabled={busy}><Plus size={17} /> Add {kind}</button>
    </form>
    {items.length ? <ul className="checklist">{items.map((item) => <li key={item.id}>
      <label><input type="checkbox" checked={item.done} disabled={busy} onChange={(event) => mutate({ kind, id: item.id, done: event.target.checked }).catch(() => {})} /><span>{item.title}</span></label>
      <span className={`badge ${item.done ? "green" : "amber"}`}>{item.done ? safety ? "Reviewed" : "Complete" : "Open"}</span>
    </li>)}</ul> : <p className="empty">No {safety ? "observations" : "tasks"} recorded.</p>}
  </Section>;
}

function Documents({ documents, mutate, busy }) {
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");
  const [deleting, setDeleting] = useState(null);
  const visible = documents.filter((doc) => doc.name.toLowerCase().includes(filter.toLowerCase()));

  async function upload(files) {
    setMessage("");
    for (const file of files) {
      const problem = fileError(file, documentTypes);
      if (problem) { setMessage(problem); return; }
    }
    try {
      await mutate(files.map((file) => {
        const form = new FormData();
        form.set("file", file);
        return form;
      }));
    } catch {
      // The workspace displays the request error.
    }
  }

  return <Section title="Document library" description="Store and retrieve drawings, reports, and site photographs.">
    <UploadBox id="library-files" accept={documentAccept} description="JPG, PNG, WebP and PDF · 4 MB per file" multiple onSelect={upload} disabled={busy} />
    {message && <p className="notice" role="alert">{message}</p>}
    <label className="search-field">Search documents<input type="search" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Search by filename" /></label>
    <div className="data-list">{visible.length ? visible.map((doc) => <article className="data-row" key={doc.id}>
      <span className="tile blue"><FileText size={20} /></span><div className="row-main">
        <strong>{doc.name}</strong><small>{Math.max(1, Math.round(doc.size / 1024))} KB · {new Date(doc.createdAt).toLocaleDateString()}</small>
      </div>
      <div className="row-actions">
        {deleting === doc.id ? <>
          <button className="secondary" disabled={busy} onClick={() => setDeleting(null)}>Cancel</button>
          <button className="secondary danger" disabled={busy} onClick={() => mutate({ kind: "delete-document", id: doc.id }).then(() => setDeleting(null)).catch(() => {})}>Delete file</button>
        </> : <>
          <a className="icon-button" href={`/api/workspace?document=${doc.id}`} download aria-label={`Download ${doc.name}`}><ArrowDownToLine size={18} /></a>
          <button className="icon-button danger" aria-label={`Delete ${doc.name}`} disabled={busy} onClick={() => setDeleting(doc.id)}><Trash2 size={17} /></button>
        </>}
      </div>
    </article>) : <p className="empty">{filter ? "No matching documents." : "No documents uploaded yet."}</p>}</div>
  </Section>;
}

function Main() {
  const [tab, setTab] = useState(currentTab);
  const [menu, setMenu] = useState(false);
  const [workspace, setWorkspace] = useState(emptyWorkspace);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const title = tabs.find(([id]) => id === tab)[1];

  async function refresh() {
    setLoading(true);
    try {
      setWorkspace(await api("workspace"));
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const navigate = () => { setTab(currentTab()); setMenu(false); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", navigate);
    refresh().catch((problem) => setError(problem.message));
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  async function mutate(input) {
    setBusy(true);
    setError("");
    const actions = Array.isArray(input) ? input : [input];
    let completed = 0;
    try {
      for (const body of actions) {
        await api("workspace", body);
        completed += 1;
      }
      await refresh().catch(() => setError("Changes saved. Retry the connection to refresh the workspace."));
    } catch (problem) {
      if (completed) await refresh().catch(() => {});
      setError(completed ? `${completed} of ${actions.length} files uploaded. ${problem.message}` : problem.message);
      throw problem;
    } finally {
      setBusy(false);
    }
  }

  return <div className="app-shell">
    <aside className={`sidebar ${menu ? "open" : ""}`}>
      <a href="#overview" className="brand" onClick={() => setMenu(false)}>
        <span className="brand-mark"><HardHat size={24} /></span><span><strong>ConstructIQ</strong><small>FIELD OPERATIONS</small></span>
      </a>
      <div className="workspace-label"><Building2 size={18} /><span><strong>Construction HQ</strong><small>Team workspace</small></span></div>
      <nav aria-label="Main navigation"><p>WORKSPACE</p>
        {tabs.map(([id, label, Icon]) => <a key={id} href={`#${id}`} aria-current={tab === id ? "page" : undefined} onClick={() => setMenu(false)}><Icon size={19} />{label}</a>)}
      </nav>
      <div className="sidebar-footer"><span className="avatar">PM</span><span><strong>Project Manager</strong><small>Construction team</small></span></div>
    </aside>
    {menu && <button className="overlay" aria-label="Close navigation" onClick={() => setMenu(false)} />}
    <main>
      <header className="topbar">
        <button className="icon-button menu-toggle" aria-label={menu ? "Close navigation" : "Open navigation"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        <span>Workspace <span className="breadcrumb">/</span> <strong>{title}</strong></span>
        <span className="top-status"><i /> Construction HQ</span>
      </header>
      <div className="page">
        <div className="page-heading"><div><h1>{title}</h1><p>{{ overview: "Your construction workspace at a glance.", assistant: "Multimodal support for construction questions and files.", projects: "Monitor completion across your construction sites.", tasks: "Manage actions across your workspace.", safety: "Review site evidence and track safety observations.", documents: "Keep project files together and accessible." }[tab]}</p></div>
          {tab === "overview" && <a className="secondary header-action" href="#documents"><CloudUpload size={17} /> Upload file</a>}
        </div>
        {error && tab !== "assistant" && <div className="notice" role="alert">{error} <button className="secondary" disabled={loading || busy} onClick={() => {
          setError("");
          refresh().catch((problem) => setError(problem.message));
        }}>Retry connection</button></div>}
        {(loading || busy) && tab !== "assistant" && <span className="sr-only" role="status">{busy ? "Saving workspace changes" : "Loading workspace"}</span>}
        {tab === "overview" && <Overview workspace={workspace} loaded={loaded} />}
        {tab === "assistant" && <Assistant key="assistant" />}
        {tab === "projects" && <Projects projects={workspace.projects} mutate={mutate} busy={busy || loading} />}
        {tab === "tasks" && <Checklist items={workspace.tasks} mutate={mutate} busy={busy || loading} />}
        {tab === "safety" && <div className="stack">
          <Assistant key="safety" safety savingBlocked={busy || loading} saveObservation={(title) => mutate({ kind: "observation", title })} />
          <Checklist safety items={workspace.observations} mutate={mutate} busy={busy || loading} />
        </div>}
        {tab === "documents" && <Documents documents={workspace.documents} mutate={mutate} busy={busy || loading} />}
      </div>
    </main>
  </div>;
}

createRoot(document.getElementById("root")).render(<Main />);
