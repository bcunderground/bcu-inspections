// BC Underground Inc – inspection report app (single user, data stays on this phone).
(() => {
  const $ = s => document.querySelector(s);
  const view = $('#view');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const pad = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const DAY = 24 * 3600 * 1000;
  const TYPES = { crd: 'CRD Bylaw 3479', re: 'Real Estate', gen: 'General' };
  const REASONS = { interest: 'Owner interest / routine', failure: 'System failure', backup: 'Backup' };
  let S, cur, saveTimer;

  // ---------- helpers ----------
  function toast(m, ms = 2600) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms); }
  function busy(on, msg) { $('#busy').hidden = !on; if (msg) $('#busyMsg').textContent = msg; }
  const when = ts => { const d = new Date(ts); return d.toLocaleString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); };
  const firstName = n => (n || '').trim().split(/\s+/)[0] || '';
  function getPath(o, p) { return p.split('.').reduce((a, k) => (a == null ? a : a[k]), o); }
  function setPath(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => (a[k] = a[k] || {}), o); t[last] = v; }
  const fmtNo = (type, num, year) => `${type === 'crd' ? 'CRD-' : ''}INS-${String(num).padStart(3, '0')}-${year}`;

  async function loadSettings() { S = Object.assign({}, DEFAULT_SETTINGS, await DB.getKV('settings', {})); S.diagrams = S.diagrams || []; }
  async function saveSettings() { await DB.setKV('settings', S); }
  function save(now) {
    clearTimeout(saveTimer);
    const go = () => { if (cur) { cur.updated = Date.now(); DB.put('reports', cur); } };
    if (now) return go(); saveTimer = setTimeout(go, 400);
  }

  async function nextNumber(year) {
    const all = await DB.all('reports');
    const used = all.filter(r => +r.year === +year).map(r => +r.num || 0);
    return Math.max((S.startNumber && +S.startNumber[year]) || 1, used.length ? Math.max(...used) + 1 : 1);
  }

  // Resize photos so reports stay small and fast.
  async function toJpeg(file, max = 1600, q = 0.8) {
    let src, w, h;
    try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); w = src.width; h = src.height; }
    catch (e) {
      src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
      w = src.naturalWidth; h = src.naturalHeight;
    }
    const s = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height);
    return await new Promise(res => c.toBlob(res, 'image/jpeg', q));
  }
  const urls = {};
  async function blobUrl(id) { if (urls[id]) return urls[id]; const r = await DB.get('blobs', id); if (!r) return ''; return (urls[id] = URL.createObjectURL(r.blob)); }
  async function putBlob(blob, name) { const id = uid(); await DB.put('blobs', { id, blob, name }); return id; }

  // ---------- routing ----------
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  // Swap the current screen without adding a history step (stops back-button loops).
  function swap(h) { if (location.hash === h) return render(); history.replaceState(null, '', h || location.pathname + location.search); render(); }
  window.addEventListener('hashchange', render);
  $('#back').onclick = () => { save(true); swap(''); };
  $('#settingsBtn').onclick = () => go('#settings');
  $('#title').onclick = () => { save(true); swap(''); };
  async function render() {
    save(true);
    view.onclick = view.onchange = view.oninput = null;
    const h = location.hash.slice(1);
    const [v, id] = h.split('/');
    $('#back').hidden = !v; $('#settingsBtn').hidden = !!v;
    window.scrollTo(0, 0);
    if (v === 'r') return editor(id);
    if (v === 'send') return sendView(id);
    if (v === 'settings') return settingsView();
    cur = null; if (window.__updateReady) { location.reload(); return; } return home();
  }
  function setTitle(t) { $('#title').innerHTML = t ? `<span>${esc(t)}</span>` : '<img src="img/logo.jpg" alt="BC Underground Inc" id="barlogo">'; }

  // ---------- home ----------
  function statusOf(r) {
    if (r.status === 'sent') return ['sent', 'Emailed to you'];
    if (r.status === 'approved') return ['due', 'Approved, not emailed'];
    return ['draft', 'Draft'];
  }
  async function home() {
    setTitle('');
    const all = (await DB.all('reports')).sort((a, b) => (b.updated || 0) - (a.updated || 0));
    const due = all.filter(r => r.status === 'approved');
    view.innerHTML = `
      ${due.map(r => `<div class="banner"><b>Not emailed to you yet:</b> ${esc(r.projectNo)} – ${esc(r.address || '')}<div class="row" style="margin-top:8px"><button data-send="${esc(r.id)}">Email it to me</button></div></div>`).join('')}
      <h2>New report</h2>
      <div class="newbtns">
        <button class="crd" data-new="crd">CRD Bylaw 3479 assessment<small>Needs the CRD Confirmation Number</small></button>
        <button class="re" data-new="re">Real Estate inspection<small>Report goes to the buyer</small></button>
        <button class="gen" data-new="gen">General inspection<small>Failure, backup or owner interest</small></button>
      </div>
      <h2>Reports</h2>
      ${all.length > 4 ? '<input class="search" id="q" type="search" placeholder="Search address, name or project no.">' : ''}
      <div id="list">${all.length ? '' : '<p class="muted pad">No reports yet.</p>'}</div>`;
    const list = $('#list');
    const draw = q => {
      list.innerHTML = all.filter(r => !q || [r.projectNo, r.address, r.toName].join(' ').toLowerCase().includes(q)).map(r => {
        const [cls, lab] = statusOf(r);
        return `<div class="card rep" data-open="${esc(r.id)}"><div class="meta"><b>${esc(r.address || 'No address yet')}</b><span class="small muted">${esc(r.projectNo)} · ${esc(r.toName || '')} · ${esc(PDFGen.fmtDate(r.inspDate))}</span></div><span class="chip t-${r.type}">${esc(TYPES[r.type].split(' ')[0])}</span><span class="chip ${cls}">${lab}</span></div>`;
      }).join('');
    };
    draw('');
    if ($('#q')) $('#q').oninput = e => draw(e.target.value.trim().toLowerCase());
    view.onclick = async e => {
      const t = e.target.closest('[data-new],[data-open],[data-send]'); if (!t) return;
      if (t.dataset.new) return newReport(t.dataset.new);
      if (t.dataset.open) { const r = await DB.get('reports', t.dataset.open); return go(r.status === 'draft' ? `#r/${r.id}` : `#send/${r.id}`); }
      if (t.dataset.send) return go(`#send/${t.dataset.send}`);
    };
  }

  async function newReport(type) {
    const year = new Date().getFullYear();
    const num = await nextNumber(year);
    const r = {
      id: uid(), type, num, year, projectNo: fmtNo(type, num, year), customNo: false, status: 'draft', created: Date.now(),
      inspDate: today(), reportDate: today(), toName: '', greet: '', email: '', address: '', crdConf: '', reason: 'interest',
      objective: '', records: '', designed: '', asBuilt: '', systemPhotos: [], sections: {}, extraSections: [],
      generally: '', conclusion: '', recommendations: '', appendices: [], invoice: null, master: {}, sent: {},
    };
    SECTIONS.forEach(s => r.sections[s.key] = { on: s.on, title: '', notes: '', photos: [], scum: '', sludge: '', scum2: '', sludge2: '', pump: '' });
    MASTER.forEach(m => r.master[m.key] = { on: m.on, vol: '', model: '' });
    await DB.put('reports', r);
    go(`#r/${r.id}`);
  }

  function objTemplate(r) { return TEXT.objective[r.type === 'gen' ? 'gen_' + (r.reason || 'interest') : r.type]; }

  // ---------- editor ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function ta(path, label, ph, rows) {
    const v = getPath(cur, path) || '';
    return `<label for="f-${path}">${esc(label)}</label><div class="dict"><textarea id="f-${path}" data-f="${path}" rows="${rows || 5}" placeholder="${esc(ph || '')}">${esc(v)}</textarea>${SR ? `<button type="button" class="mic" data-mic="${path}" aria-label="Dictate">&#127908;</button>` : ''}</div>`;
  }
  function inp(path, label, type, ph, extra) {
    return `<label for="f-${path}">${esc(label)}</label><input id="f-${path}" data-f="${path}" type="${type || 'text'}" value="${esc(getPath(cur, path) || '')}" placeholder="${esc(ph || '')}" ${extra || ''}>`;
  }
  function photoBlock(path) {
    return `<div data-photos="${path}"><div class="photos"></div>
      <div class="addph">
        <label class="btn sec filebtn">Take photo<input type="file" accept="image/*" capture="environment" data-add="${path}"></label>
        <label class="btn sec filebtn">Add from library<input type="file" accept="image/*" multiple data-add="${path}"></label>
        ${S.diagrams.length ? `<button type="button" class="sec" data-diag="${path}">Add diagram</button>` : ''}
      </div><div class="diagpick"></div></div>`;
  }
  async function drawPhotos(el) {
    const path = el.dataset.photos, arr = getPath(cur, path) || [];
    const grid = el.querySelector('.photos');
    grid.innerHTML = arr.map((p, i) => `<div class="ph" data-i="${i}"><img alt="" data-blob="${esc(p.id)}"><textarea placeholder="Caption (shows under the photo)" data-cap="${i}">${esc(p.caption || '')}</textarea>
      <div class="tools"><button type="button" data-ph="up">&#8593; Move</button><button type="button" data-ph="size">${p.size === 'full' ? 'Large' : p.size === 'half' ? 'Small' : 'Auto'}</button><button type="button" class="del" data-ph="del">Remove</button></div></div>`).join('');
    for (const img of grid.querySelectorAll('img[data-blob]')) img.src = await blobUrl(img.dataset.blob);
  }

  function sectionDone(k) { const d = cur.sections[k]; return !!(d.notes || (d.photos || []).length || d.scum || d.sludge || (k === 'scum' && PumpEst.line(cur))); }

  // Pump-out estimate (SPM Table III-35), inside Scum & Sludge.
  const EST = 'sections.scum.est';
  function estFields() {
    const e = cur.sections.scum.est || {};
    const opt = (v, label, sel) => `<option value="${v}" ${v === (sel || '') ? 'selected' : ''}>${esc(label)}</option>`;
    return `<h3 style="margin-top:20px">Pump-out estimate</h3>
      <button type="button" class="sec" id="pumptable" style="width:100%">View SPM Table III-35</button>
      <label class="check"><input type="checkbox" data-f="${EST}.vacant" ${e.vacant ? 'checked' : ''}> House is vacant</label>
      <div class="grid2" id="estocc" ${e.vacant ? 'hidden' : ''}>
        <div>${inp(`${EST}.size`, 'Tank size', 'text', 'e.g. 1000', 'inputmode="decimal"')}</div>
        <div><label for="f-${EST}.unit">Size is in</label><select id="f-${EST}.unit" data-f="${EST}.unit">${opt('', 'Imperial gallons', e.unit)}${opt('L', 'Litres', e.unit)}</select></div>
        <div>${inp(`${EST}.people`, 'Number of people', 'text', 'e.g. 4', 'inputmode="numeric"')}</div>
      </div>
      <div class="grid2">
        <div><label for="f-${EST}.muni">Municipality</label><select id="f-${EST}.muni" data-f="${EST}.muni">${opt('', 'Choose…', '')}${CRD_MUNIS.map(m => opt(m, m, PumpEst.evaluate(cur).muni)).join('')}${opt('other', 'Anywhere else (no CRD bylaw)', e.muni)}</select></div>
        <div><label for="f-${EST}.sysType">System type</label><select id="f-${EST}.sysType" data-f="${EST}.sysType">${opt('', 'Choose…', e.sysType)}${opt('1', 'Type 1', e.sysType)}${opt('2', 'Type 2 or 3', e.sysType)}</select></div>
        <div>${inp(`${EST}.last`, 'Last pump-out date', 'text', 'Blank prints "unknown"')}</div>
      </div>
      <div id="estout"></div>`;
  }
  function drawEst() {
    const w = $('#estout'); if (!w) return;
    const e = cur.sections.scum.est || {}, v = PumpEst.evaluate(cur);
    $('#estocc').hidden = !!e.vacant;
    document.getElementById(`f-${EST}.muni`).value = v.muni;
    let h = `<label>Prints in section 1.4</label><p class="hint">Last pump-out: ${esc(PumpEst.lastPump(cur))}</p>`;
    if (e.omit) h += '<p class="hint">The estimate is left out of this report.</p><button type="button" class="ghost" data-est="back">Put the estimate back</button>';
    else if (e.custom) h += `${ta(`${EST}.text`, 'Your wording', '', 6)}<p class="hint">You changed this line, so it won't update if you change the details above.</p><button type="button" class="ghost" data-est="reset">Use standard wording again</button><button type="button" class="ghost" data-est="omit">Leave out of report</button>`;
    else if (v.auto) h += `<div class="card small" style="margin:4px 0">${esc(v.auto)}</div><button type="button" class="ghost" data-est="edit">Change the wording</button><button type="button" class="ghost" data-est="omit">Leave out of report</button>`;
    else h += `<p class="hint">No estimate yet. Still needed: ${esc(v.missing.join(', '))}.</p><button type="button" class="ghost" data-est="omit">Leave out of report</button>`;
    if (v.hit && v.hit.notRec) h += `<div class="banner wait small"><b>For you only, not printed:</b> the SPM does not recommend a ${v.hit.size.toLocaleString('en-CA')} ${e.unit === 'L' ? 'L' : 'Imp. gal'} tank for ${v.hit.people} people (the table figure used here).</div>`;
    w.innerHTML = h;
  }
  function showPumpTable() {
    const T = PUMP_TABLE, hit = PumpEst.evaluate(cur).hit;
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><b>SPM Table III-35: Estimated septic tank pumping frequencies in years</b> <span class="tag">(for you only, not printed)</span>
      <table class="ptab"><thead><tr><th rowspan="2">Imp. gal</th><th rowspan="2">Litres</th><th colspan="6">Number of people</th></tr><tr>${T.people.map(p => `<th>${p}</th>`).join('')}</tr></thead>
      <tbody>${T.rows.map((r, i) => `<tr><th>${r.gal.toLocaleString('en-CA')}</th><th>${r.L.toLocaleString('en-CA')}</th>${r.years.map((y, j) => `<td class="${j >= T.people.length - r.notRec ? 'nr' : ''} ${hit && hit.row === i && hit.col === j ? 'hit' : ''}">${y == null ? '' : y.toFixed(1)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="hint">Shaded = tank size not recommended by the SPM for that many people. Blank = no figure in the SPM.${hit ? ' Blue outline = the figure used for this report.' : ''}</p>
      <p class="hint">For year-round residences. The SPM says regular monitoring of the scum and sludge levels is the best way to determine a pump out frequency. SPM V3, III-8.7, page A27.</p>
      <button type="button" style="width:100%">Close</button></div>`;
    m.onclick = e => { if (e.target === m || e.target.tagName === 'BUTTON') m.remove(); };
    document.body.appendChild(m);
  }

  async function editor(id) {
    cur = await DB.get('reports', id);
    if (!cur) return go('');
    if (cur.status !== 'draft') return swap(`#send/${id}`);
    if (!cur.findings) { cur.findings = (cur.generally || '').split('\n').map(t => t.trim()).filter(Boolean).map(text => ({ code: 'custom', text })); if (!cur.findings.length) cur.findings.push({ code: '' }); }
    setTitle(cur.projectNo);
    const r = cur;
    const t = r.type;
    const secHtml = SECTIONS.map(s => {
      const d = r.sections[s.key];
      return `<details class="sec ${d.on ? '' : 'off'}" data-sec="${s.key}"><summary><span class="dot ${sectionDone(s.key) ? 'done' : ''}"></span>${esc(d.title || s.title)}</summary><div class="body">
        <label class="check"><input type="checkbox" data-f="sections.${s.key}.on" ${d.on ? 'checked' : ''}> Include in report</label>
        ${inp(`sections.${s.key}.title`, 'Heading (leave blank for standard)', 'text', s.title)}
        ${s.special === 'scum' ? `<div class="grid2">${inp(`sections.${s.key}.scum`, 'Scum (inches)', 'text', 'e.g. 18', 'inputmode="decimal"')}${inp(`sections.${s.key}.sludge`, 'Sludge (inches)', 'text', 'e.g. 5', 'inputmode="decimal"')}${inp(`sections.${s.key}.scum2`, 'Chamber 2 scum (optional)', 'text', '', 'inputmode="decimal"')}${inp(`sections.${s.key}.sludge2`, 'Chamber 2 sludge (optional)', 'text', '', 'inputmode="decimal"')}</div>
          <label for="f-pump">Pump-out</label><select id="f-pump" data-f="sections.${s.key}.pump"><option value="">Choose…</option><option value="yes" ${d.pump === 'yes' ? 'selected' : ''}>Required</option><option value="no" ${d.pump === 'no' ? 'selected' : ''}>Not required at the time of the assessment</option></select>
          ${estFields()}` : ''}
        ${ta(`sections.${s.key}.notes`, 'Observations', 'Tap here, then dictate what you see')}
        ${photoBlock(`sections.${s.key}.photos`)}
      </div></details>`;
    }).join('');
    const extraHtml = (r.extraSections || []).map((c, i) => `<details class="sec" open><summary><span class="dot ${c.notes ? 'done' : ''}"></span>${esc(c.title || 'Extra section')}</summary><div class="body">
        ${inp(`extraSections.${i}.title`, 'Heading', 'text', 'e.g. Pump Chamber')}${ta(`extraSections.${i}.notes`, 'Observations', '')}${photoBlock(`extraSections.${i}.photos`)}
        <button type="button" class="danger" data-delx="${i}">Remove this section</button></div></details>`).join('');

    view.innerHTML = `<form id="form" autocomplete="off" onsubmit="return false">
      <details class="sec" open><summary><span class="dot done"></span>Job details · ${esc(TYPES[t])}</summary><div class="body">
        <label for="f-type">Report type</label><select id="f-type" data-f="type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${k === t ? 'selected' : ''}>${v}</option>`).join('')}</select>
        ${t === 'gen' ? `<label for="f-reason">Reason for inspection</label><select id="f-reason" data-f="reason">${Object.entries(REASONS).map(([k, v]) => `<option value="${k}" ${k === r.reason ? 'selected' : ''}>${v}</option>`).join('')}</select>` : ''}
        ${t === 'crd' ? inp('crdConf', 'CRD Confirmation Number', 'text', 'e.g. 202648', 'inputmode="numeric"') : ''}
        <div class="grid2">${inp('num', 'Inspection number', 'number', '', 'inputmode="numeric" min="1"')}${inp('year', 'Year', 'number', '', 'inputmode="numeric"')}</div>
        <p class="hint">Project No. <b id="pno">${esc(r.projectNo)}</b></p>
        ${inp('address', 'Property address', 'text', 'e.g. 3139 Metchosin Road, Colwood')}
        ${inp('toName', t === 're' ? 'Buyer name (To:)' : 'Owner name (To:)', 'text', 'e.g. Kim McIntyre')}
        ${inp('greet', 'Email greeting name (optional)', 'text', 'Uses first name if blank')}
        ${inp('email', t === 're' ? 'Buyer email' : 'Owner email', 'email', '', 'inputmode="email" autocapitalize="off"')}
        <div class="grid2">${inp('inspDate', 'Inspection date', 'date')}${inp('reportDate', 'Report date', 'date')}</div>
        <label>1.0 Objective</label>
        <div id="objwrap"></div>
      </div></details>

      <details class="sec"><summary><span class="dot ${r.records ? 'done' : ''}"></span>1.2 System records</summary><div class="body">
        <p class="hint">${esc(TEXT.recordsIntro)}</p>
        ${ta('records', 'Documents (one per line)', 'Ministry of Health (Application to Construct) – Dated July 18, 1994\nBCUI Homeowner Declaration Form – Signed Aug 1, 2026', 4)}
        <p class="hint">Attach the filing PDFs and declaration form under "Attached documents" below so they're added to the end of the report.</p>
      </div></details>

      <details class="sec"><summary><span class="dot ${r.designed || r.asBuilt ? 'done' : ''}"></span>1.3 Type of sewage system</summary><div class="body">
        ${ta('designed', 'As designed', 'e.g. Type 1 Gravity. DDF 375 Imp Gal / 1705 L')}
        ${ta('asBuilt', 'As built', 'e.g. In general, the system type and components match the Filing on Record.')}
        ${photoBlock('systemPhotos')}
      </div></details>

      <h2>Components</h2>
      ${secHtml}
      ${extraHtml}
      <button type="button" class="sec" id="addx" style="width:100%">+ Add another section</button>

      <details class="sec"><summary><span class="dot ${r.conclusion ? 'done' : ''}"></span>1.5 Summary & conclusion</summary><div class="body">
        <label>Generally, and at the time of the site visit:</label>
        <div id="findings"></div>
        <button type="button" class="sec" id="addfind" style="width:100%">+ Add another finding</button>
        <p class="hint">Only the wording you pick prints on the report. The ROWP reference and the "i" details are for you only.</p>
        ${ta('conclusion', 'Conclusion', '')}
        ${ta('recommendations', 'Recommendations', '1. Main recommendation\n- detail point\n- detail point', 6)}
        <div class="row" style="margin-top:6px">${REC_LABELS.map(l => `<span class="row" style="flex:1 1 150px;flex-wrap:nowrap;gap:4px"><button type="button" class="sec" data-reclabel="${l.code}" style="flex:1">+ ${esc(l.term)}</button><button type="button" class="info" data-info="${l.code}" aria-label="ROWP details for ${esc(l.term)}">i</button></span>`).join('')}</div>
        <p class="hint">Start a line with "1." for a numbered item or "-" for a bullet. The buttons add a line starting with Improvement:, Caution: or Repair: (ROWP 8.4.2 g to i), printed in bold.</p>
      </div></details>

      <details class="sec"><summary><span class="dot ${(r.appendices || []).length || r.invoice ? 'done' : ''}"></span>Attached documents</summary><div class="body">
        <p class="hint">Filings, letters of certification, homeowner declaration form. These go at the end of the PDF (before the master sheet).</p>
        <div id="apx"></div>
        <label class="btn sec filebtn" style="width:100%;margin-top:8px">Attach PDF or photo<input type="file" accept="application/pdf,image/*" multiple id="addapx"></label>
        ${t === 'crd' ? `<h3 style="margin-top:18px">Invoice for CRD (the "Backup")</h3><p class="hint">Save the invoice PDF from QuickBooks to your phone, then pick it here. It's attached to the email the app sends to you, so you can forward both to the CRD. It isn't added to the report itself.</p><div id="inv"></div><label class="btn sec filebtn" style="width:100%;margin-top:8px">${r.invoice ? 'Replace invoice' : 'Attach invoice PDF'}<input type="file" accept="application/pdf,image/*" id="addinv"></label>` : ''}
      </div></details>

      <details class="sec"><summary><span class="dot done"></span>Owner maintenance master sheet</summary><div class="body">
        <p class="hint">Tick what this system has. Each ticked item gets its own checklist on the master sheet.</p>
        ${MASTER.map(m => { const d = r.master[m.key] || {}; return `<div class="mrow"><input type="checkbox" id="m-${m.key}" data-f="master.${m.key}.on" ${d.on ? 'checked' : ''}><label for="m-${m.key}" style="margin:0">${esc(m.name)}</label>
          ${m.vol || m.model ? `<div class="opts">${m.model ? `<input data-f="master.${m.key}.model" placeholder="Model e.g. Bionest BN500" value="${esc(d.model || '')}" aria-label="${esc(m.name)} model">` : ''}${m.vol ? `<input data-f="master.${m.key}.vol" placeholder="Volume e.g. 600 Imp. Gal" value="${esc(d.vol || '')}" aria-label="${esc(m.name)} volume">` : ''}</div>` : ''}</div>`; }).join('')}
      </div></details>

      <div class="actions">
        <button type="button" class="sec" id="preview">Preview PDF</button>
        <button type="button" class="green" id="approve">Approve report</button>
      </div>
      <button type="button" class="danger" id="delrep" style="width:100%;margin:20px 0 40px">Delete this report</button>
      </form>
      <div id="pdfout"></div>`;

    drawObjective(); drawAppendices(); drawFindings(); drawEst();
    for (const el of view.querySelectorAll('[data-photos]')) drawPhotos(el);
    bindEditor();
  }

  function drawObjective() {
    const w = $('#objwrap'); if (!w) return;
    if (cur.objective) {
      w.innerHTML = `<div class="dict"><textarea id="f-objective" data-f="objective" rows="6">${esc(cur.objective)}</textarea>${SR ? '<button type="button" class="mic" data-mic="objective" aria-label="Dictate">&#127908;</button>' : ''}</div><button type="button" class="ghost" id="objreset">Use standard wording again</button>`;
    } else {
      w.innerHTML = `<div class="card small" style="margin:4px 0">${esc(PDFGen.fill(objTemplate(cur), cur)).replace(/\*\*/g, '')}</div><button type="button" class="ghost" id="objedit">Change the wording for this report</button>`;
    }
  }
  function drawFindings() {
    const w = $('#findings'); if (!w) return;
    w.innerHTML = cur.findings.map((f, i) => {
      const def = FINDINGS.find(x => x.code === f.code);
      return `<div class="find"><div class="row" style="flex-wrap:nowrap;gap:6px"><select data-find="${i}" aria-label="Finding ${i + 1}" style="flex:1"><option value="">Choose a finding…</option>${FINDINGS.map(x => `<option value="${x.code}" ${x.code === f.code ? 'selected' : ''}>${esc(x.term)}</option>`).join('')}<option value="custom" ${f.code === 'custom' ? 'selected' : ''}>Custom (type or dictate)</option></select>
        ${def ? `<button type="button" class="info" data-info="${def.code}" aria-label="ROWP details">i</button>` : ''}<button type="button" class="ghost" data-delfind="${i}" aria-label="Remove finding" style="flex:none;color:#c62828">&#10005;</button></div>
        ${def ? `<p class="tag">ROWP 8.4.2 (${def.code})</p>` : ''}
        ${f.code === 'custom' ? `<div class="dict" style="margin-top:8px"><textarea id="f-findings.${i}.text" data-f="findings.${i}.text" rows="2" placeholder="Type or dictate">${esc(f.text || '')}</textarea>${SR ? `<button type="button" class="mic" data-mic="findings.${i}.text" aria-label="Dictate">&#127908;</button>` : ''}</div>` : ''}</div>`;
    }).join('');
  }
  function showInfo(code) {
    const it = FINDINGS.concat(REC_LABELS).find(x => x.code === code); if (!it) return;
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><b>ROWP 8.4.2 (${it.code}) ${esc(it.term)}</b> <span class="tag">(for you only, not printed)</span>${it.code <= 'f' ? '<p>This is when:</p>' : ''}<ul>${it.detail.map(d => d.startsWith('\u2013') ? `<li class="sub">${esc(d.slice(1).trim())}</li>` : `<li>${esc(d)}</li>`).join('')}</ul><button type="button" style="width:100%">Close</button></div>`;
    m.onclick = e => { if (e.target === m || e.target.tagName === 'BUTTON') m.remove(); };
    document.body.appendChild(m);
  }
  async function drawAppendices() {
    const a = $('#apx');
    if (a) a.innerHTML = (cur.appendices || []).map((x, i) => `<div class="att"><span>${esc(x.name)}</span><button type="button" class="ghost" data-apup="${i}">&#8593;</button><button type="button" class="danger" data-apdel="${i}">Remove</button></div>`).join('') || '<p class="hint">Nothing attached yet.</p>';
    const v = $('#inv');
    if (v) v.innerHTML = cur.invoice ? `<div class="att"><span>${esc(cur.invoice.name)}</span><button type="button" class="danger" id="invdel">Remove</button></div>` : '<p class="hint">No invoice attached yet.</p>';
  }

  function refreshNo() {
    if (!cur.customNo) cur.projectNo = fmtNo(cur.type, cur.num, cur.year);
    const p = $('#pno'); if (p) p.textContent = cur.projectNo;
    setTitle(cur.projectNo);
  }

  function bindEditor() {
    const form = $('#form');
    // Keep the text box focused when the mic is tapped (on iPhone the first tap otherwise just closes the keyboard).
    const keep = e => { if (e.target.closest('.mic')) e.preventDefault(); };
    form.addEventListener('pointerdown', keep); form.addEventListener('mousedown', keep);
    form.addEventListener('input', e => {
      const el = e.target;
      if (el.dataset.cap != null) {
        const box = el.closest('[data-photos]'); const arr = getPath(cur, box.dataset.photos);
        arr[+el.dataset.cap].caption = el.value; return save();
      }
      const f = el.dataset.f; if (!f) return;
      let v = el.type === 'checkbox' ? el.checked : el.value;
      if (f === 'num' || f === 'year') v = parseInt(v, 10) || '';
      setPath(cur, f, v);
      if (['num', 'year', 'type'].includes(f)) refreshNo();
      if (['address', 'inspDate', 'crdConf', 'reason', 'type'].includes(f) && !cur.objective) drawObjective();
      if (f === 'address' || (f.startsWith(EST) && f !== `${EST}.text`)) drawEst();
      const det = el.closest('details[data-sec]');
      if (det) { det.querySelector('.dot').classList.toggle('done', sectionDone(det.dataset.sec)); if (f.endsWith('.on')) det.classList.toggle('off', !v); }
      save();
    });
    form.addEventListener('change', async e => {
      const el = e.target;
      if (el.dataset.f === 'type' || el.dataset.f === 'reason') { save(true); return editor(cur.id); }
      if (el.dataset.find != null) { const f = cur.findings[+el.dataset.find]; f.code = el.value; save(true); drawFindings(); if (f.code === 'custom') { const t = document.getElementById(`f-findings.${el.dataset.find}.text`); if (t) t.focus(); } return; }
      if (el.dataset.add) {
        const files = [...el.files]; el.value = '';
        if (!files.length) return;
        busy(true, 'Adding photos…');
        try {
          const arr = getPath(cur, el.dataset.add) || [];
          for (const file of files) { const blob = await toJpeg(file); arr.push({ id: await putBlob(blob, file.name), caption: '' }); }
          setPath(cur, el.dataset.add, arr); save(true);
          await drawPhotos(el.closest('[data-photos]'));
          const det = el.closest('details[data-sec]'); if (det) det.querySelector('.dot').classList.toggle('done', sectionDone(det.dataset.sec));
        } catch (err) { toast('Could not add that photo'); console.error(err); }
        busy(false);
      }
      if (el.id === 'addapx' || el.id === 'addinv') {
        const files = [...el.files]; el.value = '';
        busy(true, 'Attaching…');
        for (const file of files) {
          const blob = file.type === 'application/pdf' ? file : await toJpeg(file, 2200, 0.85);
          const item = { id: await putBlob(blob, file.name), name: file.name, type: blob.type };
          if (el.id === 'addinv') cur.invoice = item; else cur.appendices.push(item);
        }
        save(true); busy(false); drawAppendices();
      }
    });
    form.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.mic) return dictate(b);
      if (b.dataset.info) return showInfo(b.dataset.info);
      if (b.id === 'pumptable') return showPumpTable();
      if (b.dataset.est) {
        const x = cur.sections.scum.est = cur.sections.scum.est || {}, a = b.dataset.est;
        stopDictation();
        if (a === 'edit') { x.text = PumpEst.evaluate(cur).auto; x.custom = true; }
        if (a === 'reset') { x.text = ''; x.custom = false; }
        if (a === 'omit') x.omit = true;
        if (a === 'back') x.omit = false;
        save(true); return drawEst();
      }
      if (b.id === 'addfind') { cur.findings.push({ code: '' }); save(true); return drawFindings(); }
      if (b.dataset.delfind) { cur.findings.splice(+b.dataset.delfind, 1); if (!cur.findings.length) cur.findings.push({ code: '' }); save(true); return drawFindings(); }
      if (b.dataset.reclabel) {
        const l = REC_LABELS.find(x => x.code === b.dataset.reclabel), t = $('#f-recommendations');
        t.value = t.value.replace(/\s+$/, '') + (t.value.trim() ? '\n' : '') + l.term + ': ';
        t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); t.setSelectionRange(t.value.length, t.value.length); return;
      }
      if (b.dataset.ph) {
        const box = b.closest('[data-photos]'), i = +b.closest('.ph').dataset.i, arr = getPath(cur, box.dataset.photos);
        if (b.dataset.ph === 'del') { if (!confirm('Remove this photo?')) return; const [p] = arr.splice(i, 1); if (!p.shared) DB.del('blobs', p.id); }
        if (b.dataset.ph === 'up' && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
        if (b.dataset.ph === 'size') arr[i].size = arr[i].size === 'full' ? 'half' : arr[i].size === 'half' ? undefined : 'full';
        save(true); return drawPhotos(box);
      }
      if (b.dataset.diag) {
        const box = b.closest('[data-photos]'), pick = box.querySelector('.diagpick');
        if (pick.innerHTML) { pick.innerHTML = ''; return; }
        pick.innerHTML = `<p class="hint">Tap a diagram to add it:</p><div class="photos">${S.diagrams.map((d, i) => `<div class="ph" data-dg="${i}" style="cursor:pointer"><img alt="" data-blob="${esc(d.id)}"><p class="small pad" style="margin:0">${esc(d.caption)}</p></div>`).join('')}</div>`;
        for (const img of pick.querySelectorAll('img')) img.src = await blobUrl(img.dataset.blob);
        pick.onclick = ev => { const c = ev.target.closest('[data-dg]'); if (!c) return; const d = S.diagrams[+c.dataset.dg]; const arr = getPath(cur, box.dataset.photos); arr.push({ id: d.id, caption: d.caption, shared: true, size: 'full' }); save(true); pick.innerHTML = ''; drawPhotos(box); };
        return;
      }
      if (b.id === 'objedit') { cur.objective = PDFGen.fill(objTemplate(cur), cur); save(true); return drawObjective(); }
      if (b.id === 'objreset') { cur.objective = ''; save(true); return drawObjective(); }
      if (b.id === 'addx') { cur.extraSections.push({ title: '', notes: '', photos: [] }); save(true); return editor(cur.id); }
      if (b.dataset.delx) { if (!confirm('Remove this section and its photos?')) return; cur.extraSections.splice(+b.dataset.delx, 1); save(true); return editor(cur.id); }
      if (b.dataset.apdel) { const [x] = cur.appendices.splice(+b.dataset.apdel, 1); DB.del('blobs', x.id); save(true); return drawAppendices(); }
      if (b.dataset.apup) { const i = +b.dataset.apup; if (i > 0) [cur.appendices[i - 1], cur.appendices[i]] = [cur.appendices[i], cur.appendices[i - 1]]; save(true); return drawAppendices(); }
      if (b.id === 'invdel') { DB.del('blobs', cur.invoice.id); cur.invoice = null; save(true); return drawAppendices(); }
      if (b.id === 'preview') return preview();
      if (b.id === 'approve') return approve();
      if (b.id === 'delrep') return delReport();
    });
  }

  // Dictation: always ADDS to what is already in the box. Works one phrase at a time and keeps
  // listening (restarts after each pause) until the mic is tapped again. Safari on iPhone
  // handles this better than one long session.
  let dict = null; // { btn, el, rec, base, on }
  function stopDictation() {
    if (!dict) return;
    const d = dict; dict = null; d.on = false;
    d.btn.classList.remove('on');
    try { d.rec && d.rec.stop(); } catch (e) { /* already stopped */ }
  }
  function joinText(base, add) {
    add = add.trim(); if (!add) return base;
    if (!base.trim() || /[.!?:]\s*$/.test(base) || /\n\s*$/.test(base)) add = add.charAt(0).toUpperCase() + add.slice(1);
    return base + (base && !/\s$/.test(base) ? ' ' : '') + add;
  }
  function dictate(btn) {
    const same = dict && dict.btn === btn;
    stopDictation();
    if (same) return; // second tap on the same mic = stop
    const el = document.getElementById('f-' + btn.dataset.mic);
    if (!el) return;
    const d = dict = { btn, el, on: true, base: el.value, fails: 0 };
    const startRound = () => {
      if (!d.on) return;
      const rec = d.rec = new SR();
      rec.lang = 'en-CA'; rec.continuous = false; rec.interimResults = true; rec.maxAlternatives = 1;
      d.base = d.el.value;
      rec.onresult = ev => {
        let txt = '';
        for (let i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
        d.el.value = joinText(d.base, txt);
        d.el.dispatchEvent(new Event('input', { bubbles: true }));
        d.fails = 0;
      };
      rec.onerror = ev => {
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { toast('Microphone not allowed. Use the mic on your keyboard instead.', 4500); d.on = false; }
        else if (ev.error !== 'no-speech' && ev.error !== 'aborted') d.fails++;
      };
      rec.onend = () => {
        if (d.on && dict === d && d.fails < 3) { try { startRound(); return; } catch (e) { /* fall through */ } }
        if (dict === d) stopDictation();
      };
      rec.start();
    };
    try { startRound(); btn.classList.add('on'); toast('Listening… tap the mic again to stop'); }
    catch (err) { dict = null; btn.classList.remove('on'); toast('Dictation not available here. Use the mic on your keyboard.', 4500); }
  }
  // Stop listening if you leave the screen or the app.
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopDictation(); });
  window.addEventListener('hashchange', stopDictation);

  function fileName(r) { return `BC Underground Inc ${r.projectNo.replace(/-/g, '_')} ${(r.address || '').split(',')[0]} Combined.pdf`.replace(/[\\/:*?"<>|]/g, ''); }
  async function makePdf(r) {
    const bytes = await PDFGen.build(r, S, { signed: r.status !== 'draft' });
    return new File([bytes], fileName(r), { type: 'application/pdf' });
  }
  async function preview() {
    save(true);
    busy(true, 'Building PDF…');
    try {
      const file = await makePdf(cur);
      const url = URL.createObjectURL(file);
      $('#pdfout').innerHTML = `<div class="card"><h3>PDF ready</h3><p class="small muted">Draft preview: your stamp is added once you approve the report.</p><p class="small muted">${esc(file.name)} · ${(file.size / 1048576).toFixed(1)} MB</p><div class="row"><a class="btn" href="${url}" target="_blank" rel="noopener">Open PDF</a><button class="sec" id="sharepdf">Save / share</button></div></div>`;
      $('#sharepdf').onclick = () => shareFiles([file], file.name);
      $('#pdfout').scrollIntoView({ behavior: 'smooth' });
    } catch (err) { console.error(err); toast('Could not build the PDF: ' + err.message, 5000); }
    busy(false);
  }
  async function shareFiles(files, title, text) {
    if (navigator.canShare && navigator.canShare({ files })) {
      try { await navigator.share({ files, title, text }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
    }
    for (const f of files) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
    return true;
  }

  function problems(r) {
    const p = [];
    if (!r.address) p.push('property address');
    if (!r.toName) p.push(r.type === 're' ? 'buyer name' : 'owner name');
    if (!r.email) p.push(r.type === 're' ? 'buyer email' : 'owner email');
    if (r.type === 'crd' && !r.crdConf) p.push('CRD Confirmation Number');
    if (r.type === 'crd' && !r.invoice) p.push('CRD invoice (the "Backup")');
    const sc = r.sections.scum, est = (sc && sc.est) || {};
    if (sc && sc.on && (sectionDone('scum') || sc.pump || est.size || est.people) && !est.omit && !est.custom && !PumpEst.line(r)) p.push(`pump-out estimate (${PumpEst.evaluate(r).missing.join(', ')})`);
    return p;
  }
  async function approve() {
    const p = problems(cur);
    if (p.length && !confirm(`Still missing: ${p.join(', ')}.\n\nApprove anyway?`)) return;
    if (!confirm(`Approve this report? Next you'll email the PDF to ${S.email}. You can still un-approve it to make changes.`)) return;
    cur.status = 'approved'; cur.approvedAt = Date.now(); cur.wording = 2; cur.sent = {};
    save(true);
    swap(`#send/${cur.id}`);
  }
  async function delReport() {
    if (!confirm('Delete this report and all its photos? This cannot be undone.')) return;
    const r = cur;
    const ids = [...(r.systemPhotos || []), ...Object.values(r.sections).flatMap(s => s.photos || []), ...(r.extraSections || []).flatMap(s => s.photos || [])].filter(p => !p.shared).map(p => p.id)
      .concat((r.appendices || []).map(a => a.id), r.invoice ? [r.invoice.id] : []);
    for (const id of ids) await DB.del('blobs', id);
    await DB.del('reports', r.id);
    cur = null; toast('Report deleted'); go('');
  }

  // ---------- send ----------
  // Marek's rule: the app only ever emails the PDF to his own inbox. He forwards it himself.
  function emailsFor(r) {
    const vars = { conf: r.crdConf, projectNo: r.projectNo, address: r.address, first: r.greet || firstName(r.toName) };
    const f = t => (t || '').replace(/\{(\w+)\}/g, (_, k) => vars[k] || '');
    return [{ key: 'me', label: `To you, ready to forward to ${r.type === 're' ? 'the buyer' : 'the owner'}${r.toName ? ` (${r.toName})` : ''}`, to: S.email, subject: f(S.clientSubject), body: f(S.clientBody), invoice: r.type === 'crd' }];
  }
  async function sendView(id) {
    cur = await DB.get('reports', id);
    if (!cur) return go('');
    if (cur.status === 'draft') return swap(`#r/${id}`);
    const r = cur;
    setTitle(r.projectNo);
    const emails = emailsFor(r);
    view.innerHTML = `
      ${r.status === 'sent' ? `<div class="banner ok"><b>Emailed to you</b> ${esc(when(r.sentAt))}. Forward it from your inbox when you're ready.</div>` :
        `<div class="banner wait"><b>Approved ${esc(when(r.approvedAt))}</b><br>Email the PDF to yourself below.</div>`}
      <div class="card"><b>${esc(r.address || '')}</b><div class="small muted">${esc(TYPES[r.type])} · ${esc(r.toName || '')}${r.email ? ' · ' + esc(r.email) : ''}</div>
        <div id="pdfstate" class="small muted" style="margin:8px 0">Preparing PDF…</div>
        <div class="row"><button class="sec" id="open" disabled>Open PDF</button><button class="sec" id="savepdf" disabled>Save / share PDF</button></div>
      </div>
      ${emails.map(e => `<div class="email ${r.sent[e.key] ? 'sent' : ''}"><b>${esc(e.label)}</b>
        <div class="small">To: <b>${esc(e.to)}</b></div>
        <div class="small">Subject: ${esc(e.subject)}</div><pre>${esc(e.body)}</pre>
        <div class="small muted">Attachments: report PDF${e.invoice ? (r.invoice ? ` + ${esc(r.invoice.name)}` : ' (no invoice attached)') : ''}</div>
        <div class="row" style="margin-top:8px">
          <button data-share="${e.key}">Email PDF to me</button>
          <a class="btn sec" href="mailto:${encodeURIComponent(e.to || '')}?subject=${encodeURIComponent(e.subject)}&body=${encodeURIComponent(e.body)}">Open email (attach PDF yourself)</a>
        </div>
        <label class="check"><input type="checkbox" data-sent="${e.key}" ${r.sent[e.key] ? 'checked' : ''}> Emailed to me</label></div>`).join('')}
      <p class="hint">"Email PDF to me" copies ${esc(S.email)} first. Pick Gmail, then paste the address into the To line. The message is already written to the client, so you can forward it as is.</p>
      <button class="sec" id="gohome" style="width:100%;margin:16px 0 0">Back to start page</button>
      ${r.status !== 'sent' ? '<button class="danger" id="unapprove" style="width:100%;margin:16px 0">Un-approve and edit</button>' : '<button class="sec" id="unapprove" style="width:100%;margin:16px 0">Re-open for editing</button>'}`;

    let file, inv;
    makePdf(r).then(async f => {
      file = f;
      if (r.invoice) { const rec = await DB.get('blobs', r.invoice.id); if (rec) inv = new File([rec.blob], r.invoice.name, { type: rec.blob.type }); }
      const st = $('#pdfstate'); if (!st) return;
      st.textContent = `${f.name} · ${(f.size / 1048576).toFixed(1)} MB`;
      const url = URL.createObjectURL(f);
      $('#open').disabled = false; $('#open').onclick = () => window.open(url, '_blank');
      $('#savepdf').disabled = false; $('#savepdf').onclick = () => shareFiles([f], f.name);
    }).catch(err => { const st = $('#pdfstate'); if (st) st.textContent = 'Could not build PDF: ' + err.message; });

    view.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'gohome') return swap('');
      if (b.id === 'unapprove') { if (!confirm('Move this report back to draft so you can edit it? You\'ll need to approve it again.')) return; r.status = 'draft'; save(true); return swap(`#r/${id}`); }
      if (b.dataset.share) {
        if (!file) return toast('PDF is still being prepared…');
        const em = emails.find(x => x.key === b.dataset.share);
        try { if (em.to) await navigator.clipboard.writeText(em.to); } catch (err) { /* ignore */ }
        const files = em.invoice && inv ? [file, inv] : [file];
        const ok = await shareFiles(files, em.subject, em.body);
        if (ok && em.to) toast('Address copied. Paste it into the To line.', 4000);
      }
    };
    view.onchange = e => {
      const c = e.target.closest('[data-sent]'); if (!c) return;
      r.sent[c.dataset.sent] = c.checked;
      c.closest('.email').classList.toggle('sent', c.checked);
      if (emails.every(x => r.sent[x.key])) { r.status = 'sent'; r.sentAt = Date.now(); save(true); toast('Marked as emailed'); sendView(id); }
      else { if (r.status === 'sent') r.status = 'approved'; save(true); }
    };
  }

  // ---------- settings ----------
  async function settingsView() {
    cur = null;
    setTitle('Settings');
    const year = new Date().getFullYear();
    const sf = (k, label, type, extra) => `<label for="s-${k}">${esc(label)}</label><input id="s-${k}" data-s="${k}" type="${type || 'text'}" value="${esc(S[k] || '')}" ${extra || ''}>`;
    const st = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null;
    const persisted = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : false;
    view.innerHTML = `
      <div class="card"><h3>Report sign-off</h3>${sf('inspector', 'Name and title')}${sf('reg', 'Registration')}${sf('phone', 'Phone')}${sf('email', 'Email')}
        <label>Stamp / signature image (your ROWP stamp is used if you don't choose one; it's added only after you approve a report)</label><div id="stamp"></div>
        <label class="btn sec filebtn" style="margin-top:6px">Choose image<input type="file" accept="image/*" id="stampin"></label></div>
      <div class="card"><h3>Project numbers</h3><label for="s-start">Lowest number for ${year}</label><input id="s-start" type="number" inputmode="numeric" value="${esc((S.startNumber || {})[year] || 1)}">
        <p class="hint">New reports use the next number after the highest one in the app, but never lower than this.</p></div>
      <div class="card"><h3>Report email wording</h3><p class="hint">The PDF is emailed to the address under Report sign-off, written so you can forward it to the client.</p>${sf('clientSubject', 'Subject')}<label for="s-clientBody">Message</label><textarea id="s-clientBody" data-s="clientBody" rows="5">${esc(S.clientBody)}</textarea>
        <p class="hint">{first} = first name, {address}, {projectNo}. Your mail app adds your signature.</p></div>
      <div class="card"><h3>Saved diagrams</h3><p class="hint">Pictures you reuse in many reports, like "Typical Type 1 Gravity System" or a septic tank cross-section. Add them once here, then use "Add diagram" in any section.</p>
        <div class="photos" id="diags"></div><label class="btn sec filebtn">Add diagram<input type="file" accept="image/*" multiple id="diagin"></label></div>
      <div class="card"><h3>Backup</h3><p class="hint">Reports are stored only on this phone${persisted ? ', and the phone has been asked to keep them' : ''}. ${st ? `Using ${(st.usage / 1048576).toFixed(0)} MB.` : ''} If you lose or replace your phone, the reports go with it, so save a backup file now and then (to Files, iCloud Drive or your computer).</p>
        <div class="row"><button class="sec" id="export">Save backup file</button><label class="btn sec filebtn">Restore backup<input type="file" accept=".json,application/json" id="import"></label></div></div>
      <p class="hint pad">BCU Inspections · version ${esc(window.APP_VERSION || '')}</p>`;
    const drawStamp = async () => { $('#stamp').innerHTML = S.stampId ? `<div class="att"><img src="${await blobUrl(S.stampId)}" alt="" style="height:60px"><span></span><button class="danger" id="stampdel">Remove</button></div>` : '<p class="hint">None</p>'; };
    const drawDiags = async () => {
      $('#diags').innerHTML = S.diagrams.map((d, i) => `<div class="ph"><img alt="" data-blob="${esc(d.id)}"><textarea data-dcap="${i}" placeholder="Caption">${esc(d.caption)}</textarea><div class="tools"><span></span><button class="del" data-ddel="${i}">Remove</button></div></div>`).join('');
      for (const img of $('#diags').querySelectorAll('img')) img.src = await blobUrl(img.dataset.blob);
    };
    drawStamp(); drawDiags();
    view.oninput = e => {
      const el = e.target;
      if (el.dataset.s) { S[el.dataset.s] = el.value; saveSettings(); }
      if (el.id === 's-start') { S.startNumber = Object.assign({}, S.startNumber, { [year]: parseInt(el.value, 10) || 1 }); saveSettings(); }
      if (el.dataset.dcap) { S.diagrams[+el.dataset.dcap].caption = el.value; saveSettings(); }
    };
    view.onchange = async e => {
      const el = e.target;
      if (el.id === 'stampin' && el.files[0]) { S.stampId = await putBlob(await toJpeg(el.files[0], 800, 0.9), 'stamp'); await saveSettings(); drawStamp(); }
      if (el.id === 'diagin') { for (const f of el.files) S.diagrams.push({ id: await putBlob(await toJpeg(f, 1800, 0.85), f.name), caption: f.name.replace(/\.[^.]+$/, '') }); await saveSettings(); drawDiags(); }
      if (el.id === 'import' && el.files[0]) importBackup(el.files[0]);
      el.value && (el.value = '');
    };
    view.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'stampdel') { S.stampId = null; await saveSettings(); drawStamp(); }
      if (b.dataset.ddel) { if (!confirm('Remove this saved diagram? Reports that already use it will lose it.')) return; S.diagrams.splice(+b.dataset.ddel, 1); await saveSettings(); drawDiags(); }
      if (b.id === 'export') exportBackup();
    };
  }

  const b64 = blob => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); });
  async function exportBackup() {
    busy(true, 'Making backup…');
    const reports = await DB.all('reports'), blobs = await DB.all('blobs');
    const out = { app: 'bcu-inspections', v: 1, at: Date.now(), settings: S, reports, blobs: [] };
    for (const b of blobs) out.blobs.push({ id: b.id, name: b.name, data: await b64(b.blob) });
    const file = new File([JSON.stringify(out)], `BCU Inspections backup ${today()}.json`, { type: 'application/json' });
    busy(false);
    shareFiles([file], file.name);
  }
  async function importBackup(file) {
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== 'bcu-inspections') throw new Error('Not a BCU Inspections backup');
      if (!confirm(`Restore ${data.reports.length} reports from this backup? Reports with the same project will be replaced by the backup copy.`)) return;
      busy(true, 'Restoring…');
      for (const b of data.blobs) { const blob = await (await fetch(b.data)).blob(); await DB.put('blobs', { id: b.id, name: b.name, blob }); }
      for (const r of data.reports) await DB.put('reports', r);
      S = Object.assign({}, S, data.settings); await saveSettings();
      busy(false); toast('Backup restored'); go('');
    } catch (err) { busy(false); toast('Could not restore: ' + err.message, 5000); }
  }

  // ---------- start ----------
  (async () => {
    try {
      await loadSettings();
      if (location.hash) history.replaceState(null, '', location.pathname + location.search); // always open on the start page
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      render();
      PDFGen.loadAssets().catch(() => {});
    } catch (err) { view.innerHTML = `<p class="pad">Could not start: ${esc(err.message)}</p>`; }
    if ('serviceWorker' in navigator) {
      const had = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('sw.js').then(reg => reg.update()).catch(() => {});
      // A new version arrived: switch to it straight away if you're on the start page, otherwise next time you go back to it.
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; window.__updateReady = true; if (!location.hash) location.reload(); });
    }
    // re-check due reports when coming back to the app
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !location.hash) render(); });
  })();
})();
