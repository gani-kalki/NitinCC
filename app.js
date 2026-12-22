/* MBU Cloud Computing Portal - vanilla JS, hash routing, IndexedDB storage */
(() => {
  'use strict';

  const STUDENT = {
    name: 'Nithin',
    university: 'Mohan Babu University',
    branch: 'Cloud Computing',
    year: '3rd Year',
    section: '2',
    rollNumber: '24102A030077',
    faculty: 'S. Bosubabu',
    designation: 'Asst. Professor',
  };

  const MODULES = [
    { id: 'module-01', num: '01', title: 'Module 01', subtitle: 'Cloud Computing Fundamentals', description: 'Introduction to cloud computing concepts, service models (IaaS, PaaS, SaaS), deployment models, and core cloud characteristics.' },
    { id: 'module-02', num: '02', title: 'Module 02', subtitle: 'Virtualization & Infrastructure', description: 'Virtual machines, hypervisors, containers, resource pooling, and the infrastructure layer that powers cloud services.' },
    { id: 'module-03', num: '03', title: 'Module 03', subtitle: 'Cloud Platforms & Services', description: 'Working with major cloud platforms, compute, storage, networking services, and cloud management tools.' },
    { id: 'module-04', num: '04', title: 'Module 04', subtitle: 'Cloud Security & Governance', description: 'Identity and access management, data protection, compliance, shared responsibility model, and cloud security best practices.' },
    { id: 'module-05', num: '05', title: 'Module 05', subtitle: 'Cloud Applications & DevOps', description: 'Cloud-native application design, DevOps practices, CI/CD, monitoring, scalability, and real-world cloud deployment.' },
  ];

  const SKILLS = [
    { name: 'Java', icon: 'java', description: 'Object-oriented programming for building reliable applications, backend services, and strong computer-science fundamentals.', url: 'https://dev.java/learn/' },
    { name: 'Flask', icon: 'flask', description: 'A lightweight Python web framework for building APIs and web apps quickly with clean, readable code.', url: 'https://flask.palletsprojects.com/' },
    { name: 'AWS', icon: 'aws', description: 'Cloud services for compute, storage, networking, and deployment — the foundation for modern scalable systems.', url: 'https://aws.amazon.com/what-is-aws/' },
    { name: 'Machine Learning', icon: 'ml', description: 'Building systems that learn from data to make predictions and decisions, from fundamentals to real-world models.', url: 'https://developers.google.com/machine-learning/crash-course' },
  ];

  const DEFAULT_CAREER = [
    {
      id: 'ml-engineer',
      role: 'Machine Learning Engineer',
      shortDescription: 'Designs, builds, and deploys machine learning systems that solve real problems using data.',
      description: 'A Machine Learning Engineer turns data and models into working products. The role combines programming, math, and ML knowledge to build pipelines, train models, evaluate performance, and deploy reliable systems.',
      skills: ['Python', 'Machine Learning', 'Deep Learning basics', 'Data preprocessing', 'Model evaluation', 'APIs & deployment', 'Cloud (AWS)', 'SQL'],
      roadmap: ['Strengthen Python, math, and statistics fundamentals', 'Learn data handling with NumPy, Pandas, and visualization', 'Study core ML algorithms and model evaluation', 'Build end-to-end ML projects and deploy them', 'Learn MLOps basics: versioning, monitoring, CI/CD'],
    },
    {
      id: 'data-analyst',
      role: 'Data Analyst',
      shortDescription: 'Collects, cleans, and interprets data to help teams make informed decisions.',
      description: 'A Data Analyst works with data to find patterns, answer questions, and communicate insights. The role focuses on data cleaning, analysis, dashboards, and clear reporting for business or technical decisions.',
      skills: ['SQL', 'Excel / Sheets', 'Python', 'Data visualization', 'Statistics', 'Data cleaning', 'Communication', 'Dashboarding'],
      roadmap: ['Learn spreadsheets and SQL for data querying', 'Practice data cleaning and exploratory analysis', 'Build visualization and dashboard skills', 'Learn basic statistics for sound conclusions', 'Create portfolio projects with real datasets'],
    },
  ];

  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const esc = (s='') => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const escapeAttr = esc;
  const uid = (p='id') => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`;
  const fmtDate = (iso) => { if(!iso) return ''; const d=new Date(iso); return isNaN(d)?'':d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}); };
  const fmtBytes = (n) => { if(!n && n!==0) return ''; const u=['B','KB','MB','GB']; let i=0,v=n; while(v>=1024&&i<u.length-1){v/=1024;i++;} return `${v>=10||i===0?v.toFixed(0):v.toFixed(1)} ${u[i]}`; };
  const isPdfFile = (file) => !!file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name||''));
  const isImageFile = (file) => !!file && ((file.type||'').startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(file.name||''));
  const clampText = (s='', n=140) => { s=String(s||'').trim(); return s.length>n ? s.slice(0,n-1)+'…' : s; };
  const safeUrl = (v='') => { try { const u=new URL(String(v).trim()); return (u.protocol==='http:'||u.protocol==='https:') ? u.href : ''; } catch { return ''; } };
  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(new Error('Failed to read file'));
      r.readAsDataURL(file);
    });
  }

  function compressImage(file, maxDimension = 1600, quality = 0.86) {
    return new Promise((resolve, reject) => {
      if (!isImageFile(file)) { reject(new Error('Please select a valid image file.')); return; }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read the selected image.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('The selected file is not a readable image.'));
        img.onload = () => {
          try {
            const w0 = img.naturalWidth || img.width;
            const h0 = img.naturalHeight || img.height;
            if (!w0 || !h0) throw new Error('The image could not be processed.');
            const scale = Math.min(1, maxDimension / Math.max(w0, h0));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(w0 * scale));
            canvas.height = Math.max(1, Math.round(h0 * scale));
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const webp = canvas.toDataURL('image/webp', quality);
            resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality));
          } catch (err) { reject(err); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function bindImagePreview(inputId, previewId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    if (!input || !preview) return;
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      if (!file || !isImageFile(file)) return;
      const url = URL.createObjectURL(file);
      preview.innerHTML = `<img src="${url}" alt="Selected image preview">`;
      preview.classList.add('has-image');
      const img = preview.querySelector('img');
      if (img) img.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
    });
  }

  function showToast(message, type='info') {
    const wrap = $('#toastContainer');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = message;
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(10px)'; setTimeout(() => t.remove(), 250); }, 2600);
  }
  const toast = showToast;
  // IndexedDB
  const DB = (() => {
    const DB_NAME = 'mbu_cc_portal_db';
    const DB_VER = 1;
    let dbp = null;

    function open() {
      if (dbp) return dbp;
      dbp = new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VER);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
          if (!db.objectStoreNames.contains('modulePdfs')) db.createObjectStore('modulePdfs', { keyPath: 'moduleId' });
          if (!db.objectStoreNames.contains('notes')) {
            const s = db.createObjectStore('notes', { keyPath: 'id' });
            s.createIndex('moduleId', 'moduleId', { unique: false });
          }
          if (!db.objectStoreNames.contains('experiments')) db.createObjectStore('experiments', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('hackathons')) db.createObjectStore('hackathons', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
      });
      return dbp;
    }
    async function tx(store, mode, fn) {
      const db = await open();
      return new Promise((resolve, reject) => {
        const t = db.transaction(store, mode);
        const s = t.objectStore(store);
        let out;
        Promise.resolve().then(() => { out = fn(s, t); }).catch(reject);
        t.oncomplete = () => resolve(out);
        t.onerror = () => reject(t.error || new Error('Transaction failed'));
        t.onabort = () => reject(t.error || new Error('Transaction aborted'));
      });
    }
    function reqToPromise(req) { return new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); }); }
    async function get(store, key) { return tx(store, 'readonly', (s) => reqToPromise(s.get(key))); }
    async function getAll(store) { return tx(store, 'readonly', (s) => reqToPromise(s.getAll())); }
    async function getAllByIndex(store, indexName, value) {
      return tx(store, 'readonly', (s) => {
        const idx = s.index(indexName);
        return reqToPromise(idx.getAll(value));
      });
    }
    async function put(store, value) { return tx(store, 'readwrite', (s) => { s.put(value); }); }
    async function del(store, key) { return tx(store, 'readwrite', (s) => { s.delete(key); }); }
    async function setSetting(key, value) { return put('settings', { key, value }); }
    async function getSetting(key, fallback=null) { const r = await get('settings', key); return r ? r.value : fallback; }
    return { open, get, getAll, getAllByIndex, put, del, setSetting, getSetting };
  })();

  function isQuotaError(err) {
    return !!err && (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED' || /quota|storage.*full/i.test(err.message || ''));
  }
  function storageFailureMessage(err, label = 'data') {
    if (isQuotaError(err)) return `Browser storage is full. Could not save the ${label}. Delete some old PDFs or images, then try again.`;
    return `Could not save the ${label}. ${err && err.message ? err.message : 'Please try again.'}`;
  }
  async function safePut(store, value, label='data') {
    try { await DB.put(store, value); return true; }
    catch (err) { console.error(`Failed to save ${label}:`, err); toast(storageFailureMessage(err, label), 'error'); return false; }
  }
  async function safeDelete(store, key, label='data') {
    try { await DB.del(store, key); return true; }
    catch (err) { console.error(`Failed to delete ${label}:`, err); toast(`Could not delete the ${label}. Please try again.`, 'error'); return false; }
  }
  async function safeSetSetting(key, value, label='data') {
    try { await DB.setSetting(key, value); return true; }
    catch (err) { console.error(`Failed to save ${label}:`, err); toast(storageFailureMessage(err, label), 'error'); return false; }
  }
  // State
  const state = {
    route: 'home',
    moduleId: null,
    pendingExperimentId: null,
    experiments: [],
    hackathons: [],
    projects: [],
    profile: { photoDataUrl: null, resumeDataUrl: null, resumeName: null, email: '', github: '', linkedin: '', portfolio: '' },
    career: structuredClone(DEFAULT_CAREER),
    searchQuery: '',
    theme: localStorage.getItem('mbu_theme') || 'dark',
  };

  async function loadState() {
    const [experiments, hackathons, projects, profile, career] = await Promise.all([
      DB.getAll('experiments').catch(() => []),
      DB.getAll('hackathons').catch(() => []),
      DB.getAll('projects').catch(() => []),
      DB.getSetting('profile', null).catch(() => null),
      DB.getSetting('career', null).catch(() => null),
    ]);
    state.experiments = Array.isArray(experiments) ? experiments : [];
    state.hackathons = Array.isArray(hackathons) ? hackathons : [];
    state.projects = Array.isArray(projects) ? projects : [];
    if (profile && typeof profile === 'object') state.profile = { ...state.profile, ...profile };
    if (Array.isArray(career) && career.length) {
      state.career = DEFAULT_CAREER.map(def => {
        const saved = career.find(c => c.id === def.id);
        return saved ? { ...def, ...saved, id: def.id } : def;
      });
    }
  }
  async function persistProfile() { return safeSetSetting('profile', state.profile, 'profile'); }
  async function persistCareer() { return safeSetSetting('career', state.career, 'career information'); }

  // Router
  const ROUTES = ['home','cloud-computing','subjects','hackathon','projects','skills','career','profile'];
  function parseHash() {
    const raw = (location.hash || '#home').replace(/^#/, '');
    const parts = raw.split('/').filter(Boolean);
    const route = parts[0] || 'home';
    if (route === 'cloud-computing') {
      const moduleId = parts[1] || null;
      if (moduleId && !MODULES.find(m => m.id === moduleId)) return { route: 'not-found', moduleId: null };
      return { route: 'cloud-computing', moduleId };
    }
    if (ROUTES.includes(route)) return { route, moduleId: null };
    return { route: 'not-found', moduleId: null };
  }
  function navigateTo(hash) { location.hash = hash.startsWith('#') ? hash : '#' + hash; }

  function render() {
    const app = $('#app');
    const { route } = state;
    let html = '';
    if (route === 'home') html = renderHome();
    else if (route === 'cloud-computing') html = state.moduleId ? renderModuleDetail(state.moduleId) : renderCloudComputing();
    else if (route === 'subjects') html = renderSubjects();
    else if (route === 'hackathon') html = renderHackathons();
    else if (route === 'projects') html = renderProjects();
    else if (route === 'skills') html = renderSkills();
    else if (route === 'career') html = renderCareer();
    else if (route === 'profile') html = renderProfile();
    else html = renderNotFound();
    app.innerHTML = `<div class="page-enter">${html}</div>`;
    app.dataset.page = route;
    document.body.dataset.page = route;
    bindPageEvents(route);
  }
  // Home
  function renderHome() {
    const photo = state.profile.photoDataUrl || 'assets/profile.jpg';
    const expCount = state.experiments.length;
    return `
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <p class="hero-kicker"><span class="dot"></span>Mohan Babu University</p>
            <h1 class="hero-title">Cloud Computing<span class="line-accent">Learning Portal.</span></h1>
            <p class="hero-sub">Department of CSE <span>|</span> 2024 – 2028</p>
          </div>
          <div class="search-wrap">
            <div class="search-bar" role="search">
              <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" id="globalSearch" placeholder="Search modules, notes, experiments..." aria-label="Search portal" value="${esc(state.searchQuery)}">
            </div>
          </div>
        </div>

        <div class="container">
          <div class="id-banner-wrap">
            <div class="id-card" id="studentIdCard">
              <div class="id-card-top">
                <img src="assets/mbu-logo.svg" alt="MBU Logo" class="id-uni-logo" width="173" height="100">
                <div class="id-uni-block">
                  <p class="id-uni-name">MOHAN BABU UNIVERSITY</p>
                  <p class="id-uni-sub">Sree Sainath Nagar, Tirupati – 517 102, A.P.</p>
                  <p class="id-uni-tag">UGC – AUTONOMOUS | NAAC A+ | NBA ACCREDITED | NIRF 201–300 | QS ASIA 821–840</p>
                </div>
                <div class="id-card-contact">
                  <span>admissions@mbu.asia</span><span>+91-9469469469</span><span>www.mbu.asia</span>
                </div>
              </div>
              <div class="id-card-body">
                <div class="id-photo-col">
                  <button class="id-photo-frame" id="homePhotoBtn" type="button" aria-label="Open student profile" title="Open student profile">
                    <img src="${escapeAttr(photo)}" alt="Student photograph" id="homeProfilePhoto" onerror="this.onerror=null;this.src='assets/profile-placeholder.svg'">
                    <span class="id-photo-overlay"><span>View Profile</span></span>
                  </button>
                  <p class="id-photo-hint">Click photo to view profile</p>
                  <button class="btn btn-ghost btn-sm" id="homeChangePhotoBtn" type="button" style="margin-top:8px;padding-left:0;">Change photo</button>
                  <input type="file" id="homePhotoInput" accept="image/*" style="display:none">
                </div>
                <div class="id-info-col">
                  <div class="id-field"><span class="id-field-label"><em>Name</em></span><span class="id-field-value name-val">: ${esc(STUDENT.name)}</span></div>
                  <div class="id-field"><span class="id-field-label">Roll No</span><span class="id-field-value">: ${esc(STUDENT.rollNumber)}</span></div>
                  <div class="id-field"><span class="id-field-label">Course</span><span class="id-field-value">: B.Tech - ${esc(STUDENT.branch)}</span></div>
                  <div class="id-field"><span class="id-field-label">Year / Section</span><span class="id-field-value">: ${esc(STUDENT.year)} / Section ${esc(STUDENT.section)}</span></div>
                  <div class="id-field"><span class="id-field-label">Faculty</span><span class="id-field-value">: ${esc(STUDENT.faculty)}</span></div>
                </div>
              </div>
              <div class="id-card-footer">
                <div class="id-footer-address">Sree Sainath Nagar, Tirupati - 517102, A.P.<br>www.mbu.asia | helpdesk@mbu.asia</div>
                <div class="id-footer-center">
                  <span class="id-signature">Nithin</span>
                  <span class="id-signature-label">Signature</span>
                </div>
                <div class="id-footer-dates"><span>Issue: 2024</span><span>Valid: 2028</span></div>
              </div>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-card"><p class="stat-label">Modules</p><p class="stat-value">${MODULES.length}</p><p class="stat-note">Cloud Computing modules</p></div>
            <div class="stat-card"><p class="stat-label">Experiments</p><p class="stat-value" id="homeExpCount">${expCount}</p><p class="stat-note">Lab experiments recorded</p></div>
            <div class="stat-card"><p class="stat-label">Notes</p><p class="stat-value" id="homeNotesCount">—</p><p class="stat-note">Class notes saved</p></div>
          </div>

          <div id="searchResults" class="search-results"></div>
        </div>
      </section>`;
  }
  // Cloud Computing list
  function renderCloudComputing() {
    return `
      <section class="section">
        <div class="container">
          <div class="section-head-row">
            <div class="section-head">
              <span class="eyebrow">Core Subject</span>
              <h1 class="section-title">Cloud Computing</h1>
              <p class="section-lead">Explore five structured modules, upload official PDFs, maintain separate class notes per module, and manage lab experiments — all in one place.</p>
            </div>
            <div class="section-head-aside">
              <span class="page-chip">5 Modules</span>
              <button class="btn btn-outline btn-sm" id="btnJumpExperiments" type="button">View Experiments</button>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h2 class="panel-title">Module Directory</h2>
              <span class="badge" style="color:var(--text-muted);">5 Modules</span>
            </div>
            <div class="panel-body" style="padding-top:8px;padding-bottom:8px;">
              <div class="module-list">
                ${MODULES.map(m => `
                  <a class="module-row" href="#cloud-computing/${m.id}" data-module="${m.id}">
                    <div class="module-num">${esc(m.title)}</div>
                    <div class="module-main">
                      <p class="module-name">${esc(m.subtitle)}</p>
                      <p class="module-desc">${esc(m.description)}</p>
                    </div>
                    <div class="module-meta">
                      <span class="badge" id="badge-${m.id}">PDF: checking...</span>
                      <span class="module-notes-count" id="notes-count-${m.id}">Notes: …</span>
                    </div>
                    <div class="module-arrow"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></div>
                  </a>
                `).join('')}
              </div>
            </div>
          </div>

          <div style="height:32px"></div>
          <div id="experimentsSection">${renderExperimentsSection()}</div>
        </div>
      </section>`;
  }

  async function hydrateModuleBadges() {
    await Promise.all(MODULES.map(async (m) => {
      const pdfEl = document.getElementById(`badge-${m.id}`);
      const notesEl = document.getElementById(`notes-count-${m.id}`);
      if (pdfEl) {
        const rec = await DB.get('modulePdfs', m.id).catch(() => null);
        if (rec && rec.blob) { pdfEl.textContent = 'PDF added'; pdfEl.classList.add('has-pdf'); }
        else { pdfEl.textContent = 'No PDF'; pdfEl.classList.remove('has-pdf'); }
      }
      if (notesEl) {
        const notes = await DB.getAllByIndex('notes', 'moduleId', m.id).catch(() => []);
        notesEl.textContent = `${notes.length} note${notes.length === 1 ? '' : 's'}`;
        notesEl.classList.toggle('has-notes', notes.length > 0);
      }
    }));
  }
  // Module detail
  function renderModuleDetail(moduleId) {
    const m = MODULES.find(x => x.id === moduleId);
    if (!m) return renderNotFound();
    return `
      <section class="section">
        <div class="container">
          <div class="breadcrumb">
            <a href="#home">Home</a><span class="sep">/</span>
            <a href="#cloud-computing">Cloud Computing</a><span class="sep">/</span>
            <span class="current">${esc(m.title)}</span>
          </div>

          <div class="module-top">
            <div>
              <p class="module-kicker">${esc(m.title)}</p>
              <h1 class="module-detail-title">${esc(m.subtitle)}</h1>
              <p class="module-detail-desc">${esc(m.description)}</p>
            </div>
            <a href="#cloud-computing" class="btn btn-outline btn-sm">← Back to Modules</a>
          </div>

          <div class="module-layout">
            <div class="panel">
              <div class="panel-header">
                <div>
                  <h2 class="panel-title">Module PDF</h2>
                  <p class="muted" style="font-size:13px;margin-top:4px;">Upload the official PDF for this module.</p>
                </div>
                <span class="badge" id="modulePdfBadge">No PDF</span>
              </div>
              <div class="panel-body">
                <div class="pdf-slot" id="modulePdfSlot"><div class="pdf-slot-empty">Loading...</div></div>
                <div class="pdf-actions">
                  <button class="btn btn-primary btn-sm" id="btnUploadModulePdf" type="button">Add / Replace PDF</button>
                  <button class="btn btn-outline btn-sm" id="btnOpenModulePdf" type="button">Open PDF</button>
                  <button class="btn btn-ghost btn-sm" id="btnDownloadModulePdf" type="button">Download</button>
                  <button class="btn btn-danger btn-sm" id="btnDeleteModulePdf" type="button">Delete PDF</button>
                </div>
                <input type="file" id="modulePdfInput" accept="application/pdf,.pdf" style="display:none">
                <p class="muted" style="font-size:12px;margin-top:14px;line-height:1.7;">Accepted: PDF files. Stored locally in your browser (IndexedDB) so it remains available after refresh.</p>
              </div>
            </div>

            <div class="panel">
              <div class="panel-header">
                <div>
                  <h2 class="panel-title">Class Notes</h2>
                  <p class="muted" style="font-size:13px;margin-top:4px;">Separate notes for ${esc(m.title)} only.</p>
                </div>
                <button class="btn btn-primary btn-sm" id="btnAddNote" type="button">+ Add Note</button>
              </div>
              <div class="panel-body">
                <div id="notesList" class="notes-list"><div class="empty-state"><p>Loading notes...</p></div></div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  async function hydrateModuleDetail(moduleId) {
    await renderModulePdfSlot(moduleId);
    await renderNotesList(moduleId);
  }

  async function renderModulePdfSlot(moduleId) {
    const slot = $('#modulePdfSlot');
    const badge = $('#modulePdfBadge');
    if (!slot) return;
    const rec = await DB.get('modulePdfs', moduleId).catch(() => null);
    if (!rec || !rec.blob) {
      slot.innerHTML = `
        <div class="pdf-slot-empty">
          <div class="empty-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
          <p><strong style="color:var(--text);display:block;margin-bottom:6px;">No PDF added yet</strong>Upload your module PDF to get started.</p>
        </div>`;
      if (badge) { badge.textContent = 'No PDF'; badge.classList.remove('has-pdf'); }
      return;
    }
    if (badge) { badge.textContent = 'PDF Added'; badge.classList.add('has-pdf'); }
    slot.innerHTML = `
      <div class="pdf-file-row">
        <div class="pdf-file-info">
          <div class="pdf-file-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
          <div>
            <p class="pdf-file-name">${esc(rec.fileName || 'Module PDF')}</p>
            <p class="pdf-file-meta">${esc(fmtBytes(rec.size))} ${rec.updatedAt ? '· Updated ' + esc(fmtDate(rec.updatedAt)) : ''}</p>
          </div>
        </div>
        <span class="badge has-pdf" style="align-self:flex-start;">PDF Ready</span>
      </div>`;
  }
  async function renderNotesList(moduleId) {
    const wrap = $('#notesList');
    if (!wrap) return;
    let notes = await DB.getAllByIndex('notes', 'moduleId', moduleId).catch(() => []);
    notes.sort((a,b) => (b.createdAt||'').localeCompare(a.createdAt||''));
    if (!notes.length) {
      wrap.innerHTML = `<div class="empty-state"><div class="empty-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg></div><h4>No class notes yet</h4><p>Add your class notes PDF for this module. Notes added here stay within this module only.</p></div>`;
      return;
    }
    wrap.innerHTML = notes.map(n => `
      <div class="note-item" data-note-id="${esc(n.id)}">
        <div>
          <p class="note-title">${esc(n.title || n.fileName || 'Untitled note')}</p>
          ${n.description ? `<p class="note-desc">${esc(n.description)}</p>` : ''}
          <p class="note-meta">${esc(n.fileName || 'PDF')} · ${esc(fmtBytes(n.size))} · ${esc(fmtDate(n.createdAt))}</p>
        </div>
        <div class="note-actions">
          <button class="btn btn-outline btn-sm" data-action="open-note" data-id="${esc(n.id)}">Open</button>
          <button class="btn btn-ghost btn-sm" data-action="download-note" data-id="${esc(n.id)}">Download</button>
          <button class="btn btn-ghost btn-sm" data-action="edit-note" data-id="${esc(n.id)}">Edit</button>
          <button class="btn btn-danger btn-sm" data-action="delete-note" data-id="${esc(n.id)}">Delete</button>
        </div>
      </div>`).join('');
  }

  // Experiments
  function renderExperimentsSection() {
    const exps = [...state.experiments].sort((a,b) => (Number(a.number)||0) - (Number(b.number)||0));
    return `
      <div class="section-head-row" id="experimentsSection">
        <div class="section-head">
          <span class="eyebrow">Lab Work</span>
          <h2 class="section-title" style="font-size:clamp(26px,4vw,38px);">Experiments</h2>
          <p class="section-lead">Manage Cloud Computing lab experiments, details, and sub-experiments.</p>
        </div>
        <div><button class="btn btn-primary" id="btnAddExperiment" type="button">+ Add Experiment</button></div>
      </div>
      <div class="panel">
        <div class="panel-header">
          <div>
            <h3 class="panel-title">Experiment List</h3>
            <p class="muted" style="font-size:13px;margin-top:4px;">Click an experiment to view full details and manage sub-experiments.</p>
          </div>
          <span class="badge" style="color:var(--text-muted);">${exps.length} item${exps.length===1?'':'s'}</span>
        </div>
        <div class="panel-body">
          ${exps.length ? `
            <div class="experiment-list">
              ${exps.map(exp => `
                <div class="exp-row" data-exp-id="${esc(exp.id)}">
                  <div class="exp-main">
                    <p class="exp-num">Experiment ${esc(exp.number ?? '—')}</p>
                    <p class="exp-title">${esc(exp.title || 'Untitled experiment')}</p>
                    <p class="exp-desc">${esc(clampText(exp.description || exp.aim || 'No description added yet.', 120))}</p>
                  </div>
                  <div class="exp-right">
                    <span class="exp-badge">${(exp.subExperiments||[]).length} sub</span>
                    <span class="exp-arrow"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg></span>
                  </div>
                </div>`).join('')}
            </div>` : `
            <div class="empty-state">
              <div class="empty-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
              <h4>No experiments yet</h4>
              <p>Add your first Cloud Computing experiment. You can include aim, procedure, code, output, and sub-experiments.</p>
              <div style="margin-top:16px;"><button class="btn btn-primary btn-sm" id="btnAddExperimentEmpty" type="button">+ Add Experiment</button></div>
            </div>`}
        </div>
      </div>`;
  }
  // Modal helpers
  function openModal(title, contentHTML, opts={}) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = contentHTML;
    const modal = $('#modalOverlay .modal');
    modal.className = 'modal' + (opts.size ? ` modal-${opts.size}` : '');
    $('#modalOverlay').classList.add('open');
    $('#modalOverlay').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    $('#modalOverlay').classList.remove('open');
    $('#modalOverlay').setAttribute('aria-hidden', 'true');
    $('#modalBody').innerHTML = '';
    if (!$('#pdfViewerOverlay').classList.contains('open')) document.body.style.overflow = '';
  }
  function openPdfViewer(blob, fileName='document.pdf') {
    const url = URL.createObjectURL(blob);
    $('#pdfViewerTitle').textContent = fileName;
    $('#pdfViewerFrame').src = url;
    $('#pdfViewerNewTab').href = url;
    const dl = $('#pdfViewerDownload'); dl.href = url; dl.download = fileName;
    $('#pdfViewerOverlay').classList.add('open');
    $('#pdfViewerOverlay').setAttribute('aria-hidden', 'false');
    $('#pdfViewerOverlay').dataset.url = url;
    document.body.style.overflow = 'hidden';
  }
  function closePdfViewer() {
    const overlay = $('#pdfViewerOverlay');
    const url = overlay.dataset.url;
    if (url) URL.revokeObjectURL(url);
    $('#pdfViewerFrame').src = 'about:blank';
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    delete overlay.dataset.url;
    if (!$('#modalOverlay').classList.contains('open')) document.body.style.overflow = '';
  }
  function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fileName || 'download';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 800);
  }
  // Module PDF & Notes bindings
  async function bindModuleDetail(moduleId) {
    await hydrateModuleDetail(moduleId);
    const input = $('#modulePdfInput');
    const uploadBtn = $('#btnUploadModulePdf');
    const openBtn = $('#btnOpenModulePdf');
    const dlBtn = $('#btnDownloadModulePdf');
    const delBtn = $('#btnDeleteModulePdf');
    const addNoteBtn = $('#btnAddNote');

    if (uploadBtn && input) {
      uploadBtn.addEventListener('click', () => input.click());
      input.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        input.value = '';
        if (!file) return;
        if (!isPdfFile(file)) { toast('Please select a valid PDF file.', 'error'); return; }
        if (file.size > 15 * 1024 * 1024) { toast('PDF is too large. Please use a file under 15 MB.', 'error'); return; }
        const rec = {
          moduleId, fileName: file.name, size: file.size, mime: file.type || 'application/pdf',
          blob: file, updatedAt: new Date().toISOString(),
          createdAt: (await DB.get('modulePdfs', moduleId).catch(()=>null))?.createdAt || new Date().toISOString()
        };
        if (!(await safePut('modulePdfs', rec, 'module PDF'))) return;
        await renderModulePdfSlot(moduleId);
        hydrateModuleBadges();
        toast('Module PDF saved.', 'success');
      });
    }
    if (openBtn) openBtn.addEventListener('click', async () => {
      const rec = await DB.get('modulePdfs', moduleId).catch(()=>null);
      if (!rec || !rec.blob) { toast('No PDF uploaded for this module yet.', 'error'); return; }
      openPdfViewer(rec.blob, rec.fileName || 'module.pdf');
    });
    if (dlBtn) dlBtn.addEventListener('click', async () => {
      const rec = await DB.get('modulePdfs', moduleId).catch(()=>null);
      if (!rec || !rec.blob) { toast('No PDF uploaded for this module yet.', 'error'); return; }
      downloadBlob(rec.blob, rec.fileName || 'module.pdf');
    });
    if (delBtn) delBtn.addEventListener('click', async () => {
      const rec = await DB.get('modulePdfs', moduleId).catch(()=>null);
      if (!rec) { toast('No PDF to delete.', 'info'); return; }
      if (!confirm('Delete the official PDF for this module?')) return;
      if (!(await safeDelete('modulePdfs', moduleId, 'module PDF'))) return;
      await renderModulePdfSlot(moduleId);
      hydrateModuleBadges();
      toast('Module PDF deleted.', 'success');
    });
    if (addNoteBtn) addNoteBtn.addEventListener('click', () => openNoteModal(moduleId, null));

    const notesList = $('#notesList');
    if (notesList) {
      notesList.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.dataset.action;
        const noteId = btn.dataset.id;
        const note = await DB.get('notes', noteId).catch(()=>null);
        if (!note) { toast('Note not found.', 'error'); return; }
        if (note.moduleId !== moduleId) { toast('This note belongs to a different module.', 'error'); return; }
        if (action === 'open-note') openPdfViewer(note.blob, note.fileName || 'note.pdf');
        if (action === 'download-note') downloadBlob(note.blob, note.fileName || 'note.pdf');
        if (action === 'edit-note') openNoteModal(moduleId, noteId);
        if (action === 'delete-note') {
          if (!confirm(`Delete note "${note.title || note.fileName}"?`)) return;
          if (!(await safeDelete('notes', noteId, 'class note'))) return;
          await renderNotesList(moduleId);
          hydrateModuleBadges();
          toast('Note deleted.', 'success');
        }
      });
    }
  }

  async function openNoteModal(moduleId, noteId) {
    const isEdit = !!noteId;
    const m = MODULES.find(x => x.id === moduleId);
    const existingNote = isEdit ? await DB.get('notes', noteId).catch(()=>null) : null;
    if (isEdit && !existingNote) { toast('Note not found.', 'error'); return; }
    const html = `
      <form id="noteForm">
        <p class="muted" style="font-size:13px;margin-bottom:18px;">Module: <strong style="color:var(--text);">${esc(m ? m.title + ' — ' + m.subtitle : moduleId)}</strong></p>
        <div class="form-grid">
          <div class="field full"><label for="noteTitle">Note Title *</label><input class="input" id="noteTitle" required placeholder="e.g. Lecture 1 - Introduction" value="${escapeAttr(existingNote?.title ?? '')}"></div>
          <div class="field full"><label for="noteDesc">Short Description</label><textarea class="textarea" id="noteDesc" style="min-height:90px;" placeholder="Optional description">${esc(existingNote?.description ?? '')}</textarea></div>
          <div class="field full"><label for="noteFile">Notes PDF ${isEdit ? '(upload to replace, optional)' : '*'}</label><input class="input" id="noteFile" type="file" accept="application/pdf,.pdf" ${isEdit ? '' : 'required'}><p class="hint">PDF only. Max 15 MB (local browser storage). Each module keeps its own notes.</p></div>
        </div>
        <div class="form-error" id="noteFormError"></div>
        <div class="form-actions"><button type="button" class="btn btn-ghost" id="cancelNote">Cancel</button><button type="submit" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Save Note'}</button></div>
      </form>`;
    openModal(isEdit ? 'Edit Class Note' : 'Add Class Note', html);
    $('#cancelNote').addEventListener('click', closeModal);
    $('#noteForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('#noteFormError'); err.classList.remove('show');
      const title = $('#noteTitle').value.trim();
      const description = $('#noteDesc').value.trim();
      const file = $('#noteFile').files[0];
      if (!title) { err.textContent = 'Title is required.'; err.classList.add('show'); return; }
      if (!isEdit && !file) { err.textContent = 'Please select a PDF file.'; err.classList.add('show'); return; }
      if (file && !isPdfFile(file)) { err.textContent = 'Only PDF files are allowed.'; err.classList.add('show'); return; }
      if (file && file.size > 15 * 1024 * 1024) { err.textContent = 'PDF is too large. Maximum 15 MB.'; err.classList.add('show'); return; }
      if (isEdit) {
        const existing = await DB.get('notes', noteId).catch(()=>null);
        if (!existing) { toast('Note not found.', 'error'); closeModal(); return; }
        const updated = { ...existing, title, description, updatedAt: new Date().toISOString() };
        if (file) { updated.fileName = file.name; updated.size = file.size; updated.mime = file.type || 'application/pdf'; updated.blob = file; }
        updated.moduleId = existing.moduleId;
        if (!(await safePut('notes', updated, 'class note'))) return;
        toast('Note updated.', 'success');
      } else {
        const rec = { id: uid('note'), moduleId, title, description, fileName: file.name, size: file.size, mime: file.type || 'application/pdf', blob: file, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        if (!(await safePut('notes', rec, 'class note'))) return;
        toast('Note added.', 'success');
      }
      closeModal();
      await renderNotesList(moduleId);
      hydrateModuleBadges();
    });
  }
  // Experiments
  function openExperimentModal(expId = null) {
    const exp = expId ? state.experiments.find(e => e.id === expId) : null;
    const isEdit = !!exp;
    const html = `
      <form id="experimentForm" class="modal-form">
        <div class="form-grid">
          <div class="field"><label for="expNumber">Experiment Number *</label><input class="input" id="expNumber" name="number" type="number" min="1" required value="${esc(exp?.number ?? '')}" placeholder="e.g. 1"></div>
          <div class="field"><label for="expTitle">Experiment Title *</label><input class="input" id="expTitle" name="title" required value="${escapeAttr(exp?.title ?? '')}" placeholder="Experiment title"></div>
          <div class="field full"><label for="expDescription">Description</label><textarea class="textarea" id="expDescription" name="description" placeholder="Short description">${esc(exp?.description ?? '')}</textarea></div>
          <div class="field full"><label for="expAim">Aim</label><textarea class="textarea" id="expAim" name="aim" placeholder="Aim of the experiment">${esc(exp?.aim ?? '')}</textarea></div>
          <div class="field full"><label for="expProcedure">Procedure</label><textarea class="textarea" id="expProcedure" name="procedure" placeholder="Step-by-step procedure">${esc(exp?.procedure ?? '')}</textarea></div>
          <div class="field full"><label for="expCode">Source Code</label><textarea class="textarea code" id="expCode" name="sourceCode" placeholder="Paste source code here">${esc(exp?.sourceCode ?? '')}</textarea></div>
          <div class="field full"><label for="expOutput">Output</label><textarea class="textarea" id="expOutput" name="output" placeholder="Output / observations">${esc(exp?.output ?? '')}</textarea></div>
          <div class="field"><label for="expTools">Tools Used</label><input class="input" id="expTools" name="tools" value="${escapeAttr(exp?.tools ?? '')}" placeholder="e.g. AWS Console, Docker"></div>
          <div class="field"><label for="expYoutube">YouTube Video Link (optional)</label><input class="input" id="expYoutube" name="youtube" value="${escapeAttr(exp?.youtube ?? '')}" placeholder="https://..."></div>
        </div>
        <div class="form-error" id="experimentFormError"></div>
        <div class="form-actions"><button type="button" class="btn btn-ghost" id="cancelExperimentForm">Cancel</button><button type="submit" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Add Experiment'}</button></div>
      </form>`;
    openModal(isEdit ? 'Edit Experiment' : 'Add Experiment', html);
    $('#cancelExperimentForm').addEventListener('click', closeModal);
    $('#experimentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('#experimentFormError'); err.classList.remove('show');
      const form = e.target;
      const data = {
        number: Number(form.number.value), title: form.title.value.trim(), description: form.description.value.trim(),
        aim: form.aim.value.trim(), procedure: form.procedure.value.trim(), sourceCode: form.sourceCode.value.trim(),
        output: form.output.value.trim(), tools: form.tools.value.trim(), youtube: form.youtube.value.trim(),
      };
      if (!data.title || !Number.isFinite(data.number) || data.number < 1) { err.textContent = 'Please provide a valid experiment number and title.'; err.classList.add('show'); return; }
      if (data.youtube && !safeUrl(data.youtube)) { err.textContent = 'Please enter a valid YouTube URL (http/https).'; err.classList.add('show'); return; }
      if (isEdit) {
        const updated = { ...exp, ...data, updatedAt: new Date().toISOString() };
        if (!(await safePut('experiments', updated, 'experiment'))) return;
        state.experiments = state.experiments.map(x => x.id === exp.id ? updated : x);
      } else {
        const record = { id: uid('exp'), ...data, subExperiments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        if (!(await safePut('experiments', record, 'experiment'))) return;
        state.experiments.push(record);
      }
      closeModal(); render(); toast(isEdit ? 'Experiment updated.' : 'Experiment added.', 'success');
    });
  }

  function openExperimentDetail(expId) {
    const exp = state.experiments.find(e => e.id === expId);
    if (!exp) { toast('Experiment not found.', 'error'); return; }
    const subs = Array.isArray(exp.subExperiments) ? exp.subExperiments : [];
    const yt = safeUrl(exp.youtube);
    const html = `
      <div class="exp-detail">
        <div class="detail-block"><span class="detail-label">Description</span><p class="detail-value">${esc(exp.description || '—')}</p></div>
        <div class="detail-block"><span class="detail-label">Aim</span><p class="detail-value">${esc(exp.aim || '—')}</p></div>
        <div class="detail-block"><span class="detail-label">Procedure</span><p class="detail-value">${esc(exp.procedure || '—')}</p></div>
        <div class="detail-block"><span class="detail-label">Source Code</span>${exp.sourceCode ? `<pre class="detail-code">${esc(exp.sourceCode)}</pre>` : `<p class="detail-value">—</p>`}</div>
        <div class="detail-block"><span class="detail-label">Output</span><p class="detail-value">${esc(exp.output || '—')}</p></div>
        <div class="detail-block"><span class="detail-label">Tools Used</span><p class="detail-value">${esc(exp.tools || '—')}</p></div>
        <div class="detail-block"><span class="detail-label">YouTube Link</span>${yt ? `<p class="detail-value"><a class="text-link" href="${escapeAttr(yt)}" target="_blank" rel="noopener">${esc(yt)}</a></p>` : `<p class="detail-value">—</p>`}</div>
        <div class="detail-block" style="padding-top:10px;border-top:1px solid var(--border);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
            <span class="detail-label" style="margin:0;">Sub-Experiments</span>
            <button class="btn btn-primary btn-sm" id="addSubExpBtn" type="button">+ Add Sub-Experiment</button>
          </div>
          ${subs.length ? `
            <div class="subexp-list">
              ${subs.map(sub => `
                <div class="subexp-item">
                  <div style="flex:1;min-width:0;">
                    <p class="subexp-title">${esc(sub.title || 'Untitled sub-experiment')}</p>
                    <p class="subexp-meta">${sub.createdAt ? 'Added ' + esc(fmtDate(sub.createdAt)) : ''}</p>
                    ${sub.description ? `<p class="subexp-desc">${esc(sub.description)}</p>` : ''}
                    ${sub.procedure ? `<div style="margin-top:8px;"><span style="font-size:11px;color:var(--accent);font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Procedure</span><p class="subexp-desc" style="margin-top:4px;">${esc(sub.procedure)}</p></div>` : ''}
                    ${sub.sourceCode ? `<div style="margin-top:8px;"><span style="font-size:11px;color:var(--accent);font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Source Code</span><pre class="detail-code" style="margin-top:6px;">${esc(sub.sourceCode)}</pre></div>` : ''}
                    ${sub.output ? `<div style="margin-top:8px;"><span style="font-size:11px;color:var(--accent);font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Output</span><p class="subexp-desc" style="margin-top:4px;">${esc(sub.output)}</p></div>` : ''}
                  </div>
                  <div class="subexp-actions">
                    <button class="btn btn-ghost btn-sm" data-action="edit-subexp" data-exp-id="${esc(exp.id)}" data-sub-id="${esc(sub.id)}">Edit</button>
                    <button class="btn btn-danger btn-sm" data-action="delete-subexp" data-exp-id="${esc(exp.id)}" data-sub-id="${esc(sub.id)}">Delete</button>
                  </div>
                </div>`).join('')}
            </div>` : `<p class="muted" style="font-size:13px;">No sub-experiments added yet.</p>`}
        </div>
        <div class="form-actions" style="margin-top:10px;">
          <button class="btn btn-outline" id="editExperimentBtn" type="button">Edit Experiment</button>
          <button class="btn btn-danger" id="deleteExperimentBtn" type="button">Delete Experiment</button>
          <button class="btn btn-primary" id="closeExperimentDetail" type="button">Close</button>
        </div>
      </div>`;
    openModal(`Experiment ${exp.number}: ${exp.title}`, html, { size: 'lg' });
    $('#closeExperimentDetail').addEventListener('click', closeModal);
    $('#editExperimentBtn').addEventListener('click', () => { closeModal(); openExperimentModal(exp.id); });
    $('#deleteExperimentBtn').addEventListener('click', async () => {
      if (!confirm(`Delete Experiment ${exp.number}: "${exp.title}"? This cannot be undone.`)) return;
      if (!(await safeDelete('experiments', exp.id, 'experiment'))) return;
      state.experiments = state.experiments.filter(e => e.id !== exp.id);
      closeModal(); render(); toast('Experiment deleted.', 'success');
    });
    $('#addSubExpBtn').addEventListener('click', () => { closeModal(); openSubExperimentModal(exp.id, null); });
    $$('#modalBody [data-action="edit-subexp"]').forEach(btn => btn.addEventListener('click', () => { const {expId, subId} = btn.dataset; closeModal(); openSubExperimentModal(expId, subId); }));
    $$('#modalBody [data-action="delete-subexp"]').forEach(btn => btn.addEventListener('click', async () => {
      const {expId, subId} = btn.dataset;
      const parent = state.experiments.find(x => x.id === expId);
      if (!parent) return;
      const sub = (parent.subExperiments||[]).find(s => s.id === subId);
      if (!sub) return;
      if (!confirm(`Delete sub-experiment "${sub.title}"?`)) return;
      parent.subExperiments = (parent.subExperiments || []).filter(s => s.id !== subId);
      parent.updatedAt = new Date().toISOString();
      if (!(await safePut('experiments', parent, 'sub-experiment change'))) return;
      state.experiments = state.experiments.map(x => x.id === parent.id ? parent : x);
      closeModal(); render(); openExperimentDetail(expId); toast('Sub-experiment deleted.', 'success');
    }));
  }

  function openSubExperimentModal(expId, subId = null) {
    const parent = state.experiments.find(e => e.id === expId);
    if (!parent) { toast('Experiment not found.', 'error'); return; }
    const sub = subId ? (parent.subExperiments||[]).find(s => s.id === subId) : null;
    const isEdit = !!sub;
    const html = `
      <form id="subExpForm">
        <div class="form-grid">
          <div class="field full"><label for="subTitle">Sub-Experiment Title *</label><input class="input" id="subTitle" required value="${escapeAttr(sub?.title ?? '')}" placeholder="Sub-experiment title"></div>
          <div class="field full"><label for="subDesc">Description</label><textarea class="textarea" id="subDesc" placeholder="Description">${esc(sub?.description ?? '')}</textarea></div>
          <div class="field full"><label for="subProc">Procedure</label><textarea class="textarea" id="subProc" placeholder="Procedure (optional)">${esc(sub?.procedure ?? '')}</textarea></div>
          <div class="field full"><label for="subCode">Source Code</label><textarea class="textarea code" id="subCode" placeholder="Source code (optional)">${esc(sub?.sourceCode ?? '')}</textarea></div>
          <div class="field full"><label for="subOutput">Output</label><textarea class="textarea" id="subOutput" placeholder="Output (optional)">${esc(sub?.output ?? '')}</textarea></div>
        </div>
        <div class="form-error" id="subExpError"></div>
        <div class="form-actions"><button type="button" class="btn btn-ghost" id="cancelSubExp">Cancel</button><button type="submit" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Add Sub-Experiment'}</button></div>
      </form>`;
    openModal(isEdit ? 'Edit Sub-Experiment' : 'Add Sub-Experiment', html);
    $('#cancelSubExp').addEventListener('click', () => { closeModal(); openExperimentDetail(expId); });
    $('#subExpForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = $('#subTitle').value.trim();
      const err = $('#subExpError');
      if (!title) { err.textContent = 'Title is required.'; err.classList.add('show'); return; }
      err.classList.remove('show');
      const payload = { title, description: $('#subDesc').value.trim(), procedure: $('#subProc').value.trim(), sourceCode: $('#subCode').value.trim(), output: $('#subOutput').value.trim() };
      if (isEdit) { Object.assign(sub, payload, { updatedAt: new Date().toISOString() }); }
      else { parent.subExperiments = parent.subExperiments || []; parent.subExperiments.push({ id: uid('subexp'), ...payload, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }); }
      parent.updatedAt = new Date().toISOString();
      if (!(await safePut('experiments', parent, 'sub-experiment'))) return;
      state.experiments = state.experiments.map(x => x.id === parent.id ? parent : x);
      closeModal(); render(); openExperimentDetail(expId); toast(isEdit ? 'Sub-experiment updated.' : 'Sub-experiment added.', 'success');
    });
  }
  // Subjects
  function renderSubjects() {
    return `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Academics</span>
            <h1 class="section-title">Subjects</h1>
            <p class="section-lead">Choose a subject to explore learning content, modules, and resources.</p>
          </div>
          <div class="subjects-grid">
            <a class="subject-card" href="#cloud-computing">
              <div class="subject-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg></div>
              <p class="label">Core Subject</p>
              <h2 class="subject-title">Cloud Computing</h2>
              <p class="subject-desc">Modules, official PDFs, class notes, experiments, and practical resources — all organized in one place.</p>
              <span class="subject-cta">Open Cloud Computing <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></span>
            </a>
            <a class="subject-card" href="https://gani-kalki.github.io/Nithin-DS_project/" target="_blank" rel="noopener">
              <div class="subject-icon" style="background:rgba(244,114,182,0.12);color:#f472b6;border-color:rgba(244,114,182,0.25);"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="5" rx="8" ry="2.5"/><path d="M4 5v7c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V5"/><path d="M4 12v7c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5v-7"/></svg></div>
              <p class="label" style="color:#f472b6;">External Project</p>
              <h2 class="subject-title">Data Science</h2>
              <p class="subject-desc">Open the Data Science project website for data analysis, visualizations, and related learning resources.</p>
              <span class="subject-cta">Open Data Science Project <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></span>
            </a>
          </div>
        </div>
      </section>`;
  }

  // Hackathons
  function renderHackathons() {
    const items = [...state.hackathons].sort((a,b)=> (b.date||'').localeCompare(a.date||'') || (b.createdAt||'').localeCompare(a.createdAt||''));
    return `
      <section class="section">
        <div class="container">
          <div class="section-head-row">
            <div class="section-head">
              <span class="eyebrow">Participation</span>
              <h1 class="section-title">HACKATHONS</h1>
              <p class="section-lead">A record of hackathons participated in, including event details, learnings, and outcomes.</p>
            </div>
            <div><button class="btn btn-primary" id="btnAddHackathon" type="button">+ Add Hackathon</button></div>
          </div>
          ${items.length ? `
            <div class="card-grid">
              ${items.map(h => `
                <article class="card">
                  <div class="card-media">${h.imageDataUrl ? `<img src="${escapeAttr(h.imageDataUrl)}" alt="${escapeAttr(h.name||'Hackathon image')}">` : `<div class="card-media-placeholder"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>No image</span></div>`}</div>
                  <div class="card-body">
                    <p class="card-eyebrow">Hackathon</p>
                    <h3 class="card-title">${esc(h.name || 'Untitled hackathon')}</h3>
                    <p class="card-meta">${esc([h.organisation, fmtDate(h.date), h.location].filter(Boolean).join(' · ') || 'No details added')}</p>
                    <p class="card-text">${esc(clampText(h.shortDescription || h.description || 'No description added yet.', 150))}</p>
                  </div>
                  <div class="card-footer">
                    <button class="btn btn-outline btn-sm" data-action="view-hackathon" data-id="${esc(h.id)}">View</button>
                    <button class="btn btn-ghost btn-sm" data-action="edit-hackathon" data-id="${esc(h.id)}">Edit</button>
                    <button class="btn btn-danger btn-sm" data-action="delete-hackathon" data-id="${esc(h.id)}">Delete</button>
                  </div>
                </article>`).join('')}
            </div>` : `
            <div class="panel"><div class="panel-body"><div class="empty-state"><div class="empty-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="5"/><path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12"/></svg></div><h4>No hackathons added yet</h4><p>Add your first hackathon with an image, details, and description.</p><div style="margin-top:16px;"><button class="btn btn-primary btn-sm" id="btnAddHackathonEmpty" type="button">+ Add Hackathon</button></div></div></div></div>`}
        </div>
      </section>`;
  }
  function openHackathonModal(id = null) {
    const h = id ? state.hackathons.find(x => x.id === id) : null;
    const isEdit = !!h;
    const html = `
      <form id="hackathonForm">
        <div class="form-grid">
          <div class="field"><label for="hackName">Hackathon Name *</label><input class="input" id="hackName" required value="${escapeAttr(h?.name ?? '')}" placeholder="Hackathon name"></div>
          <div class="field"><label for="hackOrg">Organised By</label><input class="input" id="hackOrg" value="${escapeAttr(h?.organisation ?? '')}" placeholder="Organisation / college"></div>
          <div class="field"><label for="hackDate">Date</label><input class="input" id="hackDate" type="date" value="${escapeAttr(h?.date ?? '')}"></div>
          <div class="field"><label for="hackLocation">Location</label><input class="input" id="hackLocation" value="${escapeAttr(h?.location ?? '')}" placeholder="City / venue / online"></div>
          <div class="field full"><label for="hackShort">Short Description</label><input class="input" id="hackShort" value="${escapeAttr(h?.shortDescription ?? '')}" placeholder="One-line summary"></div>
          <div class="field full"><label for="hackDesc">Full Description</label><textarea class="textarea" id="hackDesc" placeholder="What you built, learned, or achieved">${esc(h?.description ?? '')}</textarea></div>
          <div class="field full"><label for="hackLink">Event / Project Link (optional)</label><input class="input" id="hackLink" type="url" value="${escapeAttr(h?.link ?? '')}" placeholder="https://..."></div>
          <div class="field full"><label for="hackImage">Hackathon Image ${isEdit ? '(upload to replace)' : ''}</label><input class="input" id="hackImage" type="file" accept="image/*"><p class="hint">Optional. JPG/PNG/WebP. Images are optimised automatically before saving.</p><div class="upload-preview ${h?.imageDataUrl ? 'has-image' : ''}" id="hackImagePreview">${h?.imageDataUrl ? `<img src="${escapeAttr(h.imageDataUrl)}" alt="Current hackathon image">` : '<span>Image preview</span>'}</div></div>
        </div>
        <div class="form-error" id="hackathonFormError"></div>
        <div class="form-actions"><button type="button" class="btn btn-ghost" id="cancelHackathon">Cancel</button><button type="submit" class="btn btn-primary">Save Hackathon</button></div>
      </form>`;
    openModal(isEdit ? 'Edit Hackathon' : 'Add Hackathon', html, { size: 'lg' });
    bindImagePreview('hackImage', 'hackImagePreview');
    $('#cancelHackathon').addEventListener('click', closeModal);
    $('#hackathonForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('#hackathonFormError'); err.classList.remove('show');
      const name = $('#hackName').value.trim();
      if (!name) { err.textContent = 'Hackathon name is required.'; err.classList.add('show'); return; }
      const file = $('#hackImage').files[0];
      if (file && !isImageFile(file)) { err.textContent = 'Please select a valid image file.'; err.classList.add('show'); return; }
      if (file && file.size > 5 * 1024 * 1024) { err.textContent = 'Image is too large. Please use an image under 5 MB.'; err.classList.add('show'); return; }
      let imageDataUrl = h?.imageDataUrl || null;
      if (file) { try { imageDataUrl = await compressImage(file); } catch (imgErr) { err.textContent = imgErr.message || 'Could not process the selected image.'; err.classList.add('show'); return; } }
      const payload = { name, organisation: $('#hackOrg').value.trim(), date: $('#hackDate').value, location: $('#hackLocation').value.trim(), shortDescription: $('#hackShort').value.trim(), description: $('#hackDesc').value.trim(), link: safeUrl($('#hackLink').value.trim()), imageDataUrl };
      if (isEdit) {
        const updated = { ...h, ...payload, updatedAt: new Date().toISOString() };
        if (!(await safePut('hackathons', updated, 'hackathon'))) return;
        state.hackathons = state.hackathons.map(x => x.id === h.id ? updated : x);
        toast('Hackathon updated.', 'success');
      } else {
        const rec = { id: uid('hack'), ...payload, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        if (!(await safePut('hackathons', rec, 'hackathon'))) return;
        state.hackathons.unshift(rec);
        toast('Hackathon added.', 'success');
      }
      closeModal(); render();
    });
  }

  function viewHackathon(id) {
    const h = state.hackathons.find(x => x.id === id);
    if (!h) return;
    const link = safeUrl(h.link);
    openModal(h.name || 'Hackathon', `
      <div class="stack">
        ${h.imageDataUrl ? `<div style="border-radius:14px;overflow:hidden;border:1px solid var(--border);background:#0f1a2f;"><img src="${escapeAttr(h.imageDataUrl)}" alt="${escapeAttr(h.name||'Hackathon')}" style="width:100%;max-height:420px;object-fit:cover;display:block;"></div>` : ''}
        <div class="info-block" style="padding-top:0;border:0;"><span class="info-label">Organisation</span><p class="info-value">${esc(h.organisation || '—')}</p></div>
        <div class="info-block" style="padding:0;border:0;"><span class="info-label">Date & Location</span><p class="info-value">${esc([fmtDate(h.date), h.location].filter(Boolean).join(' · ') || '—')}</p></div>
        <div class="info-block" style="padding:0;border:0;"><span class="info-label">Description</span><p class="info-value" style="white-space:pre-wrap;">${esc(h.description || h.shortDescription || '—')}</p></div>
        ${link ? `<div style="padding-top:6px;"><a class="btn btn-outline btn-sm" href="${escapeAttr(link)}" target="_blank" rel="noopener">Open Event Link</a></div>` : ''}
      </div>`, { size: 'lg' });
  }
  // Projects
  function renderProjects() {
    const items = [...state.projects].sort((a,b)=> (b.createdAt||'').localeCompare(a.createdAt||''));
    return `
      <section class="section">
        <div class="container">
          <div class="section-head-row">
            <div class="section-head">
              <span class="eyebrow">Portfolio</span>
              <h1 class="section-title">MY PROJECTS</h1>
              <p class="section-lead">Projects built across Cloud Computing, web development, and data-driven problem solving.</p>
            </div>
            <div><button class="btn btn-primary" id="btnAddProject" type="button">+ Add Project</button></div>
          </div>
          ${items.length ? `
            <div class="card-grid">
              ${items.map(p => `
                <article class="card">
                  <div class="card-media">${p.imageDataUrl ? `<img src="${escapeAttr(p.imageDataUrl)}" alt="${escapeAttr(p.title||'Project image')}">` : `<div class="card-media-placeholder"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>No image</span></div>`}</div>
                  <div class="card-body">
                    <p class="card-eyebrow">${esc(p.category || 'Project')}</p>
                    <h3 class="card-title">${esc(p.title || 'Untitled project')}</h3>
                    <p class="card-text">${esc(clampText(p.shortDescription || p.description || 'No description added yet.', 150))}</p>
                    ${Array.isArray(p.tech) && p.tech.length ? `<div class="tag-list">${p.tech.slice(0,6).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
                  </div>
                  <div class="card-footer">
                    <button class="btn btn-outline btn-sm" data-action="view-project" data-id="${esc(p.id)}">View</button>
                    <button class="btn btn-ghost btn-sm" data-action="edit-project" data-id="${esc(p.id)}">Edit</button>
                    <button class="btn btn-danger btn-sm" data-action="delete-project" data-id="${esc(p.id)}">Delete</button>
                  </div>
                </article>`).join('')}
            </div>` : `
            <div class="panel"><div class="panel-body"><div class="empty-state"><div class="empty-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg></div><h4>No projects added yet</h4><p>Add your projects with images, tech stack, and links.</p><div style="margin-top:16px;"><button class="btn btn-primary btn-sm" id="btnAddProjectEmpty" type="button">+ Add Project</button></div></div></div></div>`}
        </div>
      </section>`;
  }

  function openProjectModal(id = null) {
    const p = id ? state.projects.find(x => x.id === id) : null;
    const isEdit = !!p;
    const html = `
      <form id="projectForm">
        <div class="form-grid">
          <div class="field"><label for="projTitle">Project Title *</label><input class="input" id="projTitle" required value="${escapeAttr(p?.title ?? '')}" placeholder="Project title"></div>
          <div class="field"><label for="projCategory">Category</label><input class="input" id="projCategory" value="${escapeAttr(p?.category ?? '')}" placeholder="e.g. Cloud / Web / ML"></div>
          <div class="field full"><label for="projShort">Short Description</label><input class="input" id="projShort" value="${escapeAttr(p?.shortDescription ?? '')}" placeholder="One-line summary"></div>
          <div class="field full"><label for="projDesc">Full Description</label><textarea class="textarea" id="projDesc" placeholder="What the project does, your role, and outcome">${esc(p?.description ?? '')}</textarea></div>
          <div class="field full"><label for="projTech">Technologies Used (comma separated)</label><input class="input" id="projTech" value="${escapeAttr((p?.tech||[]).join(', '))}" placeholder="e.g. Python, Flask, AWS"></div>
          <div class="field"><label for="projGithub">GitHub Link</label><input class="input" id="projGithub" type="url" value="${escapeAttr(p?.github ?? '')}" placeholder="https://github.com/..."></div>
          <div class="field"><label for="projLive">Live / Demo Link</label><input class="input" id="projLive" type="url" value="${escapeAttr(p?.live ?? '')}" placeholder="https://..."></div>
          <div class="field full"><label for="projImage">Project Image ${isEdit ? '(upload to replace)' : ''}</label><input class="input" id="projImage" type="file" accept="image/*"><p class="hint">Optional. JPG/PNG/WebP. Images are optimised automatically before saving.</p><div class="upload-preview ${p?.imageDataUrl ? 'has-image' : ''}" id="projImagePreview">${p?.imageDataUrl ? `<img src="${escapeAttr(p.imageDataUrl)}" alt="Current project image">` : '<span>Image preview</span>'}</div></div>
        </div>
        <div class="form-error" id="projectFormError"></div>
        <div class="form-actions"><button type="button" class="btn btn-ghost" id="cancelProject">Cancel</button><button type="submit" class="btn btn-primary">Save Project</button></div>
      </form>`;
    openModal(isEdit ? 'Edit Project' : 'Add Project', html, { size: 'lg' });
    bindImagePreview('projImage', 'projImagePreview');
    $('#cancelProject').addEventListener('click', closeModal);
    $('#projectForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('#projectFormError'); err.classList.remove('show');
      const title = $('#projTitle').value.trim();
      if (!title) { err.textContent = 'Project title is required.'; err.classList.add('show'); return; }
      const file = $('#projImage').files[0];
      if (file && !isImageFile(file)) { err.textContent = 'Please select a valid image file.'; err.classList.add('show'); return; }
      if (file && file.size > 5 * 1024 * 1024) { err.textContent = 'Image is too large. Please use an image under 5 MB.'; err.classList.add('show'); return; }
      let imageDataUrl = p?.imageDataUrl || null;
      if (file) { try { imageDataUrl = await compressImage(file); } catch (imgErr) { err.textContent = imgErr.message || 'Could not process the selected image.'; err.classList.add('show'); return; } }
      const payload = { title, category: $('#projCategory').value.trim(), shortDescription: $('#projShort').value.trim(), description: $('#projDesc').value.trim(), tech: $('#projTech').value.split(',').map(s=>s.trim()).filter(Boolean), github: safeUrl($('#projGithub').value.trim()), live: safeUrl($('#projLive').value.trim()), imageDataUrl };
      if (isEdit) {
        const updated = { ...p, ...payload, updatedAt: new Date().toISOString() };
        if (!(await safePut('projects', updated, 'project'))) return;
        state.projects = state.projects.map(x => x.id === p.id ? updated : x);
        toast('Project updated.', 'success');
      } else {
        const rec = { id: uid('proj'), ...payload, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        if (!(await safePut('projects', rec, 'project'))) return;
        state.projects.unshift(rec);
        toast('Project added.', 'success');
      }
      closeModal(); render();
    });
  }

  function viewProject(id) {
    const p = state.projects.find(x => x.id === id);
    if (!p) return;
    const github = safeUrl(p.github); const live = safeUrl(p.live);
    openModal(p.title || 'Project', `
      <div class="stack">
        ${p.imageDataUrl ? `<div style="border-radius:14px;overflow:hidden;border:1px solid var(--border);background:#0f1a2f;"><img src="${escapeAttr(p.imageDataUrl)}" alt="${escapeAttr(p.title||'Project')}" style="width:100%;max-height:420px;object-fit:cover;display:block;"></div>` : ''}
        <div class="info-block" style="padding:0;border:0;"><span class="info-label">Category</span><p class="info-value">${esc(p.category || '—')}</p></div>
        <div class="info-block" style="padding:0;border:0;"><span class="info-label">Description</span><p class="info-value" style="white-space:pre-wrap;">${esc(p.description || p.shortDescription || '—')}</p></div>
        <div class="info-block" style="padding:0;border:0;"><span class="info-label">Technologies</span>${Array.isArray(p.tech) && p.tech.length ? `<div class="tag-list" style="margin-top:6px;">${p.tech.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>` : `<p class="info-value">—</p>`}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;padding-top:6px;">
          ${github ? `<a class="btn btn-outline btn-sm" href="${escapeAttr(github)}" target="_blank" rel="noopener">GitHub</a>` : ''}
          ${live ? `<a class="btn btn-primary btn-sm" href="${escapeAttr(live)}" target="_blank" rel="noopener">Live Demo</a>` : ''}
        </div>
      </div>`, { size: 'lg' });
  }
  // Skills
  function renderSkills() {
    const icon = (name) => {
      const icons = {
        java: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 2h6l1 2-2 2h-4L7 4l1-2z"/><path d="M7 8h10l-1 11H8L7 8z"/><path d="M9 12h6"/></svg>',
        flask: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 3h6"/><path d="M10 9V3h4v6l4.5 7.8A2 2 0 0 1 16.8 20H7.2a2 2 0 0 1-1.7-3.2L10 9z"/><path d="M8 14h8"/></svg>',
        aws: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>',
        ml: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
      };
      return icons[name] || icons.ml;
    };
    return `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Capabilities</span>
            <h1 class="section-title">Skills</h1>
            <p class="section-lead">Technologies and core skills I am learning and applying in Cloud Computing and software development.</p>
          </div>
          <div class="skills-grid">
            ${SKILLS.map(s => `
              <article class="skill-card">
                <div class="skill-icon">${icon(s.icon)}</div>
                <h3 class="skill-name">${esc(s.name)}</h3>
                <p class="skill-desc">${esc(s.description)}</p>
                <a class="skill-link" href="${escapeAttr(s.url)}" target="_blank" rel="noopener">Learn More <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></a>
              </article>`).join('')}
          </div>
        </div>
      </section>`;
  }

  // Career
  function renderCareer() {
    return `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Future Direction</span>
            <h1 class="section-title">Career Opportunities</h1>
            <p class="section-lead">Career paths I am interested in pursuing, along with the skills and roadmap to grow in each role.</p>
          </div>
          <div class="career-grid">
            ${state.career.map(c => `
              <article class="career-card">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:6px;">
                  <div>
                    <p class="card-eyebrow" style="margin-bottom:10px;">Career Path</p>
                    <h2 class="career-role">${esc(c.role)}</h2>
                  </div>
                  <button class="btn btn-ghost btn-sm" data-action="edit-career" data-id="${esc(c.id)}">Edit</button>
                </div>
                <p class="career-short">${esc(c.shortDescription || '')}</p>
                <div class="career-block"><h4>About this role</h4><p>${esc(c.description || '')}</p></div>
                <div class="career-block"><h4>Required Skills</h4><ul class="career-list">${(c.skills||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>
                <div class="career-block" style="margin-bottom:0;"><h4>Learning Roadmap</h4><ul class="career-roadmap">${(c.roadmap||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>
              </article>`).join('')}
          </div>
        </div>
      </section>`;
  }

  function openCareerModal(id) {
    const c = state.career.find(x => x.id === id);
    if (!c) return;
    const html = `
      <form id="careerForm">
        <div class="form-grid">
          <div class="field full"><label for="careerRole">Role Name *</label><input class="input" id="careerRole" required value="${escapeAttr(c.role)}"></div>
          <div class="field full"><label for="careerShort">Short Description</label><input class="input" id="careerShort" value="${escapeAttr(c.shortDescription || '')}"></div>
          <div class="field full"><label for="careerDesc">About this role</label><textarea class="textarea" id="careerDesc" style="min-height:140px;">${esc(c.description || '')}</textarea></div>
          <div class="field full"><label for="careerSkills">Required Skills (comma separated)</label><textarea class="textarea" id="careerSkills" style="min-height:100px;">${esc((c.skills||[]).join(', '))}</textarea></div>
          <div class="field full"><label for="careerRoadmap">Learning Roadmap (one step per line)</label><textarea class="textarea" id="careerRoadmap" style="min-height:160px;">${esc((c.roadmap||[]).join('\n'))}</textarea></div>
        </div>
        <div class="form-error" id="careerFormError"></div>
        <div class="form-actions"><button type="button" class="btn btn-ghost" id="cancelCareer">Cancel</button><button type="submit" class="btn btn-primary">Save</button></div>
      </form>`;
    openModal('Edit Career Role', html, { size: 'lg' });
    $('#cancelCareer').addEventListener('click', closeModal);
    $('#careerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const role = $('#careerRole').value.trim();
      if (!role) { const err = $('#careerFormError'); err.textContent = 'Role name is required.'; err.classList.add('show'); return; }
      const updated = { ...c, role, shortDescription: $('#careerShort').value.trim(), description: $('#careerDesc').value.trim(), skills: $('#careerSkills').value.split(',').map(s=>s.trim()).filter(Boolean), roadmap: $('#careerRoadmap').value.split('\n').map(s=>s.trim()).filter(Boolean) };
      const previous = state.career;
      state.career = state.career.map(x => x.id === c.id ? updated : x);
      if (!(await persistCareer())) { state.career = previous; return; }
      closeModal(); render(); toast('Career information updated.', 'success');
    });
  }
  // Profile
  function renderProfile() {
    const p = state.profile;
    const photo = p.photoDataUrl || 'assets/profile.jpg';
    return `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <span class="eyebrow">Student</span>
            <h1 class="section-title">My Profile</h1>
            <p class="section-lead">Manage your profile photo, resume, and links.</p>
          </div>
          <div class="module-layout">
            <div class="panel">
              <div class="panel-header"><h2 class="panel-title">Profile Information</h2></div>
              <div class="panel-body">
                <div style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap;margin-bottom:24px;padding-bottom:24px;border-bottom:1px solid var(--border);">
                  <div style="width:160px;flex-shrink:0;">
                    <div class="id-photo-frame" id="profilePhotoFrame" style="width:160px;aspect-ratio:3.6/4.5;cursor:pointer;" title="Click to change photo">
                      <img src="${escapeAttr(photo)}" alt="Profile photo" id="profilePagePhoto" onerror="this.onerror=null;this.src='assets/profile-placeholder.svg'">
                      <span class="id-photo-overlay"><span>Change Photo</span></span>
                    </div>
                    <input type="file" id="profilePhotoInput" accept="image/*" style="display:none">
                    <div style="margin-top:10px;"><button class="btn btn-outline btn-sm" id="btnChangeProfilePhoto" type="button" style="width:100%;">Change Photo</button></div>
                  </div>
                  <div style="flex:1;min-width:240px;">
                    <h3 style="font-family:var(--font-display);font-size:28px;color:var(--text);margin-bottom:6px;">${esc(STUDENT.name)}</h3>
                    <p style="color:var(--accent);font-weight:600;margin-bottom:14px;">B.Tech - ${esc(STUDENT.branch)}</p>
                    <div class="info-block" style="padding:0;border:0;">
                      <div class="id-field"><span class="id-field-label">Roll No</span><span class="id-field-value">: ${esc(STUDENT.rollNumber)}</span></div>
                      <div class="id-field"><span class="id-field-label">University</span><span class="id-field-value">: ${esc(STUDENT.university)}</span></div>
                      <div class="id-field"><span class="id-field-label">Year</span><span class="id-field-value">: ${esc(STUDENT.year)}</span></div>
                      <div class="id-field"><span class="id-field-label">Section</span><span class="id-field-value">: ${esc(STUDENT.section)}</span></div>
                      <div class="id-field"><span class="id-field-label">Faculty</span><span class="id-field-value">: ${esc(STUDENT.faculty)}</span></div>
                    </div>
                  </div>
                </div>
                <div class="info-block">
                  <span class="info-label">Resume</span>
                  <div id="resumeSlot">
                    ${p.resumeDataUrl ? `
                      <div class="pdf-file-row">
                        <div class="pdf-file-info">
                          <div class="pdf-file-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
                          <div><p class="pdf-file-name">${esc(p.resumeName || 'Resume.pdf')}</p><p class="pdf-file-meta">Resume uploaded</p></div>
                        </div>
                      </div>
                      <div class="pdf-actions">
                        <button class="btn btn-outline btn-sm" id="btnViewResume" type="button">View Resume</button>
                        <button class="btn btn-ghost btn-sm" id="btnDownloadResume" type="button">Download</button>
                        <button class="btn btn-danger btn-sm" id="btnDeleteResume" type="button">Delete</button>
                      </div>` : `
                      <p class="muted" style="font-size:14px;margin-bottom:12px;">No resume uploaded yet.</p>
                      <button class="btn btn-primary btn-sm" id="btnUploadResume" type="button">Upload Resume (PDF)</button>`}
                    <input type="file" id="resumeInput" accept="application/pdf,.pdf" style="display:none">
                  </div>
                </div>
              </div>
            </div>

            <div class="panel">
              <div class="panel-header"><h2 class="panel-title">Social & Links</h2></div>
              <div class="panel-body">
                <div class="stack" style="gap:16px;">
                  <div class="info-block" style="padding:0;border:0;"><span class="info-label">Email</span><p>${p.email ? `<a class="text-link" href="mailto:${escapeAttr(p.email)}">${esc(p.email)}</a>` : '<span class="muted">Not added</span>'}</p></div>
                  <div class="info-block" style="padding:0;border:0;"><span class="info-label">GitHub</span><p>${p.github ? `<a class="text-link" href="${escapeAttr(p.github)}" target="_blank" rel="noopener">${esc(p.github)}</a>` : '<span class="muted">Not added</span>'}</p></div>
                  <div class="info-block" style="padding:0;border:0;"><span class="info-label">LinkedIn</span><p>${p.linkedin ? `<a class="text-link" href="${escapeAttr(p.linkedin)}" target="_blank" rel="noopener">${esc(p.linkedin)}</a>` : '<span class="muted">Not added</span>'}</p></div>
                  <div class="info-block" style="padding:0;border:0;"><span class="info-label">Portfolio</span><p>${p.portfolio ? `<a class="text-link" href="${escapeAttr(p.portfolio)}" target="_blank" rel="noopener">${esc(p.portfolio)}</a>` : '<span class="muted">Not added</span>'}</p></div>
                </div>
                <div style="margin-top:22px;padding-top:18px;border-top:1px solid var(--border);"><button class="btn btn-outline btn-sm" id="btnEditLinks" type="button">Edit Links</button></div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function openProfileEditModal() {
    const p = state.profile;
    const html = `
      <form id="profileLinksForm">
        <div class="form-grid">
          <div class="field full"><label for="profileEmail">Email</label><input class="input" id="profileEmail" type="email" value="${escapeAttr(p.email || '')}" placeholder="you@example.com"></div>
          <div class="field full"><label for="profileGithub">GitHub URL</label><input class="input" id="profileGithub" type="url" value="${escapeAttr(p.github || '')}" placeholder="https://github.com/..."></div>
          <div class="field full"><label for="profileLinkedin">LinkedIn URL</label><input class="input" id="profileLinkedin" type="url" value="${escapeAttr(p.linkedin || '')}" placeholder="https://linkedin.com/in/..."></div>
          <div class="field full"><label for="profilePortfolio">Portfolio / Website URL</label><input class="input" id="profilePortfolio" type="url" value="${escapeAttr(p.portfolio || '')}" placeholder="https://..."></div>
        </div>
        <div class="form-actions"><button type="button" class="btn btn-ghost" id="cancelProfileLinks">Cancel</button><button type="submit" class="btn btn-primary">Save</button></div>
      </form>`;
    openModal('Edit Profile Links', html);
    $('#cancelProfileLinks').addEventListener('click', closeModal);
    $('#profileLinksForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const previous = { ...state.profile };
      state.profile.email = $('#profileEmail').value.trim();
      state.profile.github = $('#profileGithub').value.trim();
      state.profile.linkedin = $('#profileLinkedin').value.trim();
      state.profile.portfolio = $('#profilePortfolio').value.trim();
      if (!(await persistProfile())) { state.profile = previous; return; }
      closeModal(); render(); toast('Profile links updated.', 'success');
    });
  }
  // Not found
  function renderNotFound() {
    return `<section class="section"><div class="container"><div class="empty-state" style="padding:80px 0;"><h4 style="font-size:24px;margin-bottom:8px;">Page not found</h4><p class="muted">The page you requested does not exist.</p><div style="margin-top:18px;"><a class="btn btn-primary" href="#home">Go Home</a></div></div></div></section>`;
  }

  // Search
  async function runSearch(query) {
    const q = String(query||'').trim().toLowerCase();
    const box = $('#searchResults');
    if (!box) return;
    if (!q) { box.classList.remove('visible'); box.innerHTML=''; return; }
    const notes = await DB.getAll('notes').catch(()=>[]);
    const modMatches = MODULES.filter(m => [m.title,m.subtitle,m.description].join(' ').toLowerCase().includes(q));
    const expMatches = state.experiments.filter(e => [e.title,e.description,e.aim,e.procedure,e.output,e.tools,...(e.subExperiments||[]).flatMap(s=>[s.title,s.description,s.procedure,s.output])].join(' ').toLowerCase().includes(q));
    const noteMatches = notes.filter(n => [n.title,n.description,n.fileName].join(' ').toLowerCase().includes(q));
    const hackMatches = state.hackathons.filter(h => [h.name,h.organisation,h.location,h.shortDescription,h.description].join(' ').toLowerCase().includes(q));
    const projMatches = state.projects.filter(p => [p.title,p.category,p.shortDescription,p.description,...(p.tech||[])].join(' ').toLowerCase().includes(q));
    const total = modMatches.length + expMatches.length + noteMatches.length + hackMatches.length + projMatches.length;
    const item = (title, meta, goto, extra='') => `<div class="search-result-item" data-goto="${escapeAttr(goto)}" ${extra}><div><p class="sr-title">${esc(title)}</p><p class="sr-meta">${esc(meta)}</p></div><span class="sr-type">Open</span></div>`;
    box.classList.add('visible');
    box.innerHTML = `
      <div class="search-results-header"><h3>Search results for “${esc(query)}”</h3><span class="muted" style="font-size:13px;">${total} result${total===1?'':'s'}</span></div>
      ${!total ? `<p class="muted">No results found.</p>` : ''}
      ${modMatches.length ? `<div class="search-result-group"><h4>Modules</h4>${modMatches.map(m=>item(m.subtitle, m.title, `cloud-computing/${m.id}`)).join('')}</div>` : ''}
      ${expMatches.length ? `<div class="search-result-group"><h4>Experiments</h4>${expMatches.map(e=>item(`Experiment ${e.number}: ${e.title}`, clampText(e.description||e.aim||'', 90), 'cloud-computing', `data-exp-id="${escapeAttr(e.id)}"`)).join('')}</div>` : ''}
      ${noteMatches.length ? `<div class="search-result-group"><h4>Notes</h4>${noteMatches.map(n=>{ const mod = MODULES.find(m=>m.id===n.moduleId); return item(n.title||n.fileName, (mod?mod.title:'Module') + (n.description ? ' · '+clampText(n.description,60):''), `cloud-computing/${n.moduleId||'module-01'}`); }).join('')}</div>` : ''}
      ${hackMatches.length ? `<div class="search-result-group"><h4>Hackathons</h4>${hackMatches.map(h=>item(h.name, [h.organisation, fmtDate(h.date)].filter(Boolean).join(' · '), 'hackathon')).join('')}</div>` : ''}
      ${projMatches.length ? `<div class="search-result-group"><h4>Projects</h4>${projMatches.map(p=>item(p.title, p.category || clampText(p.shortDescription||'',60), 'projects')).join('')}</div>` : ''}
    `;
    $$('.search-result-item[data-goto]', box).forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        if (el.dataset.expId) state.pendingExperimentId = el.dataset.expId;
        location.hash = '#' + el.dataset.goto;
      });
    });
  }

  // Profile actions
  async function handleProfilePhotoUpload(e) {
    const input = e.target;
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    if (!isImageFile(file)) { toast('Please select a valid image file.', 'error'); return; }
    if (file.size > 5 * 1024 * 1024) { toast('Image is too large. Please use an image under 5 MB.', 'error'); return; }
    let dataUrl;
    try { dataUrl = await compressImage(file, 1200, 0.88); }
    catch (err) { toast(err.message || 'Could not process the selected image.', 'error'); return; }
    const previous = state.profile.photoDataUrl;
    state.profile.photoDataUrl = dataUrl;
    if (!(await persistProfile())) { state.profile.photoDataUrl = previous; return; }
    syncProfilePhoto();
    const homePhoto = $('#homeProfilePhoto'); if (homePhoto) homePhoto.src = dataUrl;
    const profilePagePhoto = $('#profilePagePhoto'); if (profilePagePhoto) profilePagePhoto.src = dataUrl;
    toast('Profile photo updated.', 'success');
  }

  function syncProfilePhoto() {
    const src = state.profile.photoDataUrl || 'assets/profile.jpg';
    const nav = $('#navProfilePhoto'); if (nav) nav.src = src;
  }

  function bindHome() {
    const photoBtn = $('#homePhotoBtn');
    const photoBtn2 = $('#homeChangePhotoBtn');
    const photoInput = $('#homePhotoInput');
    if (photoBtn) photoBtn.addEventListener('click', () => navigateTo('#profile'));
    if (photoBtn2) photoBtn2.addEventListener('click', () => photoInput?.click());
    if (photoInput) photoInput.addEventListener('change', handleProfilePhotoUpload);

    const search = $('#globalSearch');
    if (search) {
      search.addEventListener('input', (e) => { state.searchQuery = e.target.value; runSearch(state.searchQuery); });
      if (state.searchQuery) runSearch(state.searchQuery);
    }

    // stats hydration
    DB.getAll('notes').then(notes => {
      const el = $('#homeNotesCount');
      if (el) el.textContent = String(notes.length);
    }).catch(()=>{});
    const ec = $('#homeExpCount'); if (ec) ec.textContent = String(state.experiments.length);
  }

  function bindCloudComputing() {
    hydrateModuleBadges();
    const addBtn = $('#btnAddExperiment');
    if (addBtn) addBtn.addEventListener('click', () => openExperimentModal(null));
    const addEmpty = $('#btnAddExperimentEmpty');
    if (addEmpty) addEmpty.addEventListener('click', () => openExperimentModal(null));
    const jumpBtn = $('#btnJumpExperiments');
    if (jumpBtn) jumpBtn.addEventListener('click', () => { const el = document.getElementById('experimentsSection'); if (el) el.scrollIntoView({behavior:'smooth', block:'start'}); });
    $$('.exp-row[data-exp-id]').forEach(row => {
      row.addEventListener('click', () => openExperimentDetail(row.dataset.expId));
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter') openExperimentDetail(row.dataset.expId); });
      row.setAttribute('tabindex', '0');
      row.setAttribute('role', 'button');
    });
    if (state.pendingExperimentId) {
      const pendingId = state.pendingExperimentId;
      state.pendingExperimentId = null;
      requestAnimationFrame(() => openExperimentDetail(pendingId));
    }
  }

  function bindHackathons() {
    const add = () => openHackathonModal(null);
    $('#btnAddHackathon')?.addEventListener('click', add);
    $('#btnAddHackathonEmpty')?.addEventListener('click', add);
    $$('#app [data-action="view-hackathon"]').forEach(btn => btn.addEventListener('click', () => viewHackathon(btn.dataset.id)));
    $$('#app [data-action="edit-hackathon"]').forEach(btn => btn.addEventListener('click', () => openHackathonModal(btn.dataset.id)));
    $$('#app [data-action="delete-hackathon"]').forEach(btn => btn.addEventListener('click', async () => {
      const h = state.hackathons.find(x => x.id === btn.dataset.id); if (!h) return;
      if (!confirm(`Delete hackathon "${h.name}"?`)) return;
      if (!(await safeDelete('hackathons', h.id, 'hackathon'))) return;
      state.hackathons = state.hackathons.filter(x => x.id !== h.id); render(); toast('Hackathon deleted.', 'success');
    }));
  }

  function bindProjects() {
    const add = () => openProjectModal(null);
    $('#btnAddProject')?.addEventListener('click', add);
    $('#btnAddProjectEmpty')?.addEventListener('click', add);
    $$('#app [data-action="view-project"]').forEach(btn => btn.addEventListener('click', () => viewProject(btn.dataset.id)));
    $$('#app [data-action="edit-project"]').forEach(btn => btn.addEventListener('click', () => openProjectModal(btn.dataset.id)));
    $$('#app [data-action="delete-project"]').forEach(btn => btn.addEventListener('click', async () => {
      const p = state.projects.find(x => x.id === btn.dataset.id); if (!p) return;
      if (!confirm(`Delete project "${p.title}"?`)) return;
      if (!(await safeDelete('projects', p.id, 'project'))) return;
      state.projects = state.projects.filter(x => x.id !== p.id); render(); toast('Project deleted.', 'success');
    }));
  }

  function bindCareer() {
    $$('#app [data-action="edit-career"]').forEach(btn => btn.addEventListener('click', () => openCareerModal(btn.dataset.id)));
  }
  function bindProfile() {
    const photoFrame = $('#profilePhotoFrame');
    const photoBtn = $('#btnChangeProfilePhoto');
    const photoInput = $('#profilePhotoInput');
    if (photoFrame) photoFrame.addEventListener('click', () => photoInput?.click());
    if (photoBtn) photoBtn.addEventListener('click', () => photoInput?.click());
    if (photoInput) photoInput.addEventListener('change', handleProfilePhotoUpload);

    const resumeInput = $('#resumeInput');
    const uploadResume = $('#btnUploadResume');
    if (uploadResume) uploadResume.addEventListener('click', () => resumeInput?.click());
    if (resumeInput) {
      resumeInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        resumeInput.value = '';
        if (!file) return;
        if (!isPdfFile(file)) { toast('Please select a PDF resume.', 'error'); return; }
        if (file.size > 5 * 1024 * 1024) { toast('Resume PDF is too large (max 5 MB).', 'error'); return; }
        let dataUrl;
        try { dataUrl = await readFileAsDataURL(file); }
        catch (err) { toast('Could not read the selected resume. Please try again.', 'error'); return; }
        const prevData = state.profile.resumeDataUrl;
        const prevName = state.profile.resumeName;
        state.profile.resumeDataUrl = dataUrl;
        state.profile.resumeName = file.name;
        if (!(await persistProfile())) { state.profile.resumeDataUrl = prevData; state.profile.resumeName = prevName; return; }
        render(); toast('Resume uploaded.', 'success');
      });
    }
    const viewBtn = $('#btnViewResume');
    if (viewBtn) viewBtn.addEventListener('click', async () => {
      const data = state.profile.resumeDataUrl; if (!data) return;
      const blob = await (await fetch(data)).blob();
      openPdfViewer(blob, state.profile.resumeName || 'Resume.pdf');
    });
    const dlBtn = $('#btnDownloadResume');
    if (dlBtn) dlBtn.addEventListener('click', async () => {
      const data = state.profile.resumeDataUrl; if (!data) return;
      const blob = await (await fetch(data)).blob();
      downloadBlob(blob, state.profile.resumeName || 'Resume.pdf');
    });
    const delBtn = $('#btnDeleteResume');
    if (delBtn) delBtn.addEventListener('click', async () => {
      if (!confirm('Delete the uploaded resume?')) return;
      const prevData = state.profile.resumeDataUrl; const prevName = state.profile.resumeName;
      state.profile.resumeDataUrl = null; state.profile.resumeName = null;
      if (!(await persistProfile())) { state.profile.resumeDataUrl = prevData; state.profile.resumeName = prevName; return; }
      render(); toast('Resume deleted.', 'success');
    });
    $('#btnEditLinks')?.addEventListener('click', openProfileEditModal);
  }

  function bindPageEvents(route) {
    syncProfilePhoto();
    if (route === 'home') bindHome();
    if (route === 'cloud-computing') {
      if (state.moduleId) bindModuleDetail(state.moduleId);
      else bindCloudComputing();
    }
    if (route === 'hackathon') bindHackathons();
    if (route === 'projects') bindProjects();
    if (route === 'career') bindCareer();
    if (route === 'profile') bindProfile();
  }

  // Global UI
  function initGlobalUI() {
    $('#footerYear').textContent = new Date().getFullYear();
    // theme
    document.documentElement.setAttribute('data-theme', state.theme);
    $('#themeToggle').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      localStorage.setItem('mbu_theme', state.theme);
    });

    // hamburger
    const hamburger = $('#hamburger');
    const navMenu = $('#navMenu');
    hamburger.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      hamburger.classList.toggle('active', open);
      hamburger.setAttribute('aria-expanded', String(open));
    });
    $$('.nav-link', navMenu).forEach(link => link.addEventListener('click', () => {
      navMenu.classList.remove('open'); hamburger.classList.remove('active'); hamburger.setAttribute('aria-expanded', 'false');
    }));
    $('#profileTrigger').addEventListener('click', () => navigateTo('#profile'));

    // modal close
    $('#modalClose').addEventListener('click', closeModal);
    $('#modalOverlay').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeModal(); });
    $('#pdfViewerClose').addEventListener('click', closePdfViewer);
    $('#pdfViewerOverlay').addEventListener('click', (e) => { if (e.target === e.currentTarget) closePdfViewer(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if ($('#pdfViewerOverlay').classList.contains('open')) closePdfViewer();
        else if ($('#modalOverlay').classList.contains('open')) closeModal();
        navMenu.classList.remove('open'); hamburger.classList.remove('active'); hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function setActiveNav(route) {
    $$('.nav-link[data-route]').forEach(link => {
      const isActive = link.dataset.route === route;
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
  }

  async function onRouteChange() {
    const parsed = parseHash();
    state.route = parsed.route;
    state.moduleId = parsed.moduleId;
    setActiveNav(parsed.route === 'not-found' ? '' : (parsed.route === 'cloud-computing' ? 'cloud-computing' : parsed.route));
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function init() {
    initGlobalUI();
    try { await DB.open(); await loadState(); } catch (err) { console.error(err); toast('Storage could not be opened. Some saved data may not load.', 'error'); }
    syncProfilePhoto();
    window.addEventListener('hashchange', onRouteChange);
    if (!location.hash) location.hash = '#home';
    await onRouteChange();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
