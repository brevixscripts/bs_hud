-- =====================================================================
--  BS HUD - main client: player data, statuses, voice, location
-- =====================================================================

HUD = {
    loaded = false,
    forcedHidden = {},       -- other resources: exports.bs_hud:SetVisible(false, 'reason')
    cinema = false,
    settingsOpen = false,
    external = {},           -- exports.bs_hud:SetStatus values (0-100)
    settings = nil,          -- filled by client/settings.lua
}

function HUD.Debug(...)
    if Config.Debug then print('^5[bs_hud]^7', ...) end
end

-- Performance: these are only sent to the NUI when their content changed
local DEDUPE = { status = true, voice = true, location = true, vehicle = true, player = true, seatbelt = true }
local lastSent = {}

function HUD.Send(action, data)
    if DEDUPE[action] then
        local key = json.encode(data)
        if lastSent[action] == key then return end
        lastSent[action] = key
    end
    SendNUIMessage({ action = action, data = data })
end

function HUD.ClearSendCache() lastSent = {} end

-- Dead / blocked by a custom condition
function HUD.IsSuspended()
    if Config.HideWhenDead and Editable.IsDead() then return true end
    if Editable.IsHudBlocked() then return true end
    return false
end

function HUD.ShouldShow()
    if HUD.editing and HUD.loaded then return true end   -- layout editor (/hud -> Layout)
    if not HUD.loaded or HUD.cinema then return false end
    if next(HUD.forcedHidden) then return false end
    if IsPauseMenuActive() then return false end
    if HUD.IsSuspended() then return false end
    return true
end

-- ─────────── Player data (money, job) ───────────
local function pushPlayer(fresh)
    local d = Editable.GetPlayerData(fresh)
    local data = { id = GetPlayerServerId(PlayerId()) }
    if d then
        data.cash, data.bank, data.black = d.cash, d.bank, d.black
        if d.job then
            data.job = {
                name = d.job.name,
                label = d.job.label,
                grade = d.job.grade,
                onDuty = d.job.onDuty,
                unemployed = Config.UnemployedJobs[d.job.name] == true,
            }
        end
    end
    HUD.Send('player', data)
end
HUD.PushPlayer = pushPlayer

AddEventHandler('bs_hud:cl:refresh', function()
    if HUD.loaded then pushPlayer() end
end)

-- Re-send every "only on change" state (after the NUI page (re)loads)
function HUD.Resync()
    HUD.lastVisible = nil
    HUD.ClearSendCache()
    if HUD.InvalidateMinimap then HUD.InvalidateMinimap() end
end

local function statusList()
    local out = {}
    for i, st in ipairs(Config.Status) do
        out[i] = { id = st.id, color = st.color, icon = st.icon, label = st.label or L('status.' .. st.id),
            hideWhenFull = st.hideWhenFull, hideWhenZero = st.hideWhenZero }
    end
    return out
end

function HUD.SendInit()
    HUD.Resync()
    HUD.Send('init', {
        brand = Config.Brand,
        currency = Config.Currency,
        status = statusList(),
        settings = HUD.settings,
        keys = Config.Keys,
        commands = Config.Commands,
        locale = Locale.UI(),
        framework = Editable.Framework,
    })
    pushPlayer(true)
end

local function onLoaded()
    if HUD.loaded then return end
    HUD.loaded = true
    HUD.Debug('player loaded, framework:', Editable.Framework)
    TriggerEvent('bs_hud:loaded')
    HUD.SendInit()
end

-- The NUI page reports when it is ready (the init may be lost on a resource restart).
-- The page repeats it until it gets the init (ok = false -> character not loaded yet).
RegisterNUICallback('ready', function(_, cb)
    if HUD.loaded then HUD.SendInit() end
    cb({ ok = HUD.loaded == true })
end)

AddEventHandler('bs_hud:cl:loaded', function()
    CreateThread(function()
        while not HUD.settings do Wait(50) end
        Wait(500)
        onLoaded()
    end)
end)

AddEventHandler('bs_hud:cl:unloaded', function()
    HUD.loaded = false
    HUD.Send('visible', false)
end)

-- Start on resource restart too (character already loaded)
CreateThread(function()
    while not HUD.settings do Wait(50) end
    while not Editable.IsLoaded() do Wait(250) end
    onLoaded()
    -- safety sync (money changed by another resource without an event, etc.)
    while true do
        Wait(5000)
        if HUD.loaded then pushPlayer(true) end
    end
end)

-- ─────────── Status loop ───────────
local oxygenMax = 10.0
CreateThread(function()
    local lastVisibleSent, lastEvent = 0, nil
    while true do
        local show = HUD.ShouldShow()
        local now = GetGameTimer()
        if show ~= lastEvent then
            lastEvent = show
            TriggerEvent('bs_hud:visibilityChanged', show)
        end
        -- immediately on change, otherwise a safety resend every 2 seconds (lost message)
        if show ~= HUD.lastVisible or now - lastVisibleSent > 2000 then
            HUD.lastVisible = show
            lastVisibleSent = now
            HUD.Send('visible', show)
        end

        if show then
            local ped = PlayerPedId()
            local pid = PlayerId()
            local maxHp = GetEntityMaxHealth(ped) - 100
            local hp = math.max(0, GetEntityHealth(ped) - 100)
            local underwater = IsPedSwimmingUnderWater(ped)

            local values = {}
            for _, st in ipairs(Config.Status) do
                local v = HUD.external[st.id]
                if v == nil then
                    if st.id == 'health' then
                        v = maxHp > 0 and (hp / maxHp * 100) or 0
                    elseif st.id == 'armor' then
                        v = GetPedArmour(ped)
                    elseif st.id == 'stamina' then
                        v = 100 - GetPlayerSprintStaminaRemaining(pid)
                    elseif st.id == 'oxygen' then
                        -- drains under water, refills on the surface; the max depends on the lung capacity
                        local remaining = GetPlayerUnderwaterTimeRemaining(pid)
                        if remaining > oxygenMax then oxygenMax = remaining end
                        v = remaining / oxygenMax * 100
                    elseif type(st.export) == 'table' then
                        -- another resource's export; hidden when the resource is not running
                        local res, fn = st.export[1], st.export[2]
                        if res and fn and GetResourceState(res) == 'started' then
                            local okE, val = pcall(function() return exports[res][fn](exports[res]) end)
                            if okE then v = tonumber(val) end
                        end
                    elseif st.framework then
                        v = tonumber(Editable.GetStatus(st.framework))
                    end
                end
                if v ~= nil then
                    values[st.id] = math.floor(math.max(0, math.min(100, v)) + 0.5)
                end
            end

            HUD.Send('status', { values = values, underwater = underwater })
        end
        Wait(Config.Tick.status)
    end
end)

-- ─────────── Hide native HUD + frame loop ───────────
CreateThread(function()
    local comps = Config.HideNativeComponents
    while true do
        for i = 1, #comps do HideHudComponentThisFrame(comps[i]) end
        if HUD.cinema then
            HideHudAndRadarThisFrame()
        end
        Wait(0)
    end
end)

-- ─────────── Location / direction ───────────
CreateThread(function()
    local directions = {}
    for i = 1, 8 do directions[i] = L('dir.' .. i) end

    while true do
        if HUD.ShouldShow() then
            local ped = PlayerPedId()
            local coords = GetEntityCoords(ped)
            local s1, s2 = GetStreetNameAtCoord(coords.x, coords.y, coords.z)
            local street = GetStreetNameFromHashKey(s1)
            local cross = s2 ~= 0 and GetStreetNameFromHashKey(s2) or nil
            local zone = GetLabelText(GetNameOfZone(coords.x, coords.y, coords.z))
            if zone == 'NULL' then zone = nil end

            local heading = (360.0 - GetGameplayCamRot(0).z) % 360.0
            local idx = math.floor(((heading + 22.5) % 360) / 45) + 1

            HUD.Send('location', {
                street = street,
                cross = cross,
                zone = zone,
                dir = directions[idx],
                players = GlobalState.bs_hud_players,
                maxPlayers = GlobalState.bs_hud_maxPlayers,
            })
        end
        Wait(Config.Tick.location)
    end
end)

-- ─────────── Voice (pma-voice, or any Mumble based voice) ───────────
local voiceMode = 2
AddEventHandler('pma-voice:setTalkingMode', function(mode) voiceMode = mode end)

CreateThread(function()
    while true do
        if HUD.ShouldShow() then
            local hasPma = GetResourceState('pma-voice') == 'started'
            local talking = NetworkIsPlayerTalking(PlayerId())
            local radio = LocalPlayer.state.radioChannel
            local proximity = LocalPlayer.state.proximity
            local mode = proximity and proximity.index or voiceMode
            HUD.Send('voice', {
                enabled = hasPma or MumbleIsConnected(),
                talking = talking,
                mode = mode,
                label = proximity and proximity.mode or nil,
                radio = (radio and radio ~= 0) and radio or nil,
                radioTalking = LocalPlayer.state.radioActive == true,
            })
        end
        Wait(Config.Tick.voice)
    end
end)

-- ─────────── Exports / events for other resources ───────────
local function setVisible(state, reason)
    reason = reason or GetInvokingResource() or 'external'
    if state then HUD.forcedHidden[reason] = nil else HUD.forcedHidden[reason] = true end
    if HUD.ApplyRadar then HUD.ApplyRadar() end
end

exports('SetVisible', setVisible)
exports('IsVisible', function() return HUD.ShouldShow() end)
RegisterNetEvent('bs_hud:setVisible', setVisible)     -- client: TriggerEvent / server: TriggerClientEvent

-- Custom status value from outside (e.g. stress script): exports.bs_hud:SetStatus('stress', 40)
-- nil removes the override (the framework / built in value is used again)
exports('SetStatus', function(name, percent)
    if type(name) ~= 'string' then return end
    HUD.external[name] = tonumber(percent)
end)
