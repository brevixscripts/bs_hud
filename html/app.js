/* =====================================================================
   BS HUD (NUI) - Brevix Scripts
   ===================================================================== */
(function () {
    'use strict';

    const RES = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'bs_hud';

    // ─────────── Texts (editable/locale.lua -> 'ui.*' keys) ───────────
    let LOC = {};
    function T(key, ...args) {
        let i = 0;
        return String(LOC[key] ?? key).replace(/%[sd]/g, () => (args[i] !== undefined ? args[i++] : (i++, '')));
    }
    function applyLocale(root = document) {
        $$('[data-i18n]', root).forEach(el => { if (LOC[el.dataset.i18n] !== undefined) el.textContent = LOC[el.dataset.i18n]; });
        $$('[data-i18n-title]', root).forEach(el => { if (LOC[el.dataset.i18nTitle] !== undefined) el.title = LOC[el.dataset.i18nTitle]; });
        $$('[data-i18n-label]', root).forEach(el => { if (LOC[el.dataset.i18nLabel] !== undefined) el.dataset.label = LOC[el.dataset.i18nLabel]; });
    }
    // shared with ox.js
    window.BSHUD = { T, brand: { short: 'RP', name: 'YOUR SERVER', sub: 'ROLEPLAY' } };
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

    function post(name, data) {
        return fetch(`https://${RES}/${name}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(data || {}),
        }).then(r => r.json()).catch(() => null);
    }

    // ─────────── Ikonok ───────────
    const ICONS = {
        heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
        shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
        food: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
        drop: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
        run: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
        battery: '<rect width="16" height="10" x="2" y="7" rx="2" ry="2"/><line x1="22" x2="22" y1="11" y2="13"/><line x1="6" x2="6" y1="11" y2="13"/><line x1="10" x2="10" y1="11" y2="13"/><line x1="14" x2="14" y1="11" y2="13"/>',
        wind: '<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
        brain: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
        id: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
        clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
        wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
        bank: '<path d="M3 22h18"/><path d="M6 18v-7M10 18v-7M14 18v-7M18 18v-7"/><path d="M12 2 20 7H4z"/>',
        mask: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>',
        briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
        ammo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1"/><path d="M22 12h-4M6 12H2M12 6V2M12 22v-4"/>',
        mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
        radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
        plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
        fuel: '<path d="M3 22h12"/><path d="M4 9h10"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.83a2 2 0 0 0-.59-1.42L18 5"/>',
        engine: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
        belt: '<rect x="2.5" y="13.5" width="6.5" height="8" rx="1.5" transform="rotate(-35 5.75 17.5)"/><rect x="15" y="2.5" width="6.5" height="8" rx="1.5" transform="rotate(-35 18.25 6.5)"/><path d="M8.5 14.5l7-5"/><path d="M5 18.5l1.5-1"/>',
        power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
        light: '<path d="M9 6c-4 0-6 3-6 6s2 6 6 6c1.5 0 3-1 3-6s-1.5-6-3-6Z"/><path d="M15 8h6M15 12h6M15 16h6"/>',
        lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
        cruise: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
        move: '<path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>',
        reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
        check: '<path d="M20 6 9 17l-5-5"/>',
        x: '<path d="M18 6 6 18M6 6l12 12"/>',
        layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
        palette: '<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C21.97 6.01 17.46 2 12 2z"/>',
        map: '<path d="M14.1 6.3 9.9 4.2a2 2 0 0 0-1.8 0L3.6 6.5A1 1 0 0 0 3 7.4v12.2a1 1 0 0 0 1.4.9l3.7-1.9a2 2 0 0 1 1.8 0l4.2 2.1a2 2 0 0 0 1.8 0l4.5-2.3a1 1 0 0 0 .6-.9V5.4a1 1 0 0 0-1.4-.9l-3.7 1.9a2 2 0 0 1-1.8 0z"/><path d="M15 6v15M9 3v15"/>',
        car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
        ring: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 9 9"/>',
        bars: '<path d="M4 7h16M4 12h10M4 17h13"/>',
        dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
        square: '<rect x="4" y="4" width="16" height="16" rx="3"/>',
        circle: '<circle cx="12" cy="12" r="9"/>',
        road: '<path d="M4 20 8 4"/><path d="M20 20 16 4"/><path d="M12 5v2M12 11v2M12 17v2"/>',
        bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
        server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
        megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
        check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 5-5"/>',
        alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
        save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
        activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
        at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
        phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
        message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
        medic: '<path d="M11 2h2a1 1 0 0 1 1 1v6h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-6v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-6H4a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1h6V3a1 1 0 0 1 1-1z"/>',
        flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
        wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
        flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
        brake: '<circle cx="12" cy="12" r="7"/><path d="M12 9v3M12 15h.01"/><path d="M4.5 5.5a10 10 0 0 0 0 13M19.5 5.5a10 10 0 0 1 0 13"/>',
        compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.8 5.4a2 2 0 0 1-1.28 1.28l-5.4 1.8 1.8-5.4a2 2 0 0 1 1.28-1.28z"/>',
        street: '<path d="M12 13v8M12 3v3"/><path d="M18 6H6l-2 3.5L6 13h12z"/>',
        star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
        info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    };
    const svg = name => `<svg class="i" viewBox="0 0 24 24">${ICONS[name] || ''}</svg>`;
    function hydrateIcons(root = document) {
        $$('i[data-icon]', root).forEach(el => { if (!el.firstChild) el.innerHTML = svg(el.dataset.icon); });
    }

    // ─────────── State ───────────
    const ACCENTS = {
        white:   { hex: '#ffffff', rgb: '255, 255, 255' },
        emerald: { hex: '#34d399', rgb: '52, 211, 153' },
        sky:     { hex: '#38bdf8', rgb: '56, 189, 248' },
        violet:  { hex: '#a78bfa', rgb: '167, 139, 250' },
        amber:   { hex: '#fbbf24', rgb: '251, 191, 36' },
        rose:    { hex: '#fb7185', rgb: '251, 113, 133' },
    };
    const TOGGLES = [
        ['brand', 'star'],
        ['serverInfo', 'id'],
        ['clock', 'clock'],
        ['money', 'wallet'],
        ['bank', 'bank'],
        ['black', 'mask'],
        ['job', 'briefcase'],
        ['status', 'heart'],
        ['voice', 'mic'],
        ['street', 'street'],
        ['vehicle', 'car'],
    ];

    let cfg = { currency: { symbol: '$', position: 'before', separator: ' ' }, status: [] };
    let S = null;                 // player settings
    const money = { cash: null, bank: null, black: null };
    let inVehicle = false;
    let lastStatus = { values: {}, underwater: false };

    const hud = $('#hud');

    // ─────────── Formatting ───────────
    function fmtMoney(n) {
        const c = cfg.currency || {};
        const s = Math.floor(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, c.separator ?? ' ');
        const sign = n < 0 ? '-' : '';
        return c.position === 'after' ? `${sign}${s} ${c.symbol}` : `${sign}${c.symbol}${s}`;
    }
    const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

    // ─────────── Layout (default positions) ───────────
    let layoutQueued = false;
    function scheduleLayout() {
        if (layoutQueued) return;
        layoutQueued = true;
        requestAnimationFrame(() => { layoutQueued = false; layout(); });
    }

    function elOf(id) { return $(`#el-${id}`); }

    // Player layout (/hud -> Layout): offset in screen ratio + scale, on top of the default position.
    // The scale origin is the corner the element is anchored to, so it grows away from the screen edge.
    const ORIGIN = {
        brand: 'right top', money: 'right top', job: 'right top', vehicle: 'right bottom',
        status: 'left bottom', voice: 'left bottom', location: 'left bottom',
    };
    function lay(id) {
        const l = (S && S.layout && S.layout[id]) || {};
        return { x: (+l.x || 0) * innerWidth, y: (+l.y || 0) * innerHeight, s: +l.scale || 1 };
    }

    function place(el, x, y) {
        const id = el.dataset.el;
        const o = lay(id);
        el.style.transformOrigin = ORIGIN[id] || 'left top';
        el.style.transform = `translate(${Math.round(x + o.x)}px, ${Math.round(y + o.y)}px) scale(${o.s})`;
    }
    function isShown(el) { return el.offsetWidth > 0 && el.offsetHeight > 0; }
    // visible (scaled) height, used for stacking
    const shownH = el => (isShown(el) ? el.offsetHeight * lay(el.dataset.el).s : 0);

    function placeAnchored(el, ax, ay, dx, dy) {
        const vw = innerWidth, vh = innerHeight;
        const x = ax === 'r' ? vw - dx - el.offsetWidth : dx;
        const y = ay === 'b' ? vh - dy - el.offsetHeight : dy;
        place(el, x, y);
    }

    // notifications + requests: fixed position from CSS, only offset / scale here
    function placeFloating() {
        const n = $('#notify'), on = lay('notify');
        const [v, h] = ((S && S.notify && S.notify.position) || 'top-left').split('-');
        n.style.transformOrigin = `${h} ${v}`;
        n.style.transform = `translate(${Math.round(on.x)}px, ${Math.round(on.y)}px) scale(${on.s})`;
        const r = $('#hud-request'), or = lay('request');
        r.style.transformOrigin = 'center top';
        r.style.transform = `translateX(-50%) translate(${Math.round(or.x)}px, ${Math.round(or.y)}px) scale(${or.s})`;
    }

    function layout() {
        if (!S) return;
        const vw = innerWidth, vh = innerHeight;
        const mx = vw * 0.016, my = vh * 0.024;
        const gap = 10;

        // top right column
        let y = my;
        ['brand', 'money', 'job'].forEach(id => {
            const el = elOf(id);
            placeAnchored(el, 'r', 't', mx, y);
            if (isShown(el)) y += shownH(el) + gap;
        });

        // vehicle: bottom right corner
        placeAnchored(elOf('vehicle'), 'r', 'b', mx, my);

        // bottom left: around the native minimap (follows the minimap when it is moved)
        const r = mmBase || { left: mx, top: vh - my - vh * 0.18, right: mx + vh * 0.25, bottom: vh - my, visible: false };
        const mapOn = r.visible;
        const sideX = mapOn ? r.right + 16 : r.left;
        const baseB = vh - r.bottom;

        const st = elOf('status');
        placeAnchored(st, 'l', 'b', sideX, baseB);
        const statusH = isShown(st) ? shownH(st) + 8 : 0;
        const vo = elOf('voice');
        placeAnchored(vo, 'l', 'b', sideX, baseB + statusH);
        const dy = mapOn ? vh - r.top + 14 : baseB + statusH + (isShown(vo) ? shownH(vo) + 10 : 0);
        placeAnchored(elOf('location'), 'l', 'b', r.left, dy);

        placeFloating();
    }
    addEventListener('resize', scheduleLayout);

    // ─────────── Apply settings ───────────
    function normalize(s) {
        s.show = s.show || {};
        s.minimap = s.minimap || {};
        // an empty Lua table arrives as [] -> object
        if (!s.layout || typeof s.layout !== 'object' || Array.isArray(s.layout)) s.layout = {};
        return s;
    }

    function applySettings() {
        if (!S) return;
        const root = document.documentElement.style;
        const a = ACCENTS[S.accent] || ACCENTS.white;
        root.setProperty('--accent', a.hex);
        root.setProperty('--accent-rgb', a.rgb);
        root.setProperty('--hud-opacity', S.opacity ?? 1);
        $('#notify').className = `notify pos-${(S.notify && S.notify.position) || 'top-left'}`;
        const veh = $('#vehicle');
        veh.classList.toggle('style-basic', S.speedoStyle === 'basic');
        veh.classList.toggle('style-advanced', S.speedoStyle !== 'basic');

        $$('[data-show]', hud).forEach(el => el.classList.toggle('off', S.show[el.dataset.show] === false));
        $$('.el', hud).forEach(el => {
            const kids = $$('[data-show]', el);
            const empty = kids.length > 0 && kids.every(k => k.classList.contains('off'));
            el.classList.toggle('empty', empty);
        });

        const st = $('#status');
        st.className = `status ${S.statusStyle || 'rings'}`;
        st.dataset.show = 'status';
        if (S.show.status === false) st.classList.add('off');

        updateStatus(lastStatus);
        updateMinimapFrame();
        scheduleLayout();
    }

    let saveTimer = null;
    function queueSave() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => post('save', S), 250);
    }

    // ─────────── Statuses ───────────
    function buildStatus() {
        const box = $('#status');
        box.innerHTML = (cfg.status || []).map(st => `
            <div class="st c-${esc(st.color)} gone" data-id="${esc(st.id)}" title="${esc(st.label)}">
                <svg class="ring" viewBox="0 0 36 36"><circle class="r-track" cx="18" cy="18" r="16" pathLength="100"/><circle class="r-val" cx="18" cy="18" r="16" pathLength="100"/></svg>
                <span class="ico">${svg(st.icon)}</span>
                <div class="bar"><span></span></div>
                <span class="val">0</span>
            </div>`).join('');
    }

    function updateStatus(data) {
        if (!data || !S) return;
        lastStatus = data;
        const vals = data.values || {};
        let changed = false;
        (cfg.status || []).forEach(st => {
            const el = $(`.st[data-id="${st.id}"]`);
            if (!el) return;
            const v = vals[st.id];
            let hide = v === undefined || v === null;
            if (!hide) {
                if (st.hideWhenZero && v <= 0) hide = true;
                if (st.hideWhenFull && v >= 99) hide = true;
                if (S.autoHideStatus && ['hunger', 'thirst', 'stamina'].includes(st.id) && v >= (S.autoHideThreshold || 90)) hide = true;
            }
            if (el.classList.contains('gone') !== hide) { el.classList.toggle('gone', hide); changed = true; }
            if (hide) return;

            el.querySelector('.r-val').style.strokeDashoffset = 100 - v;
            el.querySelector('.bar span').style.width = v + '%';
            el.querySelector('.val').textContent = v;
            const bad = st.id === 'stress' ? v >= 80 : (st.id !== 'stamina' && st.id !== 'armor' && v <= 20);
            el.classList.toggle('low', bad);
        });
        if (changed) scheduleLayout();
    }

    // ─────────── Player (money, job) ───────────
    function setMoney(key, value) {
        const box = $(`#m-${key}`);
        if (!box) return;
        box.querySelector('strong').textContent = fmtMoney(value);
        const prev = money[key];
        money[key] = value;
        if (prev !== null && prev !== value) {
            const d = box.querySelector('.m-delta');
            const diff = value - prev;
            d.textContent = (diff > 0 ? '+' : '-') + fmtMoney(Math.abs(diff));
            d.className = 'm-delta ' + (diff > 0 ? 'plus' : 'minus');
            void d.offsetWidth;
            d.classList.add('show');
        }
    }

    function updatePlayer(p) {
        $('#pid').textContent = p.id;
        // standalone / no framework data: no money and job blocks
        const hasMoney = p.cash !== undefined && p.cash !== null;
        elOf('money').classList.toggle('hidden', !hasMoney);
        if (hasMoney) {
            setMoney('cash', p.cash || 0);
            setMoney('bank', p.bank || 0);
            setMoney('black', p.black || 0);
        }
        $('#m-black').classList.toggle('hidden', !(p.black > 0));
        elOf('job').classList.toggle('hidden', !p.job);
        if (p.job) {
            $('#job-label').textContent = p.job.unemployed ? T('unemployed') : (p.job.label || p.job.name || '-');
            $('#job-grade').textContent = p.job.grade || '';
            const duty = $('#job-duty');
            if (typeof p.job.onDuty === 'boolean' && !p.job.unemployed) {
                duty.classList.remove('hidden');
                duty.classList.toggle('offduty', !p.job.onDuty);
                duty.title = p.job.onDuty ? T('on_duty') : T('off_duty');
            } else duty.classList.add('hidden');
        }
        scheduleLayout();
    }

    // ─────────── Real time clock (the player's PC time) ───────────
    function updateClock() {
        const now = new Date();
        let h = now.getHours();
        const m = String(now.getMinutes()).padStart(2, '0');
        if (S && S.clock24 === false) {
            const ap = h >= 12 ? 'PM' : 'AM';
            h = h % 12 || 12;
            $('#clock').textContent = `${h}:${m} ${ap}`;
        } else $('#clock').textContent = `${String(h).padStart(2, '0')}:${m}`;
    }
    updateClock();
    setInterval(updateClock, 1000);

    // ─────────── Location ───────────
    function updateLocation(d) {
        $('#street').textContent = d.cross ? `${d.street} · ${d.cross}` : (d.street || '-');
        lastStreet = d.street || '—';
        if (inVehicle) { $('#v-street').textContent = lastStreet; $('#b-street').textContent = lastStreet; }
        $('#zone').textContent = d.zone || '';
        $('#dir').textContent = d.dir || '';
        if (d.players !== undefined && d.players !== null) {
            $('#players').textContent = d.maxPlayers ? `${d.players}/${d.maxPlayers}` : d.players;
        }
    }

    // ─────────── Hang ───────────
    function updateVoice(v) {
        const el = $('#voice');
        el.dataset.mode = v.mode || 2;
        el.classList.toggle('talking', !!v.talking);
        el.classList.toggle('muted', v.enabled === false);
        el.title = v.label || '';
        const radio = $('#v-radio');
        if (v.radio) {
            radio.classList.remove('hidden');
            radio.querySelector('span').textContent = v.radio;
            radio.classList.toggle('active', !!v.radioTalking);
        } else radio.classList.add('hidden');
    }

    // ─────────── Vehicle: speedometer (advanced arc / basic bar) ───────────
    const SPEED_MAX = 300;      // km/h for the full arc (190 for mph)
    function buildGauge() {
        const ic = (id, name) => { const el = $(id); if (el) el.innerHTML = svg(name); };
        ic('#i-engine', 'power'); ic('#i-lights', 'light'); ic('#i-lock', 'lock');
        ic('#i-cruise', 'cruise'); ic('#i-abs', 'alert'); ic('#i-brake', 'brake');
        $('#v-belt').innerHTML = svg('belt'); $('#b-belt').innerHTML = svg('belt');
    }

    function padDim(n, len) {
        const s = String(n);
        return '<b>' + '0'.repeat(Math.max(0, len - s.length)) + '</b>' + s;
    }
    const clsCache = {};
    function setCls(id, cls) {
        if (clsCache[id] === cls) return;
        clsCache[id] = cls;
        $(id).className = cls;
    }
    function dash(id, frac) { $(id).style.strokeDasharray = `${(Math.max(0, Math.min(1, frac)) * 100).toFixed(1)} 100`; }

    let lastStreet = '—', lastSpeedKey = '';
    function updateVehicle(v) {
        const el = $('#vehicle');
        if (!v.inVehicle) {
            if (inVehicle) { inVehicle = false; el.classList.add('hidden'); scheduleLayout(); }
            return;
        }
        if (!inVehicle) { inVehicle = true; el.classList.remove('hidden'); scheduleLayout(); }

        const speed = Math.min(999, Math.max(0, v.speed | 0));
        const unit = v.mph ? 'mph' : 'km/h';
        const rpm = Math.max(0, Math.min(1, v.rpm || 0));
        const fuel = Math.max(0, Math.min(100, v.fuel | 0));
        const eng = Math.max(0, Math.min(100, v.engine | 0));

        // speed
        const key = speed + unit;
        if (key !== lastSpeedKey) {
            lastSpeedKey = key;
            $('#v-speed').innerHTML = padDim(speed, 3);
            $('#b-speed').textContent = speed;
            $('#v-unit').textContent = unit; $('#b-unit').textContent = unit;
            dash('#a-fill', speed / (v.mph ? 190 : SPEED_MAX));
        }

        // rpm (thin line / bar)
        dash('#a-line', rpm);
        $('#b-rpm').style.width = (rpm * 100).toFixed(1) + '%';
        el.classList.toggle('redline', rpm > 0.92);

        // fuel + engine (right side arcs)
        dash('#a-fuel', fuel / 100);
        dash('#a-eng', eng / 100);
        $('#v-fuel').textContent = fuel;
        $('#b-fuel').textContent = fuel + '%';
        $('#b-eng').textContent = eng + '%';
        el.classList.toggle('fuel-low', fuel <= 15);
        el.classList.toggle('eng-low', eng <= 30);

        // gear
        let gear = v.gear;
        if (!v.engineOn) gear = 'P';
        else if (gear === 0 || v.reverse) gear = 'R';
        else if (v.speed < 1 && rpm < 0.25) gear = 'N';
        $('#v-gear').textContent = gear; $('#b-gear').textContent = gear;
        el.classList.toggle('reverse', gear === 'R');

        // seatbelt
        const belt = !v.hasBelt ? 'adv-belt na' : v.seatbelt ? 'adv-belt ok' : (v.speed > 10 ? 'adv-belt warn' : 'adv-belt');
        setCls('#v-belt', belt); setCls('#b-belt', belt);

        // indicators
        setCls('#i-engine', v.engineOn ? (eng <= 30 ? 'warn' : 'on') : '');
        setCls('#i-lights', v.lights === 2 ? 'info' : v.lights === 1 ? 'on' : '');
        setCls('#i-lock', v.locked ? 'on' : '');
        setCls('#i-cruise', v.cruise ? 'on' : '');
        setCls('#i-abs', v.abs ? 'on' : '');
        setCls('#i-brake', v.handbrake ? 'warn' : '');

        // odometer
        let odo = '------';
        if (v.odo !== undefined && v.odo !== null) {
            const val = v.mph ? v.odo * 0.621371 : v.odo;
            odo = String(Math.min(999999, Math.floor(val))).padStart(6, '0');
        }
        const odoTxt = `${odo} ${v.mph ? 'mi' : 'km'}`;
        $('#v-odo').textContent = odoTxt; $('#b-odo').textContent = odoTxt;

        // utca
        $('#v-street').textContent = lastStreet; $('#b-street').textContent = lastStreet;

        // nitro
        const nitro = Math.max(0, Math.min(100, v.nitro | 0));
        $('#v-nitro').hidden = nitro <= 0;
        if (nitro > 0) $('#v-nitro').querySelector('i > i').style.width = nitro + '%';

        // altitude
        const alt = $('#v-alt');
        if (v.air && v.altitude !== undefined && v.altitude !== null) {
            alt.classList.remove('hidden');
            alt.querySelector('span').textContent = v.altitude;
            alt.querySelector('em').textContent = v.mph ? 'ft' : 'm';
        } else alt.classList.add('hidden');
    }

    // ─────────── Notifications ───────────
    const NCOL = { r: '#fb7185', g: '#34d399', b: '#38bdf8', y: '#fbbf24', o: '#fb923c', p: '#a78bfa', c: '#9ca3af', w: '#ffffff', m: '#9ca3af', u: '#a1a1aa', l: '#09090b' };
    // GTA color codes -> HTML (everything is escaped first, player text can never be HTML)
    function ntfFormat(text) {
        let s = esc(text).replace(/&lt;br\s*\/?&gt;/gi, '<br>');
        let open = 0;
        s = s.replace(/~([a-zA-Z]{1,2})~/g, (m, code) => {
            code = code.toLowerCase();
            if (code === 'n' || code === 'br') return '<br>';
            if (code === 's') { const close = '</span>'.repeat(open); open = 0; return close; }
            if (code === 'h') { open++; return '<span style="font-weight:700;color:#fff">'; }
            if (NCOL[code]) { open++; return `<span style="color:${NCOL[code]};font-weight:600">`; }
            return '';
        });
        return s + '</span>'.repeat(open);
    }
    function hexRgb(hex) {
        const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
        return m ? `${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)}` : '255, 255, 255';
    }

    const ntfLive = new Map();   // kulcs -> { el, timer, count }
    let ntfSeq = 0;

    function ntfRemove(key) {
        const n = ntfLive.get(key);
        if (!n) return;
        ntfLive.delete(key);
        clearTimeout(n.timer);
        const el = n.el;
        el.classList.add('out');
        setTimeout(() => {
            el.style.height = el.offsetHeight + 'px';
            void el.offsetHeight;
            Object.assign(el.style, { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '-10px', borderWidth: '0px' });
            setTimeout(() => el.remove(), 260);
        }, 280);
    }

    function ntfArm(key, time) {
        const n = ntfLive.get(key);
        clearTimeout(n.timer);
        n.timer = setTimeout(() => ntfRemove(key), time);
    }

    function showNotify(d) {
        const box = $('#notify');
        if (d.position) box.className = `notify pos-${d.position}`;
        const time = Math.max(1000, +d.time || 5000);
        const key = `${d.type}|${d.header}|${d.text}`;

        // same notification again: counter + restarted timer
        const live = ntfLive.get(key);
        if (live) {
            live.count++;
            const c = live.el.querySelector('.ntf-count');
            c.hidden = false; c.textContent = live.count;
            const bar = live.el.querySelector('.ntf-ring .bar');
            bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
            ntfArm(key, time);
            return;
        }

        const el = document.createElement('div');
        el.className = 'ntf';
        el.id = 'ntf-' + (++ntfSeq);
        el.style.setProperty('--c', d.color || '#ffffff');
        el.style.setProperty('--c-rgb', hexRgb(d.color));
        el.style.setProperty('--t', time + 'ms');
        el.innerHTML = `
            <div class="ntf-top">
                <div class="ntf-ico"><span class="glow tl"></span><span class="glow br"></span>${svg(d.icon || 'info')}</div>
                <b class="ntf-title">${ntfFormat(d.header || '')}</b>
                <span class="ntf-count" hidden>1</span>
                <svg class="ntf-ring" viewBox="0 0 24 24"><circle class="trk" cx="12" cy="12" r="9"/><circle class="bar" cx="12" cy="12" r="9" pathLength="100"/></svg>
            </div>
            <div class="ntf-div"></div>
            <p class="ntf-text">${ntfFormat(d.text)}</p>`;
        box.prepend(el);
        ntfLive.set(key, { el, timer: 0, count: 1 });
        ntfArm(key, time);

        // at most d.max visible: the oldest one goes
        const max = +d.max || 6;
        const keys = [...ntfLive.keys()];
        while (keys.length > max) ntfRemove(keys.shift());
    }

    // ─────────── Minimap frame (follows the native minimap) ───────────
    let mmRaw = null;
    let mmBase = null;
    function updateMinimapFrame() {
        const box = $('#minimap');
        if (!mmRaw) return;
        const vw = innerWidth, vh = innerHeight;
        const r = mmRaw;
        mmBase = { left: r.left * vw, top: r.top * vh, width: r.width * vw, height: r.height * vh, visible: !!r.visible };
        mmBase.right = mmBase.left + mmBase.width;
        mmBase.bottom = mmBase.top + mmBase.height;

        Object.assign(box.style, {
            left: mmBase.left + 'px',
            top: mmBase.top + 'px',
            width: mmBase.width + 'px',
            height: mmBase.height + 'px',
        });
        box.classList.toggle('circle', r.shape === 'circle');
        box.classList.toggle('noframe', r.frame === false);
        box.classList.toggle('hidden', !r.visible);
        // layout editor: the real position arrived -> drop the CSS preview
        if (mmPreview && rectKey(r) !== mmPreview.key) { mmPreview = null; minimapPreview(); }
        scheduleLayout();
    }
    addEventListener('resize', updateMinimapFrame);

    // ─────────── Settings panel ───────────
    function buildSettingsUI() {
        $('#toggles').innerHTML = TOGGLES.map(([k, ic]) => `
            <label class="switch-row">
                <div class="t-ico"><i>${svg(ic)}</i><strong>${esc(T('t_' + k))}</strong></div>
                <input type="checkbox" data-toggle="${k}"><i class="switch"></i>
            </label>`).join('');

        $('#accents').innerHTML = Object.keys(ACCENTS).map(k =>
            `<button class="swatch c-${k}" data-accent="${k}" title="${k}"><span></span></button>`).join('');

        const c = cfg.commands || {}, k = cfg.keys || {};
        const keys = [
            [T('k_settings'), '/' + (c.settings || 'hud') + (k.settings ? ' · ' + k.settings : '')],
            [T('k_cinema'), '/' + (c.cinema || 'cinema')],
            [T('k_seatbelt'), k.seatbelt || 'B'],
            [T('k_notify'), '/' + (c.notify || 'nsettings')],
            [T('k_request'), `${k.requestAccept || 'Y'} / ${k.requestDecline || 'U'}`],
        ];
        $('#keys').innerHTML = keys.map(([l, k]) => `<div class="key-row"><span>${esc(l)}</span><kbd>${esc(k)}</kbd></div>`).join('');
    }

    function syncSettingsUI() {
        if (!S) return;
        $$('[data-toggle]').forEach(i => { i.checked = S.show[i.dataset.toggle] !== false; });
        $$('[data-accent]').forEach(b => b.classList.toggle('active', b.dataset.accent === S.accent));
        const seg = (id, v) => $$(`#${id} button`).forEach(b => b.classList.toggle('active', b.dataset.v === v));
        seg('statusStyle', S.statusStyle);
        seg('mm-shape', S.minimap.shape);
        seg('speedUnit', S.speedUnit);
        seg('speedoStyle', S.speedoStyle || 'advanced');
        const rng = (id, v, fmt) => { $('#' + id).value = v; $(`#${id}-v`).textContent = fmt(v); };
        const pct = v => Math.round(v * 100) + '%';
        rng('opacity', S.opacity, pct);
        rng('autoHideThreshold', S.autoHideThreshold, v => v + '%');
        $('#autoHideStatus').checked = !!S.autoHideStatus;
        $('#clock24').checked = S.clock24 !== false;
        $('#mm-onFoot').checked = !!S.minimap.onFoot;
        $('#mm-frame').checked = S.minimap.frame !== false;
        const nt = S.notify || {};
        $$('#n-pos button').forEach(b => b.classList.toggle('active', b.dataset.v === (nt.position || 'top-left')));
        $('#n-enabled').checked = nt.enabled !== false;
        $('#n-sound').checked = nt.sound !== false;
    }

    function changed() { applySettings(); syncSettingsUI(); queueSave(); }

    document.addEventListener('change', e => {
        const t = e.target;
        if (!S) return;
        if (t.dataset.toggle) { S.show[t.dataset.toggle] = t.checked; return changed(); }
        switch (t.id) {
            case 'autoHideStatus': S.autoHideStatus = t.checked; break;
            case 'clock24': S.clock24 = t.checked; break;
            case 'mm-onFoot': S.minimap.onFoot = t.checked; break;
            case 'mm-frame': S.minimap.frame = t.checked; break;
            case 'n-enabled': S.notify = S.notify || {}; S.notify.enabled = t.checked; break;
            case 'n-sound': S.notify = S.notify || {}; S.notify.sound = t.checked; break;
            default: return;
        }
        changed();
    });

    document.addEventListener('input', e => {
        const t = e.target;
        if (!S || t.type !== 'range') return;
        const v = parseFloat(t.value);
        switch (t.id) {
            case 'opacity': S.opacity = v; break;
            case 'autoHideThreshold': S.autoHideThreshold = v; break;
            default: return;
        }
        changed();
    });

    document.addEventListener('click', e => {
        if (!S) return;
        const sw = e.target.closest('[data-accent]');
        if (sw) { S.accent = sw.dataset.accent; return changed(); }
        const segBtn = e.target.closest('.seg button');
        if (segBtn) {
            const id = segBtn.parentElement.id, v = segBtn.dataset.v;
            if (id === 'statusStyle') S.statusStyle = v;
            else if (id === 'mm-shape') S.minimap.shape = v;
            else if (id === 'speedUnit') S.speedUnit = v;
            else if (id === 'speedoStyle') S.speedoStyle = v;
            return changed();
        }
        const pos = e.target.closest('#n-pos button');
        if (pos) {
            S.notify = S.notify || {};
            S.notify.position = pos.dataset.v;
            $('#notify').className = `notify pos-${pos.dataset.v}`;
            return changed();
        }
        if (e.target.closest('#n-test')) { clearTimeout(saveTimer); post('save', S).then(() => post('notifyTest')); return; }
        const tab = e.target.closest('.tab');
        if (tab) {
            $$('.tab').forEach(t => t.classList.toggle('active', t === tab));
            $$('.page').forEach(p => p.classList.toggle('active', p.dataset.page === tab.dataset.tab));
        }
    });

    $('#p-close').addEventListener('click', () => closeSettingsUI());
    $('#p-reset').addEventListener('click', () => {
        post('reset').then(s => { if (s) { S = normalize(s); applySettings(); syncSettingsUI(); } });
    });

    function openSettingsUI(s) {
        if (s) S = normalize(s);
        syncSettingsUI();
        $('#settings').classList.remove('hidden');
    }
    function closeSettingsUI(silent) {
        const wasOpen = !$('#settings').classList.contains('hidden');
        $('#settings').classList.add('hidden');
        if (wasOpen && !silent) {
            clearTimeout(saveTimer);
            post('save', S).then(() => post('close'));
        }
    }

    // =====================================================================
    //  LAYOUT EDITOR (/hud -> Layout -> Edit layout)
    //  S.layout[id] = { x, y, scale }  (x / y = offset in screen ratio)
    // =====================================================================
    const EDIT_IDS = ['brand', 'money', 'job', 'location', 'status', 'voice', 'vehicle', 'minimap', 'notify', 'request'];
    const EDIT_LABEL = {
        brand: 't_brand', money: 'e_money', job: 't_job', location: 't_street', status: 't_status', voice: 't_voice',
        vehicle: 't_vehicle', minimap: 'e_minimap', notify: 'e_notify', request: 'e_request',
    };
    const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
    let edit = null;          // { backup, drag, hover }

    function editEl(id) {
        if (id === 'minimap') return $('#minimap');
        if (id === 'notify') return $('#notify');
        if (id === 'request') return $('#hud-request');
        return elOf(id);
    }
    function getL(id) {
        const l = S.layout[id] || {};
        return { x: +l.x || 0, y: +l.y || 0, scale: +l.scale || 1 };
    }
    function refreshLabel(id) {
        const el = editEl(id);
        if (el) el.dataset.editLabel = `${T(EDIT_LABEL[id])} · ${Math.round(getL(id).scale * 100)}%`;
    }

    // minimap: the native map only moves after the client applied it -> CSS preview until then
    let mmPreview = null;     // { key, base }
    const rectKey = r => (r ? [r.left, r.top, r.width, r.height].map(n => (+n).toFixed(4)).join(':') : '');
    function minimapPreview() {
        const box = $('#minimap');
        if (!mmPreview) { box.style.transform = ''; return; }
        const cur = getL('minimap'), b = mmPreview.base;
        box.style.transformOrigin = 'left bottom';
        box.style.transform = `translate(${(cur.x - b.x) * innerWidth}px, ${(cur.y - b.y) * innerHeight}px) scale(${cur.scale / b.scale})`;
    }
    let mmTimer = null;
    function sendMinimap(delay) {
        clearTimeout(mmTimer);
        mmTimer = setTimeout(() => post('minimapLayout', S.layout.minimap || {}), delay || 0);
    }

    function setL(id, l, opts = {}) {
        if (id === 'minimap' && !mmPreview) mmPreview = { key: rectKey(mmRaw), base: getL('minimap') };
        const n = {
            x: Math.round(clampN(l.x, -1, 1) * 10000) / 10000,
            y: Math.round(clampN(l.y, -1, 1) * 10000) / 10000,
            scale: Math.round(clampN(l.scale, 0.5, 2) * 100) / 100,
        };
        if (!n.x && !n.y && n.scale === 1) delete S.layout[id]; else S.layout[id] = n;
        refreshLabel(id);
        if (id === 'minimap') { minimapPreview(); if (!opts.dragging) sendMinimap(opts.delay); }
        else layout();
    }

    function startEdit() {
        if (edit || !S) return;
        clearTimeout(saveTimer);
        edit = { backup: JSON.parse(JSON.stringify(S.layout)), drag: null, hover: null };
        $('#settings').classList.add('hidden');
        document.body.classList.add('editing');
        $('#edit-bar').classList.remove('hidden');
        EDIT_IDS.forEach(id => { const el = editEl(id); if (el) { el.dataset.editId = id; refreshLabel(id); } });
        post('editMode', { on: true });
        scheduleLayout();
    }

    // save: true = keep, false = revert. silent: the client already closed the panel
    function endEdit(save, silent) {
        if (!edit) return;
        if (!save) S.layout = edit.backup;
        edit = null;
        mmPreview = null;
        minimapPreview();
        document.body.classList.remove('editing');
        $('#edit-bar').classList.add('hidden');
        $$('[data-edit-id]').forEach(el => { el.classList.remove('dragging'); delete el.dataset.editId; });
        applySettings();
        if (silent) return;
        // save first, then leave edit mode (the client applies the saved minimap layout)
        (save ? post('save', S) : Promise.resolve()).then(() => post('editMode', { on: false }));
        $('#settings').classList.remove('hidden');
        syncSettingsUI();
    }

    function copyLayout() {
        const ids = Object.keys(S.layout);
        const f = n => (Math.round(n * 10000) / 10000).toString().replace(/^(-?\d+)$/, '$1.0');
        const text = 'Config.DefaultLayout = {\n' + ids.map(id => {
            const l = getL(id);
            return `    ${id} = { x = ${f(l.x)}, y = ${f(l.y)}, scale = ${f(l.scale)} },`;
        }).join('\n') + (ids.length ? '\n' : '') + '}';
        const t = document.createElement('textarea');
        t.value = text;
        t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(t);
        t.select();
        try { document.execCommand('copy'); } catch (err) { /* no clipboard */ }
        t.remove();
        post('printLayout', { text });
        const lbl = $('#eb-copy span');
        lbl.textContent = T('edit_copied');
        setTimeout(() => { lbl.textContent = T('edit_copy'); }, 1600);
    }

    // ─────────── Mouse / keyboard ───────────
    document.addEventListener('mousedown', e => {
        if (!edit || e.button !== 0) return;
        const el = e.target.closest('[data-edit-id]');
        if (!el) return;
        e.preventDefault();
        const id = el.dataset.editId;
        edit.drag = { id, el, sx: e.clientX, sy: e.clientY, start: getL(id) };
        el.classList.add('dragging');
    });

    document.addEventListener('mousemove', e => {
        if (!edit) return;
        const d = edit.drag;
        if (!d) {
            const h = e.target.closest && e.target.closest('[data-edit-id]');
            edit.hover = h ? h.dataset.editId : null;
            return;
        }
        setL(d.id, {
            x: d.start.x + (e.clientX - d.sx) / innerWidth,
            y: d.start.y + (e.clientY - d.sy) / innerHeight,
            scale: d.start.scale,
        }, { dragging: true });
    });

    document.addEventListener('mouseup', () => {
        if (!edit || !edit.drag) return;
        const d = edit.drag;
        edit.drag = null;
        d.el.classList.remove('dragging');
        if (d.id === 'minimap') sendMinimap();
    });

    document.addEventListener('wheel', e => {
        if (!edit) return;
        const el = e.target.closest('[data-edit-id]');
        if (!el) return;
        e.preventDefault();
        const id = el.dataset.editId, l = getL(id);
        const step = e.shiftKey ? 0.01 : 0.05;
        l.scale += e.deltaY < 0 ? step : -step;
        setL(id, l, { delay: 250 });
    }, { passive: false });

    document.addEventListener('contextmenu', e => {
        if (!edit) return;
        e.preventDefault();
        const el = e.target.closest('[data-edit-id]');
        if (el) setL(el.dataset.editId, { x: 0, y: 0, scale: 1 });
    });

    $('#lay-edit').addEventListener('click', startEdit);
    $('#lay-reset').addEventListener('click', () => { if (!S) return; S.layout = {}; changed(); });
    $('#eb-save').addEventListener('click', () => endEdit(true));
    $('#eb-cancel').addEventListener('click', () => endEdit(false));
    $('#eb-copy').addEventListener('click', copyLayout);
    $('#eb-reset').addEventListener('click', () => {
        if (!edit) return;
        S.layout = {};
        EDIT_IDS.forEach(refreshLabel);
        mmPreview = null;
        minimapPreview();
        sendMinimap();
        layout();
    });

    addEventListener('keydown', e => {
        if (edit) {
            if (e.key === 'Escape') { e.preventDefault(); return endEdit(false); }
            const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
            const dir = dirs[e.key];
            if (dir && edit.hover && !edit.drag) {
                e.preventDefault();
                const px = e.shiftKey ? 10 : 1, l = getL(edit.hover);
                l.x += dir[0] * px / innerWidth;
                l.y += dir[1] * px / innerHeight;
                setL(edit.hover, l, { delay: 300 });
            }
            return;
        }
        if (e.key !== 'Escape') return;
        if (!$('#settings').classList.contains('hidden')) closeSettingsUI();
    });

    // ─────────── Messages ───────────
    const handlers = {
        init(d) {
            gotInit = true;
            cfg = Object.assign(cfg, d);
            if (d.locale) { LOC = d.locale; applyLocale(); }
            if (d.brand) {
                window.BSHUD.brand = d.brand;
                ['#brand-short', '#p-logo'].forEach(sel => {
                    const el = $(sel);
                    if (d.brand.logo) { el.innerHTML = `<img src="${esc(d.brand.logo)}" alt="">`; el.classList.add('img'); }
                    else { el.textContent = d.brand.short || ''; el.classList.remove('img'); }
                });
                $('#brand-name').textContent = d.brand.name || '';
                $('#brand-sub').textContent = d.brand.sub || '';
            }
            S = normalize(d.settings);
            buildStatus();
            buildSettingsUI();
            applySettings();
        },
        settings(d) { S = normalize(d); applySettings(); syncSettingsUI(); },
        visible(v) { hud.classList.toggle('hidden', !v); if (v) scheduleLayout(); },
        player: updatePlayer,
        status: updateStatus,
        location: updateLocation,
        heading() {},
        voice: updateVoice,
        weapon() {},
        vehicle: updateVehicle,
        seatbelt() {},
        minimap(r) { mmRaw = r; updateMinimapFrame(); },
        cinema(on) { $('#cinema').classList.toggle('on', !!on); },
        openSettings: openSettingsUI,
        settingsTab(tab) { const b = $(`.tab[data-tab="${tab}"]`); if (b) b.click(); },
        notify: showNotify,
        closeSettings() { endEdit(false, true); closeSettingsUI(true); },
    };

    addEventListener('message', e => {
        const m = e.data;
        if (!m || !m.action || !handlers[m.action]) return;
        handlers[m.action](m.data);
    });

    hydrateIcons();
    buildGauge();
    // Tell the client that the page is loaded. Repeated until the init arrives
    // (on the first join the NUI can be ready before or after the character loads).
    let gotInit = false;
    function sendReady() {
        if (gotInit) return;
        post('ready');
        setTimeout(sendReady, 1500);
    }
    sendReady();
})();
