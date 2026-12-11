--[[
    BS HUD - ox_lib bridge (Brevix Scripts)
    ---------------------------------------------------------------------
    Shows the ox_lib menus (context, menu, input, alert, progress, textUI, skillcheck,
    radial) and lib.notify in the BS HUD design. The ox_lib logic is NOT changed: only the
    rendering is forwarded to bs_hud.

    Install (see README.md next to this file):
      1. Copy this file into the ox_lib folder:  ox_lib/bs_hud.lua
      2. In ox_lib/fxmanifest.lua add it as the FIRST client script:

            client_scripts {
                'bs_hud.lua',
                'imports/callback/client.lua',
                ...

    Safe: when bs_hud is not running (or Config.OxLib.enabled = false), ox_lib uses its
    own UI exactly like before.
]]

local HUD_RESOURCE = 'bs_hud'

local _SendNUIMessage = SendNUIMessage
local _SendNuiMessage = SendNuiMessage
local _SetNuiFocus = SetNuiFocus
local _SetNuiFocusKeepInput = SetNuiFocusKeepInput
local _RegisterNUICallback = RegisterNUICallback

local function handles(action)
    if GetResourceState(HUD_RESOURCE) ~= 'started' then return false end
    local ok, res = pcall(function() return exports[HUD_RESOURCE]:OxHandles(action) end)
    return ok and res == true
end

-- ─────────── Messages ───────────
function SendNUIMessage(msg)
    local action = type(msg) == 'table' and msg.action or nil
    if action and handles(action) then
        TriggerEvent('bs_hud:ox:send', msg)
        return
    end
    return _SendNUIMessage(msg)
end

function SendNuiMessage(payload)
    local action
    if type(payload) == 'string' then
        local ok, d = pcall(json.decode, payload)
        action = ok and type(d) == 'table' and d.action or nil
    end
    if action and handles(action) then
        TriggerEvent('bs_hud:ox:raw', payload)
        return
    end
    return _SendNuiMessage(payload)
end

-- ─────────── Focus ───────────
local focus = { on = false, cursor = false, keep = false }

local function pushFocus()
    pcall(function() exports[HUD_RESOURCE]:OxFocus(focus.on, focus.keep, not focus.cursor) end)
end

function SetNuiFocus(hasFocus, hasCursor)
    focus.on, focus.cursor = hasFocus == true, hasCursor == true
    if handles('focus') then return pushFocus() end
    return _SetNuiFocus(hasFocus, hasCursor)
end

function SetNuiFocusKeepInput(keepInput)
    focus.keep = keepInput == true
    if handles('focus') then return pushFocus() end
    return _SetNuiFocusKeepInput(keepInput)
end

-- ─────────── NUI callbacks (bs_hud calls them through the export) ───────────
local handlers = {}

function RegisterNUICallback(name, fn)
    handlers[name] = fn
    return _RegisterNUICallback(name, fn)
end

exports('BSHudCallback', function(name, data)
    local fn = handlers[name]
    if not fn then return nil end

    local p, done = promise.new(), false
    local function cb(res)
        if done then return end
        done = true
        p:resolve(res)
    end

    local ok, err = pcall(fn, data, cb)
    if not ok then
        print(('^1[ox_lib -> bs_hud] callback error (%s): %s^0'):format(name, tostring(err)))
        cb(nil)
    end
    if not done then SetTimeout(10000, function() cb(nil) end) end

    return Citizen.Await(p)
end)
