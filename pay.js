// LIL-TEC 薪資月報　v2.3.0
(() => {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
  .pm{display:flex;align-items:center;gap:10px;margin-bottom:12px}.pm select{flex:1}.pm b{flex:none;font-size:13px;border-radius:12px;padding:3px 12px;background:#FFF1D6;color:#7A4B00}.pm b.ok{background:#E2F3EA;color:#1E6B45}.pm b.now{background:#E3E8EF;color:#4A5568}
  .py{background:#fff;border:1px solid var(--line);border-radius:12px;margin-bottom:8px}.py>button{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:none;border:0;padding:10px 12px}.py b{display:block}.py p{margin:2px 0 0;font-size:14px;color:#5E6A7F}
  .tgs{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}.tgs span{font-size:13px;border-radius:10px;padding:1px 9px;background:#EDF1F7;color:#1F3A5F}.tgs .r{background:#FDECEA;color:#B42318;font-weight:700}.tgs .y{background:#FFF1D6;color:#7A4B00}
  .pd{border-top:1px solid var(--line);padding:8px 12px;font-size:14px}.pd div{padding:4px 0;overflow-wrap:anywhere}.pd small{color:#5E6A7F;display:block}` }));
  const box = document.querySelector('main').appendChild(Object.assign(document.createElement('div'), { id: 'page-pay', hidden: true }));
  const P = { month: '', data: null, open: '', seq: 0 }, label = m => `${m.slice(0, 4)} 年 ${+m.slice(5)} 月`;
  async function load() {
    if (!P.data) box.innerHTML = '<p class="empty">讀取中…</p>';
    const my = ++P.seq;
    await swr('payGet', P.month ? { month: P.month } : {}, r => {
      if (my !== P.seq) return;
      if (!r.ok) { box.innerHTML = `<p class="empty">${esc(r.error === '不支援的動作' ? '系統更新中，請稍後再試' : r.error)}</p>`; return; }
      P.data = r; draw();
    });
  }
  const tag = (d, r) => d.cols.filter(c => r.v[c.k]).map(c => { const [, n, u] = c.t.match(/^(.*)\((天|時)\)$/); return `<span class="${c.k === 'none' || c.k === 'half' ? 'r' : ''}">${n} ${r.v[c.k]} ${u === '時' ? '小時' : '天'}</span>`; }).join('');
  function draw() {
    const d = P.data, todo = d.rows.flatMap(r => r.todo.map(t => [r.label, t]));
    box.innerHTML = `<h1 style="margin:0 2px 10px">薪資月報</h1><div class="pm"><select id="pyM" aria-label="月份">${d.months.map(m => `<option value="${m}"${m === d.month ? ' selected' : ''}>${label(m)}</option>`).join('')}</select><b class="${d.status === '已確認' ? 'ok' : d.status === '進行中' ? 'now' : ''}">${esc(d.status)}</b></div>`
      + (d.status === '已確認' ? `<p class="hint" style="margin:-4px 2px 10px">${esc(d.by)} 於 ${esc(d.at)} 確認。之後的異動會列入下個月補調。</p>` : d.status === '進行中' ? '<p class="hint" style="margin:-4px 2px 10px">這個月還沒結束，數字會繼續變動。</p>' : '')
      + (todo.length ? `<div class="py" style="border-color:#E0A030"><div class="pd" style="border:0"><b>待處理 ${todo.length} 項</b>${todo.map(([n, t]) => `<div>${esc(n)}：${esc(t)}</div>`).join('')}</div></div>` : '')
      + d.rows.map(r => `<div class="py"><button type="button" data-p="${esc(r.id)}" aria-expanded="${P.open === r.id}"><b>${esc(r.label)}</b>${r.say ? `<p>${esc(r.say)}</p>` : '<p>沒有請假或加班</p>'}<div class="tgs">${tag(d, r)}${r.adj ? `<span class="y">補調：${esc(r.adj)}</span>` : ''}</div></button>${P.open === r.id ? `<div class="pd">${d.det.filter(x => x.emp === r.id).map(x => `<div>${esc(x.item.replace(/\((天|時)\)$/, ''))}　${x.n} ${x.unit === '時' ? '小時' : '天'}${x.pay ? `｜${esc(x.pay)}` : ''}<small>${esc(x.date)}${x.id ? '｜' + esc(x.id) : ''}${x.note ? '｜' + esc(x.note) : ''}</small></div>`).join('') || '沒有明細'}</div>` : ''}</div>`).join('')
      + (d.confirm ? '<button type="button" class="submit" data-ok style="margin-top:8px">核對完成，確認鎖定</button>' : '') + (d.reopen ? '<button type="button" class="link" data-re style="display:block;margin:10px auto">重新開啟這個月</button>' : '')
      + '<p class="hint">點姓名看明細。完整表格在試算表的「薪資月報」與「薪資明細」，每天早上更新，可下載成 Excel。</p>';
  }
  box.addEventListener('change', e => { if (e.target.id === 'pyM') { P.month = e.target.value; P.open = ''; hideMsg(); load(); } });
  box.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) { P.open = P.open === b.dataset.p ? '' : b.dataset.p; return draw(); }
    const ok = 'ok' in b.dataset, n = P.data.rows.reduce((s, r) => s + r.todo.length, 0), m = P.data.month;
    if (!b.dataset.y) { b.dataset.y = 1; b.textContent = ok ? (n ? `還有 ${n} 項待處理，仍要確認？` : `再按一次，確認 ${label(m)}`) : '再按一次，重新開啟'; return; }
    b.disabled = true; b.textContent = '處理中…';
    const r = await api(ok ? 'payConfirm' : 'payReopen', { month: m }).catch(() => ({ ok: false, error: '連線失敗，請再試一次。' }));
    showMsg(r.ok ? (ok ? `${label(m)} 已確認並鎖定。` : `${label(m)} 已重新開啟。`) : r.error, r.ok ? 'ok' : 'error'); P.month = m; load();
  });
  window.openPay = () => { document.title = 'LIL-TEC 薪資月報'; P.data = null; load(); };
})();
