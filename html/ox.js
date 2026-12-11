/* =====================================================================
   BS HUD - ox_lib UI (Brevix Scripts)
   The ox_lib bridge (install/ox_lib/bs_hud.lua) sends the messages as { ox: { action, data } }.
   The answers go back with the original ox_lib NUI callback names: post('ox', { name, data }).
   The behaviour (keys, callback parameters) matches the original ox_lib UI.
   ===================================================================== */
(() => {
    'use strict';

    const RES = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'bs_hud';
    const T = k => (window.BSHUD ? window.BSHUD.T('ox_' + k) : k);
    const brand = () => (window.BSHUD && window.BSHUD.brand) || {};
    const logoMark = () => { const b = brand(); return b.logo ? `<img src="${esc(b.logo)}" alt="">` : esc(b.short || ''); };
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

    function post(name, data) {
        return fetch(`https://${RES}/ox`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({ name, data: data === undefined ? null : data }),
        }).then(r => r.json()).catch(() => null);
    }

    // ─────────── Helpers ───────────
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const has = v => v !== undefined && v !== null;

    // simple markdown (instead of the ox_lib react-markdown)
    function md(s) {
        if (!has(s)) return '';
        return esc(s)
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
            .replace(/__([^_]+)__/g, '<b>$1</b>')
            .replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1<i>$2</i>')
            .replace(/~~([^~]+)~~/g, '<s>$1</s>')
            .replace(/^#{1,6}\s+(.*)$/gm, '<span class="h">$1</span>')
            .replace(/^\s*[-*]\s+(.*)$/gm, '• $1')
            .replace(/\n/g, '<br>');
    }
    // [E] -> key badge
    const keys = h => h.replace(/\[([^\]\s<>]{1,12})\]/g, '<kbd class="ox-key">$1</kbd>');

    const COLORS = {
        dark: '#52525b', gray: '#a1a1aa', red: '#fb7185', pink: '#f472b6', grape: '#d946ef', violet: '#a78bfa',
        indigo: '#818cf8', blue: '#60a5fa', cyan: '#22d3ee', teal: '#2dd4bf', green: '#34d399', lime: '#a3e635',
        yellow: '#facc15', orange: '#fb923c',
    };
    const col = c => (c ? (COLORS[c] || c) : '');

    const PREFIX = { fas: 'fa-solid', far: 'fa-regular', fab: 'fa-brands', fal: 'fa-light', fat: 'fa-thin', fad: 'fa-duotone', fass: 'fa-solid', fak: 'fa-kit' };
    const STYLES = /^fa-(solid|regular|brands|light|thin|duotone|kit)$/;
    const ANIM = {
        spin: 'fa-spin', spinPulse: 'fa-spin-pulse', spinReverse: 'fa-spin-reverse', pulse: 'fa-spin-pulse',
        beat: 'fa-beat', fade: 'fa-fade', beatFade: 'fa-beat-fade', bounce: 'fa-bounce', shake: 'fa-shake',
    };
    const isImg = s => typeof s === 'string' && /^(https?:|nui:|data:|\.{0,2}\/)|\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(s);

    function faClass(ic) {
        if (Array.isArray(ic)) {
            return `${PREFIX[ic[0]] || 'fa-solid'} fa-${String(ic[1] || '').replace(/^fa-/, '')}`;
        }
        const parts = String(ic).trim().split(/\s+/).map(p => PREFIX[p] || p).map(p => (STYLES.test(p) || p.startsWith('fa-')) ? p : `fa-${p}`);
        if (!parts.some(p => STYLES.test(p))) parts.unshift('fa-solid');
        return parts.join(' ');
    }

    function icon(ic, color, anim, extra = '') {
        if (!ic) return '';
        if (isImg(ic)) return `<img class="ox-ico ${extra}" src="${esc(ic)}" alt="">`;
        const style = color ? ` style="color:${esc(col(color))}"` : '';
        return `<i class="ox-ico ${esc(faClass(ic))} ${ANIM[anim] || ''} ${extra}"${style}></i>`;
    }

    function applyStyle(el, style) {
        if (!style) return;
        if (typeof style === 'string') el.style.cssText += ';' + style;
        else if (typeof style === 'object') Object.assign(el.style, style);
    }

    // ─────────── Show / hide (animated) ───────────
    function show(el, cls) {
        clearTimeout(el._t);
        if (cls !== undefined) el.className = `ox-slot ${cls}`;
        el.classList.remove('idle', 'out', 'in');
        void el.offsetWidth;
        el.classList.add('in');
        const card = el.firstElementChild;
        if (card) card.classList.add('ox-i');
    }

    function hide(el, after) {
        clearTimeout(el._t);
        if (el.classList.contains('idle')) { if (after) after(); return; }
        el.classList.remove('in');
        el.classList.add('out');
        const card = el.firstElementChild;
        if (card) card.classList.remove('ox-i');
        el._t = setTimeout(() => {
            el.className = 'ox-slot idle';
            el.innerHTML = '';
            if (after) after();
        }, 170);
    }

    const isOpen = el => !el.classList.contains('idle') && !el.classList.contains('out');

    function backdrop() {
        const on = isOpen($('#ox-input')) || isOpen($('#ox-alert'));
        $('#ox-backdrop').classList.toggle('idle', !on);
    }

    // =====================================================================
    //  TEXT UI
    // =====================================================================
    const TUI_POS = ['right-center', 'left-center', 'top-center', 'bottom-center'];

    function textUi(d) {
        d = d || {};
        const el = $('#ox-textui');
        const pos = TUI_POS.includes(d.position) ? d.position : 'right-center';
        const ico = d.icon ? `<span class="ox-tui-ico">${icon(d.icon, d.iconColor, d.iconAnimation)}</span>` : '';
        el.innerHTML = `<div class="ox-card ox-tui ${d.icon ? '' : 'no-ico'} ${d.alignIcon === 'top' ? 'al-top' : ''}">${ico}<div class="ox-tui-text ox-md">${keys(md(d.text))}</div></div>`;
        applyStyle(el.firstElementChild, d.style);
        show(el, `pos-${pos}`);
        el.firstElementChild.classList.remove('ox-i'); // not clickable
    }

    // =====================================================================
    //  PROGRESS (bar + circle)
    // =====================================================================
    let prog = null;

    function stopProgress(immediate) {
        if (!prog) return;
        clearTimeout(prog.timer);
        cancelAnimationFrame(prog.raf);
        if (immediate) { prog.el.className = 'ox-slot idle'; prog.el.innerHTML = ''; }
        prog = null;
    }

    function startProgress(kind, d) {
        d = d || {};
        stopProgress(true);
        const dur = Math.max(0, Number(d.duration) || 0);
        const el = kind === 'bar' ? $('#ox-progress') : $('#ox-circle');
        const C = 2 * Math.PI * 44;

        if (kind === 'bar') {
            el.innerHTML = `<div class="ox-card ox-prog">
                <div class="ox-prog-top"><span class="ox-prog-label">${esc(d.label || T('in_progress'))}</span><span class="ox-prog-pct">0%</span></div>
                <div class="ox-bar"><span></span></div></div>`;
            show(el, '');
        } else {
            el.innerHTML = `<div class="ox-circ">
                <div class="ox-circ-disk"><svg viewBox="0 0 100 100"><circle class="trk" cx="50" cy="50" r="44"></circle>
                <circle class="fil" cx="50" cy="50" r="44" stroke-dasharray="${C}" stroke-dashoffset="${C}"></circle></svg>
                <span class="ox-circ-pct">0%</span></div>
                ${d.label ? `<span class="ox-circ-label">${esc(d.label)}</span>` : ''}</div>`;
            show(el, d.position === 'bottom' ? 'pos-bottom' : 'pos-middle');
        }
        el.firstElementChild.classList.remove('ox-i');

        const fill = kind === 'bar' ? $('.ox-bar > span', el) : $('.fil', el);
        const pct = $(kind === 'bar' ? '.ox-prog-pct' : '.ox-circ-pct', el);
        const start = performance.now();
        const p = { kind, el, dur, start };
        prog = p;

        const frame = now => {
            if (prog !== p) return;
            const t = dur > 0 ? clamp((now - start) / dur, 0, 1) : 1;
            if (kind === 'bar') fill.style.width = (t * 100).toFixed(2) + '%';
            else fill.setAttribute('stroke-dashoffset', (C * (1 - t)).toFixed(2));
            pct.textContent = Math.floor(t * 100) + '%';
            if (t < 1) p.raf = requestAnimationFrame(frame);
        };
        p.raf = requestAnimationFrame(frame);

        // ox_lib knows it succeeded from the "progressComplete" sent after the duration
        p.timer = setTimeout(() => {
            if (prog !== p) return;
            prog = null;
            cancelAnimationFrame(p.raf);
            post('progressComplete');
            hide(el);
        }, dur);
    }

    function progressCancel() {
        if (!prog) return;
        const p = prog;
        stopProgress(false);
        const card = p.el.firstElementChild;
        if (card) {
            card.classList.add('cancel');
            const label = $(p.kind === 'bar' ? '.ox-prog-label' : '.ox-circ-label', p.el);
            if (label) label.textContent = T('cancelled');
        }
        p.el._t = setTimeout(() => hide(p.el), 650);
    }

    // =====================================================================
    //  CONTEXT MENU
    // =====================================================================
    let ctx = null;

    function ctxEntries(options) {
        if (!options) return [];
        return Object.entries(options).filter(([, o]) => o && typeof o === 'object' && !o.hidden);
    }

    function showContext(d) {
        d = d || {};
        const el = $('#ox-context');
        const entries = ctxEntries(d.options);
        ctx = { id: d.id, menu: d.menu, canClose: d.canClose, options: d.options, keys: entries.map(e => e[0]), kb: -1 };

        const list = entries.map(([key, o]) => {
            const arrow = (o.menu || o.arrow) && o.arrow !== false;
            const ico = o.icon ? `<span class="ox-opt-ico">${icon(o.icon, o.iconColor, o.iconAnimation)}</span>` : '';
            const progress = has(o.progress)
                ? `<div class="ox-bar"><span style="width:${clamp(+o.progress || 0, 0, 100)}%;${o.colorScheme ? `background:${esc(col(o.colorScheme))}` : ''}"></span></div>` : '';
            return `<button class="ox-opt ${o.disabled ? 'disabled' : ''} ${o.readOnly ? 'readonly' : ''}" data-k="${esc(key)}">
                ${ico}
                <div class="ox-opt-body">
                    ${has(o.title) ? `<div class="ox-opt-title ox-md">${md(o.title)}</div>` : ''}
                    ${has(o.description) ? `<div class="ox-opt-desc ox-md">${md(o.description)}</div>` : ''}
                    ${progress}
                </div>
                ${arrow ? '<span class="ox-opt-arrow"><i class="fa-solid fa-chevron-right"></i></span>' : ''}
            </button>`;
        }).join('');

        el.innerHTML = `<div class="ox-card ox-ctx">
            <div class="ox-ctx-head">
                ${d.menu ? `<button class="ox-ib" data-act="back" title="${esc(T('back'))}"><i class="fa-solid fa-chevron-left"></i></button>` : ''}
                <div class="ox-title ox-md">${md(d.title)}</div>
                ${d.canClose !== false ? `<button class="ox-ib" data-act="close" title="${esc(T('close_esc'))}"><i class="fa-solid fa-xmark"></i></button>` : ''}
            </div>
            <div class="ox-ctx-list ox-scroll">${list}</div>
        </div>`;
        show(el, '');
    }

    function hideContext() {
        ctx = null;
        hide($('#ox-context'));
    }

    function ctxClick(key) {
        if (!ctx) return;
        const o = ctx.options && ctx.options[key];
        if (!o || o.disabled || o.readOnly) return;
        if (o.menu) post('openContext', { id: o.menu, back: false });
        else post('clickContext', key);
    }

    function ctxClose() {
        if (!ctx || ctx.canClose === false) return;
        hideContext();
        post('closeContext');
    }

    function metaRows(meta) {
        if (!has(meta)) return '';
        let rows = [];
        if (typeof meta === 'string') rows = [{ label: meta }];
        else if (Array.isArray(meta)) rows = meta.map(m => (typeof m === 'object' && m) ? m : { label: String(m) });
        else if (typeof meta === 'object') rows = Object.entries(meta).map(([label, value]) => ({ label, value }));
        return rows.map(r => {
            if (has(r.progress)) {
                return `<div class="ox-meta-row"><span>${md(r.label)}</span><div class="ox-bar"><span style="width:${clamp(+r.progress || 0, 0, 100)}%;${r.colorScheme ? `background:${esc(col(r.colorScheme))}` : ''}"></span></div></div>`;
            }
            return `<div class="ox-meta-row"><span>${md(r.label)}</span>${has(r.value) ? `<b>${md(r.value)}</b>` : ''}</div>`;
        }).join('');
    }

    function ctxHover(btn) {
        const card = $('#ox-context .ox-ctx');
        if (!card) return;
        $$('.ox-meta', card.parentElement).forEach(m => m.remove());
        if (!btn || !ctx) return;
        const o = ctx.options && ctx.options[btn.dataset.k];
        if (!o || (!has(o.metadata) && !o.image)) return;
        const meta = document.createElement('div');
        meta.className = 'ox-card ox-meta';
        meta.innerHTML = `${o.image ? `<img src="${esc(o.image)}" alt="">` : ''}${metaRows(o.metadata)}`;
        const slot = $('#ox-context');
        const top = btn.getBoundingClientRect().top - slot.getBoundingClientRect().top;
        meta.style.top = Math.max(0, top) + 'px';
        slot.appendChild(meta);
    }

    function ctxKey(e) {
        const btns = $$('#ox-context .ox-opt');
        if (e.key === 'Escape') { ctxClose(); return true; }
        if (!btns.length) return false;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            ctx.kb = e.key === 'ArrowDown' ? (ctx.kb + 1) % btns.length : (ctx.kb <= 0 ? btns.length - 1 : ctx.kb - 1);
            btns.forEach((b, i) => b.classList.toggle('kb', i === ctx.kb));
            btns[ctx.kb].scrollIntoView({ block: 'nearest' });
            return true;
        }
        if (e.key === 'Enter' && ctx.kb >= 0 && btns[ctx.kb]) { ctxClick(btns[ctx.kb].dataset.k); return true; }
        if (e.key === 'Backspace' && ctx.menu) { post('openContext', { id: ctx.menu, back: true }); return true; }
        return false;
    }

    $('#ox-context').addEventListener('click', e => {
        const act = e.target.closest('[data-act]');
        if (act) {
            if (act.dataset.act === 'close') ctxClose();
            else if (act.dataset.act === 'back' && ctx) post('openContext', { id: ctx.menu, back: true });
            return;
        }
        const btn = e.target.closest('.ox-opt');
        if (btn) ctxClick(btn.dataset.k);
    });
    $('#ox-context').addEventListener('mouseover', e => {
        const btn = e.target.closest('.ox-opt');
        if (btn && btn !== ctxHover.last) { ctxHover.last = btn; ctxHover(btn); }
    });
    $('#ox-context').addEventListener('mouseleave', () => { ctxHover.last = null; ctxHover(null); });

    // =====================================================================
    //  LIST MENU (lib.registerMenu / showMenu)
    // =====================================================================
    let menu = null;

    function valueLabel(v) { return v && typeof v === 'object' ? v.label : v; }

    function setMenu(d) {
        d = d || {};
        const items = Array.isArray(d.items) ? d.items : Object.values(d.items || {});
        const idx = {}, chk = {};
        items.forEach((it, i) => {
            if (Array.isArray(it.values)) idx[i] = clamp((it.defaultIndex || 1) - 1, 0, Math.max(0, it.values.length - 1));
            if (has(it.checked)) chk[i] = !!it.checked;
        });
        menu = {
            title: d.title, items, canClose: d.canClose, position: d.position || 'top-left',
            sel: clamp(d.startItemIndex || 0, 0, Math.max(0, items.length - 1)), idx, chk,
        };
        renderMenu(true);
        menuSelected();
    }

    function renderMenu(first) {
        const el = $('#ox-menu');
        const m = menu;
        const list = m.items.map((it, i) => {
            const vals = Array.isArray(it.values)
                ? `<div class="ox-mi-values"><i class="fa-solid fa-chevron-left"></i><span>${esc(valueLabel(it.values[m.idx[i]]))}</span><i class="fa-solid fa-chevron-right"></i></div>` : '';
            const progress = has(it.progress)
                ? `<div class="ox-bar"><span style="width:${clamp(+it.progress || 0, 0, 100)}%;${it.colorScheme ? `background:${esc(col(it.colorScheme))}` : ''}"></span></div>` : '';
            return `<div class="ox-mi ${i === m.sel ? 'sel' : ''}" data-i="${i}">
                ${it.icon ? `<span class="ox-mi-ico">${icon(it.icon, it.iconColor, it.iconAnimation)}</span>` : ''}
                <div class="ox-mi-body"><div class="ox-mi-label">${md(it.label)}</div>${vals}${progress}</div>
                ${has(m.chk[i]) ? `<span class="ox-check ${m.chk[i] ? 'on' : ''}"></span>` : ''}
            </div>`;
        }).join('');

        const cur = m.items[m.sel] || {};
        const curVal = Array.isArray(cur.values) ? cur.values[m.idx[m.sel]] : null;
        const desc = (curVal && typeof curVal === 'object' && curVal.description) || cur.description;

        el.innerHTML = `<div class="ox-card ox-menu">
            <div class="ox-menu-head">
                <div class="ox-kicker">${esc(brand().name || '')}</div>
                <div class="ox-title ox-md">${md(m.title)}</div>
            </div>
            <div class="ox-menu-list ox-scroll">${list}</div>
            <div class="ox-menu-foot">
                <span class="num">${m.items.length ? m.sel + 1 : 0}/${m.items.length}</span>
                <div class="ox-md">${desc ? md(desc) : ''}</div>
                <div class="ox-menu-keys"><kbd>↑↓</kbd><kbd>ENTER</kbd>${m.canClose !== false ? '<kbd>ESC</kbd>' : ''}</div>
            </div>
        </div>`;

        if (first) show(el, `pos-${m.position}`);
        else { el.classList.add('stay'); el.firstElementChild.classList.add('ox-i'); } // no enter animation on redraw
        const selEl = $(`.ox-mi[data-i="${m.sel}"]`, el);
        if (selEl) selEl.scrollIntoView({ block: 'nearest' });
    }

    function menuSelected() {
        const it = menu && menu.items[menu.sel];
        if (!it) return;
        post('changeSelected', [
            menu.sel,
            Array.isArray(it.values) ? menu.idx[menu.sel] : null,
            Array.isArray(it.values) ? 'isScroll' : has(it.checked) ? 'isCheck' : null,
        ]);
    }

    function closeMenu(keyPressed, silent) {
        if (!menu) return;
        menu = null;
        hide($('#ox-menu'));
        if (!silent) post('closeMenu', keyPressed || null);
    }

    function menuKey(e) {
        const m = menu;
        const it = m.items[m.sel];
        switch (e.key) {
            case 'ArrowDown':
            case 'ArrowUp':
                if (!m.items.length) return true;
                m.sel = e.key === 'ArrowDown' ? (m.sel >= m.items.length - 1 ? 0 : m.sel + 1) : (m.sel <= 0 ? m.items.length - 1 : m.sel - 1);
                renderMenu(); menuSelected();
                return true;
            case 'ArrowRight':
            case 'ArrowLeft': {
                if (!it || !Array.isArray(it.values) || !it.values.length) return true;
                const n = it.values.length;
                m.idx[m.sel] = e.key === 'ArrowRight' ? (m.idx[m.sel] + 1) % n : (m.idx[m.sel] - 1 + n) % n;
                renderMenu();
                const sel = m.sel, val = m.idx[sel];
                clearTimeout(m.idxTimer);
                m.idxTimer = setTimeout(() => post('changeIndex', [sel, val]), 100);
                return true;
            }
            case 'Enter':
                if (!it) return true;
                if (has(it.checked) && !Array.isArray(it.values)) {
                    m.chk[m.sel] = !m.chk[m.sel];
                    renderMenu();
                    const sel = m.sel, val = m.chk[sel];
                    clearTimeout(m.chkTimer);
                    m.chkTimer = setTimeout(() => post('changeChecked', [sel, val]), 100);
                    return true;
                }
                post('confirmSelected', [m.sel, has(m.idx[m.sel]) ? m.idx[m.sel] : null]);
                if (it.close === undefined || it.close) closeMenu(null, true);
                return true;
            case 'Escape':
            case 'Backspace':
                if (m.canClose === false) return true;
                closeMenu(e.code || e.key);
                return true;
        }
        return false;
    }

    // =====================================================================
    //  INPUT DIALOG
    // =====================================================================
    let dlg = null;

    const pad = n => String(n).padStart(2, '0');
    function fmtDate(ts, format) {
        const d = new Date(ts);
        const map = { YYYY: d.getFullYear(), YY: String(d.getFullYear()).slice(-2), MM: pad(d.getMonth() + 1), M: d.getMonth() + 1, DD: pad(d.getDate()), D: d.getDate(), HH: pad(d.getHours()), mm: pad(d.getMinutes()) };
        return String(format || 'DD/MM/YYYY').replace(/YYYY|YY|MM|M|DD|D|HH|mm/g, t => map[t]);
    }
    const isoDate = ts => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
    function toTs(v) {
        if (v === true) return Date.now();
        if (typeof v === 'number') return v;
        if (typeof v === 'string' && v) { const t = Date.parse(v); return isNaN(t) ? null : t; }
        return null;
    }

    function fieldLabel(r, i) {
        return `<label for="ox-f${i}">${r.icon ? icon(r.icon, r.iconColor) : ''}${esc(r.label || '')}${r.required ? ' <em>*</em>' : ''}</label>`;
    }

    function selectMarkup(r, i) {
        const multi = r.type === 'multi-select';
        return `<div class="ox-sel" data-i="${i}">
            <button type="button" class="ox-sel-btn" ${r.disabled ? 'disabled' : ''}>
                <span class="ox-sel-val"></span>
                ${r.clearable || multi ? `<span class="ox-sel-x" data-clear title="${esc(T('clear'))}"><i class="fa-solid fa-xmark"></i></span>` : ''}
                <i class="fa-solid fa-chevron-down ox-sel-caret"></i>
            </button>
            <div class="ox-sel-pop">
                ${r.searchable ? '<input class="ox-in" data-search placeholder="' + esc(T('search')) + '">' : ''}
                <div class="ox-sel-list ox-scroll"></div>
            </div>
        </div>`;
    }

    function rowMarkup(r, i) {
        const ph = r.placeholder ? ` placeholder="${esc(r.placeholder)}"` : '';
        const dis = r.disabled ? ' disabled' : '';
        const desc = r.description ? `<div class="ox-desc">${md(r.description)}</div>` : '';
        const ico = r.icon && r.type !== 'checkbox' ? icon(r.icon, r.iconColor) : '';
        let body = '';

        switch (r.type) {
            case 'number':
                body = `<div class="ox-inwrap">${ico}<input id="ox-f${i}" class="ox-in" type="number"${ph}${dis}
                    ${has(r.min) ? ` min="${+r.min}"` : ''}${has(r.max) ? ` max="${+r.max}"` : ''} step="${has(r.step) ? +r.step : 'any'}"
                    value="${has(r.default) ? esc(r.default) : ''}"></div>`;
                break;
            case 'checkbox':
                return `<div class="ox-field" data-i="${i}">
                    <label class="ox-switch" for="ox-f${i}"><span>${r.icon ? icon(r.icon, r.iconColor) + ' ' : ''}${esc(r.label || '')}${r.required ? ' <em style="color:var(--rose)">*</em>' : ''}</span>
                    <input id="ox-f${i}" type="checkbox" hidden ${r.checked ? 'checked' : ''}${dis}><span class="ox-check ${r.checked ? 'on' : ''}"></span></label>${desc}</div>`;
            case 'select':
            case 'multi-select':
                body = selectMarkup(r, i);
                break;
            case 'slider': {
                const min = has(r.min) ? +r.min : 0, max = has(r.max) ? +r.max : 100;
                const v = has(r.default) ? +r.default : min;
                body = `<div class="ox-range"><input id="ox-f${i}" type="range" min="${min}" max="${max}" step="${has(r.step) ? +r.step : 1}" value="${v}"${dis}><b>${v}</b></div>`;
                break;
            }
            case 'date': {
                const ts = toTs(r.default);
                body = `<div class="ox-inwrap">${ico}<input id="ox-f${i}" class="ox-in" type="date"${dis} value="${ts ? isoDate(ts) : ''}"
                    ${has(r.min) && toTs(r.min) ? ` min="${isoDate(toTs(r.min))}"` : ''}${has(r.max) && toTs(r.max) ? ` max="${isoDate(toTs(r.max))}"` : ''}></div>`;
                break;
            }
            case 'date-range': {
                const def = Array.isArray(r.default) ? r.default : [];
                const a = toTs(def[0]), b = toTs(def[1]);
                body = `<div class="ox-row2"><input id="ox-f${i}" class="ox-in" type="date"${dis} value="${a ? isoDate(a) : ''}">
                    <input class="ox-in" data-end type="date"${dis} value="${b ? isoDate(b) : ''}"></div>`;
                break;
            }
            case 'time': {
                const ts = toTs(r.default);
                const v = ts ? `${pad(new Date(ts).getHours())}:${pad(new Date(ts).getMinutes())}` : '';
                body = `<div class="ox-inwrap">${ico}<input id="ox-f${i}" class="ox-in" type="time"${dis} value="${v}"></div>`;
                break;
            }
            case 'textarea':
                body = `<textarea id="ox-f${i}" class="ox-in ox-scroll" rows="${r.min || 3}"${ph}${dis}
                    ${has(r.maxLength) ? ` maxlength="${+r.maxLength}"` : ''}>${esc(r.default || '')}</textarea>`;
                break;
            case 'color':
                body = `<div class="ox-color"><input type="color" data-pick value="${esc(/^#[0-9a-f]{6}$/i.test(r.default || '') ? r.default : '#ffffff')}"${dis}>
                    <input id="ox-f${i}" class="ox-in" value="${esc(r.default || '')}"${ph}${dis}></div>`;
                break;
            default: // input
                body = `<div class="ox-inwrap">${ico}<input id="ox-f${i}" class="ox-in" type="${r.password ? 'password' : 'text'}"${ph}${dis}
                    ${has(r.maxLength) ? ` maxlength="${+r.maxLength}"` : ''}${has(r.minLength) ? ` minlength="${+r.minLength}"` : ''}
                    value="${esc(has(r.default) ? r.default : '')}"></div>`;
        }
        return `<div class="ox-field" data-i="${i}">${fieldLabel(r, i)}${desc}${body}</div>`;
    }

    // select state
    function selOptions(r) { return (Array.isArray(r.options) ? r.options : Object.values(r.options || {})).filter(Boolean); }

    function renderSel(i) {
        const r = dlg.rows[i];
        const wrap = $(`.ox-sel[data-i="${i}"]`, dlg.el);
        if (!wrap) return;
        const multi = r.type === 'multi-select';
        const val = dlg.sel[i];
        const opts = selOptions(r);
        const lbl = v => { const o = opts.find(o => String(o.value) === String(v)); return o ? (o.label ?? o.value) : v; };
        $('.ox-sel-val', wrap).innerHTML = multi
            ? (val.length ? val.map(v => `<span class="ox-chip">${esc(lbl(v))}</span>`).join('') : `<span class="ph">${esc(r.placeholder || T('choose'))}</span>`)
            : (has(val) ? esc(lbl(val)) : `<span class="ph">${esc(r.placeholder || T('choose'))}</span>`);
        const q = (($('[data-search]', wrap) || {}).value || '').toLowerCase();
        const shown = opts.filter(o => !q || String(o.label ?? o.value).toLowerCase().includes(q));
        $('.ox-sel-list', wrap).innerHTML = shown.length ? shown.map(o => {
            const on = multi ? val.map(String).includes(String(o.value)) : String(val) === String(o.value);
            return `<button type="button" class="ox-sel-opt ${on ? 'on' : ''}" data-v="${esc(o.value)}">${esc(o.label ?? o.value)}</button>`;
        }).join('') : `<div class="ox-sel-empty">${esc(T('no_result'))}</div>`;
    }

    function openDialog(d) {
        d = d || {};
        const el = $('#ox-input');
        const rows = (Array.isArray(d.rows) ? d.rows : Object.values(d.rows || {})).map(r => (typeof r === 'string' ? { type: 'input', label: r } : (r || { type: 'input' })));
        const o = d.options || {};
        dlg = { el, rows, options: o, sel: {} };

        el.innerHTML = `<form class="ox-card ox-dlg size-${esc(o.size || 'md')}" autocomplete="off" novalidate>
            <div class="ox-dlg-head"><div class="ox-dlg-logo">${logoMark()}</div><div><div class="ox-kicker">${esc(brand().name || '')}</div><div class="ox-title ox-md">${md(d.heading)}</div></div></div>
            <div class="ox-dlg-body ox-scroll">${rows.map(rowMarkup).join('')}</div>
            <div class="ox-dlg-foot">
                ${o.allowCancel !== false ? `<button type="button" class="ox-btn" data-act="cancel">${esc(T('cancel'))}</button>` : ''}
                <button type="submit" class="ox-btn primary">${esc(T('confirm'))}</button>
            </div>
        </form>`;

        rows.forEach((r, i) => {
            if (r.type === 'select') { dlg.sel[i] = has(r.default) ? r.default : null; renderSel(i); }
            if (r.type === 'multi-select') { dlg.sel[i] = Array.isArray(r.default) ? r.default.slice() : []; renderSel(i); }
            if (r.type === 'slider') { const s = $(`#ox-f${i}`, el); s.style.setProperty('--p', ((s.value - s.min) / ((s.max - s.min) || 1) * 100) + '%'); }
        });

        show(el, '');
        backdrop();
        const first = $('input:not([type=checkbox]):not([type=color]):not([disabled]), textarea:not([disabled])', el);
        if (first) setTimeout(() => first.focus(), 60);
    }

    function readValues() {
        const out = [];
        let bad = -1;
        dlg.rows.forEach((r, i) => {
            const f = $(`#ox-f${i}`, dlg.el);
            let v = null;
            switch (r.type) {
                case 'number': v = f.value === '' ? null : Number(f.value); break;
                case 'checkbox': v = f.checked; break;
                case 'select': v = has(dlg.sel[i]) ? dlg.sel[i] : null; break;
                case 'multi-select': v = dlg.sel[i].length ? dlg.sel[i] : null; break;
                case 'slider': v = Number(f.value); break;
                case 'date': {
                    if (!f.value) break;
                    const ts = new Date(f.value + 'T00:00:00').getTime();
                    v = r.returnString ? fmtDate(ts, r.format) : ts;
                    break;
                }
                case 'date-range': {
                    const e = $('[data-end]', $(`.ox-field[data-i="${i}"]`, dlg.el));
                    if (!f.value && !e.value) break;
                    const conv = s => { if (!s) return null; const ts = new Date(s + 'T00:00:00').getTime(); return r.returnString ? fmtDate(ts, r.format) : ts; };
                    v = [conv(f.value), conv(e.value)];
                    break;
                }
                case 'time': {
                    if (!f.value) break;
                    const [h, m] = f.value.split(':').map(Number);
                    const d = new Date(); d.setHours(h, m, 0, 0);
                    v = d.getTime();
                    break;
                }
                default: v = f.value === '' ? null : f.value;
            }
            const empty = v === null || v === '' || (r.type === 'checkbox' && r.required && !v);
            const short = typeof v === 'string' && has(r.minLength) && v.length < +r.minLength;
            if ((r.required && empty) || short) { if (bad < 0) bad = i; $(`.ox-field[data-i="${i}"]`, dlg.el).classList.add('bad'); }
            else $(`.ox-field[data-i="${i}"]`, dlg.el).classList.remove('bad');
            out.push(v);
        });
        return bad < 0 ? out : null;
    }

    function submitDialog() {
        if (!dlg) return;
        const values = readValues();
        if (!values) {
            const form = $('.ox-dlg', dlg.el);
            form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
            return;
        }
        closeDialog();
        post('inputData', values);
    }

    function cancelDialog() {
        if (!dlg || dlg.options.allowCancel === false) return;
        closeDialog();
        post('inputData', null);
    }

    function closeDialog() {
        dlg = null;
        hide($('#ox-input'), backdrop);
        backdrop();
    }

    const inputEl = $('#ox-input');
    inputEl.addEventListener('submit', e => { e.preventDefault(); submitDialog(); });
    inputEl.addEventListener('click', e => {
        if (!dlg) return;
        if (e.target.closest('[data-act="cancel"]')) return cancelDialog();

        const clear = e.target.closest('[data-clear]');
        const sel = e.target.closest('.ox-sel');
        if (clear && sel) {
            const i = +sel.dataset.i;
            dlg.sel[i] = dlg.rows[i].type === 'multi-select' ? [] : null;
            renderSel(i);
            e.preventDefault();
            return;
        }
        const opt = e.target.closest('.ox-sel-opt');
        if (opt && sel) {
            const i = +sel.dataset.i, r = dlg.rows[i];
            const raw = selOptions(r).find(o => String(o.value) === opt.dataset.v);
            const v = raw ? raw.value : opt.dataset.v;
            if (r.type === 'multi-select') {
                const list = dlg.sel[i];
                const at = list.map(String).indexOf(String(v));
                if (at >= 0) list.splice(at, 1);
                else if (!r.maxSelectedValues || list.length < r.maxSelectedValues) list.push(v);
            } else {
                dlg.sel[i] = v;
                sel.classList.remove('open');
            }
            renderSel(i);
            return;
        }
        if (e.target.closest('.ox-sel-btn') && sel) {
            const open = !sel.classList.contains('open');
            $$('.ox-sel.open', inputEl).forEach(s => s.classList.remove('open'));
            sel.classList.toggle('open', open);
            if (open) { const s = $('[data-search]', sel); if (s) setTimeout(() => s.focus(), 30); }
            return;
        }
        if (!e.target.closest('.ox-sel-pop')) $$('.ox-sel.open', inputEl).forEach(s => s.classList.remove('open'));

        const sw = e.target.closest('.ox-switch');
        if (sw) {
            e.preventDefault();
            const cb = $('input[type=checkbox]', sw);
            if (cb.disabled) return;
            cb.checked = !cb.checked;
            $('.ox-check', sw).classList.toggle('on', cb.checked);
        }
    });
    inputEl.addEventListener('input', e => {
        if (!dlg) return;
        const t = e.target;
        if (t.matches('[data-search]')) { renderSel(+t.closest('.ox-sel').dataset.i); return; }
        if (t.type === 'range') {
            t.nextElementSibling.textContent = t.value;
            t.style.setProperty('--p', ((t.value - t.min) / ((t.max - t.min) || 1) * 100) + '%');
        }
        if (t.matches('[data-pick]')) t.nextElementSibling.value = t.value;
        if (t.matches('.ox-color .ox-in') && /^#[0-9a-f]{6}$/i.test(t.value)) t.previousElementSibling.value = t.value;
        if (t.tagName === 'TEXTAREA' && dlg.rows[+t.closest('.ox-field').dataset.i]?.autosize) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
        t.closest('.ox-field')?.classList.remove('bad');
    });

    function dialogKey(e) {
        if (e.key === 'Escape') {
            const open = $('.ox-sel.open', inputEl);
            if (open) open.classList.remove('open'); else cancelDialog();
            return true;
        }
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && !e.target.closest('.ox-sel')) { e.preventDefault(); submitDialog(); return true; }
        return false;
    }

    // =====================================================================
    //  ALERT DIALOG
    // =====================================================================
    let alertData = null;

    function sendAlert(d) {
        d = d || {};
        const el = $('#ox-alert');
        alertData = d;
        const labels = d.labels || {};
        el.innerHTML = `<div class="ox-card ox-dlg size-${esc(d.size || 'md')}">
            <div class="ox-dlg-head"><div class="ox-dlg-logo">${logoMark()}</div><div><div class="ox-kicker">${esc(brand().name || '')}</div><div class="ox-title ox-md">${md(d.header)}</div></div></div>
            <div class="ox-dlg-body ${d.overflow ? 'ox-scroll' : ''}" ${d.overflow ? 'style="max-height:50vh"' : ''}><div class="ox-dlg-text ox-md">${md(d.content)}</div></div>
            <div class="ox-dlg-foot">
                ${d.cancel ? `<button class="ox-btn" data-r="cancel">${esc(labels.cancel || T('cancel'))}</button>` : ''}
                <button class="ox-btn primary" data-r="confirm">${esc(labels.confirm || T('confirm'))}</button>
            </div>
        </div>`;
        show(el, d.centered === false ? 'pos-top' : '');
        backdrop();
    }

    function answerAlert(result) {
        if (!alertData) return;
        closeAlert();
        post('closeAlert', result);
    }

    function closeAlert() {
        alertData = null;
        hide($('#ox-alert'), backdrop);
        backdrop();
    }

    $('#ox-alert').addEventListener('click', e => {
        const b = e.target.closest('[data-r]');
        if (b) answerAlert(b.dataset.r);
    });

    function alertKey(e) {
        if (e.key === 'Escape') { answerAlert('cancel'); return true; }
        if (e.key === 'Enter') { answerAlert('confirm'); return true; }
        return false;
    }

    // =====================================================================
    //  SKILLCHECK
    // =====================================================================
    let skill = null;
    const DIFF = { easy: { areaSize: 50, speedMultiplier: 1 }, medium: { areaSize: 40, speedMultiplier: 1.5 }, hard: { areaSize: 25, speedMultiplier: 1.75 } };
    const R = 62, CIRC = 2 * Math.PI * R;

    function startSkillCheck(d) {
        d = d || {};
        endSkill(null);
        const list = Array.isArray(d.difficulty) ? d.difficulty : [d.difficulty];
        const inputs = (Array.isArray(d.inputs) && d.inputs.length ? d.inputs : ['e']).map(k => String(k).toLowerCase());
        skill = { list, inputs, step: 0 };
        renderSkill();
        show($('#ox-skill'), '');
        $('#ox-skill').firstElementChild.classList.remove('ox-i');
        skillRound();
    }

    function renderSkill() {
        const s = skill;
        $('#ox-skill').innerHTML = `<div class="ox-skill">
            <div class="ox-skill-disk"></div>
            <svg viewBox="0 0 150 150">
                <circle class="trk" cx="75" cy="75" r="${R}"></circle>
                <circle class="zone" cx="75" cy="75" r="${R}" transform="rotate(-90 75 75)"></circle>
                <g class="needle-g"><line class="needle" x1="75" y1="${75 - R - 8}" x2="75" y2="${75 - R + 8}"></line></g>
            </svg>
            <div class="ox-skill-key"><kbd class="ox-key"></kbd></div>
            ${s.list.length > 1 ? `<div class="ox-skill-steps">${s.list.map(() => '<i></i>').join('')}</div>` : ''}
        </div>`;
    }

    function skillRound() {
        const s = skill;
        const raw = s.list[s.step];
        const diff = typeof raw === 'object' && raw ? { areaSize: +raw.areaSize || 40, speedMultiplier: +raw.speedMultiplier || 1 } : (DIFF[raw] || DIFF.easy);
        const area = clamp(diff.areaSize, 5, 120);
        s.zoneStart = 110 + Math.random() * (360 - 110 - area - 15);
        s.zoneEnd = s.zoneStart + area;
        s.speed = 0.15 * diff.speedMultiplier; // fok / ms
        s.key = s.inputs[Math.floor(Math.random() * s.inputs.length)];
        s.angle = 0;
        s.last = performance.now();

        const root = $('#ox-skill');
        const zone = $('.zone', root);
        zone.setAttribute('stroke-dasharray', `${(area / 360) * CIRC} ${CIRC}`);
        zone.setAttribute('stroke-dashoffset', `${-(s.zoneStart / 360) * CIRC}`);
        $('.ox-skill-key kbd', root).textContent = s.key.toUpperCase();
        $$('.ox-skill-steps i', root).forEach((d, i) => { d.className = i < s.step ? 'done' : i === s.step ? 'cur' : ''; });
        $('.ox-skill', root).classList.remove('ok');

        cancelAnimationFrame(s.raf);
        const tick = now => {
            if (skill !== s) return;
            s.angle += (now - s.last) * s.speed;
            s.last = now;
            $('.needle-g', root).setAttribute('transform', `rotate(${s.angle} 75 75)`);
            if (s.angle >= 360) return endSkill(false); // full circle, key not pressed
            s.raf = requestAnimationFrame(tick);
        };
        s.raf = requestAnimationFrame(tick);
    }

    function endSkill(success) {
        const s = skill;
        if (!s) return;
        skill = null;
        cancelAnimationFrame(s.raf);
        const box = $('#ox-skill .ox-skill');
        if (success !== null) {
            if (box) box.classList.add(success ? 'ok' : 'fail');
            post('skillCheckOver', success);
            setTimeout(() => hide($('#ox-skill')), success ? 220 : 380);
        } else {
            $('#ox-skill').className = 'ox-slot idle';
            $('#ox-skill').innerHTML = '';
        }
    }

    function skillKey(e) {
        const s = skill;
        if (e.repeat) return true;
        const k = String(e.key || '').toLowerCase();
        if (!s.inputs.includes(k)) return false;
        if (k !== s.key || s.angle < s.zoneStart || s.angle > s.zoneEnd) { endSkill(false); return true; }
        s.step++;
        if (s.step >= s.list.length) endSkill(true);
        else { $('#ox-skill .ox-skill').classList.add('ok'); setTimeout(() => { if (skill === s) skillRound(); }, 160); cancelAnimationFrame(s.raf); }
        return true;
    }

    // =====================================================================
    //  RADIAL MENU (lib.addRadialItem / registerRadial)
    // =====================================================================
    let radial = null;
    const PER_PAGE = 8;

    function openRadialMenu(d) {
        if (!d) {
            radial = null;
            hide($('#ox-radial'));
            return;
        }
        const items = (Array.isArray(d.items) ? d.items : Object.values(d.items || {})).filter(Boolean);
        let page = 0;
        if (d.option) {
            const at = items.findIndex(it => it.menu === d.option);
            if (at >= 0) page = Math.floor(at / (PER_PAGE - 1));
        }
        radial = { items, sub: !!d.sub, page };
        renderRadial();
    }

    function radialPageItems() {
        const r = radial;
        if (r.items.length <= PER_PAGE) return r.items.map((it, i) => ({ it, i }));
        const per = PER_PAGE - 1;
        const out = r.items.slice(r.page * per, r.page * per + per).map((it, k) => ({ it, i: r.page * per + k }));
        out.push({ more: true });
        return out;
    }

    function segPath(cx, cy, r0, r1, a0, a1) {
        const p = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
        const [x0, y0] = p(r1, a0), [x1, y1] = p(r1, a1), [x2, y2] = p(r0, a1), [x3, y3] = p(r0, a0);
        const large = a1 - a0 > Math.PI ? 1 : 0;
        return `M${x0} ${y0} A${r1} ${r1} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 ${large} 0 ${x3} ${y3}Z`;
    }

    function renderRadial() {
        const el = $('#ox-radial');
        const list = radialPageItems();
        const n = Math.max(list.length, 1);
        const C = 170, R1 = 168, R0 = 58, GAP = 0.025;
        const step = (Math.PI * 2) / n;
        let paths = '', labels = '';
        list.forEach((e, k) => {
            const a0 = -Math.PI / 2 - step / 2 + k * step + GAP, a1 = a0 + step - GAP * 2;
            const mid = (a0 + a1) / 2, lr = (R0 + R1) / 2 + 4;
            paths += `<path class="seg" data-k="${k}" d="${segPath(C, C, R0, R1, a0, a1)}"></path>`;
            const x = C + lr * Math.cos(mid), y = C + lr * Math.sin(mid);
            if (e.more) {
                labels += `<div class="ox-radial-item" data-k="${k}" style="left:${x}px;top:${y}px"><i class="ox-ico fa-solid fa-ellipsis"></i><span>${esc(T('more'))}</span></div>`;
            } else {
                const it = e.it;
                const ic = it.icon && isImg(it.icon)
                    ? `<img class="ox-ico" src="${esc(it.icon)}" style="${it.iconWidth ? `width:${+it.iconWidth}px;` : ''}${it.iconHeight ? `height:${+it.iconHeight}px;` : ''}" alt="">`
                    : icon(it.icon || 'circle', it.iconColor, it.iconAnimation);
                labels += `<div class="ox-radial-item" data-k="${k}" style="left:${x}px;top:${y}px">${ic}<span>${md(it.label)}</span></div>`;
            }
        });
        const pages = radial.items.length > PER_PAGE ? Math.ceil(radial.items.length / (PER_PAGE - 1)) : 1;
        el.innerHTML = `<div class="ox-radial">
            <svg viewBox="0 0 340 340">${paths}</svg>${labels}
            <button class="ox-radial-center" data-center>${radial.sub
                ? `<i class="fa-solid fa-arrow-left"></i><span>${esc(T('back'))}</span>`
                : `<i class="fa-solid fa-xmark"></i><span>${esc(T('close'))}</span>`}</button>
            ${pages > 1 ? `<div class="ox-radial-page">${radial.page + 1} / ${pages}</div>` : ''}
        </div>`;
        radial.list = list;
        show(el, '');
    }

    function radialBack() {
        if (!radial) return;
        if (radial.sub) post('radialBack');
        else radialClose();
    }

    function radialClose() {
        if (!radial) return;
        radial = null;
        hide($('#ox-radial'));
        post('radialClose');
    }

    $('#ox-radial').addEventListener('click', e => {
        if (!radial) return;
        if (e.target.closest('[data-center]')) return radialBack();
        const seg = e.target.closest('.seg');
        if (!seg) return;
        const entry = radial.list[+seg.dataset.k];
        if (!entry) return;
        if (entry.more) {
            const pages = Math.ceil(radial.items.length / (PER_PAGE - 1));
            radial.page = (radial.page + 1) % pages;
            renderRadial();
            return;
        }
        post('radialClick', entry.i);
    });
    $('#ox-radial').addEventListener('contextmenu', e => { e.preventDefault(); if (radial && radial.sub) post('radialBack'); });
    $('#ox-radial').addEventListener('mouseover', e => {
        const seg = e.target.closest('.seg');
        $$('#ox-radial .ox-radial-item').forEach(i => i.classList.toggle('hover', !!seg && i.dataset.k === seg.dataset.k));
    });

    function radialKey(e) {
        if (e.key === 'Escape') { radialClose(); return true; }
        if (e.key === 'Backspace') { if (radial.sub) post('radialBack'); return true; }
        return false;
    }

    // =====================================================================
    //  CLIPBOARD
    // =====================================================================
    function setClipboard(text) {
        const t = document.createElement('textarea');
        t.value = String(text ?? '');
        t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(t);
        t.select();
        try { document.execCommand('copy'); } catch (e) { /* no clipboard */ }
        t.remove();
    }

    // =====================================================================
    //  Keys: always go to the top most open UI
    // =====================================================================
    document.addEventListener('keydown', e => {
        let used = false;
        if (skill) used = skillKey(e);
        else if (alertData) used = alertKey(e);
        else if (dlg) used = dialogKey(e);
        else if (radial) used = radialKey(e);
        else if (menu) used = menuKey(e);
        else if (ctx) used = ctxKey(e);
        if (used) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);

    // =====================================================================
    //  Messages
    // =====================================================================
    function resetAll() {
        stopProgress(true);
        if (skill) endSkill(null);
        ctx = null; menu = null; dlg = null; alertData = null; radial = null;
        ['#ox-textui', '#ox-progress', '#ox-circle', '#ox-context', '#ox-menu', '#ox-skill', '#ox-radial', '#ox-input', '#ox-alert']
            .forEach(s => { const el = $(s); el.className = 'ox-slot idle'; el.innerHTML = ''; });
        backdrop();
    }

    const H = {
        textUi, textUiHide: () => hide($('#ox-textui')),
        progress: d => startProgress('bar', d), circleProgress: d => startProgress('circle', d), progressCancel,
        showContext, hideContext,
        setMenu, closeMenu: () => closeMenu(null, true),
        openDialog, closeInputDialog: () => { if (dlg) closeDialog(); },
        sendAlert, closeAlertDialog: () => { if (alertData) closeAlert(); },
        startSkillCheck, skillCheckCancel: () => endSkill(false),
        openRadialMenu,
        setClipboard,
        oxReset: resetAll,
    };

    // =====================================================================
    //  REQUESTS: accept / decline (client/request.lua)
    // =====================================================================
    const reqEl = $('#hud-request');
    let reqCur = null;

    function reqShow(d) {
        d = d || {};
        clearTimeout(reqEl._t);
        reqCur = d.id;
        const k = d.keys || {};
        reqEl.innerHTML = `<div class="ox-card req-card">
            <div class="req-top">
                <span class="req-ico">${icon(d.icon || 'bell')}</span>
                <div class="req-head"><div class="ox-kicker">${esc(d.header || '')}</div><div class="ox-title">${esc(d.title || '')}</div></div>
            </div>
            ${d.text ? `<div class="req-text">${esc(d.text)}</div>` : ''}
            <div class="req-keys">
                <span class="acc"><kbd class="ox-key">${esc(k.accept || 'Y')}</kbd>${esc(d.acceptLabel || '')}</span>
                <span class="dec"><kbd class="ox-key">${esc(k.decline || 'U')}</kbd>${esc(d.declineLabel || '')}</span>
            </div>
            <div class="req-bar"><span style="animation-duration:${Math.max(1, +d.timeout || 20)}s"></span></div>
        </div>`;
        reqEl.className = 'req';
        void reqEl.offsetWidth;
        reqEl.classList.add('in');
    }

    function reqHide(id, result) {
        if (reqCur !== id) return;
        reqCur = null;
        const card = reqEl.firstElementChild;
        if (card) card.classList.add(result === 'accept' ? 'is-acc' : result === 'decline' ? 'is-dec' : 'is-off');
        reqEl._t = setTimeout(() => {
            reqEl.classList.remove('in');
            reqEl.classList.add('out');
            reqEl._t = setTimeout(() => { reqEl.className = 'req idle'; reqEl.innerHTML = ''; }, 170);
        }, result === 'timeout' || result === 'cancel' ? 0 : 450);
    }

    window.addEventListener('message', e => {
        const r = e.data && e.data.bsreq;
        if (!r) return;
        if (r.action === 'show') reqShow(r.data);
        else if (r.action === 'hide') reqHide(r.id, r.result);
    });

    window.addEventListener('message', e => {
        const m = e.data && e.data.ox;
        if (!m || typeof m !== 'object') return;
        const fn = H[m.action];
        if (fn) {
            try { fn(m.data); } catch (err) { console.error('[bs_hud ox]', m.action, err); }
        }
    });
})();
