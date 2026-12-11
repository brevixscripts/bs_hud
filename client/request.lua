-- =====================================================================
--  BS HUD - Requests (accept / decline)
--
--  Any resource can use it:
--    local id = exports.bs_hud:Request({
--        header = 'OUTFIT SHARE',              -- small header (optional)
--        title = 'Summer outfit',              -- title
--        text = 'John Doe sent you an outfit.', -- description (optional)
--        icon = 'shirt',                       -- Font Awesome name (optional)
--        timeout = 20,                         -- seconds (default: 20)
--        acceptLabel = 'Accept', declineLabel = 'Decline',
--    }, function(result) end)                  -- 'accept' | 'decline' | 'timeout' | 'cancel'
--    exports.bs_hud:AnswerRequest(id, true/false)  -- e.g. when your own NUI gets the key
--    exports.bs_hud:CancelRequest(id)
--    exports.bs_hud:GetRequestKeys()               -- { accept = 'Y', decline = 'U' }
--
--  Keys can be rebound in Settings -> Key Bindings -> FiveM (default: Config.Keys).
--  One request is visible at a time, the others are queued.
-- =====================================================================

local CMD_ACCEPT, CMD_DECLINE = '+bs_hud_req_accept', '+bs_hud_req_decline'
local DEFAULT_KEYS = { accept = Config.Keys.requestAccept or 'Y', decline = Config.Keys.requestDecline or 'U' }

local queue, current = {}, nil
local nextId = 0

-- name of the key bound by the player (e.g. "Y")
local function keyLabel(cmd, fallback)
    local ok, s = pcall(GetControlInstructionalButton, 0, joaat(cmd) | 0x80000000, true)
    if ok and type(s) == 'string' and s:sub(1, 2) == 't_' then return s:sub(3) end
    return fallback
end

local function keys()
    return { accept = keyLabel(CMD_ACCEPT, DEFAULT_KEYS.accept), decline = keyLabel(CMD_DECLINE, DEFAULT_KEYS.decline) }
end

local showNext

local function finish(result)
    local c = current
    if not c then return end
    current = nil
    SendNUIMessage({ bsreq = { action = 'hide', id = c.id, result = result } })
    if c.cb then
        CreateThread(function()
            local ok, err = pcall(c.cb, result)
            if not ok then print(('^1[bs_hud] Request callback error: %s^0'):format(err)) end
        end)
    end
    SetTimeout(300, showNext)
end

showNext = function()
    if current or #queue == 0 then return end
    current = table.remove(queue, 1)
    local c = current

    SendNUIMessage({ bsreq = { action = 'show', data = {
        id = c.id,
        header = c.header,
        title = c.title,
        text = c.text,
        icon = c.icon,
        timeout = c.timeout,
        acceptLabel = c.acceptLabel,
        declineLabel = c.declineLabel,
        keys = keys(),
    } } })

    local s = HUD.settings and HUD.settings.notify
    if not s or s.sound ~= false then
        PlaySoundFrontend(-1, 'Text_Arrive_Tone', 'Phone_SoundSet_Default', true)
    end

    SetTimeout(c.timeout * 1000, function()
        if current and current.id == c.id then finish('timeout') end
    end)
end

exports('Request', function(data, cb)
    if type(data) ~= 'table' then return nil end
    nextId = nextId + 1
    queue[#queue + 1] = {
        id = nextId,
        header = data.header and tostring(data.header) or L('request.header'),
        title = tostring(data.title or ''),
        text = data.text and tostring(data.text) or nil,
        icon = data.icon,
        timeout = math.max(3, math.min(120, tonumber(data.timeout) or 20)),
        acceptLabel = data.acceptLabel or L('request.accept'),
        declineLabel = data.declineLabel or L('request.decline'),
        cb = cb,
    }
    showNext()
    return nextId
end)

exports('AnswerRequest', function(id, accept)
    if current and (id == nil or current.id == id) then
        finish(accept and 'accept' or 'decline')
        return true
    end
    return false
end)

exports('CancelRequest', function(id)
    for i, q in ipairs(queue) do
        if q.id == id then
            table.remove(queue, i)
            if q.cb then CreateThread(function() pcall(q.cb, 'cancel') end) end
            return true
        end
    end
    if current and current.id == id then finish('cancel') return true end
    return false
end)

exports('GetRequestKeys', keys)
exports('HasRequest', function() return current ~= nil end)

-- ─────────── Keys (can be rebound) ───────────
RegisterCommand(CMD_ACCEPT, function() if current then finish('accept') end end, false)
RegisterCommand('-bs_hud_req_accept', function() end, false)
RegisterCommand(CMD_DECLINE, function() if current then finish('decline') end end, false)
RegisterCommand('-bs_hud_req_decline', function() end, false)
RegisterKeyMapping(CMD_ACCEPT, L('key.req_accept'), 'keyboard', DEFAULT_KEYS.accept)
RegisterKeyMapping(CMD_DECLINE, L('key.req_decline'), 'keyboard', DEFAULT_KEYS.decline)
