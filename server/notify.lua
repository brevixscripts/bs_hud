-- =====================================================================
--  BS HUD - notifications from the server
--  exports.bs_hud:Notify(source, 'Text', 'success', 5000, 'Header')   (source = -1: everyone)
-- =====================================================================
exports('Notify', function(target, text, ntype, time, header)
    if not target or text == nil then return false end
    TriggerClientEvent('bs_hud:notify', target, text, ntype, time, header)
    return true
end)

-- ---------------------------------------------------------------------
-- txAdmin: restart warnings + announcements -> HUD notification (Config.TxAdmin)
-- ---------------------------------------------------------------------
local T = Config.TxAdmin or {}

local restartWarnings = {}
for _, seconds in ipairs(T.restartTimes or {}) do restartWarnings[seconds] = true end

-- no color codes (~r~ etc.) in user written text
local function clean(text)
    return (tostring(text or ''):gsub('~', ''))
end

local function broadcast(text, header, time)
    TriggerClientEvent('bs_hud:notify', -1, clean(text), T.type or 'server', time, header)
end

AddEventHandler('txAdmin:events:scheduledRestart', function(eventData)
    if not T.restart or type(eventData) ~= 'table' then return end
    if not restartWarnings[eventData.secondsRemaining] then return end
    broadcast(eventData.translatedMessage, L('tx.restart'), T.restartTime)
end)

AddEventHandler('txAdmin:events:announcement', function(eventData)
    if not T.announcement or type(eventData) ~= 'table' then return end

    local header = L('tx.announcement')
    if T.showAuthor and eventData.author and eventData.author ~= '' then
        header = ('%s · %s'):format(header, clean(eventData.author))
    end

    broadcast(eventData.message, header, T.announcementTime)
end)
