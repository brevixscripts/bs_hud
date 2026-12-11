-- =====================================================================
--  BS HUD - player settings (KVP), settings panel, commands
-- =====================================================================

local KVP_KEY = 'bs_hud:settings:v1'

local function deepCopy(t)
    if type(t) ~= 'table' then return t end
    local r = {}
    for k, v in pairs(t) do r[k] = deepCopy(v) end
    return r
end

-- saved values fitted to the default schema (new keys are added, removed ones are dropped)
local function merge(def, saved)
    local out = deepCopy(def)
    if type(saved) ~= 'table' then return out end
    for k, v in pairs(saved) do
        if type(out[k]) == 'table' and type(v) == 'table' then
            out[k] = merge(out[k], v)
        elseif out[k] ~= nil and type(out[k]) == type(v) then
            out[k] = v
        end
    end
    return out
end

-- ─────────── Layout (/hud -> Layout editor) ───────────
-- layout[id] = { x, y, scale }  x / y = offset in screen ratio, scale = size multiplier
local LAYOUT_IDS = {
    brand = true, money = true, job = true, location = true, status = true, voice = true,
    vehicle = true, minimap = true, notify = true, request = true,
}

local function clamp(v, a, b) return math.max(a, math.min(b, v)) end

local function sanitizeLayout(l)
    local out = {}
    if type(l) ~= 'table' then return out end
    for id, e in pairs(l) do
        if LAYOUT_IDS[id] and type(e) == 'table' then
            local x, y, s = tonumber(e.x) or 0.0, tonumber(e.y) or 0.0, tonumber(e.scale) or 1.0
            x, y, s = clamp(x, -1.0, 1.0), clamp(y, -1.0, 1.0), clamp(s, 0.5, 2.0)
            if x ~= 0 or y ~= 0 or s ~= 1 then out[id] = { x = x, y = y, scale = s } end
        end
    end
    return out
end
HUD.SanitizeLayoutEntry = function(e) return sanitizeLayout({ minimap = e }).minimap end

-- default settings + saved values + layout
local function build(saved)
    local s = merge(Config.Defaults, saved)
    s.layout = sanitizeLayout(type(saved) == 'table' and saved.layout or Config.DefaultLayout)
    return s
end

local function load()
    local raw = GetResourceKvpString(KVP_KEY)
    local ok, saved = pcall(json.decode, raw or '')
    HUD.settings = build(ok and saved or nil)
end

local function save()
    SetResourceKvp(KVP_KEY, json.encode(HUD.settings))
end

load()

-- ─────────── Panel ───────────
local function openSettings(tab)
    if not HUD.loaded or HUD.IsSuspended() then return end
    HUD.settingsOpen = true
    HUD.Send('openSettings', HUD.settings)
    if type(tab) == 'string' then HUD.Send('settingsTab', tab) end
    SetNuiFocus(true, true)
end
HUD.OpenSettings = openSettings

local function stopEditing()
    if not HUD.editing then return end
    HUD.editing = false
    HUD.ApplyMinimapLayout()   -- unsaved minimap preview -> saved layout
    HUD.ApplyRadar()
end

local function closeSettings()
    stopEditing()
    HUD.settingsOpen = false
    HUD.Send('closeSettings')
    SetNuiFocus(false, false)
    -- an ox_lib UI (context, input...) opened in the meantime keeps the focus
    if HUD.ReapplyOxFocus then HUD.ReapplyOxFocus() end
end

RegisterNUICallback('close', function(_, cb)
    closeSettings()
    cb('ok')
end)

RegisterNUICallback('save', function(data, cb)
    if type(data) == 'table' then
        local oldShape = HUD.settings.minimap.shape
        HUD.settings = build(data)
        save()
        if oldShape ~= HUD.settings.minimap.shape then HUD.ApplyMinimap() end
        if not HUD.editing then HUD.ApplyMinimapLayout() end
        HUD.ApplyRadar()
    end
    cb(HUD.settings)
end)

RegisterNUICallback('reset', function(_, cb)
    HUD.settings = build(nil)
    save()
    HUD.ApplyMinimap()
    HUD.ApplyMinimapLayout()
    HUD.ApplyRadar()
    cb(HUD.settings)
end)

-- Layout editor on / off (HUD, vehicle gauge and minimap forced visible while editing)
RegisterNUICallback('editMode', function(data, cb)
    if type(data) == 'table' and data.on == true then
        if HUD.settingsOpen then
            HUD.editing = true
            HUD.ApplyRadar()
        end
    else
        stopEditing()
    end
    cb(HUD.editing == true)
end)

-- "Copy layout" in the editor: Config.DefaultLayout ready text in the F8 console
RegisterNUICallback('printLayout', function(data, cb)
    if type(data) == 'table' and type(data.text) == 'string' then
        print('^5[bs_hud]^7 Paste this into config/shared.lua:\n' .. data.text)
    end
    cb('ok')
end)

-- Live minimap preview while dragging / resizing it in the editor
RegisterNUICallback('minimapLayout', function(data, cb)
    if HUD.editing then HUD.SetMinimapLayout(HUD.SanitizeLayoutEntry(data)) end
    cb('ok')
end)

-- ─────────── Commands ───────────
local C = Config.Commands

RegisterCommand(C.settings, function()
    if HUD.settingsOpen then closeSettings() else openSettings() end
end, false)

RegisterCommand(C.cinema, function()
    HUD.cinema = not HUD.cinema
    HUD.Send('cinema', HUD.cinema)
    HUD.ApplyRadar()
end, false)

if Config.Keys.settings and Config.Keys.settings ~= '' then
    RegisterKeyMapping(C.settings, L('key.settings'), 'keyboard', Config.Keys.settings)
end

TriggerEvent('chat:addSuggestion', '/' .. C.settings, L('cmd.settings'))
TriggerEvent('chat:addSuggestion', '/' .. C.cinema, L('cmd.cinema'))

-- close the panel when the player dies / the HUD gets blocked
CreateThread(function()
    while true do
        Wait(500)
        if HUD.settingsOpen and HUD.IsSuspended() then closeSettings() end
    end
end)

AddEventHandler('onResourceStop', function(res)
    if res == GetCurrentResourceName() and HUD.settingsOpen then
        SetNuiFocus(false, false)
    end
end)

exports('OpenSettings', openSettings)
exports('GetSettings', function() return deepCopy(HUD.settings) end)
