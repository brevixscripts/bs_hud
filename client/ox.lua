-- =====================================================================
--  BS HUD - ox_lib UI in the HUD design
--  The ox_lib bridge (install/ox_lib/bs_hud.lua) forwards the context / menu / input /
--  alert / progress / textUI / skillcheck / radial / notify / clipboard messages here.
--  The logic (callbacks, promises) stays in ox_lib, this file only renders + handles focus.
-- =====================================================================

local O = Config.OxLib or {}

-- Raw natives: the HUD has to be able to take the focus for ox UIs even while the
-- HUD itself is hidden (e.g. death screen text UI).
local RAW_SET_FOCUS = 0x5B98AE30       -- SET_NUI_FOCUS
local RAW_KEEP_INPUT = 0x3FF5E5F8      -- SET_NUI_FOCUS_KEEP_INPUT

local ox = { focus = false, cursor = false, keepInput = false }

local function applyFocus()
    if ox.focus then
        Citizen.InvokeNative(RAW_SET_FOCUS, true, ox.cursor)
        Citizen.InvokeNative(RAW_KEEP_INPUT, ox.keepInput)
    elseif HUD.settingsOpen then
        -- the HUD settings panel is still open: it keeps the focus
        Citizen.InvokeNative(RAW_SET_FOCUS, true, true)
        Citizen.InvokeNative(RAW_KEEP_INPUT, false)
    else
        Citizen.InvokeNative(RAW_SET_FOCUS, false, false)
        Citizen.InvokeNative(RAW_KEEP_INPUT, false)
    end
end

-- closing the settings panel (SetNuiFocus(false)) must not take the focus from an open ox UI
function HUD.ReapplyOxFocus()
    if ox.focus then applyFocus() end
end

-- ─────────── Used by the ox_lib bridge ───────────
-- Does the HUD render this ox_lib action? (false = ox_lib shows its own UI)
exports('OxHandles', function(action)
    if not O.enabled then return false end
    if action == 'notify' then return O.notify == true end
    return true
end)

---@param on boolean
---@param allowInput? boolean movement allowed while the UI is open
---@param disableCursor? boolean
exports('OxFocus', function(on, allowInput, disableCursor)
    ox.focus = on == true
    ox.cursor = ox.focus and not disableCursor or false
    ox.keepInput = ox.focus and allowInput == true or false
    applyFocus()
end)

-- lib.notify -> HUD notification
local OX_TYPES = { inform = 'info', info = 'info', success = 'success', error = 'error', warning = 'warning' }

local function oxNotify(data)
    if type(data) == 'string' then data = { description = data } end
    if type(data) ~= 'table' then return end

    local title = data.title ~= nil and tostring(data.title) or nil
    local text = data.description ~= nil and tostring(data.description) or nil

    -- title only: it becomes the text (with the default header)
    if not text or text == '' then
        text, title = title, nil
    end
    if not text or text == '' then return end

    local ntype = data.type or data.status or 'info'
    ntype = OX_TYPES[ntype] or ntype

    HUD.Notify(text, ntype, data.duration, title)
end
exports('OxNotify', oxNotify)

-- ─────────── Messages from ox_lib ───────────
AddEventHandler('bs_hud:ox:send', function(message)
    if not O.enabled or type(message) ~= 'table' then return end
    if message.action == 'notify' then return oxNotify(message.data) end
    SendNUIMessage({ ox = message })
end)

AddEventHandler('bs_hud:ox:raw', function(payload)
    if not O.enabled or type(payload) ~= 'string' or payload == '' then return end
    SendNuiMessage('{"ox":' .. payload .. '}')
end)

-- ─────────── NUI -> ox_lib callbacks ───────────
RegisterNUICallback('ox', function(d, cb)
    if type(d) ~= 'table' or type(d.name) ~= 'string' or GetResourceState('ox_lib') ~= 'started' then
        return cb(false)
    end

    local ok, res = pcall(function()
        return exports.ox_lib:BSHudCallback(d.name, d.data)
    end)

    if not ok then
        print(('^1[bs_hud] ox callback error (%s): %s^0'):format(d.name, tostring(res)))
        print('^3[bs_hud] Is install/ox_lib/bs_hud.lua added to ox_lib? See install/ox_lib/README.md^0')
        return cb(false)
    end

    if res == nil then res = 1 end
    cb(res)
end)

-- If ox_lib stops, no UI / focus should get stuck
AddEventHandler('onClientResourceStop', function(res)
    if res ~= 'ox_lib' then return end
    SendNUIMessage({ ox = { action = 'oxReset' } })
    if ox.focus then
        ox.focus = false
        applyFocus()
    end
end)

AddEventHandler('onResourceStop', function(res)
    if res == GetCurrentResourceName() and ox.focus then
        Citizen.InvokeNative(RAW_SET_FOCUS, false, false)
        Citizen.InvokeNative(RAW_KEEP_INPUT, false)
    end
end)
