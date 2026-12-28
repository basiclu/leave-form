// LIL-TEC 證明文件檢視（照片、PDF）　v2.2.0
(() => {
  const V = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/';
  let lib = null;
  const pdf = () => lib || (lib = new Promise((ok, bad) => {
    const s = document.createElement('script'); s.src = V + 'build/pdf.min.js'; s.onerror = () => { lib = null; bad(new Error('PDF 檢視元件載入失敗，請檢查網路')); };
    s.onload = async () => { try { const w = await (await fetch(V + 'build/pdf.worker.min.js')).blob(); pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(w); ok(pdfjsLib); } catch (e) { lib = null; bad(e); } };
    document.head.appendChild(s);
  }));
  window.docView = async f => {
    const o = document.createElement('div'); o.id = 'docView';
    o.style.cssText = 'position:fixed;inset:0;z-index:99;background:#20262f;overflow:auto;-webkit-overflow-scrolling:touch;text-align:center';
    const bar = document.createElement('div'); bar.style.cssText = 'position:sticky;top:0;left:0;display:flex;align-items:center;gap:10px;background:#1F3A5F;color:#fff;padding:8px 12px;font-size:15px;z-index:1';
    const t = document.createElement('span'); t.textContent = f.name; t.style.cssText = 'flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '關閉'; x.style.cssText = 'font:inherit;min-height:40px;padding:0 16px;border:1px solid #fff;border-radius:8px;background:none;color:#fff';
    x.onclick = () => o.remove(); bar.append(t, x); o.append(bar);
    const box = document.createElement('div'); box.style.padding = '8px'; o.append(box); document.body.append(o);
    if (/^image\//.test(f.mime)) { const i = new Image(); i.src = `data:${f.mime};base64,${f.data}`; i.alt = f.name; i.style.cssText = 'max-width:100%;height:auto;background:#fff'; box.append(i); return; }
    box.innerHTML = '<p style="color:#fff">讀取中…</p>';
    try {
      const L = await pdf(), d = await L.getDocument({ data: Uint8Array.from(atob(f.data), c => c.charCodeAt(0)), isEvalSupported: false, cMapUrl: V + 'cmaps/', cMapPacked: true, standardFontDataUrl: V + 'standard_fonts/' }).promise;
      box.innerHTML = '';
      const n = Math.min(d.numPages, 20), w = Math.min(o.clientWidth - 16, 900), r = Math.min(window.devicePixelRatio || 1, 2);
      for (let i = 1; i <= n && o.isConnected; i++) {
        const p = await d.getPage(i), v = p.getViewport({ scale: w / p.getViewport({ scale: 1 }).width * r }), c = document.createElement('canvas');
        c.width = v.width; c.height = v.height; c.style.cssText = `width:${w}px;background:#fff;margin-bottom:8px`; box.append(c);
        await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
      }
      if (d.numPages > n) box.insertAdjacentHTML('beforeend', `<p style="color:#fff">只顯示前 ${n} 頁，共 ${d.numPages} 頁</p>`);
    } catch (e) { box.innerHTML = ''; const p = document.createElement('p'); p.style.color = '#fff'; p.textContent = '無法顯示這份 PDF：' + (/password/i.test(e.name + e.message) ? '檔案有設定密碼' : e.message); box.append(p); }
  };
})();
