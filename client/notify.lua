-- =====================================================================
--  BS HUD - notifications
-- =====================================================================
local N = Config.Notify

local function settings()
    return HUD.settings and HUD.settings.notify or Config.Defaults.notify
end

local function resolveType(ntype)
    ntype = type(ntype) == 'string' and ntype:lower() or 'info'
    if N.types[ntype] then return ntype end
    local alias = N.aliases and N.aliases[ntype]
    if alias and N.types[alias] then return alias end
    return 'info'
end

---@param text string
---@param ntype? string Config.Notify.types key (or alias)
---@param time? number ms
---@param header? string custom header
local function notify(text, ntype, time, header)
    if text == nil then return end
    local s = settings()
    if s.enabled == false then return end

    ntype = resolveType(ntype)
    time = tonumber(time) or N.defaultTime
    if time < 1000 then time = N.defaultTime end

    -- not sent through the deduplicated HUD.Send: every notification is unique
    local t = N.types[ntype]
    SendNUIMessage({ action = 'notify', data = {
        text = tostring(text),
        type = ntype,
        header = (header and tostring(header) ~= '') and tostring(header) or Locale.Text(t.header),
        color = t.color,
        icon = t.icon,
        time = time,
        position = s.position,
        max = N.maxVisible,
    } })

    if s.sound ~= false and N.sound then
        PlaySoundFrontend(-1, N.sound.name, N.sound.set, true)
    end
end

HUD.Notify = notify
exports('Notify', notify)
RegisterNetEvent('bs_hud:notify', notify)

-- CodeM mNotification compatible: (text, type, header, time)
local function codem(text, ntype, header, time) notify(text, ntype, time, header) end
RegisterNetEvent('codem-notification:Create', codem)
exports('Create', codem)

-- ESX notification (ESX.ShowNotification -> esx_notify signature: type, length, message, title)
-- See README -> "Replace ESX / QBCore notifications"
exports('EsxNotify', function(ntype, length, message, title)
    if type(message) == 'string' then message = message:gsub('<br>', '~n~') end
    notify(message, ntype, length, title)
    return true
end)

-- QBCore notification (QBCore.Functions.Notify signature: text, type, length)
exports('QBNotify', function(text, ntype, length)
    local header
    if type(text) == 'table' then
        header = text.text and text.caption or nil
        text = text.text or text.caption
    end
    notify(text, ntype, length, header)
    return true
end)

-- Settings: /nsettings -> "Notifications" tab of the /hud panel
RegisterCommand(Config.Commands.notify, function()
    if HUD.OpenSettings then HUD.OpenSettings('notify') end
end, false)
TriggerEvent('chat:addSuggestion', '/' .. Config.Commands.notify, L('cmd.notify'))

-- Test from the settings panel
RegisterNUICallback('notifyTest', function(_, cb)
    cb('ok')
    for i, t in ipairs({ 'success', 'info', 'error', 'bank' }) do
        SetTimeout((i - 1) * 350, function() notify(L('test.' .. t), t) end)
    end
end)
