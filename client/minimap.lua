-- =====================================================================
--  BS HUD - minimap: native radar + HUD frame
--  Position / size: /hud -> Layout (settings.layout.minimap = { x, y, scale }).
--  x / y = offset in screen ratio, scale = size multiplier. Default = GTA default.
-- =====================================================================

local DEFAULTS = {
    minimap      = { -0.0045, 0.002, 0.150, 0.188888 },
    minimap_mask = {  0.020,  0.032, 0.111, 0.159 },
    minimap_blur = { -0.03,   0.022, 0.266, 0.237 },
}

local radarShown = nil
local lastRect = nil
local mmLayout = { x = 0.0, y = 0.0, scale = 1.0 }

local function mm() return HUD.settings and HUD.settings.minimap or Config.Defaults.minimap end

local function isDefaultLayout()
    return mmLayout.x == 0 and mmLayout.y == 0 and mmLayout.scale == 1
end

-- Restore the default GTA components
local function resetComponents()
    for name, d in pairs(DEFAULTS) do
        SetMinimapComponentPosition(name, 'L', 'B', d[1], d[2], d[3], d[4])
    end
end

-- Apply the layout offset / scale to the native components.
-- Every component (map, mask, blur) moves / scales together, so the map texture stays intact.
local function applyComponents()
    if isDefaultLayout() then
        resetComponents()
    else
        local s = mmLayout.scale
        local ox = mmLayout.x * (GetAspectRatio(false) / 1.7778)
        local oy = mmLayout.y
        for name, d in pairs(DEFAULTS) do
            SetMinimapComponentPosition(name, 'L', 'B', d[1] * s + ox, d[2] * s + oy, d[3] * s, d[4] * s)
        end
    end
    -- the component positions are refreshed after a bigmap toggle
    CreateThread(function()
        SetBigmapActive(true, false)
        Wait(0)
        SetBigmapActive(false, false)
    end)
end

-- Visible area of the native minimap in screen ratio (0-1)
local function frameRect()
    local aspect = GetAspectRatio(false)
    local safe = (1.0 - GetSafeZoneSize()) * 0.5
    local c = Config.Minimap.calibrate
    local sc = mmLayout.scale
    local w = (1.0 / (4.0 * aspect)) * sc + c.w
    local h = (1.0 / 5.674) * sc + c.h
    local left = safe + mmLayout.x + c.x
    local bottom = 1.0 - safe + mmLayout.y + c.y
    return { left = left, top = bottom - h, width = w, height = h }
end

-- New minimap layout (nil = default). Used by the layout editor (live) and the saved settings.
function HUD.SetMinimapLayout(l)
    local new = {
        x = tonumber(type(l) == 'table' and l.x) or 0.0,
        y = tonumber(type(l) == 'table' and l.y) or 0.0,
        scale = tonumber(type(l) == 'table' and l.scale) or 1.0,
    }
    if new.x == mmLayout.x and new.y == mmLayout.y and new.scale == mmLayout.scale then return end
    mmLayout = new
    applyComponents()
    lastRect = nil
    if HUD.ApplyRadar then HUD.ApplyRadar() end
end

-- Apply the saved layout of the player
function HUD.ApplyMinimapLayout()
    local l = HUD.settings and HUD.settings.layout
    HUD.SetMinimapLayout(l and l.minimap or nil)
end

function HUD.InvalidateMinimap() lastRect = nil end

function HUD.ApplyMinimap()
    SetMinimapClipType(mm().shape == 'circle' and 1 or 0)
    lastRect = nil
end

-- Full minimap re-setup. Needed after joining / spawning, because GTA re-initialises the
-- minimap during loading and the spawn transition, and our settings are lost.
local function refreshMinimap()
    applyComponents()
    HUD.ApplyMinimap()
    radarShown = nil     -- force the radar on / off state again
    lastRect = nil       -- resend the frame position
end

-- Multi step refresh (the game is sometimes only ready a few seconds later)
local refreshToken = 0
local function scheduleRefresh()
    refreshToken = refreshToken + 1
    local token = refreshToken
    CreateThread(function()
        for _, delay in ipairs({ 0, 1500, 2500, 5000 }) do
            Wait(delay)
            if token ~= refreshToken then return end
            if HUD.settings then refreshMinimap() end
        end
    end)
end
HUD.RefreshMinimap = scheduleRefresh

local function sendRect(visible)
    local rect = frameRect()
    rect.visible = visible
    rect.shape = mm().shape
    rect.frame = mm().frame ~= false
    local key = ('%s:%.4f:%.4f:%.4f:%.4f:%s:%s'):format(tostring(visible), rect.left, rect.top, rect.width, rect.height, rect.shape, tostring(rect.frame))
    if key == lastRect then return end
    lastRect = key
    HUD.Send('minimap', rect)
end

function HUD.WantRadar()
    if HUD.editing and HUD.loaded then return true end -- always visible in the layout editor
    if not HUD.ShouldShow() then return false end
    return IsPedInAnyVehicle(PlayerPedId(), false) or mm().onFoot == true
end

function HUD.ApplyRadar()
    local want = HUD.WantRadar()
    -- the state is checked every time, not only on change: if the game / another script
    -- hid or showed the radar (loading, spawn), it is restored
    if want ~= radarShown or IsRadarHidden() == want then
        radarShown = want
        DisplayRadar(want)
    end
    sendRect(want and not IsBigmapActive())
end

CreateThread(function()
    while not HUD.settings do Wait(50) end
    local l = HUD.settings.layout
    mmLayout = {
        x = tonumber(l and l.minimap and l.minimap.x) or 0.0,
        y = tonumber(l and l.minimap and l.minimap.y) or 0.0,
        scale = tonumber(l and l.minimap and l.minimap.scale) or 1.0,
    }
    applyComponents()
    HUD.ApplyMinimap()
    local lastShow, ticks = false, 0
    while true do
        HUD.ApplyRadar()

        -- when the HUD becomes visible (e.g. end of the spawn transition), re-setup the minimap
        local show = HUD.ShouldShow()
        if show and not lastShow then scheduleRefresh() end
        lastShow = show

        -- safety resend: the frame position can be wrong for 2 seconds at most
        ticks = ticks + 1
        if ticks >= 8 then ticks = 0; lastRect = nil end
        Wait(250)
    end
end)

-- Join / spawn / character load: the minimap has to be set up again
AddEventHandler('bs_hud:loaded', scheduleRefresh)
AddEventHandler('playerSpawned', scheduleRefresh)
AddEventHandler('esx:onPlayerSpawn', scheduleRefresh)
AddEventHandler('bs_hud:cl:loaded', scheduleRefresh)

-- Hide the native health / armour bar under the minimap
CreateThread(function()
    if not Config.Minimap.hideNativeHealthArmour then return end
    local scaleform = RequestScaleformMovie('minimap')
    while not HasScaleformMovieLoaded(scaleform) do Wait(10) end
    while true do
        -- after joining the game may recreate the minimap movie: request it again
        if not HasScaleformMovieLoaded(scaleform) then
            scaleform = RequestScaleformMovie('minimap')
            while not HasScaleformMovieLoaded(scaleform) do Wait(50) end
        end
        if radarShown then
            BeginScaleformMovieMethod(scaleform, 'SETUP_HEALTH_ARMOUR')
            ScaleformMovieMethodAddParamInt(3)
            EndScaleformMovieMethod()
            Wait(0)
        else
            Wait(250)
        end
    end
end)

-- Resolution / safe zone change -> recalculate the frame
CreateThread(function()
    local lastAspect, lastSafe
    while true do
        local a, s = GetAspectRatio(false), GetSafeZoneSize()
        if a ~= lastAspect or s ~= lastSafe then
            lastAspect, lastSafe = a, s
            if not isDefaultLayout() then applyComponents() end
            lastRect = nil
        end
        Wait(2000)
    end
end)

AddEventHandler('onResourceStop', function(res)
    if res ~= GetCurrentResourceName() then return end
    SetMinimapClipType(0)
    resetComponents()
    DisplayRadar(true)
end)
