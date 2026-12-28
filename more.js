// LIL-TEC 發布公告、提醒事項　v2.2.0
(() => {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
  .pl{display:flex;flex-wrap:wrap;gap:7px}.pl button{font:inherit;font-size:14px;min-height:36px;padding:0 13px;border:1px solid var(--line);border-radius:18px;background:var(--mist);color:var(--navy)}
  .pl button[aria-pressed=true]{background:var(--navy);color:#fff;font-weight:700}
  .bx{display:flex;align-items:center;gap:8px;font-weight:400;font-size:15px;margin:0 0 6px}.bx input{width:20px;min-height:20px;height:20px;margin:0}
  .who{border:1px solid var(--line);border-radius:10px;padding:4px 12px;margin-top:8px;max-height:230px;overflow:auto}.who label{padding:6px 0;margin:0}
  .rm{display:flex;gap:10px;background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:7px}.rm>button{flex:none;width:30px;height:30px;border:2px solid var(--navy);border-radius:50%;background:none;font-size:16px;line-height:1;color:#fff;padding:0}
  .rm>button[aria-pressed=true]{background:#1E7F4F;border-color:#1E7F4F}.rm div{flex:1;min-width:0}.rm b{display:block;overflow-wrap:anywhere}.rm p{margin:0;font-size:14px;color:#5E6A7F;white-space:pre-wrap;overflow-wrap:anywhere}
  .late{color:#B42318;font-weight:700}.gh{font-weight:700;margin:12px 2px 6px}.pv2{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--mist);border-radius:10px;padding:10px 12px;margin-bottom:12px}` }));
  const main = document.querySelector('main'), P = {};
  ['ann', 'rem'].forEach(p => { P[p] = main.appendChild(Object.assign(document.createElement('div'), { id: 'page-' + p, hidden: true })); });
  const call = (a, d) => api(a, d).catch(() => ({ ok: false, error: '連線失敗，請檢查網路後再試一次。' }));
  const bad = r => r.error === '不支援的動作' ? '系統更新中，請稍後再試' : r.error;
  const pl = (name, list, on) => `<div class="pl" data-g="${name}">${list.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${[].concat(on).map(String).includes(String(v))}">${t}</button>`).join('')}</div>`;
  const ck = (id, t, on) => `<label class="bx"><input type="checkbox" id="${id}"${on ? ' checked' : ''}>${t}</label>`;
  const who = (people, sel) => `<div class="who">${people.map(p => `<label class="bx"><input type="checkbox" value="${esc(p.id)}"${sel.includes(p.id) ? ' checked' : ''}>${esc(p.label)}</label>`).join('')}</div>`;
  const at = s => { const [d, t] = s.split('T'); return `${md(d)} ${t}`; };
  const soon = (day, hm) => { const d = fromStr(todayStr()); d.setDate(d.getDate() + day); return toStr(d) + 'T' + hm; };
  const picked = el => [...el.querySelectorAll('.who input:checked')].map(i => i.value);
  const val = (el, g) => [...el.querySelectorAll(`[data-g=${g}] button[aria-pressed=true]`)].map(b => b.dataset.v);
  const twice = (b, t) => { if (b.dataset.y) return true; b.dataset.y = 1; b.textContent = t; b.style.color = '#B42318'; return false; };
  function press(b, multi) { const g = b.parentNode; if (multi) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); else g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }

  // ---------- 發布公告 ----------
  const N = { tab: 'new', people: [], items: [], edit: null };
  async function annLoad() {
    if (!N.people.length) P.ann.innerHTML = '<p class="empty">讀取中…</p>';
    await swr('annList', {}, (r, stale) => {
    if (!r.ok) { P.ann.innerHTML = `<p class="empty">${esc(bad(r))}</p>`; return; }
    N.people = r.people; N.items = r.items; N.line = r.line;
    if (!stale && N.dirty && N.tab === 'new' && $('nf')) return;      // 正在填寫，不重畫
    annDraw();
    });
  }
  function annDraw() {
    N.dirty = false;
    const e = N.edit, head = `<div class="sg">${[['new', e ? '修改公告' : '新增公告'], ['list', '已發布／排程']].map(([v, t]) => `<button type="button" data-tab="${v}" aria-pressed="${v === N.tab}">${t}</button>`).join('')}</div>`;
    if (N.tab === 'new') {
      P.ann.innerHTML = head + `<form class="cc" id="nf" novalidate>
        <div class="field"><label for="nT">標題</label><input id="nT" maxlength="60" value="${esc(e ? e.title : '')}" placeholder="例如：尾牙時間與地點"></div>
        <div class="field"><label for="nB">內容</label><textarea id="nB" maxlength="2000" rows="4">${esc(e ? e.body : '')}</textarea></div>
        <div class="field"><label>對象</label>${pl('to', [['all', '全體同仁'], ['some', '指定人員']], e && e.to ? 'some' : 'all')}<div id="nW"${e && e.to ? '' : ' hidden'}>${who(N.people, e && e.to || [])}</div></div>
        <div class="field"><label>什麼時候發布</label>${pl('when', [['now', '立即'], ['later', '排程']], e ? 'later' : 'now')}<input type="datetime-local" id="nA" aria-label="發布時間" style="margin-top:8px" value="${e ? e.when : soon(1, '09:00')}"${e ? '' : ' hidden'}></div>
        <div class="field"><label for="nD">活動或截止時間（選填）</label><input type="datetime-local" id="nD" value="${e ? e.due : ''}"></div>
        <div id="nR"${e && e.due ? '' : ' hidden'}><div class="field"><label>到期前提醒（可複選，早上 9 點發送）</label>${pl('rem', [[0, '當天'], [1, '前 1 天'], [3, '前 3 天'], [7, '前 1 週']], e ? e.remind : [1])}</div>${ck('nC', '放進行事曆', e ? e.cal : true)}</div>
        ${ck('nK', '要求回覆「我已閱讀」', e ? e.ack : false)}
        ${N.line ? ck('nL', `重要公告：同時用 LINE 發送${N.line.limit ? `（本月已用 ${N.line.used}／${N.line.limit} 則）` : ''}`, e ? e.line : false) : ''}
        <div id="nP"></div><button class="submit" id="nS">預覽</button>${e ? '<button type="button" class="link" data-back>放棄修改</button>' : ''}</form>`;
      return;
    }
    P.ann.innerHTML = head + (N.items.map(a => `<div class="ci" data-id="${esc(a.id)}" style="border-left-color:${a.status === '排程' ? '#B87A00' : a.status === '已發布' ? '#0E7C86' : '#8A94A6'}"><small><span>${a.status === '排程' ? '預定 ' : ''}${at(a.when)}</span><b style="display:inline">${esc(a.status)}</b></small>
      <b>${esc(a.title)}</b><p>${esc(a.body)}</p><p>對象：${esc(a.toText)}${a.due ? `\n時間：${at(a.due)}` : ''}${a.total ? `\n已讀 ${a.total - a.unread.length}／${a.total} 人${a.unread.length ? `\n還沒讀：${esc(a.unread.join('、'))}` : ''}` : ''}${a.lineNote ? `\nLINE：${esc(a.lineNote)}` : a.line && a.status === '排程' ? '\nLINE：發布時同時發送' : ''}</p>
      <div class="acts">${a.status === '排程' ? '<button class="link" data-ed>修改</button><button class="link" data-x>取消排程</button>' : a.status === '已發布' ? `${a.unread.length ? '<button class="link" data-nu>再提醒沒讀的人</button>' : ''}<button class="link" data-x>撤回</button>` : ''}</div></div>`).join('') || '<p class="empty">還沒有公告</p>');
  }
  P.ann.addEventListener('input', e => { if (e.target.id === 'nD') $('nR').hidden = !e.target.value; if (e.target.closest('#nf')) { N.dirty = true; $('nP').innerHTML = ''; delete $('nS').dataset.go; $('nS').textContent = '預覽'; } });
  P.ann.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || b.id === 'nS') return;
    if (b.dataset.tab) { N.tab = b.dataset.tab; hideMsg(); return N.tab === 'list' ? annLoad() : annDraw(); }
    if ('back' in b.dataset) { N.edit = null; N.tab = 'list'; return annDraw(); }
    if (b.dataset.v !== undefined) {
      const g = b.parentNode.dataset.g; press(b, g === 'rem'); b.dispatchEvent(new Event('input', { bubbles: true }));
      if (g === 'to') $('nW').hidden = b.dataset.v !== 'some'; if (g === 'when') $('nA').hidden = b.dataset.v !== 'later'; return;
    }
    const id = b.closest('[data-id]').dataset.id, a = N.items.find(x => x.id === id);
    if ('ed' in b.dataset) { N.edit = a; N.tab = 'new'; annDraw(); return scrollTo(0, 0); }
    if (!twice(b, 'nu' in b.dataset ? '再按一次確定發送' : '再按一次確定')) return;
    b.disabled = true; const r = await call('annAct', { id, act: 'nu' in b.dataset ? 'nudge' : 'cancel' });
    showMsg(r.ok ? (r.sent !== undefined ? `已再提醒 ${r.sent} 人。` : '已取消。') : r.error, r.ok ? 'ok' : 'error'); annLoad();
  });
  P.ann.addEventListener('submit', async e => {
    e.preventDefault(); hideMsg();
    const f = P.ann, later = val(f, 'when')[0] === 'later', some = val(f, 'to')[0] === 'some', due = $('nD').value, s = $('nS');
    const d = { id: N.edit ? N.edit.id : undefined, title: $('nT').value.trim(), body: $('nB').value.trim(), to: some ? picked(f) : undefined, when: later ? $('nA').value : '', due, remind: due ? val(f, 'rem').map(Number) : [], cal: $('nC').checked, ack: $('nK').checked, line: !!($('nL') && $('nL').checked) };
    if (!d.title) return showMsg('請填寫公告標題。', 'error');
    if (some && !d.to.length) return showMsg('請選擇公告對象。', 'error');
    if (later && !d.when) return showMsg('請選擇發布時間。', 'error');
    if (!s.dataset.go) {
      const n = some ? d.to.length : N.people.length, L = d.line && N.line, left = L && L.limit ? L.limit - L.used : null;
      if (!later && left !== null && left < n) return showMsg(`LINE 本月只剩 ${Math.max(0, left)} 則，這次需要 ${n} 則。請取消勾選 LINE，或減少對象。`, 'error');
      $('nP').innerHTML = `<div class="pv2"><b>【公司公告】${esc(d.title)}</b>\n${esc(d.body)}${due ? `\n時間：${at(due)}` : ''}\n\n<b>發給 ${n} 人，${later ? at(d.when) + ' 發布' : '立即發布'}</b>${L ? `\nLINE 同時發送：用 ${n} 則${left !== null && !later ? `，發送後剩 ${left - n} 則` : ''}` : ''}</div>`;
      s.dataset.go = 1; s.textContent = later ? '確定排程' : `確定發布給 ${n} 人`; return;
    }
    s.disabled = true; s.textContent = '處理中…';
    const r = await call('annSave', d);
    if (!r.ok) { s.disabled = false; delete s.dataset.go; s.textContent = '預覽'; return showMsg(bad(r), 'error'); }
    N.edit = null; N.tab = 'list'; await annLoad(); showMsg(r.scheduled ? '已排程，時間到會自動發布。' : `公告已發布給 ${r.sent} 人。${r.line ? `LINE ${r.line}。` : ''}`, r.line && !/^已發送/.test(r.line) ? 'error' : 'ok');
  });

  // ---------- 提醒事項 ----------
  const R = { tab: 'todo', items: [], people: [], form: false, edit: null }, LEAD = { 0: '', 60: '提前 1 小時', 1440: '提前 1 天', 4320: '提前 3 天' };
  async function remLoad() {
    if (!R.items.length) P.rem.innerHTML = '<p class="empty">讀取中…</p>';
    await swr('remList', {}, r => {
    if (!r.ok) { P.rem.innerHTML = `<p class="empty">${esc(bad(r))}</p>`; return; }
    R.items = r.items; R.people = r.people;
    if (R.form && $('rf')) return;                          // 正在填寫，不重畫
    remDraw();
    });
  }
  const row = i => `<div class="rm" data-id="${esc(i.id)}">${i.box === 'sent' ? '' : `<button type="button" data-ok aria-label="完成" aria-pressed="${i.done}">✓</button>`}<div><b>${esc(i.title)}</b><p>${i.late ? `<span class="late">${at(i.due)} 已逾期</span>` : at(i.due)}${i.rep ? '｜' + i.rep : ''}${LEAD[i.lead] ? '｜' + LEAD[i.lead] : ''}${i.box === 'got' ? `｜${esc(i.who)} 指派` : i.box === 'sent' ? `｜${esc(i.who)}｜${i.done ? '已完成' : '未完成'}` : ''}</p>${i.note ? `<p>${esc(i.note)}</p>` : ''}
    ${i.edit && !i.done ? '<button type="button" class="link" data-ed>修改</button><button type="button" class="link" data-x>刪除</button>' : ''}</div></div>`;
  function remDraw() {
    if (R.form) return remForm();
    const mine = R.items.filter(i => i.box !== 'sent' && !i.done), sent = R.items.filter(i => i.box === 'sent'), done = R.items.filter(i => i.box !== 'sent' && i.done), t = todayStr();
    const tabs = [['todo', `待辦${mine.length ? ' ' + mine.length : ''}`], ...(sent.length || R.people.length ? [['sent', `我指派的${sent.filter(i => !i.done).length ? ' ' + sent.filter(i => !i.done).length : ''}`]] : []), ['done', '已完成']];
    const grp = (h, l, c) => l.length ? `<div class="gh${c ? ' late' : ''}">${h}</div>${l.map(row).join('')}` : '';
    const list = R.tab === 'todo' ? grp('已逾期', mine.filter(i => i.late), 1) + grp('今天', mine.filter(i => !i.late && i.due.slice(0, 10) === t)) + grp('之後', mine.filter(i => !i.late && i.due.slice(0, 10) !== t)) : (R.tab === 'sent' ? sent : done.slice().reverse()).map(row).join('');
    P.rem.innerHTML = `<div class="sg">${tabs.map(([v, x]) => `<button type="button" data-tab="${v}" aria-pressed="${v === R.tab}">${x}</button>`).join('')}</div>${list || '<p class="empty">沒有提醒事項</p>'}<button type="button" class="submit" data-new style="margin-top:10px">＋ 新增提醒</button><p class="hint">自己的提醒只有您看得到。提醒每 5 分鐘檢查一次，可能晚幾分鐘送達。</p>`;
  }
  function remForm() {
    const e = R.edit, assign = !e && R.people.length;
    P.rem.innerHTML = `<form class="cc" id="rf" novalidate><h1>${e ? '修改提醒' : '新增提醒'}</h1>
      ${assign ? `<div class="field"><label>提醒誰</label>${pl('to', [['me', '自己'], ['some', '指派同事']], 'me')}<div id="rW" hidden>${who(R.people, [])}</div></div>` : ''}
      <div class="field"><label for="rT">事項</label><input id="rT" maxlength="80" value="${esc(e ? e.title : '')}" placeholder="例如：繳交車資單據"></div>
      <div class="field"><label for="rN">說明（選填）</label><textarea id="rN" maxlength="500" rows="2">${esc(e ? e.note : '')}</textarea></div>
      <div class="field"><label for="rD">時間</label><input type="datetime-local" id="rD" value="${e ? e.due : soon(1, '09:00')}"></div>
      <div class="field"><label>提前提醒</label>${pl('lead', [[0, '準時'], [60, '1 小時前'], [1440, '1 天前'], [4320, '3 天前']], e ? e.lead : 0)}</div>
      <div class="field"><label>重複</label>${pl('rep', [['', '不重複'], ['每天', '每天'], ['每週', '每週'], ['每月', '每月']], e ? e.rep : '')}</div>
      ${ck('rG', '沒完成時，每天早上再提醒', e ? e.nag : true)}${ck('rM', '也寄到 Email 行事曆', e ? e.mail : false)}
      <button class="submit" id="rS" style="margin-top:8px">儲存</button><button type="button" class="link" data-back>返回</button></form>`;
  }
  P.rem.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || b.id === 'rS') return; const d = b.dataset;
    if (d.tab) { R.tab = d.tab; return remDraw(); }
    if ('new' in d || 'back' in d) { R.form = 'new' in d; R.edit = null; hideMsg(); remDraw(); return scrollTo(0, 0); }
    if (d.v !== undefined) { press(b); if (b.parentNode.dataset.g === 'to') $('rW').hidden = d.v !== 'some'; if (b.parentNode.dataset.g === 'rep') $('rG').closest('label').hidden = !!d.v; return; }
    const id = b.closest('[data-id]').dataset.id, i = R.items.find(x => x.id === id);
    if ('ed' in d) { R.edit = i; R.form = true; remDraw(); $('rG').closest('label').hidden = !!i.rep; return scrollTo(0, 0); }
    if ('x' in d && !twice(b, '再按一次確定刪除')) return;
    b.disabled = true; if ('ok' in d) b.setAttribute('aria-pressed', !i.done);
    const r = await call('remAct', { id, act: 'x' in d ? 'cancel' : i.done ? 'undo' : 'done' });
    if (!r.ok) showMsg(r.error, 'error'); else if ('ok' in d && i.rep) showMsg('這一次已完成，下次時間會再提醒。', 'ok'); remLoad();
  });
  P.rem.addEventListener('submit', async e => {
    e.preventDefault(); hideMsg();
    const f = P.rem, some = val(f, 'to')[0] === 'some', to = some ? picked(f) : undefined, s = $('rS');
    if (!$('rT').value.trim()) return showMsg('請填寫提醒事項。', 'error');
    if (some && !to.length) return showMsg('請選擇要指派的同事。', 'error');
    if (!$('rD').value) return showMsg('請選擇時間。', 'error');
    s.disabled = true; s.textContent = '儲存中…';
    const r = await call('remSave', { id: R.edit ? R.edit.id : undefined, to, title: $('rT').value, note: $('rN').value, due: $('rD').value, lead: +val(f, 'lead')[0], rep: val(f, 'rep')[0], nag: $('rG').checked, mail: $('rM').checked });
    if (!r.ok) { s.disabled = false; s.textContent = '儲存'; return showMsg(bad(r), 'error'); }
    R.form = false; R.edit = null; R.tab = some ? 'sent' : 'todo'; await remLoad(); showMsg(some ? `已指派給 ${r.count} 人，並通知對方。` : '提醒已儲存。', 'ok');
  });

  window.openMore = page => { document.title = 'LIL-TEC ' + (page === 'ann' ? '發布公告' : '提醒事項'); if (page === 'ann') annLoad(); else { R.form = false; remLoad(); } };
})();
