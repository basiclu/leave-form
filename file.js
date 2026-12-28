// LIL-TEC 證明文件：請假附件、補件、檢視　v2.2.0
(() => {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
  .fi{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin-bottom:6px}.fi div{flex:1;min-width:0}.fi b{display:block;font-weight:600;overflow-wrap:anywhere}.fi small{color:#5E6A7F;font-size:13px}.fi .link{flex:none}` }));
  const page = document.querySelector('main').appendChild(Object.assign(document.createElement('div'), { id: 'page-file', hidden: true }));
  const MAX = 5, b64 = blob => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => bad(new Error('讀取檔案失敗')); r.readAsDataURL(blob); });

  /** 照片縮到長邊 1800、轉 JPG（約 0.5 MB）；PDF 原檔上傳，上限 10 MB */
  async function prep(f) {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) { if (f.size > 10 * 1048576) throw new Error(`「${f.name}」超過 10 MB，請壓縮後再上傳。`); return { name: f.name, data: await b64(f), kb: Math.round(f.size / 1024) }; }
    const url = URL.createObjectURL(f), img = new Image();
    try { await new Promise((ok, bad) => { img.onload = ok; img.onerror = () => bad(new Error(`「${f.name}」無法讀取，請改用 JPG 照片或 PDF。`)); img.src = url; }); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
    const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.8)); if (!b) throw new Error('照片處理失敗，請換一張再試。');
    return { name: f.name, data: await b64(b), kb: Math.round(b.size / 1024) };
  }

  // ---------- 請假表單的附件 ----------
  const Q = window.leaveFiles = { list: [],
    draw() { $('fileList').innerHTML = Q.list.map((f, i) => `<div class="fi"><div><b>${esc(f.name)}</b><small>${f.kb} KB</small></div><button type="button" class="link" data-i="${i}">移除</button></div>`).join(''); $('filePick').hidden = Q.list.length >= MAX; },
    async upload(step) {
      for (let i = 0; i < Q.list.length; i++) { const f = Q.list[i]; if (f.id) continue; step(i + 1, Q.list.length); const r = await api('fileAdd', { name: f.name, data: f.data }); if (!r.ok) throw new Error(r.error); f.id = r.id; }
      return Q.list.map(f => f.id);
    } };
  $('filePick').addEventListener('click', () => $('fileIn').click());
  $('fileIn').addEventListener('change', async () => {
    const fs = [...$('fileIn').files]; $('fileIn').value = ''; hideMsg();
    for (const f of fs) { if (Q.list.length >= MAX) { showMsg(`最多 ${MAX} 個檔案。`, 'error'); break; } try { Q.list.push(await prep(f)); } catch (e) { showMsg(e.message, 'error'); } }
    Q.draw();
  });
  $('fileList').addEventListener('click', e => { const i = e.target.dataset.i; if (i !== undefined) { Q.list.splice(i, 1); Q.draw(); } });

  // ---------- 文件頁：檢視、補件、到期清單 ----------
  const F = { req: null, data: null };
  async function load() {
    if (!F.data) page.innerHTML = '<p class="empty">讀取中…</p>';
    const r = await api('fileList', F.req).catch(() => ({ ok: false, error: '讀取失敗，請稍後再試' }));
    if (!r.ok) { page.innerHTML = `<p class="empty">${esc(r.error === '不支援的動作' ? '系統更新中，請稍後再試' : r.error)}</p>`; return; }
    F.data = r;
    page.innerHTML = `<h1 style="margin:0 2px 4px">${r.old ? '已滿 5 年的證明文件' : '證明文件'}</h1><p class="hint" style="margin:0 2px 12px">${r.old ? '請確認不再需要後刪除。刪除後 30 天內可從公司雲端硬碟的垃圾桶還原。' : esc(r.title) + '<br>' + esc(r.sub)}</p>`
      + (r.items.map(f => `<div class="fi" data-id="${esc(f.id)}"><div><b>${esc(f.name)}</b><small>${f.sub ? esc(f.sub) + '<br>' : ''}${esc(f.at)}｜${f.kb} KB</small></div><button type="button" class="link" data-v>檢視</button>${f.del ? '<button type="button" class="link" data-x>刪除</button>' : ''}</div>`).join('') || `<p class="empty">${r.old ? '沒有到期的文件' : '還沒有文件'}</p>`)
      + (r.add ? `<button type="button" class="submit" data-up style="margin-top:10px">＋ 拍照或選擇檔案</button><input type="file" id="fUp" accept="image/*,application/pdf" multiple hidden><p class="hint">照片或 PDF，還可以加 ${r.add} 個。</p>` : '');
  }
  page.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('up' in b.dataset) return $('fUp').click();
    const id = b.closest('[data-id]').dataset.id;
    if ('v' in b.dataset) { b.disabled = true; b.textContent = '讀取中…'; const r = await api('fileGet', { fid: id }).catch(() => ({ ok: false, error: '讀取失敗，請稍後再試' })); b.disabled = false; b.textContent = '檢視'; return r.ok ? docView(r) : showMsg(r.error, 'error'); }
    if (!b.dataset.y) { b.dataset.y = 1; b.textContent = '確定刪除'; b.style.color = '#B42318'; return; }
    b.disabled = true; const r = await api('fileDel', { fid: id }).catch(() => ({ ok: false, error: '連線失敗，請再試一次。' })); showMsg(r.ok ? '已刪除。' : r.error, r.ok ? 'ok' : 'error'); load();
  });
  page.addEventListener('change', async e => {
    if (e.target.id !== 'fUp') return;
    const fs = [...e.target.files].slice(0, F.data.add), b = page.querySelector('[data-up]'); if (!fs.length) return; b.disabled = true; hideMsg(); let n = 0;
    try { for (const f of fs) { b.textContent = `上傳中 ${n + 1}／${fs.length}`; const p = await prep(f), r = await api('fileAdd', { id: F.req.id, name: p.name, data: p.data, last: n === fs.length - 1 }); if (!r.ok) throw new Error(r.error); n++; } showMsg(`已上傳 ${n} 個檔案。`, 'ok'); }
    catch (err) { showMsg((n ? `已上傳 ${n} 個。` : '') + (err.message === 'Failed to fetch' ? '連線失敗，請再試一次。' : err.message), 'error'); }
    load();
  });
  window.openFile = o => { document.title = 'LIL-TEC 證明文件'; F.data = null; F.req = o.v === 'old' ? { old: true } : { id: o.id || '' }; load(); };
})();
