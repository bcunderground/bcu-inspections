// Builds the branded report PDF on the phone (no internet needed).
const PDFGen = (() => {
  const BODY = 10, W = 612, H = 792, ML = 72, MR = 72, CW = W - ML - MR, TOP = H - 128, BOTTOM = 72;
  const ORANGE = [0.77, 0.35, 0.07], FOOTBLUE = [0.18, 0.33, 0.59], BLACK = [0, 0, 0], GREY = [0.55, 0.57, 0.6], RED = [0.9, 0.1, 0.1], LINKBLUE = [0.02, 0.39, 0.76];
  let assets;

  async function loadAssets() {
    if (assets) return assets;
    const get = async u => new Uint8Array(await (await fetch(u)).arrayBuffer());
    const [r, b, i, bi, logo, stamp] = await Promise.all(['fonts/Carlito-Regular.ttf', 'fonts/Carlito-Bold.ttf', 'fonts/Carlito-Italic.ttf', 'fonts/Carlito-BoldItalic.ttf', 'img/logo.jpg', 'img/stamp.png'].map(get));
    assets = { r, b, i, bi, logo, stamp };
    return assets;
  }

  const MONTHS = ['Jan', 'Feb', 'March', 'April', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
  function fmtDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return `${MONTHS[m - 1]} ${d}, ${y}`;
  }

  function fill(tpl, r) {
    return (tpl || '').replace(/\{(\w+)\}/g, (_, k) => {
      const v = ({ inspDate: fmtDate(r.inspDate), reportDate: fmtDate(r.reportDate), address: r.address, conf: r.crdConf, projectNo: r.projectNo })[k];
      return v == null || v === '' ? `[${k}]` : v;
    });
  }

  class Flow {
    constructor(doc, f, logo, charset) {
      this.doc = doc; this.f = f; this.logo = logo; this.charset = charset;
      this.page = null; this.y = 0;
    }
    clean(s) {
      return String(s || '').replace(/\r/g, '').replace(/\t/g, '    ').split('').map(c => {
        const cp = c.codePointAt(0);
        if (c === '\n') return c;
        return this.charset.has(cp) ? c : (/[‘’]/.test(c) ? "'" : /[“”]/.test(c) ? '"' : '');
      }).join('');
    }
    newPage(first) {
      const p = this.page = this.doc.addPage([W, H]);
      const lw = 244, lh = lw * this.logo.height / this.logo.width;
      p.drawImage(this.logo, { x: ML, y: H - 34 - lh, width: lw, height: lh });
      const site = 'www.bcunderground.ca';
      const sw = this.f.i.widthOfTextAtSize(site, 12);
      p.drawText(site, { x: W - MR - sw, y: H - 92, size: 12, font: this.f.i, color: rgb(...ORANGE) });
      p.drawText('BC Underground Inc', { x: ML, y: 38, size: 10.5, font: this.f.i, color: rgb(...FOOTBLUE) });
      const fw = this.f.i.widthOfTextAtSize(site, 10.5);
      p.drawText(site, { x: W - MR - fw, y: 38, size: 10.5, font: this.f.i, color: rgb(...FOOTBLUE) });
      this.y = first ? H - 132 : TOP;
    }
    ensure(h) { if (this.y - h < BOTTOM) this.newPage(); }
    gap(h) { this.y -= h; }
    font(b, i) { return b && i ? this.f.bi : b ? this.f.b : i ? this.f.i : this.f.r; }
    // markup: **bold** toggles bold.
    tokens(text, o) {
      const out = [];
      const parts = this.clean(text).split('**');
      parts.forEach((part, idx) => {
        const bold = !!o.bold !== (idx % 2 === 1);
        let it = false; if (idx % 2 === 1 && part.startsWith('~')) { part = part.slice(1); it = true; } // **~text** = bold italic
        part.split(/(\s+)/).forEach(w => { if (w) out.push({ w, bold, it, space: /^\s+$/.test(w) }); });
      });
      return out;
    }
    lines(text, o, width) {
      const size = o.size || BODY, res = [];
      for (const para of String(text || '').split('\n')) {
        const toks = this.tokens(para, o);
        let line = [], lw = 0;
        for (const t of toks) {
          const tw = this.font(t.bold, o.italic || t.it).widthOfTextAtSize(t.w, size);
          if (t.space) { if (line.length) { line.push({ ...t, tw }); lw += tw; } continue; }
          if (lw + tw > width && line.length) {
            while (line.length && line[line.length - 1].space) lw -= line.pop().tw;
            res.push({ toks: line, w: lw }); line = []; lw = 0;
          }
          if (tw > width) { // very long word: hard split
            let s = t.w;
            while (s) { const fnt = this.font(t.bold, o.italic); let n = s.length; while (n > 1 && fnt.widthOfTextAtSize(s.slice(0, n), size) > width) n--; const piece = s.slice(0, n), pw = fnt.widthOfTextAtSize(piece, size); res.push({ toks: [{ ...t, w: piece, tw: pw }], w: pw }); s = s.slice(n); }
            continue;
          }
          line.push({ ...t, tw }); lw += tw;
        }
        while (line.length && line[line.length - 1].space) lw -= line.pop().tw;
        res.push({ toks: line, w: lw });
      }
      return res;
    }
    text(text, o = {}) {
      if (text == null || String(text).trim() === '') return;
      const size = o.size || BODY, lh = size * (o.lh || 1.36), indent = o.indent || 0, width = (o.width || CW) - indent;
      const color = rgb(...(o.color || BLACK));
      const ls = this.lines(text, o, width);
      ls.forEach((ln, idx) => {
        this.ensure(lh + (idx === 0 && o.keep ? o.keep : 0));
        let x = ML + indent;
        if (o.align === 'center') x = ML + indent + (width - ln.w) / 2;
        if (o.align === 'right') x = ML + indent + width - ln.w;
        if (idx === 0 && o.bullet) {
          this.page.drawText(o.bullet, { x: ML + indent - (o.bulletW || 16), y: this.y - size, size, font: this.f.r, color });
        }
        for (const t of ln.toks) {
          if (!t.space) this.page.drawText(t.w, { x, y: this.y - size, size, font: this.font(t.bold, o.italic || t.it), color });
          x += t.tw;
        }
        if (o.underline && ln.w) {
          const x0 = o.align === 'center' ? ML + indent + (width - ln.w) / 2 : ML + indent;
          this.page.drawLine({ start: { x: x0, y: this.y - size - 1.5 }, end: { x: x0 + ln.w, y: this.y - size - 1.5 }, thickness: 0.6, color });
        }
        this.y -= lh;
      });
      this.y -= (o.after == null ? 8 : o.after);
    }
    heading(t, o = {}) { this.gap(o.before == null ? 10 : o.before); this.text(t, { bold: true, size: o.size || 10.5, keep: 60, underline: o.underline, after: o.after == null ? 10 : o.after, color: o.color, align: o.align }); }
    async image(img, caption, maxW, maxH, x) {
      const s = Math.min(maxW / img.width, maxH / img.height, 1.5);
      const w = img.width * s, h = img.height * s;
      return { w, h };
    }
  }

  // Lay out photos: 'full' = one per row, 'half' = two per row.
  async function photos(fl, list, getImg) {
    const items = [];
    for (const p of list || []) {
      const img = await getImg(p.id);
      if (img) items.push({ img, cap: p.caption || '', size: p.size || (img.width >= img.height ? 'full' : 'half') });
    }
    let i = 0;
    while (i < items.length) {
      const a = items[i];
      const pair = a.size === 'half' && items[i + 1] && items[i + 1].size === 'half' ? [a, items[i + 1]] : [a];
      const maxW = pair.length === 2 ? (CW - 18) / 2 : (a.size === 'half' ? CW * 0.55 : CW * 0.82);
      const maxH = pair.length === 2 ? 260 : (a.size === 'half' ? 300 : 300);
      const dims = pair.map(it => { const s = Math.min(maxW / it.img.width, maxH / it.img.height); return { w: it.img.width * s, h: it.img.height * s }; });
      const capH = Math.max(...pair.map((it, k) => it.cap ? fl.lines(it.cap, { italic: true, size: 9.5 }, dims[k].w + 20).length * 12 : 0));
      const rowH = Math.max(...dims.map(d => d.h)) + capH + 6;
      fl.ensure(rowH + 6);
      const totalW = dims.reduce((s, d) => s + d.w, 0) + (pair.length - 1) * 18;
      let x = ML + (CW - totalW) / 2;
      const top = fl.y;
      pair.forEach((it, k) => {
        const d = dims[k];
        fl.page.drawImage(it.img, { x, y: top - d.h, width: d.w, height: d.h });
        if (it.cap) {
          const saveY = fl.y; fl.y = top - d.h - 4;
          const cw = d.w + 20, cl = fl.lines(it.cap, { italic: true, size: 9.5 }, cw);
          cl.forEach(ln => { let cx = x + (d.w - ln.w) / 2; ln.toks.forEach(t => { if (!t.space) fl.page.drawText(t.w, { x: cx, y: fl.y - 10, size: 9.5, font: fl.f.i }); cx += t.tw; }); fl.y -= 12; });
          fl.y = saveY;
        }
        x += d.w + 18;
      });
      fl.y = top - rowH - 10;
      i += pair.length;
    }
  }

  async function build(r, S, opts = {}) {
    const A = await loadAssets();
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const f = {
      r: await doc.embedFont(A.r, { subset: true }), b: await doc.embedFont(A.b, { subset: true }),
      i: await doc.embedFont(A.i, { subset: true }), bi: await doc.embedFont(A.bi, { subset: true }),
    };
    const charset = new Set(f.r.getCharacterSet());
    const logo = await doc.embedJpg(A.logo);
    const imgCache = {};
    const getImg = async id => {
      if (id in imgCache) return imgCache[id];
      const rec = await DB.get('blobs', id);
      if (!rec) return (imgCache[id] = null);
      const bytes = new Uint8Array(await rec.blob.arrayBuffer());
      try { imgCache[id] = rec.blob.type === 'image/png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes); } catch (e) { imgCache[id] = null; }
      return imgCache[id];
    };
    const fl = new Flow(doc, f, logo, charset);
    doc.setTitle(`BC Underground Inc ${r.projectNo} ${r.address || ''}`);
    doc.setAuthor('BC Underground Inc'); doc.setCreator('BC Underground Inc inspection app');

    // Page 1 header block
    fl.newPage(true);
    fl.text(`Project No.  ${r.projectNo}`, { align: 'right', after: 2 });
    fl.text(`To:  ${r.toName || ''}`, { after: 12 });
    fl.text(fmtDate(r.reportDate), { after: 6 });

    fl.heading('1.0  OBJECTIVE');
    fl.text(fill(r.objective || TEXT.objective[r.type === 'gen' ? 'gen_' + (r.reason || 'interest') : r.type], r), { after: 10 });

    fl.heading('1.1 LIMITATIONS', { before: 14 });
    fl.text('1.11', { after: 2 });
    fl.text('WITHOUT PREJUDICE.', { underline: true, after: 2 });
    fl.text(fill(TEXT.limitations111, r), { after: 10 });
    fl.text('1.12', { after: 10 });
    fl.text(TEXT.limitations112.replace('**Conflict of Interest.**', '**~Conflict of Interest.**'), { after: 10 });

    fl.heading('1.2 SYSTEM RECORDS:', { underline: true });
    fl.text(r.recordsIntro || TEXT.recordsIntro, { after: 8 });
    const recs = (r.records || '').split('\n').map(s => s.trim()).filter(Boolean);
    recs.forEach((s, k) => fl.text(s.replace(/^\d+[.)]\s*/, ''), { indent: 36, bullet: `${k + 1}.`, bulletW: 20, after: 2 }));
    fl.gap(8);

    fl.heading('1.3 TYPE OF SEWAGE SYSTEM', { before: 12 });
    if (r.designed) { fl.text('As Designed', { bold: true, underline: true, after: 4 }); fl.text(r.designed, { after: 10 }); }
    if (r.asBuilt) { fl.text('As Built', { bold: true, underline: true, after: 4 }); fl.text(r.asBuilt, { after: 10 }); }
    await photos(fl, r.systemPhotos, getImg);

    const secs = SECTIONS.filter(s => r.sections[s.key] && r.sections[s.key].on);
    const evalSecs = secs.filter(s => s.group === 'eval');
    if (evalSecs.length) {
      fl.heading('Evaluation of Components', { before: 12 });
      for (const s of evalSecs) await section(fl, s, r, getImg);
    }
    const e14 = secs.filter(s => s.group === 'e14');
    if (e14.length) {
      fl.heading('1.4 EVALUATION Scum, Sludge measurement, lateral / field condition.', { before: 12 });
      for (const s of e14) await section(fl, s, r, getImg);
    }
    for (const c of r.extraSections || []) {
      if (!c.title && !c.notes && !(c.photos || []).length) continue;
      fl.heading(c.title || 'Additional Observations', { before: 8 });
      fl.text(c.notes);
      await photos(fl, c.photos, getImg);
    }

    // MAINTAIN page
    fl.newPage();
    fl.y += 34;
    fl.text(TEXT.maintainTitle, { size: 22, align: 'center', color: RED, after: 6, lh: 1.1 });
    fl.text(TEXT.maintainSub, { bold: true, size: 12, align: 'center', color: [0.18, 0.45, 0.71], after: 8 });
    fl.text(TEXT.maintainIntro, { italic: true, size: 11.5, align: 'center', color: GREY, after: 8, indent: 20, width: CW - 20 });
    fl.text(TEXT.maintainObjLead, { italic: true, size: 11.5, align: 'center', color: GREY, after: 6 });
    TEXT.maintainObj.forEach(s => fl.text(s, { italic: true, size: 11.5, color: GREY, indent: 170, bullet: '•', after: 2 }));
    fl.gap(16);
    fl.text(TEXT.maintainReg, { bold: true, align: 'center', after: 2 });
    fl.text(TEXT.maintainRegLink, { bold: true, align: 'center', color: LINKBLUE, underline: true, after: 14 });
    fl.text(TEXT.maintainB1, { indent: 36, bullet: '•', after: 8 });
    TEXT.maintainLinks.forEach(u => { const fit = Math.min(11, 11 * (CW - 72) / f.r.widthOfTextAtSize(u, 11)); fl.text(u, { indent: 72, bullet: 'o', color: LINKBLUE, underline: true, size: fit, after: 3 }); });
    fl.gap(10);
    fl.text(TEXT.maintainB2, { indent: 36, bullet: '•', after: 12 });

    fl.heading('1.5 SUMMARY');
    fl.text(TEXT.summaryIntro, { after: 12 });
    fl.text(TEXT.summaryLead, { bold: true, after: 8 });
    const finds = r.findings ? r.findings.map(f => f.code === 'custom' ? (f.text || '').trim() : ((FINDINGS.find(x => x.code === f.code) || {}).term || '')).filter(Boolean)
      : (r.generally || '').split('\n').map(t => t.trim().replace(/^[-\u2022]\s*/, '')).filter(Boolean);
    finds.forEach(t => fl.text(/[.!?]$/.test(t) ? t : t + '.', { indent: 18, after: 4 }));
    fl.gap(8);
    if (r.conclusion) { fl.heading('CONCLUSION'); fl.text(r.conclusion, { after: 10 }); }
    if (r.recommendations) {
      fl.heading('Recommendations');
      let n = 0;
      r.recommendations.split('\n').forEach(line => {
        let s = line.trim(); if (!s) { fl.gap(4); return; }
        s = s.replace(/^([-\u2022*]\s*|\d+[.)]\s*)?(Improvement|Caution|Repair):/i, (m, p1, w) => `${p1 || ''}**${w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()}:**`);
        if (/^\d+[.)]/.test(s)) { n++; fl.text(s.replace(/^\d+[.)]\s*/, ''), { indent: 36, bullet: `${n}.`, bulletW: 18, bold: true, after: 3 }); }
        else fl.text(s.replace(/^([-\u2022o]|\*(?!\*))\s+/, '').replace(/^([-\u2022]|\*(?!\*))/, ''), { indent: n ? 72 : 36, bullet: 'o', bulletW: 16, after: 2 });
      });
      fl.gap(8);
    }
    fl.text(TEXT.regulation, { after: 10 });
    fl.text(TEXT.closing, { after: 14 });
    fl.ensure(170);
    fl.text(`**${(S.inspector || '').split(',')[0]},** ${(S.inspector || '').split(',').slice(1).join(',').trim()}`, { italic: false, after: 1 });
    fl.text(S.reg, { italic: true, after: 4 });
    // Stamp + signature only go on once the report is approved.
    if (opts.signed) {
      const st = S.stampId ? await getImg(S.stampId) : await doc.embedPng(A.stamp);
      if (st) { const h = 62, w = st.width * h / st.height; fl.page.drawImage(st, { x: ML + 6, y: fl.y - h, width: w, height: h }); fl.y -= h + 8; }
    } else fl.gap(8);
    fl.text(S.phone, { italic: true, after: 1 });
    fl.text('BC UNDERGROUND Inc', { bold: true, after: 10 });
    fl.text(S.email, { color: LINKBLUE, underline: true, after: 4 });

    // Disclaimer
    fl.newPage();
    fl.gap(10);
    const DG = [0.6, 0.62, 0.66];
    const DO = { italic: true, color: DG, size: 10.5, lh: 1.28 };
    fl.text(TEXT.disclaimerTitle, { ...DO, bold: true, after: 10 });
    fl.text(TEXT.disclaimerIntro, { ...DO, after: 10 });
    fl.text('Conditions of Use:', { ...DO, after: 4 });
    TEXT.disclaimerItems.forEach(([h, t]) => fl.text(`**${h}**${t}`, { ...DO, indent: 36, bullet: '\u2022', after: 8 }));
    fl.text(TEXT.disclaimerEnd, { ...DO, after: 10 });
    fl.text(TEXT.disclaimerContact, { ...DO, after: 10 });
    fl.text('info@bcunderground.ca', { ...DO, color: LINKBLUE, underline: true });

    // Attached documents (filings, declaration form, etc.)
    for (const a of r.appendices || []) {
      const rec = await DB.get('blobs', a.id);
      if (!rec) continue;
      const bytes = new Uint8Array(await rec.blob.arrayBuffer());
      if (rec.blob.type === 'application/pdf') {
        try {
          const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
          const pages = await doc.copyPages(src, src.getPageIndices());
          pages.forEach(p => doc.addPage(p));
        } catch (e) { console.warn('Could not attach PDF', a.name, e); }
      } else {
        const img = await getImg(a.id);
        if (!img) continue;
        const p = doc.addPage([W, H]);
        const s = Math.min((W - 60) / img.width, (H - 60) / img.height);
        p.drawImage(img, { x: (W - img.width * s) / 2, y: (H - img.height * s) / 2, width: img.width * s, height: img.height * s });
      }
    }

    // Owner maintenance master sheet
    if (!opts.noMaster) masterSheet(doc, f, logo, r, fl);
    return await doc.save();
  }

  async function section(fl, s, r, getImg) {
    const d = r.sections[s.key];
    const old = PumpEst.oldWording(r), estLine = s.special === 'scum' && !old ? PumpEst.line(r) : '';
    const hasScum = s.special === 'scum' && (d.scum || d.sludge || d.scum2 || d.sludge2 || d.pump || estLine);
    if (!hasScum && !(d.notes || '').trim() && !(d.photos || []).length) return; // nothing recorded: leave it out
    const title = d.title || s.title;
    fl.heading(title, { before: 8, after: 8 });
    if (s.special === 'scum') {
      fl.text(TEXT.scumIntro, { after: 8 });
      const rows = [];
      if (d.scum !== '' && d.scum != null) rows.push(`Scum \u2013 ${d.scum}"`);
      if (d.sludge !== '' && d.sludge != null) rows.push(`Sludge \u2013 ${d.sludge}"`);
      if (d.scum2 || d.sludge2) { rows.unshift('Chamber 1'); rows.push('Chamber 2'); if (d.scum2) rows.push(`Scum \u2013 ${d.scum2}"`); if (d.sludge2) rows.push(`Sludge \u2013 ${d.sludge2}"`); }
      if (!old) rows.push(`Last pump-out: ${PumpEst.lastPump(r)}`);
      rows.forEach(t => fl.text(t, { after: 2 }));
      fl.gap(8);
      const rec = d.pump === 'yes' ? ' At the time of the assessment, a pump out is required.' : d.pump === 'no' ? ' At the time of the assessment, a pump out is not required.' : '';
      fl.text((old ? TEXT.pumpRuleOld : TEXT.pumpRule) + rec, { after: 8 });
      fl.text(estLine, { after: 8 });
    }
    if (s.group === 'eval') {
      (d.notes || '').split('\n').map(t => t.trim()).filter(Boolean).forEach(t => {
        if (/^[-\u2022]/.test(t)) fl.text(t.replace(/^[-\u2022]\s*/, ''), { indent: 72, bullet: '\u2713', italic: true, size: 9.5, after: 2 });
        else fl.text(t, { indent: 36, bullet: 'o', bulletW: 16, after: 8 });
      });
      fl.gap(4);
    } else fl.text(d.notes, { after: 10 });
    await photos(fl, d.photos, getImg);
  }

  function masterSheet(doc, f, logo, r, prev) {
    const old = PumpEst.oldWording(r);
    const comps = MASTER.filter(m => r.master && r.master[m.key] && r.master[m.key].on).map(m => (old && m.note === PUMP_NOTE ? { ...m, note: PUMP_NOTE_OLD } : m));
    if (!comps.length) return;
    const M = 40, TW = W - 2 * M, C1 = 230, C2 = 52, C3 = TW - C1 - C2, FS = 9;
    let page, y;
    const black = rgb(0, 0, 0), band = rgb(0.85, 0.89, 0.95), head = rgb(0.95, 0.95, 0.95);
    const fl = new Flow(doc, f, logo, prev.charset);
    const wrap = (t, w, font, size) => fl.lines(t, { size, bold: font === f.b }, w).map(l => l.toks.map(x => x.w).join(''));
    const newPage = () => {
      page = doc.addPage([W, H]);
      const lw = 200, lh = lw * logo.height / logo.width;
      page.drawImage(logo, { x: M, y: H - 30 - lh, width: lw, height: lh });
      y = H - 30 - lh - 16;
    };
    const rect = (x, yy, w, h, fillc) => page.drawRectangle({ x, y: yy - h, width: w, height: h, borderColor: black, borderWidth: 0.5, color: fillc });
    const txt = (t, x, yy, o = {}) => page.drawText(fl.clean(t), { x, y: yy, size: o.size || FS, font: o.font || f.r, color: o.color || black });
    const ensure = h => { if (y - h < 50) newPage(); };
    newPage();
    txt(`Maintenance Plan and Maintenance Record Form - ${r.address || ''}`, M, y, { size: 12, font: f.b }); y -= 18;
    txt('Inspection Date:  ______________________', M, y, { size: 10 }); y -= 16;
    for (const m of comps) {
      const d = r.master[m.key] || {};
      const taskHeights = m.tasks.map(t => {
        const n = wrap(t, C1 - 8, f.r, FS).length;
        const isMeasure = m.measure && /sludge and scum/.test(t);
        return isMeasure ? Math.max(n * 11 + 8, MEASURE.length * 12 + 6) : Math.max(n * 11 + 8, 22);
      });
      const noteH = m.note ? wrap(m.note, TW - 8, f.i, 8).length * 10 + 6 : 0;
      const whole = 36 + taskHeights.reduce((a, b) => a + b, 0) + noteH;
      ensure(whole < H - 120 ? whole : 36 + taskHeights[0]);
      // band row
      rect(M, y, TW, 20, band);
      const name = m.name + (d.model ? `  ${d.model}` : '');
      txt(name, M + 4, y - 14, { font: f.b, size: 10 });
      let bx = M + 210;
      if (m.vol) { txt('Vol', bx, y - 14); txt(d.vol || '', bx + 18, y - 14, { font: f.b }); }
      bx = M + 320; txt('Client Name', bx, y - 14); txt(r.toName || '', bx + 52, y - 14, { font: f.b });
      y -= 20;
      ensure(16);
      rect(M, y, C1, 16, head); rect(M + C1, y, C2, 16, head); rect(M + C1 + C2, y, C3, 16, head);
      txt('Task', M + 4, y - 11, { font: f.b }); txt('Checked', M + C1 + 6, y - 11, { font: f.b }); txt('Notes & Observations', M + C1 + C2 + 4, y - 11, { font: f.b });
      txt(`Project No. ${r.projectNo}`, M + C1 + C2 + C3 - 4 - f.r.widthOfTextAtSize(`Project No. ${r.projectNo}`, 7.5), y - 11, { size: 7.5 });
      y -= 16;
      m.tasks.forEach((t, k) => {
        const h = taskHeights[k];
        ensure(h);
        rect(M, y, C1, h); rect(M + C1, y, C2, h); rect(M + C1 + C2, y, C3, h);
        wrap(t, C1 - 8, f.r, FS).forEach((ln, j) => txt(ln, M + 4, y - 11 - j * 11));
        if (m.measure && /sludge and scum/.test(t)) {
          MEASURE.forEach((ms, j) => { txt(ms, M + C1 + C2 + 4, y - 11 - j * 12, { size: 8 }); txt('______ (inches)', M + C1 + C2 + C3 - 62, y - 11 - j * 12, { size: 8 }); });
        }
        y -= h;
      });
      if (m.note) {
        const nl = wrap(m.note, TW - 8, f.i, 8);
        ensure(nl.length * 10 + 6);
        nl.forEach((ln, j) => txt(ln, M + 4, y - 10 - j * 10, { size: 8, font: f.i }));
        y -= nl.length * 10 + 6;
      }
      y -= 10;
    }
    ensure(70);
    txt('Minimum initial frequencies for maintenance and monitoring as per Design and Manufactures recommendations', M, y - 10, { font: f.b, color: rgb(0.85, 0.1, 0.1) });
    y -= 16;
    const fw = 200;
    rect(M, y, fw, 28, head); rect(M + fw, y, fw, 28, head);
    txt('Inspection By Maintenance Provider (ROWP)', M + 4, y - 17, { font: f.b });
    txt('Flow by owner under the guidance of ROWP', M + fw + 4, y - 17, { font: f.b });
    y -= 28;
    rect(M, y, fw, 18); rect(M + fw, y, fw, 18);
    txt('<12 months', M + 4, y - 12); txt('<12 months', M + fw + 4, y - 12);
  }

  const { PDFDocument, rgb } = PDFLib;
  return { build, fmtDate, fill, loadAssets };
})();
