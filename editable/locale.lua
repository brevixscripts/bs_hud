-- =====================================================================
--  BS HUD - TEXTS
--  Set the language in config/shared.lua (Config.Locale).
--  Own language: copy the `Locales.en` block, rename it (e.g. Locales.de) and translate it.
--  Missing keys fall back to English.
--  Keys starting with 'ui.' are used by the HUD page (NUI).
-- =====================================================================
Locales = {}

Locales.en = {
    -- compass
    ['dir.1'] = 'N', ['dir.2'] = 'NE', ['dir.3'] = 'E', ['dir.4'] = 'SE',
    ['dir.5'] = 'S', ['dir.6'] = 'SW', ['dir.7'] = 'W', ['dir.8'] = 'NW',

    -- key bindings (Settings -> Key Bindings -> FiveM)
    ['key.settings'] = 'HUD - Settings',
    ['key.seatbelt'] = 'HUD - Seatbelt',
    ['key.req_accept'] = 'HUD - Accept request',
    ['key.req_decline'] = 'HUD - Decline request',

    -- chat suggestions
    ['cmd.settings'] = 'HUD settings (elements, color, style)',
    ['cmd.cinema'] = 'Cinematic mode (black bars)',
    ['cmd.notify'] = 'Notifications: position, sound, on / off',

    -- statuses
    ['status.hunger'] = 'Food', ['status.thirst'] = 'Drink', ['status.health'] = 'Health', ['status.armor'] = 'Armor',
    ['status.stress'] = 'Stress', ['status.stamina'] = 'Stamina', ['status.oxygen'] = 'Oxygen', ['status.energy'] = 'Energy',

    -- notification headers (config/notify.lua)
    ['notify.server'] = 'SERVER', ['notify.announcement'] = 'ANNOUNCEMENT', ['notify.info'] = 'INFORMATION',
    ['notify.success'] = 'SUCCESS', ['notify.error'] = 'ERROR', ['notify.warning'] = 'WARNING',
    ['notify.saved'] = 'SAVED', ['notify.status'] = 'STATUS', ['notify.twitter'] = 'TWITTER',
    ['notify.phone'] = 'INCOMING CALL', ['notify.sms'] = 'NEW MESSAGE', ['notify.bank'] = 'BANK',
    ['notify.police'] = 'POLICE', ['notify.ems'] = 'EMS', ['notify.fire'] = 'FIRE DEPARTMENT',
    ['notify.mechanic'] = 'MECHANIC', ['notify.taxi'] = 'TAXI', ['notify.gang'] = 'GANG',

    -- test notifications (/hud -> Notifications -> Test)
    ['test.success'] = 'Setting ~g~saved~s~ successfully.',
    ['test.info'] = 'This is a ~b~test~s~ notification.',
    ['test.error'] = 'Something ~r~went wrong~s~!',
    ['test.bank'] = 'Transfer received: ~g~+$12 500',

    -- requests (exports.bs_hud:Request)
    ['request.header'] = 'REQUEST', ['request.accept'] = 'Accept', ['request.decline'] = 'Decline',

    -- txAdmin
    ['tx.restart'] = 'SERVER · RESTART',
    ['tx.announcement'] = 'SERVER',

    -- ===== HUD page (NUI) =====
    ['ui.cash'] = 'Cash', ['ui.bank'] = 'Bank', ['ui.black'] = 'Dirty money',
    ['ui.unemployed'] = 'Unemployed', ['ui.on_duty'] = 'On duty', ['ui.off_duty'] = 'Off duty',

    ['ui.v_engine'] = 'Engine', ['ui.v_lights'] = 'Lights', ['ui.v_lock'] = 'Lock', ['ui.v_cruise'] = 'Cruise control',
    ['ui.v_abs'] = 'ABS', ['ui.v_handbrake'] = 'Handbrake', ['ui.v_seatbelt'] = 'Seatbelt',
    ['ui.v_fuel_short'] = 'FUEL', ['ui.v_fuel'] = 'FUEL', ['ui.v_engine_up'] = 'ENGINE',

    ['ui.title'] = 'HUD SETTINGS', ['ui.subtitle'] = 'Every change is saved instantly', ['ui.close'] = 'Close (ESC)',
    ['ui.tab_elements'] = 'Elements', ['ui.tab_look'] = 'Appearance', ['ui.tab_map'] = 'Minimap',
    ['ui.tab_vehicle'] = 'Vehicle', ['ui.tab_notify'] = 'Notifications', ['ui.reset'] = 'Reset',

    ['ui.visible_elements'] = 'Visible elements',
    ['ui.t_brand'] = 'Header / logo', ['ui.t_serverInfo'] = 'ID and player count', ['ui.t_clock'] = 'Clock',
    ['ui.t_money'] = 'Cash', ['ui.t_bank'] = 'Bank account', ['ui.t_black'] = 'Dirty money', ['ui.t_job'] = 'Job',
    ['ui.t_status'] = 'Statuses', ['ui.t_voice'] = 'Voice / radio', ['ui.t_street'] = 'Street name', ['ui.t_vehicle'] = 'Speedometer',

    ['ui.accent'] = 'Accent color', ['ui.status_style'] = 'Status style',
    ['ui.rings'] = 'Rings', ['ui.bars'] = 'Bars', ['ui.minimal'] = 'Minimal',
    ['ui.opacity'] = 'Opacity', ['ui.statuses'] = 'Statuses',
    ['ui.autohide'] = 'Hide full statuses', ['ui.autohide_desc'] = 'Food, drink and stamina only show below the threshold',
    ['ui.threshold'] = 'Threshold', ['ui.clock24'] = '24 hour clock', ['ui.clock24_desc'] = 'Real time format',

    ['ui.mm_onfoot'] = 'Show on foot too', ['ui.mm_onfoot_desc'] = 'By default it is only visible in a vehicle',
    ['ui.mm_frame'] = 'Frame', ['ui.mm_frame_desc'] = 'Decorative frame around the map',
    ['ui.shape'] = 'Shape', ['ui.square'] = 'Square', ['ui.circle'] = 'Round',

    ['ui.speedo_style'] = 'Speedometer style', ['ui.arc'] = 'Arc', ['ui.simple'] = 'Simple',
    ['ui.speed_unit'] = 'Speed unit', ['ui.keys'] = 'Keys',
    ['ui.k_settings'] = 'Settings', ['ui.k_cinema'] = 'Cinematic mode', ['ui.k_seatbelt'] = 'Seatbelt',
    ['ui.k_notify'] = 'Notification settings', ['ui.k_request'] = 'Accept / decline request',

    ['ui.position'] = 'Position', ['ui.behaviour'] = 'Behaviour',
    ['ui.n_enabled'] = 'Notifications', ['ui.n_enabled_desc'] = 'When off, no notification is shown',
    ['ui.n_sound'] = 'Sound', ['ui.n_sound_desc'] = 'Short sound on a new notification',
    ['ui.n_test'] = 'Test notifications', ['ui.screen'] = 'Screen',

    -- layout editor (/hud -> Layout)
    ['ui.tab_layout'] = 'Layout', ['ui.layout_title'] = 'HUD layout',
    ['ui.layout_desc'] = 'Move and resize every HUD element with the mouse: header, money, job, statuses, voice, street, speedometer, minimap, notifications and requests.',
    ['ui.layout_edit'] = 'Edit layout', ['ui.layout_reset'] = 'Reset layout', ['ui.layout_controls'] = 'Controls',
    ['ui.lc_move'] = 'Move', ['ui.lk_move'] = 'Drag',
    ['ui.lc_scale'] = 'Resize', ['ui.lk_scale'] = 'Mouse wheel · Shift = fine',
    ['ui.lc_nudge'] = 'Fine move (hovered element)', ['ui.lk_nudge'] = 'Arrows · Shift = 10px',
    ['ui.lc_reset'] = 'Reset element', ['ui.lk_reset'] = 'Right click', ['ui.lc_cancel'] = 'Cancel',
    ['ui.edit_title'] = 'LAYOUT EDITOR', ['ui.edit_help'] = 'Drag: move · Wheel: resize · Right click: reset',
    ['ui.edit_copy'] = 'Copy layout', ['ui.edit_copy_desc'] = 'Copies the layout as Config.DefaultLayout (also printed in the F8 console)',
    ['ui.edit_copied'] = 'Copied!', ['ui.edit_reset_all'] = 'Reset all', ['ui.edit_cancel'] = 'Cancel', ['ui.edit_save'] = 'Save',
    ['ui.e_money'] = 'Money', ['ui.e_minimap'] = 'Minimap', ['ui.e_notify'] = 'Notifications', ['ui.e_request'] = 'Requests',

    -- ox_lib UI
    ['ui.ox_in_progress'] = 'In progress...', ['ui.ox_cancelled'] = 'Cancelled',
    ['ui.ox_back'] = 'Back', ['ui.ox_close'] = 'Close', ['ui.ox_close_esc'] = 'Close (ESC)',
    ['ui.ox_clear'] = 'Clear', ['ui.ox_search'] = 'Search...', ['ui.ox_choose'] = 'Choose...',
    ['ui.ox_no_result'] = 'No results', ['ui.ox_cancel'] = 'Cancel', ['ui.ox_confirm'] = 'Confirm', ['ui.ox_more'] = 'More',
}

Locales.hu = {
    ['dir.1'] = 'É', ['dir.2'] = 'ÉK', ['dir.3'] = 'K', ['dir.4'] = 'DK',
    ['dir.5'] = 'D', ['dir.6'] = 'DNY', ['dir.7'] = 'NY', ['dir.8'] = 'ÉNY',

    ['key.settings'] = 'HUD - Beállítások',
    ['key.seatbelt'] = 'HUD - Biztonsági öv',
    ['key.req_accept'] = 'HUD - Felkérés elfogadása',
    ['key.req_decline'] = 'HUD - Felkérés elutasítása',

    ['cmd.settings'] = 'HUD beállítások (elemek, szín, stílus)',
    ['cmd.cinema'] = 'Mozi mód (fekete sávok)',
    ['cmd.notify'] = 'Értesítések: pozíció, hang, ki/be',

    ['status.hunger'] = 'Étel', ['status.thirst'] = 'Ital', ['status.health'] = 'Élet', ['status.armor'] = 'Páncél',
    ['status.stress'] = 'Stressz', ['status.stamina'] = 'Stamina', ['status.oxygen'] = 'Oxigén', ['status.energy'] = 'Energia',

    ['notify.server'] = 'SZERVER', ['notify.announcement'] = 'BEJELENTÉS', ['notify.info'] = 'INFORMÁCIÓ',
    ['notify.success'] = 'SIKERES', ['notify.error'] = 'HIBA', ['notify.warning'] = 'FIGYELEM',
    ['notify.saved'] = 'MENTVE', ['notify.status'] = 'ÁLLAPOT', ['notify.twitter'] = 'TWITTER',
    ['notify.phone'] = 'BEJÖVŐ HÍVÁS', ['notify.sms'] = 'ÚJ ÜZENET', ['notify.bank'] = 'BANK',
    ['notify.police'] = 'RENDŐRSÉG', ['notify.ems'] = 'MENTŐSZOLGÁLAT', ['notify.fire'] = 'TŰZOLTÓSÁG',
    ['notify.mechanic'] = 'SZERELŐ', ['notify.taxi'] = 'TAXI', ['notify.gang'] = 'BANDA',

    ['test.success'] = 'A beállítás ~g~sikeresen~s~ elmentve.',
    ['test.info'] = 'Ez egy ~b~teszt~s~ értesítés.',
    ['test.error'] = 'Valami ~r~nem sikerült~s~!',
    ['test.bank'] = 'Utalás érkezett: ~g~+12 500 $',

    ['request.header'] = 'FELKÉRÉS', ['request.accept'] = 'Elfogadás', ['request.decline'] = 'Elutasítás',

    ['tx.restart'] = 'SZERVER · ÚJRAINDÍTÁS',
    ['tx.announcement'] = 'SZERVER',

    ['ui.cash'] = 'Készpénz', ['ui.bank'] = 'Bank', ['ui.black'] = 'Piszkos pénz',
    ['ui.unemployed'] = 'Munkanélküli', ['ui.on_duty'] = 'Szolgálatban', ['ui.off_duty'] = 'Szolgálaton kívül',

    ['ui.v_engine'] = 'Motor', ['ui.v_lights'] = 'Lámpa', ['ui.v_lock'] = 'Zár', ['ui.v_cruise'] = 'Tempomat',
    ['ui.v_abs'] = 'ABS', ['ui.v_handbrake'] = 'Kézifék', ['ui.v_seatbelt'] = 'Biztonsági öv',
    ['ui.v_fuel_short'] = 'ÜA', ['ui.v_fuel'] = 'ÜZEMANYAG', ['ui.v_engine_up'] = 'MOTOR',

    ['ui.title'] = 'HUD BEÁLLÍTÁSOK', ['ui.subtitle'] = 'Minden változás azonnal mentődik', ['ui.close'] = 'Bezárás (ESC)',
    ['ui.tab_elements'] = 'Elemek', ['ui.tab_look'] = 'Megjelenés', ['ui.tab_map'] = 'Minimap',
    ['ui.tab_vehicle'] = 'Jármű', ['ui.tab_notify'] = 'Értesítések', ['ui.reset'] = 'Alaphelyzet',

    ['ui.visible_elements'] = 'Látható elemek',
    ['ui.t_brand'] = 'Fejléc / logó', ['ui.t_serverInfo'] = 'ID és játékosszám', ['ui.t_clock'] = 'Óra',
    ['ui.t_money'] = 'Készpénz', ['ui.t_bank'] = 'Bankszámla', ['ui.t_black'] = 'Piszkos pénz', ['ui.t_job'] = 'Munka',
    ['ui.t_status'] = 'Státuszok', ['ui.t_voice'] = 'Hang / rádió', ['ui.t_street'] = 'Utcanév', ['ui.t_vehicle'] = 'Sebességmérő',

    ['ui.accent'] = 'Kiemelő szín', ['ui.status_style'] = 'Státusz stílus',
    ['ui.rings'] = 'Körök', ['ui.bars'] = 'Csíkok', ['ui.minimal'] = 'Minimál',
    ['ui.opacity'] = 'Átlátszóság', ['ui.statuses'] = 'Státuszok',
    ['ui.autohide'] = 'Teli státuszok elrejtése', ['ui.autohide_desc'] = 'Étel, ital, stamina csak akkor látszik, ha a küszöb alá esik',
    ['ui.threshold'] = 'Küszöb', ['ui.clock24'] = '24 órás óra', ['ui.clock24_desc'] = 'Valós idő formátuma',

    ['ui.mm_onfoot'] = 'Gyalog is látszódjon', ['ui.mm_onfoot_desc'] = 'Alapból csak járműben jelenik meg',
    ['ui.mm_frame'] = 'Keret', ['ui.mm_frame_desc'] = 'Díszkeret a térkép körül',
    ['ui.shape'] = 'Forma', ['ui.square'] = 'Szögletes', ['ui.circle'] = 'Kerek',

    ['ui.speedo_style'] = 'Sebességmérő stílus', ['ui.arc'] = 'Íves', ['ui.simple'] = 'Egyszerű',
    ['ui.speed_unit'] = 'Sebesség mértékegység', ['ui.keys'] = 'Billentyűk',
    ['ui.k_settings'] = 'Beállítások', ['ui.k_cinema'] = 'Mozi mód', ['ui.k_seatbelt'] = 'Biztonsági öv',
    ['ui.k_notify'] = 'Értesítés beállítások', ['ui.k_request'] = 'Felkérés elfogadás / elutasítás',

    ['ui.position'] = 'Pozíció', ['ui.behaviour'] = 'Működés',
    ['ui.n_enabled'] = 'Értesítések', ['ui.n_enabled_desc'] = 'Kikapcsolva semmilyen értesítés nem jelenik meg',
    ['ui.n_sound'] = 'Hang', ['ui.n_sound_desc'] = 'Rövid hangjelzés új értesítésnél',
    ['ui.n_test'] = 'Teszt értesítések', ['ui.screen'] = 'Képernyő',

    ['ui.tab_layout'] = 'Elrendezés', ['ui.layout_title'] = 'HUD elrendezés',
    ['ui.layout_desc'] = 'Minden HUD elem egérrel mozgatható és méretezhető: fejléc, pénz, munka, státuszok, hang, utca, sebességmérő, minimap, értesítések és felkérések.',
    ['ui.layout_edit'] = 'Elrendezés szerkesztése', ['ui.layout_reset'] = 'Elrendezés alaphelyzetbe', ['ui.layout_controls'] = 'Irányítás',
    ['ui.lc_move'] = 'Mozgatás', ['ui.lk_move'] = 'Húzás',
    ['ui.lc_scale'] = 'Méretezés', ['ui.lk_scale'] = 'Egérgörgő · Shift = finom',
    ['ui.lc_nudge'] = 'Finom mozgatás (az egér alatti elem)', ['ui.lk_nudge'] = 'Nyilak · Shift = 10px',
    ['ui.lc_reset'] = 'Elem alaphelyzetbe', ['ui.lk_reset'] = 'Jobb klikk', ['ui.lc_cancel'] = 'Mégse',
    ['ui.edit_title'] = 'ELRENDEZÉS SZERKESZTŐ', ['ui.edit_help'] = 'Húzás: mozgatás · Görgő: méret · Jobb klikk: alaphelyzet',
    ['ui.edit_copy'] = 'Elrendezés másolása', ['ui.edit_copy_desc'] = 'Config.DefaultLayout formában másolja (az F8 konzolba is kiírja)',
    ['ui.edit_copied'] = 'Másolva!', ['ui.edit_reset_all'] = 'Mind alaphelyzetbe', ['ui.edit_cancel'] = 'Mégse', ['ui.edit_save'] = 'Mentés',
    ['ui.e_money'] = 'Pénz', ['ui.e_minimap'] = 'Minimap', ['ui.e_notify'] = 'Értesítések', ['ui.e_request'] = 'Felkérések',

    ['ui.ox_in_progress'] = 'Folyamatban...', ['ui.ox_cancelled'] = 'Megszakítva',
    ['ui.ox_back'] = 'Vissza', ['ui.ox_close'] = 'Bezárás', ['ui.ox_close_esc'] = 'Bezárás (ESC)',
    ['ui.ox_clear'] = 'Törlés', ['ui.ox_search'] = 'Keresés...', ['ui.ox_choose'] = 'Válassz...',
    ['ui.ox_no_result'] = 'Nincs találat', ['ui.ox_cancel'] = 'Mégse', ['ui.ox_confirm'] = 'Megerősítés', ['ui.ox_more'] = 'Tovább',
}

-- ---------------------------------------------------------------------
--  Do not edit below
-- ---------------------------------------------------------------------
Locale = {}

function L(key, ...)
    local pack = Locales[Config.Locale]
    local s = pack and pack[key]
    if s == nil then s = Locales.en[key] end
    if s == nil then return key end
    if select('#', ...) > 0 then
        local ok, res = pcall(string.format, s, ...)
        if ok then return res end
    end
    return s
end

-- text or locale key -> text
function Locale.Text(s)
    if type(s) ~= 'string' then return s end
    local pack = Locales[Config.Locale]
    return (pack and pack[s]) or Locales.en[s] or s
end

-- every 'ui.' key for the NUI page
function Locale.UI()
    local out = {}
    for k, v in pairs(Locales.en) do if k:sub(1, 3) == 'ui.' then out[k:sub(4)] = v end end
    local pack = Locales[Config.Locale]
    if pack then for k, v in pairs(pack) do if k:sub(1, 3) == 'ui.' then out[k:sub(4)] = v end end end
    return out
end
