import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Bot, Building2,
  CalendarDays, CheckCircle2, ChevronRight, ClipboardList, CloudUpload,
  FileImage, FileText, HardHat, LayoutDashboard, Menu, MessageSquare,
  MoreHorizontal, Paperclip, Plus, Search, Send, ShieldCheck, Sparkles,
  Wallet, X, FolderOpen, Clock3, ChartNoAxesCombined, Trash2, Download
} from "lucide-react";
import "./styles.css";

const NAV = [
  { id: "Overview", icon: LayoutDashboard },
  { id: "AI Assistant", icon: Bot },
  { id: "Projects", icon: Building2 },
  { id: "Tasks", icon: ClipboardList },
  { id: "Site Safety", icon: ShieldCheck },
  { id: "Crack Detection", icon: Activity },
  { id: "Cost Estimation", icon: Wallet },
  { id: "Documents", icon: FolderOpen },
];

const initialProjects = [
  { id: 1, name: "Greenfield Residency", location: "Hyderabad, Telangana", status: "On track", progress: 72, budget: "₹4.8 Cr", due: "28 Mar 2027", color: "mint" },
  { id: 2, name: "Metro Commercial Hub", location: "Bengaluru, Karnataka", status: "At risk", progress: 48, budget: "₹8.2 Cr", due: "14 May 2027", color: "blue" },
  { id: 3, name: "Riverside Bridge", location: "Vijayawada, Andhra Pradesh", status: "On track", progress: 86, budget: "₹3.1 Cr", due: "02 Feb 2027", color: "amber" },
];

const initialTasks = [
  { id: 1, title: "Review concrete pour inspection", project: "Greenfield Residency", owner: "Keerthi", priority: "High", status: "In Progress", due: "Today" },
  { id: 2, title: "Update structural drawing set", project: "Metro Commercial Hub", owner: "Kanchana", priority: "Medium", status: "To Do", due: "Tomorrow" },
  { id: 3, title: "Submit weekly progress report", project: "Riverside Bridge", owner: "Hasini", priority: "Low", status: "Completed", due: "Yesterday" },
];

const seedDocs = [
  { id: 1, name: "Structural drawing - Rev 04.pdf", type: "PDF", size: "2.4 MB", date: "Today" },
  { id: 2, name: "Weekly site progress.jpg", type: "Image", size: "1.8 MB", date: "Yesterday" },
  { id: 3, name: "Material schedule.pdf", type: "PDF", size: "860 KB", date: "18 Dec 2026" },
];

function readStore(key, fallback) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
}

function App() {
  const [active, setActive] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projects, setProjects] = useState(() => readStore("cq-projects", initialProjects));
  const [tasks, setTasks] = useState(() => readStore("cq-tasks", initialTasks));
  const [docs, setDocs] = useState(() => readStore("cq-docs", seedDocs));
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([{ role: "assistant", text: "Hello! I’m your ConstructIQ Copilot. Ask me about project planning, construction workflows, document summaries or site safety observations. You can also attach an image or PDF for review." }]);
  const [chatFiles, setChatFiles] = useState([]);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", project: initialProjects[0].name, owner: "Hasini", priority: "Medium", due: "Tomorrow" });
  const [costQty, setCostQty] = useState({ Cement: 120, Steel: 8, Sand: 30, Bricks: 5000 });
  const [contingency, setContingency] = useState(8);
  const uploadRef = useRef(null);
  const chatRef = useRef(null);

  useEffect(() => localStorage.setItem("cq-projects", JSON.stringify(projects)), [projects]);
  useEffect(() => localStorage.setItem("cq-tasks", JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem("cq-docs", JSON.stringify(docs)), [docs]);
  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [messages]);

  const completed = tasks.filter(t => t.status === "Completed").length;
  const overall = Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / Math.max(projects.length, 1));
  const filteredDocs = useMemo(() => docs.filter(d => d.name.toLowerCase().includes(search.toLowerCase())), [docs, search]);

  function handleUpload(fileList) {
    const files = Array.from(fileList || []);
    const valid = files.filter(f => f.type.startsWith("image/") || f.type === "application/pdf");
    if (!valid.length) { setNotice("Please choose an image or PDF file."); return; }
    const added = valid.map((f, i) => ({
      id: Date.now() + i, name: f.name, type: f.type === "application/pdf" ? "PDF" : "Image",
      size: f.size > 1024 * 1024 ? `${(f.size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`,
      date: "Just now", file: f
    }));
    setDocs(prev => [...added, ...prev]);
    setChatFiles(prev => [...prev, ...valid]);
    setNotice(`${valid.length} file(s) added. Files are available in Documents for this browser session.`);
  }

  async function sendMessage(e) {
    e?.preventDefault();
    if (!query.trim() && !chatFiles.length) return;
    const userText = query.trim() || `Please review ${chatFiles.map(f => f.name).join(", ")}.`;
    setMessages(prev => [...prev, { role: "user", text: userText, files: chatFiles.map(f => f.name) }]);
    setQuery("");
    setChatFiles([]);
    setMessages(prev => [...prev, { role: "assistant", text: "I can help structure this review. The live AI service is not connected in this deployment, so this is a demo response—not a verified site inspection. For a real assessment, connect a secure backend model and have a qualified site professional verify findings. For now, check the uploaded material against the approved drawings, method statement and site checklist." }]);
    try {
      const body = new FormData();
      body.append("message", userText);
      // Optional backend hook. The frontend remains usable when the API is not configured.
      const response = await fetch("/api/chat", { method: "POST", body });
      if (response.ok) {
        const data = await response.json();
        if (data.reply) setMessages(prev => [...prev.slice(0, -1), { role: "assistant", text: data.reply }]);
      }
    } catch { /* Demo fallback is intentionally retained. */ }
  }

  function addTask(e) {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    setTasks(prev => [{ ...newTask, id: Date.now(), status: "To Do" }, ...prev]);
    setNewTask({ title: "", project: projects[0]?.name || "", owner: "Hasini", priority: "Medium", due: "Tomorrow" });
    setShowTaskForm(false);
  }

  function updateTask(id, status) { setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t)); }
  function removeDoc(id) { setDocs(prev => prev.filter(d => d.id !== id)); }

  const pageTitle = active === "Overview" ? "Project overview" : active;
  const PageIcon = NAV.find(n => n.id === active)?.icon || LayoutDashboard;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-icon"><Building2 size={21}/></div><div><b>Construct<span>IQ</span></b><small>CONSTRUCTION INTELLIGENCE</small></div><button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list">
        {NAV.map(({ id, icon: Icon }) => <button key={id} className={`nav-item ${active === id ? "active" : ""}`} onClick={() => { setActive(id); setMobileOpen(false); }}><Icon size={18}/><span>{id}</span>{id === "Site Safety" && <i className="nav-count">6</i>}</button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><Sparkles size={17}/></div><b>Need a hand?</b><p>Ask ConstructIQ Copilot for project guidance.</p><button onClick={() => setActive("AI Assistant")}>Open assistant <ChevronRight size={14}/></button></div>
        <div className="user-profile"><div className="avatar">VH</div><div><b>V. Hasini</b><small>Project workspace</small></div><MoreHorizontal size={18}/></div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu/></button>
        <div className="breadcrumb">Workspace <ChevronRight size={14}/> <b>{pageTitle}</b></div>
        <div className="top-actions"><div className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search workspace..." /></div><span className="online-dot"/> <span className="top-status">All systems normal</span><div className="avatar small-avatar">VH</div></div>
      </header>

      <div className="page-wrap">
        <div className="page-heading"><div><div className="eyebrow"><PageIcon size={14}/> CONSTRUCTIQ WORKSPACE</div><h1>{pageTitle}</h1><p>Monitor sites, coordinate teams and make informed project decisions.</p></div><div className="heading-actions"><button className="btn btn-outline" onClick={() => window.print()}><Download size={16}/> Export report</button><button className="btn btn-primary" onClick={() => { setActive("Tasks"); setShowTaskForm(true); }}><Plus size={16}/> New task</button></div></div>

        {notice && <div className="notice-bar"><CheckCircle2 size={16}/>{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}

        {active === "Overview" && <Overview projects={projects} tasks={tasks} overall={overall} completed={completed} setActive={setActive}/>}
        {active === "Projects" && <Projects projects={projects} setProjects={setProjects}/>}
        {active === "Tasks" && <Tasks tasks={tasks} updateTask={updateTask} showForm={showTaskForm} setShowForm={setShowTaskForm} newTask={newTask} setNewTask={setNewTask} addTask={addTask} projects={projects}/>}
        {active === "AI Assistant" && <Assistant messages={messages} query={query} setQuery={setQuery} sendMessage={sendMessage} chatFiles={chatFiles} handleUpload={handleUpload} uploadRef={uploadRef}/>}
        {active === "Site Safety" && <Safety handleUpload={handleUpload}/>}
        {active === "Crack Detection" && <CrackDetection handleUpload={handleUpload}/>}
        {active === "Cost Estimation" && <CostEstimation costQty={costQty} setCostQty={setCostQty} contingency={contingency} setContingency={setContingency}/>}
        {active === "Documents" && <Documents docs={filteredDocs} removeDoc={removeDoc} handleUpload={handleUpload}/>}
        <footer className="footer"><span>© 2026 ConstructIQ · Team InfraMind</span><span>Built for smarter construction management</span></footer>
      </div>
    </main>
  </div>;
}

function Overview({ projects, tasks, overall, completed, setActive }) {
  const stats = [
    { label: "Active projects", value: String(projects.length).padStart(2, "0"), change: "+2 this quarter", icon: Building2, tone: "violet" },
    { label: "Tasks completed", value: `${completed}/${tasks.length}`, change: "Team task progress", icon: ClipboardList, tone: "green" },
    { label: "Overall progress", value: `${overall}%`, change: "Across active projects", icon: ChartNoAxesCombined, tone: "blue" },
    { label: "Safety observations", value: "06", change: "Review recommended", icon: ShieldCheck, tone: "orange" },
  ];
  return <>
    <section className="stats-grid">{stats.map(s => <article className="stat-card" key={s.label}><div className={`stat-icon ${s.tone}`}><s.icon size={19}/></div><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div><div className="stat-foot">{s.change}</div></article>)}</section>
    <section className="dashboard-grid">
      <div className="panel project-panel"><div className="panel-head"><div><h2>Project progress</h2><p>Current status across your sites</p></div><button className="text-button" onClick={() => setActive("Projects")}>View all <ChevronRight size={15}/></button></div>
        <div className="project-list">{projects.map(p => <div className="project-row" key={p.id}><div className={`project-symbol ${p.color}`}><Building2 size={19}/></div><div className="project-main"><div className="project-title"><b>{p.name}</b><span className={`status ${p.status === "At risk" ? "warning" : "success"}`}>{p.status}</span></div><small>{p.location}</small><div className="progress-track"><span style={{width: `${p.progress}%`}}/></div></div><div className="project-percent">{p.progress}%</div></div>)}</div>
      </div>
      <div className="panel"><div className="panel-head"><div><h2>Project health</h2><p>Combined completion snapshot</p></div><span className="icon-muted"><Activity size={18}/></span></div><div className="health-chart"><div className="donut" style={{"--progress": `${overall}%`}}><div><b>{overall}%</b><small>Complete</small></div></div><div className="chart-legend"><span><i className="legend-green"/>Completed work</span><span><i className="legend-gray"/>Remaining work</span></div></div><div className="health-note"><CheckCircle2 size={16}/> Project data is saved in this browser.</div></div>
    </section>
    <section className="dashboard-grid lower-grid">
      <div className="panel"><div className="panel-head"><div><h2>Priority tasks</h2><p>Keep the team moving forward</p></div><button className="text-button" onClick={() => setActive("Tasks")}>Manage tasks <ChevronRight size={15}/></button></div><TaskTable tasks={tasks.slice(0, 4)} compact/></div>
      <div className="panel safety-summary"><div className="panel-head"><div><h2>Safety watch</h2><p>Site review reminders</p></div><AlertTriangle size={19} className="warning-text"/></div><div className="safety-alert"><div className="alert-mark"><AlertTriangle size={18}/></div><div><b>Inspection follow-up</b><p>Review PPE compliance and housekeeping observations.</p></div></div><button className="btn btn-outline full-btn" onClick={() => setActive("Site Safety")}>Open safety monitoring <ChevronRight size={15}/></button><p className="disclaimer">Demo workspace: observations are illustrative, not live safety assessments.</p></div>
    </section>
  </>;
}

function Projects({ projects, setProjects }) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  function add(e) { e.preventDefault(); if (!name.trim()) return; setProjects(p => [...p, { id: Date.now(), name, location: location || "Location not set", status: "On track", progress: 0, budget: "Not set", due: "Not set", color: "blue" }]); setName(""); setLocation(""); }
  return <><div className="section-intro"><div><h2>Project portfolio</h2><p>Track project milestones, locations and delivery progress.</p></div></div><form className="inline-create" onSubmit={add}><input value={name} onChange={e => setName(e.target.value)} placeholder="New project name" required/><input value={location} onChange={e => setLocation(e.target.value)} placeholder="Project location"/><button className="btn btn-primary"><Plus size={16}/> Add project</button></form><div className="project-cards">{projects.map(p => <article className="panel project-card" key={p.id}><div className="project-card-top"><div className={`project-symbol ${p.color}`}><Building2 size={20}/></div><span className={`status ${p.status === "At risk" ? "warning" : "success"}`}>{p.status}</span></div><h3>{p.name}</h3><p className="muted"><Building2 size={14}/> {p.location}</p><div className="project-card-progress"><div><span>Completion</span><b>{p.progress}%</b></div><div className="progress-track"><span style={{width: `${p.progress}%`}}/></div></div><div className="project-meta"><span><Wallet size={14}/>{p.budget}</span><span><CalendarDays size={14}/>{p.due}</span></div><label className="range-label">Update progress <input type="range" min="0" max="100" value={p.progress} onChange={e => setProjects(prev => prev.map(x => x.id === p.id ? {...x, progress: Number(e.target.value)} : x))}/></label></article>)}</div></>;
}

function TaskTable({ tasks, updateTask, compact = false }) {
  return <div className="table-wrap"><table><thead><tr><th>Task</th><th>Owner</th><th>Priority</th><th>Status</th></tr></thead><tbody>{tasks.map(t => <tr key={t.id}><td><b>{t.title}</b><small className="table-sub">{t.project}</small></td><td>{t.owner}</td><td><span className={`priority ${t.priority.toLowerCase()}`}>{t.priority}</span></td><td>{updateTask ? <select value={t.status} onChange={e => updateTask(t.id, e.target.value)}><option>To Do</option><option>In Progress</option><option>Completed</option></select> : <span className="status success">{t.status}</span>}</td></tr>)}</tbody></table>{!tasks.length && <div className="empty-state">No tasks yet. Add your first task to get started.</div>}</div>;
}

function Tasks({ tasks, updateTask, showForm, setShowForm, newTask, setNewTask, addTask, projects }) {
  const [filter, setFilter] = useState("All");
  const shown = tasks.filter(t => filter === "All" || t.status === filter);
  return <><div className="section-intro"><div><h2>Team task board</h2><p>Assign work, set priorities and update delivery status.</p></div><button className="btn btn-primary" onClick={() => setShowForm(v => !v)}><Plus size={16}/> Add task</button></div>
    {showForm && <form className="task-form panel" onSubmit={addTask}><input placeholder="Task description" value={newTask.title} onChange={e => setNewTask({...newTask, title:e.target.value})} required/><select value={newTask.project} onChange={e => setNewTask({...newTask, project:e.target.value})}>{projects.map(p => <option key={p.id}>{p.name}</option>)}</select><select value={newTask.owner} onChange={e => setNewTask({...newTask, owner:e.target.value})}>{["Hasini","Keerthi","Kanchana","Moditha","Medha","Manju Bhargavi"].map(x => <option key={x}>{x}</option>)}</select><select value={newTask.priority} onChange={e => setNewTask({...newTask, priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select><button className="btn btn-primary">Save task</button></form>}
    <div className="panel"><div className="filter-row">{["All","To Do","In Progress","Completed"].map(f => <button key={f} className={`filter-chip ${filter === f ? "selected" : ""}`} onClick={() => setFilter(f)}>{f}</button>)}<span className="filter-count">{shown.length} tasks</span></div><TaskTable tasks={shown} updateTask={updateTask}/></div>
  </>;
}

function Assistant({ messages, query, setQuery, sendMessage, chatFiles, handleUpload, uploadRef }) {
  return <div className="assistant-layout"><section className="panel chat-panel"><div className="chat-header"><div className="assistant-avatar"><Bot size={21}/></div><div><h2>ConstructIQ Copilot</h2><p><span className="online-dot"/> Demo assistant · Backend not connected</p></div><span className="demo-badge">DEMO MODE</span></div><div className="chat-messages" ref={null}>{messages.map((m,i) => <div className={`message ${m.role}`} key={i}><div className="message-avatar">{m.role === "assistant" ? <Sparkles size={15}/> : "VH"}</div><div className="message-bubble"><b>{m.role === "assistant" ? "ConstructIQ Copilot" : "You"}</b><p>{m.text}</p>{m.files?.map(f => <small className="attached-name" key={f}><Paperclip size={12}/>{f}</small>)}</div></div>)}</div><form className="chat-composer" onSubmit={sendMessage}><div className="composer-tools"><button type="button" className="icon-button" onClick={() => uploadRef.current?.click()} title="Attach image or PDF"><Paperclip size={18}/></button><span>Attach an image or PDF</span><input ref={uploadRef} type="file" accept="image/*,.pdf" multiple hidden onChange={e => handleUpload(e.target.files)}/></div>{chatFiles.length > 0 && <div className="attached-files">{chatFiles.map(f => <span key={f.name}>{f.name}</span>)}</div>}<div className="composer-input"><textarea value={query} onChange={e => setQuery(e.target.value)} placeholder="Ask about construction planning, site observations, materials..." rows="2"/><button className="send-button" type="submit" aria-label="Send message"><Send size={17}/></button></div><small>AI responses are informational. Verify construction and safety decisions with qualified professionals.</small></form></section><aside className="panel prompt-panel"><h3><Sparkles size={17}/> Suggested prompts</h3>{["Create a weekly site progress report","What should a daily safety checklist include?","Help me plan a concrete pour sequence","Summarise the key sections of a site report"].map(p => <button key={p} onClick={() => setQuery(p)}>{p}<ChevronRight size={15}/></button>)}<div className="prompt-note"><ShieldCheck size={18}/><p><b>Responsible AI</b><br/>Image and document uploads are stored locally in this demo. No live computer-vision analysis is performed.</p></div></aside></div>;
}

function UploadPanel({ handleUpload, title, description }) {
  const input = useRef(null);
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  function choose(files) { const f = files?.[0]; if (!f) return; handleUpload([f]); setFileName(f.name); if (f.type.startsWith("image/")) setPreview(URL.createObjectURL(f)); else setPreview(""); }
  return <div className="upload-panel"><input ref={input} type="file" accept="image/*,.pdf" hidden onChange={e => choose(e.target.files)}/><div className="upload-drop" onDragOver={e => e.preventDefault()} onDrop={e => {e.preventDefault(); choose(e.dataTransfer.files);}}><div className="upload-cloud"><CloudUpload size={25}/></div><h3>{title}</h3><p>{description}</p><button className="btn btn-outline" onClick={() => input.current?.click()}><Plus size={15}/> Choose file</button><small>JPG, PNG, WEBP or PDF</small></div>{fileName && <div className="upload-result">{preview && <img src={preview} alt="Uploaded site preview"/>}<div><b>{fileName}</b><small>Added to your document library</small></div><CheckCircle2 size={18}/></div>}</div>;
}

function Safety({ handleUpload }) {
  return <><div className="section-intro"><div><h2>Site safety monitoring</h2><p>Collect site photos and organise safety review observations.</p></div><span className="demo-badge">SIMULATED MODULE</span></div><div className="dashboard-grid"><div className="panel"><div className="panel-head"><div><h2>Site image review</h2><p>Upload a site photo for a documented review workflow.</p></div><ShieldCheck size={20}/></div><UploadPanel handleUpload={handleUpload} title="Upload a site image" description="Drag and drop a site photo here, or browse files."/></div><div className="panel"><h2>Safety checklist</h2><p className="muted">Use this checklist during an authorised site inspection.</p>{["PPE availability and correct use","Access routes and housekeeping","Edge protection and fall prevention","Electrical and equipment checks","Emergency access and signage"].map((x,i) => <label className="check-row" key={x}><input type="checkbox"/><span>{x}</span></label>)}<div className="warning-box"><AlertTriangle size={17}/><p>This module does not detect hazards automatically. A competent safety professional must inspect the site and confirm findings.</p></div></div></div></>;
}

function CrackDetection({ handleUpload }) {
  const [surface, setSurface] = useState("Concrete wall");
  return <><div className="section-intro"><div><h2>Surface condition review</h2><p>Organise images for a qualified structural assessment.</p></div><span className="demo-badge">DEMO WORKFLOW</span></div><div className="dashboard-grid"><div className="panel"><h2>Upload surface image</h2><p className="muted">Add a clear image and record the surface type.</p><UploadPanel handleUpload={handleUpload} title="Upload wall or structural image" description="Supported formats: JPG, PNG, WEBP or PDF."/><label className="form-label">Surface type<select value={surface} onChange={e => setSurface(e.target.value)}><option>Concrete wall</option><option>Brick masonry</option><option>Column / beam</option><option>Ceiling / slab</option></select></label></div><div className="panel"><h2>Assessment notes</h2><div className="empty-illustration"><Activity size={28}/></div><h3>Awaiting professional review</h3><p className="muted">No automated crack detection model is connected. Record observations and request assessment by a licensed structural engineer.</p><div className="warning-box"><AlertTriangle size={17}/><p>Do not use this demo to determine structural safety, crack severity or building occupancy.</p></div><p className="muted tiny">Selected surface: {surface}</p></div></div></>;
}

function CostEstimation({ costQty, setCostQty, contingency, setContingency }) {
  const rates = { Cement: 390, Steel: 62000, Sand: 1800, Bricks: 9 };
  const units = { Cement: "bags", Steel: "tonnes", Sand: "m³", Bricks: "pieces" };
  const subtotal = Object.keys(rates).reduce((s,k) => s + rates[k] * (Number(costQty[k]) || 0), 0);
  const total = subtotal * (1 + contingency / 100);
  const money = n => n.toLocaleString("en-IN", { style:"currency", currency:"INR", maximumFractionDigits:0 });
  return <><div className="section-intro"><div><h2>Material cost estimator</h2><p>Adjust quantities to estimate an illustrative material budget.</p></div><span className="demo-badge">INDICATIVE RATES</span></div><div className="dashboard-grid"><div className="panel"><h2>Material quantities</h2><div className="cost-table">{Object.keys(rates).map(k => <div className="cost-row" key={k}><div><b>{k}</b><small>{money(rates[k])} / {units[k]}</small></div><input type="number" min="0" value={costQty[k]} onChange={e => setCostQty({...costQty, [k]:e.target.value})}/><b>{money(rates[k] * (Number(costQty[k]) || 0))}</b></div>)}</div><label className="range-label">Contingency: {contingency}%<input type="range" min="0" max="25" value={contingency} onChange={e => setContingency(Number(e.target.value))}/></label></div><div className="panel cost-total"><h2>Estimated budget</h2><div className="cost-total-row"><span>Material subtotal</span><b>{money(subtotal)}</b></div><div className="cost-total-row"><span>Contingency ({contingency}%)</span><b>{money(subtotal * contingency / 100)}</b></div><div className="cost-grand"><span>Grand total</span><b>{money(total)}</b></div><p className="disclaimer">Illustrative values only. Confirm current local supplier quotations, taxes, transport and wastage before procurement.</p></div></div></>;
}

function Documents({ docs, removeDoc, handleUpload }) {
  return <><div className="section-intro"><div><h2>Document library</h2><p>Keep project drawings, site photos and reports in one place.</p></div><label className="btn btn-primary upload-action"><Plus size={16}/> Upload files<input type="file" accept="image/*,.pdf" multiple hidden onChange={e => handleUpload(e.target.files)}/></label></div><div className="panel"><div className="document-toolbar"><div><b>{docs.length} files</b><small>Saved in this browser's local storage metadata</small></div><span className="subtle-tag">Images & PDFs</span></div><div className="document-list">{docs.map(d => <div className="document-row" key={d.id}><div className={`file-icon ${d.type === "PDF" ? "pdf" : "image"}`}>{d.type === "PDF" ? <FileText size={20}/> : <FileImage size={20}/>}</div><div className="document-name"><b>{d.name}</b><small>{d.type} · {d.size} · {d.date}</small></div><button className="icon-button danger" onClick={() => removeDoc(d.id)} title="Remove from list"><Trash2 size={17}/></button></div>)}</div>{!docs.length && <div className="empty-state">No documents yet. Upload an image or PDF to begin.</div>}</div></>;
}

createRoot(document.getElementById("root")).render(<App/>);
