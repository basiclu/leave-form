// LIL-TEC 行事曆（月、週、全員）、全員出勤、行程同事　v2.4.0
(() => {
  const css = `
  .sg{display:flex;background:#E3E8EF;border-radius:10px;padding:3px;margin-bottom:10px}
  .sg button{flex:1;min-height:38px;font:inherit;font-size:15px;border:0;border-radius:8px;background:none;color:#5E6A7F}
  .sg button[aria-pressed=true]{background:var(--navy);color:#fff;font-weight:700}
  .cc{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 10px;margin-bottom:12px}
  .cn{display:flex;align-items:center;margin-bottom:6px}.cn b{flex:1;text-align:center;font-size:17px;color:var(--navy)}
  .cn button{font:inherit;min-height:40px;min-width:44px;border:0;background:none;color:var(--navy);font-size:22px}.cn .now{font-size:13px;border:1px solid var(--line);border-radius:16px;min-height:32px}
  .cg{display:grid;grid-template-columns:repeat(7,1fr);text-align:center}.cg i{font-style:normal;font-size:13px;color:#5E6A7F}.cg i.r,.cg .r .d{color:#B42318}
  .cg button{font:inherit;height:56px;padding:2px 0 0;border:0;background:none;border-radius:10px;color:var(--ink);overflow:hidden}
  .cg .run{background:#FDF1EF;border-radius:0}.cg .d{display:inline-block;min-width:28px;line-height:25px;border-radius:14px}.cg .today .d{background:#DCE4EF;font-weight:700}
  .cg button.on{background:#DFE8F4;box-shadow:inset 0 0 0 2px var(--navy);border-radius:10px}.cg small{display:block;font-size:10px;line-height:12px;color:#B42318;white-space:nowrap}
  .cd{display:flex;gap:3px;justify-content:center;min-height:9px;margin-top:2px}.dot{display:inline-block;width:8px;height:8px;border-radius:50%;border:2px solid;box-sizing:border-box}
  .lg{display:flex;flex-wrap:wrap;gap:3px 12px;border-top:1px solid var(--line);margin-top:8px;padding-top:8px;font-size:13px;color:#5E6A7F}.lg .dot{width:10px;height:10px;margin-right:5px}
  .rn{font-size:13px;color:#B42318;margin:6px 0 0}
  .wk{width:100%;border-collapse:separate;border-spacing:2px;table-layout:fixed}.wk th{font-weight:500;font-size:12px;color:#5E6A7F;line-height:15px;padding:0;vertical-align:top}
  .wk th button{font:inherit;width:100%;min-height:50px;padding:2px 0;border:0;background:none;border-radius:8px;color:inherit;overflow:hidden}.wk th b{display:block;font-size:16px;line-height:19px;color:var(--ink)}
  .wk th.r,.wk th.r b{color:#B42318}.wk th.on button{background:#DFE8F4;box-shadow:inset 0 0 0 2px var(--navy)}.wk th small{font-size:9.5px;line-height:11px;display:block;white-space:nowrap}
  .wk .nm{width:54px;font-size:13px;text-align:left;white-space:nowrap;overflow:hidden}.wk .me{font-weight:700;color:var(--navy)}
  .wk .c{height:46px;padding:0;background:#F3F5F9;border-radius:6px;overflow:hidden}.wk .off{background:#FBEFED}.wk .c div{height:23px;line-height:23px;font-size:11px;text-align:center;color:#fff;overflow:hidden;white-space:nowrap}
  .wk.h2 .c div{color:var(--ink)}.wk.h2 .n{color:#B42318!important;font-weight:700}
  .kt{background:#1D6FD1}.kg{background:#1E7F4F}.wk .c .kt,.wk .c .kg{text-align:left;padding-left:3px}.kx{background:#5B1220;font-weight:700}.kc{background:#AEB7C4;color:var(--ink)!important}.kal{background:#D92D20}.klv{background:#B87A00}
  .dh{display:flex;justify-content:space-between;align-items:center;margin:0 2px 6px;font-weight:700}.ci{background:#fff;border:1px solid var(--line);border-left:5px solid;border-radius:10px;padding:8px 12px;margin-bottom:7px}
  .ci small{display:flex;justify-content:space-between;font-size:13px;color:#5E6A7F}.ci b{display:block;overflow-wrap:anywhere}.ci p{margin:0;font-size:14px;color:#5E6A7F;white-space:pre-wrap;overflow-wrap:anywhere}
  .tg{display:table;font-size:12.5px;font-weight:700;border-radius:10px;padding:1px 9px;margin-top:3px;background:#E2F3EA;color:#1E6B45}.tg.x{background:#FDECEA;color:#B42318}
  .fr{border:1px dashed #9AA7B8;border-radius:10px;padding:8px 12px;font-size:14px;background:#fff;margin-bottom:10px}
  .fl{display:flex;gap:8px;margin-bottom:10px}.st4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px}.st4 div{background:#fff;border:1px solid var(--line);border-radius:10px;text-align:center;padding:6px 0;font-size:13px;color:#5E6A7F}.st4 b{display:block;font-size:22px;line-height:28px;color:var(--navy)}
  .ar{display:grid;grid-template-columns:1.2fr .7fr .7fr 1.4fr;gap:4px;background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:6px;font-size:15px;align-items:center}.ar.hd{background:none;border:0;padding:0 12px;font-size:13px;color:#5E6A7F}.ar em{font-style:normal;font-size:13px;font-weight:700;text-align:right}
  .cy{color:#1E6B45}.cnn{color:#B42318}.cl{color:#5E6A7F}.ct{color:#1D6FD1}
  .pv{display:flex;align-items:center;gap:6px;margin:0 0 6px;font-weight:400}.pv input{width:20px;min-height:20px;height:20px;margin:0}
  .pk{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:48px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:#fff;font:inherit;color:var(--navy);text-align:left}
  .pk span span{display:flex;gap:12px}.pk i{font-style:normal;color:#5E6A7F;flex:none}.pk b{color:var(--ink);font-weight:600}.pk::after{content:'›';font-size:22px;line-height:1;color:#5E6A7F}
  .ps{position:fixed;inset:0;z-index:9;background:rgba(16,26,42,.5);display:flex;align-items:flex-end;justify-content:center}
  .ps>div{background:#fff;width:100%;max-width:480px;max-height:92vh;border-radius:16px 16px 0 0;padding:18px 16px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}
  .ps h2{margin:0;font-size:19px}.ps .hint{margin:0;font-size:14px;line-height:1.5;color:#46536A}.ps .hint b{color:var(--ink);margin-right:10px}
  .mt{overflow-y:auto;flex:1;min-height:0}.mr{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:60px;border-top:1px solid #E4E9F0}
  .mr em{display:block;font-style:normal;font-size:13px;line-height:1.4;min-height:18px}.mr strong{display:block;font-weight:600;line-height:1.4}
  .mr .bt{display:flex;flex:none;align-items:center}.mr button,.mr u{width:58px;min-height:44px;font:inherit;font-size:15px;text-decoration:none}
  .mr button{border:1px solid var(--line);background:#fff;color:var(--navy);border-radius:8px}.mr .two button:first-child{border-radius:8px 0 0 8px}.mr .two button+button{border-radius:0 8px 8px 0;margin-left:-1px}
  .mr u{font-size:13px;line-height:1.3;text-align:center;color:#5E6A7F;padding-top:5px}.mr button[aria-pressed=true]{font-weight:700;border-color:var(--navy);background:var(--navy);color:#fff}.mr .two button+button[aria-pressed=true]{background:#DCE8F6;color:var(--navy)}
  .sb input{font-size:12px}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const main = document.querySelector('main');
  ['cal', 'att'].forEach(p => main.appendChild(Object.assign(document.createElement('div'), { id: 'page-' + p, hidden: true })));

  const COL = { al: '#D92D20', lv: '#B87A00', tr: '#1D6FD1', ot: '#7A3FC4', co: '#8A94A6', an: '#0E7C86', rm: '#C2417C' };
  const NAME = { al: '特休', lv: '其他請假', tr: '行程', ot: '加班', co: '同事請假', an: '公告', rm: '提醒' };
  const dot = (k, pend) => `<span class="dot" style="border-color:${COL[k]};background:${pend ? 'none' : COL[k]}"></span>`;
  const addD = (s, n) => { const d = fromStr(s); d.setDate(d.getDate() + n); return toStr(d); };
  const monday = s => addD(s, -((fromStr(s).getDay() + 6) % 7));
  const sd = s => { const d = fromStr(s); return `${d.getMonth() + 1}/${d.getDate()}`; };
  const norm = s => String(s).normalize('NFKC').toLowerCase().replace(/\s/g, '');
  const seg = (list, on) => `<div class="sg">${list.map(([v, t]) => `<button type="button" data-m="${v}" aria-pressed="${v === on}">${t}</button>`).join('')}</div>`;
  const nav = (t, now) => `<div class="cn"><button type="button" data-go="-1" aria-label="往前">‹</button><b>${t}</b><button type="button" class="now" data-go="0">${now}</button><button type="button" data-go="1" aria-label="往後">›</button></div>`;
  const overlap = (a, b) => a !== b && a.date === b.date && a.emp === b.emp && a.start < b.end && b.start < a.end;

  // ---------- 行事曆 ----------
  const S = { mode: 'month', all: false, day: '', who: '', type: '', data: null, seq: 0 };
  const box = document.getElementById('page-cal');
  const spanAt = (mode, day) => {
    if (mode === 'week') { const m = monday(day); return [m, addD(m, 6)]; }
    const d = fromStr(day); return [toStr(new Date(d.getFullYear(), d.getMonth(), 1)), toStr(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
  };
  const span = () => spanAt(S.mode, S.day), scopeOf = (all, mode) => all ? 'all' : mode === 'week' ? 'week' : 'me';
  /** 開頁面時要先抓的資料（與 openCal 的條件一致） */
  window.calReq = (page, o) => {
    if (page === 'att') return { action: 'attendance', data: { from: todayStr(), to: todayStr() } };
    const mode = o.v === 'week' ? 'week' : 'month', [from, to] = spanAt(mode, todayStr()); return { action: 'calData', data: { from, to, scope: scopeOf(o.who === 'all', mode) } };
  };
  /** 背景先抓前後一個月（週），切換時不用等 */
  let near = false;
  async function preload(scope) {
    const sh = g => { if (S.mode === 'week') return addD(S.day, 7 * g); const d = fromStr(S.day); return toStr(new Date(d.getFullYear(), d.getMonth() + g, 1)); };
    const sp = [-1, 1].map(g => spanAt(S.mode, sh(g))), key = ([from, to]) => ckey('calData', { from, to, scope }), gen = SW.gen;
    if (near || sp.every(x => { const c = cget(key(x)); return c && Date.now() - c.t < 6e5; })) return;
    near = true;
    try {
      const r = await api('calData', { from: sp[0][0], to: sp[1][1], scope });
      if (r.ok && gen === SW.gen) sp.forEach(x => cput(key(x), { ok: true, me: r.me, today: r.today, people: r.people, items: r.items.filter(i => i.date >= x[0] && i.date <= x[1]),
        days: Object.fromEntries(Object.entries(r.days).filter(([k]) => k >= x[0] && k <= x[1])), runs: r.runs.filter(q => q.to >= x[0] && q.from <= x[1]) }));
    } catch (e) {} finally { near = false; }
  }
  async function load() {
    const [from, to] = span(), my = ++S.seq, scope = scopeOf(S.all, S.mode);
    if (!S.data) box.innerHTML = '<p class="empty">讀取中…</p>';
    let good = false;
    await swr('calData', { from, to, scope }, r => {
    if (my !== S.seq) return;
    if (!r.ok) { box.innerHTML = `<p class="empty">${esc(r.error === '不支援的動作' ? '系統更新中，請稍後再試' : r.error)}</p>`; return; }
    S.data = r; good = true; draw();
    });
    if (good && my === S.seq) preload(scope);
  }
  function mark(items) {                                    // 標出撞期與可協同
    items.forEach(i => { i.bad = i.k === 'tr' && (S.all || i.emp === S.data.me) && items.some(j => ['tr', 'al', 'lv'].includes(j.k) && overlap(i, j)); });
    items.forEach(i => { i.same = i.k === 'tr' && !i.hide && items.some(j => j !== i && j.k === 'tr' && !j.hide && j.emp !== i.emp && j.date === i.date && norm(j.title) === norm(i.title)); });
  }
  function draw() {
    const d = S.data, [from, to] = span();
    mark(d.items);
    const items = d.items.filter(i => (!S.who || i.emp === S.who) && (!S.type || (S.type === 'lv' ? i.k === 'al' || i.k === 'lv' : i.k === S.type)));
    const runs = d.runs.filter(r => r.from <= to && r.to >= from), inRun = s => runs.some(r => s >= r.from && s <= r.to);
    const by = {}; items.forEach(i => (by[i.date] = by[i.date] || []).push(i));
    let h = seg([['month', '月'], ['week', '週']], S.mode);
    if (S.all) h += `<div class="fl"><select data-f="who" aria-label="人員"><option value="">全部人員</option>${d.people.map(p => `<option value="${esc(p.id)}"${p.id === S.who ? ' selected' : ''}>${esc(p.label)}</option>`).join('')}</select>
      <select data-f="type" aria-label="類型">${[['', '全部類型'], ['tr', '行程'], ['lv', '請假'], ['ot', '加班']].map(([v, t]) => `<option value="${v}"${v === S.type ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
    h += '<div class="cc">';
    if (S.mode === 'month') {
      const f = fromStr(from);
      h += nav(`${f.getFullYear()} 年 ${f.getMonth() + 1} 月`, '今天') + `<div class="cg">${WK.map((w, k) => `<i class="${k % 6 ? '' : 'r'}">${w}</i>`).join('')}${'<span></span>'.repeat(f.getDay())}`;
      for (let s = from; s <= to; s = addD(s, 1)) {
        const x = d.days[s] || {}, list = by[s] || [];
        const dots = ['al', 'lv', 'tr', 'ot', 'co', 'an', 'rm'].map(k => { const l = list.filter(i => i.k === k); return l.length ? dot(k, l.every(i => i.pend)) : ''; }).join('');
        h += `<button type="button" data-d="${s}" class="${x.off ? 'r ' : ''}${inRun(s) ? 'run ' : ''}${s === d.today ? 'today ' : ''}${s === S.day ? 'on' : ''}"><span class="d">${+s.slice(8)}</span>${x.short ? `<small>${esc(x.short)}</small>` : ''}<span class="cd">${dots}</span></button>`;
      }
      h += `</div><div class="lg">${(S.all ? ['al', 'lv', 'tr', 'ot', 'an'] : ['al', 'lv', 'tr', 'ot', 'co', 'an', 'rm']).map(k => `<span>${dot(k)}${NAME[k]}</span>`).join('')}<span><span class="dot" style="border-color:#5E6A7F"></span>空心＝待簽核</span></div>`;
    } else {
      const ds = [...Array(7)].map((_, k) => addD(from, k));
      h += nav(`${sd(from)} – ${sd(to)}`, '本週') + `<table class="wk"><tr><td class="nm"></td>${ds.map(s => { const x = d.days[s] || {}; return `<th class="${x.off ? 'r ' : ''}${s === S.day ? 'on' : ''}"><button type="button" data-d="${s}">${WK[fromStr(s).getDay()]}<b>${+s.slice(8)}</b>${x.short ? `<small>${esc(x.short)}</small>` : ''}</button></th>`; }).join('')}</tr>`;
      const cell = l => {
        if (!l.length) return '<div></div>';
        const i = l.find(x => x.bad) || l.find(x => x.k !== 'tr') || l[0];
        const c = i.bad ? 'kx' : i.k === 'tr' ? (i.same || i.grp ? 'kg' : 'kt') : i.k === 'co' ? 'kc' : 'k' + i.k;
        const t = i.bad ? '衝突' : i.k === 'tr' ? i.title : i.k === 'al' ? '特休' : i.k === 'lv' ? i.title.replace('普通傷', '').slice(0, 3) : '假';
        return `<div class="${c}"${i.pend ? ' style="opacity:.55"' : ''}>${esc(t)}${l.length > 1 && !i.bad ? '＋' : ''}</div>`;
      };
      d.people.filter(p => !S.who || p.id === S.who).forEach(p => {
        h += `<tr><td class="nm ${p.id === d.me ? 'me' : ''}">${p.id === d.me ? '我' : esc(p.short)}</td>${ds.map(s => {
          const l = (by[s] || []).filter(i => i.emp === p.id && i.k !== 'ot');
          return `<td class="c ${(d.days[s] || {}).off ? 'off' : ''}">${cell(l.filter(i => i.start < '12:00'))}${cell(l.filter(i => i.end > '12:30'))}</td>`; }).join('')}</tr>`;
      });
      h += `</table><div class="lg">${[['#1D6FD1', '行程'], ['#1E7F4F', '同行或同一客戶'], ...(S.all ? [['#D92D20', '特休'], ['#B87A00', '其他請假']] : [['#AEB7C4', '請假']]), ['#5B1220', '時間衝突']].map(([c, t]) => `<span><span class="dot" style="border-color:${c};background:${c}"></span>${t}</span>`).join('')}<span>上半格＝上午，下半格＝下午</span></div>`;
    }
    runs.forEach(r => { h += `<p class="rn">${esc(r.name)}連假：${sd(r.from)}–${sd(r.to)}（${r.days} 天）</p>`; });
    h += '</div>' + dayList(by[S.day] || []);
    if (!S.all) h += '<button type="button" class="link" data-sub style="display:block;margin:8px auto">訂閱到手機行事曆</button><div id="calSub"></div>';
    box.innerHTML = h;
  }
  function dayList(list) {
    const d = S.data, x = d.days[S.day] || {}, nm = id => id === d.me && !S.all ? '我' : (d.people.find(p => p.id === id) || {}).label || '';
    let h = `<div class="dh"><span>${md(S.day)}${x.name ? '　' + esc(x.name) : ''}</span>${S.day >= addD(todayStr(), -3) || me.viewAll ? '<button type="button" class="link" data-new>＋ 新增行程</button>' : ''}</div>`;
    const done = new Set();
    list.forEach(i => {
      if (done.has(i)) return;
      const team = S.mode === 'month' && !S.all ? [i] : i.k === 'tr' && !i.hide ? list.filter(j => j.k === 'tr' && !j.hide && j.start === i.start && j.end === i.end && norm(j.title) === norm(i.title)) : [i];
      team.forEach(j => done.add(j));
      const own = team.find(j => j.id), solo = i.k === 'an' || i.k === 'rm' || (S.mode === 'month' && !S.all && i.k !== 'co');
      const time = i.k !== 'tr' && i.all ? '整天' : i.k === 'an' || i.k === 'rm' ? i.start : `${i.start}–${i.end}`;
      const tags = team.some(j => j.bad) ? '<span class="tg x">時間衝突：同時段有其他行程或請假</span>' : team.length > 1 && !i.grp || (i.same && team.length === 1 && !i.grp) ? '<span class="tg">可協同：同一天、同一客戶</span>' : '';
      const sub = [team.map(j => j.sub).find(Boolean), i.mates && i.mates.length && solo ? '同行：' + i.mates.join('、') : '', solo && i.cc && i.cc.length ? '通知：' + i.cc.map(nm).filter(Boolean).join('、') : ''].filter(Boolean).join('\n');
      h += `<div class="ci" style="border-left-color:${i.k === 'tr' && (i.same || i.grp) && !solo ? '#1E7F4F' : COL[i.k]}"><small><span>${time}</span><span>${i.pend ? '<b style="color:#A15C00">待簽核</b>' : i.k === 'an' ? '公告' : i.k === 'rm' ? '提醒' + (i.by ? '｜' + esc(i.by) + ' 指派' : '') : [team.some(j => j.late) ? '補登' : '', team.some(j => j.priv) ? '不公開' : ''].filter(Boolean).join('・')}</span></small>
        <b>${solo ? '' : esc(team.map(j => nm(j.emp)).join('、')) + '　'}${esc(i.title)}</b>${sub ? `<p>${esc(sub)}</p>` : ''}${tags}
        ${own ? `<div class="acts">${own.guest ? `<button class="link" data-out="${esc(own.id)}">退出同行</button>` : `<button class="link" data-ed="${esc(own.id)}">修改</button><button class="link" data-rm="${esc(own.id)}">刪除</button>`}</div>` : ''}</div>`;
    });
    if (!list.length) h += '<p class="empty">這天沒有安排</p>';
    if (S.mode === 'week' && !x.off) {
      const busy = (id, am) => list.some(i => i.emp === id && i.k !== 'ot' && !i.pend && (am ? i.start < '12:00' : i.end > '12:30'));
      const g = { '整天有空': [], '只有上午有空': [], '只有下午有空': [] };
      d.people.filter(p => p.id !== d.me || S.all).forEach(p => { const a = !busy(p.id, 1), b = !busy(p.id, 0); if (a || b) g[a && b ? '整天有空' : a ? '只有上午有空' : '只有下午有空'].push(p.short); });
      const t = Object.keys(g).filter(k => g[k].length).map(k => `${k}：<b>${esc(g[k].join('、'))}</b>`).join('<br>');
      if (t) h += `<div class="fr">${t}</div>`;
    }
    return h;
  }
  box.addEventListener('change', e => { const f = e.target.dataset.f; if (f) { S[f] = e.target.value; draw(); } });
  box.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const t = b.dataset;
    if (t.d) { S.day = t.d; return draw(); }
    if (t.m) { S.mode = t.m; S.data = null; return load(); }
    if (t.go !== undefined) {
      if (t.go === '0') S.day = todayStr();
      else if (S.mode === 'week') S.day = addD(S.day, 7 * t.go);
      else { const x = fromStr(S.day), n = new Date(x.getFullYear(), x.getMonth() + +t.go, 1); S.day = toStr(n).slice(0, 7) === todayStr().slice(0, 7) ? todayStr() : toStr(n); }
      return load();
    }
    if ('new' in t) return openTrip(null);
    if (t.ed) return openTrip(S.data.items.find(i => i.id === t.ed));
    if (t.rm || t.out) {
      if (!b.dataset.y) { b.dataset.y = 1; b.textContent = t.out ? '再按一次確定退出' : '再按一次確定刪除'; b.style.color = '#B42318'; return; }
      b.disabled = true; const r = await api('tripDelete', { id: t.rm || t.out }).catch(() => ({ ok: false, error: '連線失敗，請再試一次。' }));
      if (!r.ok) showMsg(r.error, 'error'); return load();
    }
    if ('sub' in t) {
      const r = await api('calSub').catch(() => ({ ok: false, error: '讀取失敗' })), el = document.getElementById('calSub');
      el.innerHTML = r.ok ? `<div class="cc sb"><label>我的假單與行程</label><input readonly value="${esc(r.me)}"><button type="button" class="link" data-cp="0">複製</button>
        <label>全公司請假／行程（不含假別）</label><input readonly value="${esc(r.all)}"><button type="button" class="link" data-cp="1">複製</button>
        <p class="hint">網址請勿分享給他人，也不要直接點開。<br>iPhone：設定 → 行事曆 → 帳號 → 加入帳號 → 其他 → 加入已訂閱的行事曆，貼上網址。<br>Google 日曆（電腦版）：其他日曆「＋」→ 加入日曆網址。<br>Outlook：新增行事曆 → 從網際網路訂閱。</p></div>` : `<p class="empty">${esc(r.error)}</p>`;
      return el.scrollIntoView({ behavior: 'smooth' });
    }
    if (t.cp) { const i = document.querySelectorAll('#calSub input')[t.cp]; i.select(); try { await navigator.clipboard.writeText(i.value); } catch (x) { document.execCommand('copy'); } b.textContent = '已複製'; }
  });

  // ---------- 行程表單：同行同事、不公開、客戶名稱建議 ----------
  const place = document.getElementById('tPlace'); place.setAttribute('list', 'tPlaces');
  place.insertAdjacentHTML('afterend', '<datalist id="tPlaces"></datalist>');
  document.getElementById('tNote').closest('.field').insertAdjacentHTML('afterend', '<div class="field"><label id="tPkL">同事</label><button type="button" class="pk" id="tPick" aria-haspopup="dialog" aria-describedby="tPkL"></button></div>');
  document.body.insertAdjacentHTML('beforeend', `<div class="ps" id="tSheet" hidden><div role="dialog" aria-modal="true" aria-labelledby="tShT"><h2 id="tShT">選擇同事</h2>
    <p class="hint"><b>同行</b>一起去，會排進他的行程<span id="tCcHint"><br><b>通知</b>只讓他知道，Email 列席，不占他的時間</span></p><div class="mt" id="tMates"></div><button type="button" class="submit" id="tDone">完成</button></div></div>`);
  // picked：員工編號 → 1 同行、2 通知
  let info = null, picked = new Map(), back = false, aSeq = 0, owner = '', items = [], ready = false;
  const ids = k => [...picked].filter(x => x[1] === k).map(x => x[0]), grow = () => { const n = $('tNote'); n.style.height = 'auto'; if (n.scrollHeight) n.style.height = Math.max(44, n.scrollHeight + 2) + 'px'; };
  const privHint = () => { $('tPrivHint').hidden = !$('tPriv').checked; };
  window.tripExtra = () => { if (back) S.day = $('tDate').value; return ({ with: info ? ids(1) : undefined, cc: info && info.cc ? ids(2) : undefined, priv: $('tPriv').checked }); };
  window.tripSet = t => { owner = t && t.emp || me.empId; picked = new Map([...(t && t.cc || []).map(x => [x, 2]), ...(t && t.with || []).map(x => [x, 1])]); $('tPriv').checked = !!(t && t.priv); privHint(); paint(); if (!$('page-trip').hidden) { grow(); mates(); } };
  window.tripMates = () => { grow(); mates(); };
  window.tripSaved = () => { if (back) { back = false; showPage('cal', {}); return true; } return false; };
  function paint() {
    const a = ids(1), c = ids(2), nm2 = l => l.map(x => { const p = info && info.people.find(q => q.id === x); return esc(p ? p.short : x); }).join('、'), can = info && info.cc;
    $('tPick').innerHTML = !a.length && !c.length ? `<span>${can ? '選擇同行或通知的同事' : '選擇同行的同事'}</span>` : `<span>${a.length ? `<span><i>同行</i><b>${nm2(a)}</b></span>` : ''}${c.length ? `<span><i>通知</i><b>${nm2(c)}</b></span>` : ''}</span>`;
    $('tCcHint').hidden = !can; $('tDone').textContent = a.length || c.length ? `完成（${[a.length ? '同行 ' + a.length : '', c.length ? '通知 ' + c.length : ''].filter(Boolean).join('、')}）` : '完成';
    if (!info) { $('tMates').innerHTML = '<p class="hint">目前無法讀取同事名單，請稍後再試。</p>'; return; }
    $('tMates').innerHTML = info.people.filter(p => p.id !== (owner || me.empId)).sort((x, y) => !!x.fix - !!y.fix).map(p => {
      const l = items.filter(i => i.emp === p.id && i.start < $('tEnd').value && i.end > $('tStart').value && !(editingTrip && i.grp === editingTrip)), z = l.find(i => i.k !== 'tr') || l[0], v = picked.get(p.id);
      const btn = (k, t) => `<button type="button" data-id="${esc(p.id)}" data-k="${k}" aria-pressed="${v === k}" aria-label="${esc(p.short)} ${t}">${t}</button>`;
      return `<div class="mr"><span><strong>${esc(p.label)}</strong><em class="${z ? 'cnn' : 'cy'}">${!ready ? '' : !z ? '有空' : z.k === 'tr' ? `已有行程 ${z.start}–${z.end}` : '請假'}</em></span><span class="bt${can && !p.fix ? ' two' : ''}">${btn(1, '同行')}${!can ? '' : p.fix ? '<u>固定<br>通知</u>' : btn(2, '通知')}</span></div>`; }).join('');
  }
  async function mates() {
    const my = ++aSeq; ready = false; paint();
    if (!info || !info.cc) { try { const r = await api('tripPlaces'); if (r.ok) { info = r; $('tPlaces').innerHTML = r.places.map(p => `<option value="${esc(p)}">`).join(''); } } catch (e) {} if (my !== aSeq) return; paint(); }
    const date = $('tDate').value; if (!date || !info) return;
    try { const r = await api('calData', { from: date, to: date, scope: 'week' }); if (my === aSeq && r.ok) { items = r.items; ready = true; paint(); } } catch (e) {}
  }
  const shut = () => { $('tSheet').hidden = true; document.body.style.overflow = ''; $('tPick').focus(); };
  $('tPick').addEventListener('click', () => { $('tSheet').hidden = false; document.body.style.overflow = 'hidden'; $('tDone').focus({ preventScroll: true }); if (!info) mates(); });
  $('tSheet').addEventListener('click', e => { if (e.target.id === 'tSheet' || e.target.id === 'tDone') return shut();
    const b = e.target.closest('[data-k]'); if (!b) return; const { id, k } = b.dataset, y = $('tMates').scrollTop; picked.get(id) === +k ? picked.delete(id) : picked.set(id, +k); paint();
    $('tMates').scrollTop = y; const n = $('tMates').querySelector(`[data-id="${id}"][data-k="${k}"]`); if (n) n.focus({ preventScroll: true }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('tSheet').hidden) shut(); });
  $('tPriv').addEventListener('change', privHint); $('tNote').addEventListener('input', grow);
  ['tDate', 'tStart', 'tEnd'].forEach(i => $(i).addEventListener('change', mates));
  function openTrip(t) {
    showPage('trip', {}); resetTripForm(); back = true;
    if (t) { editingTrip = t.id; $('tripTitle').textContent = '修改行程'; $('tSave').textContent = '儲存修改'; $('tDate').value = t.date; $('tStart').value = t.start; $('tEnd').value = t.end; $('tPlace').value = t.title; $('tNote').value = t.sub || ''; }
    else $('tDate').value = S.day;
    $('tCancel').hidden = false; $('tCancel').textContent = '返回行事曆'; tripSet(t); scrollTo(0, 0);
  }
  $('tCancel').addEventListener('click', () => { if (back) { back = false; showPage('cal', {}); } });

  // ---------- 全員出勤 ----------
  const A = { mode: 'day', day: '', data: null, seq: 0, open: '' }, ab = document.getElementById('page-att');
  const aspan = () => A.mode === 'day' ? [A.day, A.day] : A.mode === 'week' ? [monday(A.day), addD(monday(A.day), 6)] : (d => [toStr(new Date(d.getFullYear(), d.getMonth(), 1)), toStr(new Date(d.getFullYear(), d.getMonth() + 1, 0))])(fromStr(A.day));
  async function aload() {
    const [from, to] = aspan(), my = ++A.seq; if (!A.data) ab.innerHTML = '<p class="empty">讀取中…</p>';
    await swr('attendance', { from, to }, r => {
    if (my !== A.seq) return;
    if (!r.ok) { ab.innerHTML = `<p class="empty">${esc(r.error === '不支援的動作' ? '系統更新中，請稍後再試' : r.error)}</p>`; return; }
    A.data = r; adraw();
    });
  }
  const cls = c => ({ y: 'cy', n: 'cnn', l: 'cl', t: 'ct' }[c] || 'cl');
  function adraw() {
    const d = A.data, [from, to] = aspan(), f = fromStr(from);
    let h = seg([['day', '日'], ['week', '週'], ['month', '月']], A.mode);
    h += '<div class="cc">' + nav(A.mode === 'day' ? md(from) + (d.days[from] && d.days[from].name ? ' ' + esc(d.days[from].name) : '') : A.mode === 'week' ? `${sd(from)} – ${sd(to)}` : `${f.getFullYear()} 年 ${f.getMonth() + 1} 月`, A.mode === 'day' ? '今天' : A.mode === 'week' ? '本週' : '本月');
    const rows = d.people.map(p => [p, d.rows[p.id]]);
    if (A.mode === 'week') {
      const ds = [...Array(7)].map((_, k) => addD(from, k));
      h += `<table class="wk h2"><tr><td class="nm"></td>${ds.map(s => `<th class="${(d.days[s] || {}).off ? 'r' : ''}">${WK[fromStr(s).getDay()]}<b>${+s.slice(8)}</b></th>`).join('')}</tr>${rows.map(([p, r]) => `<tr><td class="nm">${esc(p.short)}</td>${ds.map(s => { const x = r[s]; const one = x.c === 'l' ? '假' : x.c === 't' ? '外出' : x.c === 'n' && !x.in && !x.out ? '未打卡' : ''; return `<td class="c ${(d.days[s] || {}).off ? 'off' : ''}">${one ? `<div class="${x.c === 'n' ? 'n' : ''}" style="line-height:46px;height:46px">${one}</div>` : `<div>${x.in || (x.out ? '<span class="n">缺</span>' : '')}</div><div>${x.out || (x.c === 'n' ? '<span class="n">缺</span>' : '')}</div>`}</td>`; }).join('')}</tr>`).join('')}</table><p class="hint">上半格＝上班，下半格＝下班</p>`;
    }
    h += '</div>';
    if (A.mode === 'day') {
      const n = c => rows.filter(([, r]) => c(r[from])).length;
      h += `<div class="st4"><div><b>${n(x => x.in || x.out)}</b>已打卡</div><div><b style="color:#B42318">${n(x => x.c === 'n' && !x.in && !x.out)}</b>未打卡</div><div><b>${n(x => x.c === 'l')}</b>請假</div><div><b>${n(x => x.c === 't')}</b>外出</div></div>
        <div class="ar hd"><span>姓名</span><span>上班</span><span>下班</span><em style="font-weight:400">狀態</em></div>` + rows.map(([p, r]) => { const x = r[from]; return `<div class="ar"><b>${esc(p.short)}</b><span>${x.in || '—'}</span><span>${x.out || '—'}</span><em class="${cls(x.c)}">${esc(x.st)}</em></div>`; }).join('');
    }
    if (A.mode === 'month') {
      h += '<div class="ar hd"><span>姓名</span><span>打卡</span><span>請假</span><em style="font-weight:400">未打卡或缺卡</em></div>' + rows.map(([p, r]) => {
        const v = Object.keys(r), n = c => v.filter(k => c(r[k])).length, bad = v.filter(k => r[k].c === 'n');
        return `<div class="ar" data-p="${esc(p.id)}"><b>${esc(p.short)}</b><span>${n(x => x.in || x.out)} 天</span><span>${n(x => x.c === 'l')} 天</span><em class="${bad.length ? 'cnn' : 'cy'}">${bad.length} 天</em></div>${A.open === p.id ? `<div class="fr">${v.filter(k => r[k].in || r[k].out || r[k].c).map(k => `${md(k)}　${r[k].in || '—'}～${r[k].out || '—'}　<b class="${cls(r[k].c)}">${esc(r[k].st)}</b>`).join('<br>') || '沒有紀錄'}</div>` : ''}`; }).join('') + '<p class="hint">點姓名可看每天明細。外出與請假不算未打卡。</p>';
    }
    ab.innerHTML = h + '<button type="button" class="link" data-pay style="display:block;margin:12px auto">薪資月報</button>';
  }
  ab.addEventListener('click', e => {
    const p = e.target.closest('[data-p]'); if (p) { A.open = A.open === p.dataset.p ? '' : p.dataset.p; return adraw(); }
    const b = e.target.closest('button'); if (!b) return;
    if ('pay' in b.dataset) return showPage('pay', {});
    if (b.dataset.m) { A.mode = b.dataset.m; A.data = null; return aload(); }
    const g = b.dataset.go; if (g === undefined) return;
    if (g === '0') A.day = todayStr(); else if (A.mode === 'month') { const x = fromStr(A.day); A.day = toStr(new Date(x.getFullYear(), x.getMonth() + +g, 1)); } else A.day = addD(A.day, (A.mode === 'week' ? 7 : 1) * g);
    aload();
  });

  window.openCal = (page, o) => {
    if (page === 'att') { document.title = 'LIL-TEC 全員出勤'; A.day = A.day || todayStr(); return aload(); }
    if (o.who === 'all') S.all = !!me.viewAll;
    if (o.v === 'week') S.mode = 'week';
    S.day = S.day || todayStr(); S.data = null;
    document.title = 'LIL-TEC ' + (S.all ? '全員行事曆' : S.mode === 'week' ? '本週行程' : '行事曆');
    load();
  };
})();
