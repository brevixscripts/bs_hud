-- =====================================================================
--  BS HUD - odometer (per vehicle, by plate)
--  The driver's client sends the driven distance, the server validates and stores it and
--  shares it with every passenger in a state bag (Entity(veh).state.bs_km).
-- =====================================================================
local M = Config.Mileage
if not M or not M.enabled then return end

local TABLE = 'bs_hud_mileage'

local cache = {}        -- [plate] = { km = number, persist = bool, dirty = bool }
local loading = {}      -- [plate] = true (loading in progress)
local lastAdd = {}      -- [src] = GetGameTimer()
local ready = false

local function trimPlate(p)
    p = tostring(p or ''):gsub('^%s*(.-)%s*$', '%1')
    return p:upper()
end

CreateThread(function()
    MySQL.query.await(([[
        CREATE TABLE IF NOT EXISTS `%s` (
            `plate` VARCHAR(16) NOT NULL,
            `km` DOUBLE NOT NULL DEFAULT 0,
            `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`plate`)
        )
    ]]):format(TABLE))
    if M.ownedOnly and Editable.IsVehicleOwned('__bs_hud_probe__') == nil then
        print('^3[bs_hud] No owned vehicle table found, the odometer of every vehicle is saved.^7')
    end
    ready = true
end)

local function isOwned(plate)
    if not M.ownedOnly then return true end
    local owned = Editable.IsVehicleOwned(plate)
    if owned == nil then return true end
    return owned
end

local function load(plate)
    if cache[plate] then return cache[plate] end
    while loading[plate] or not ready do Wait(50) end
    if cache[plate] then return cache[plate] end
    loading[plate] = true

    local okP, persist = pcall(isOwned, plate)
    persist = okP and persist or false
    local km
    if persist then
        km = MySQL.scalar.await(('SELECT `km` FROM `%s` WHERE `plate` = ?'):format(TABLE), { plate })
        km = tonumber(km) or (M.startKm or 0.0)
    else
        -- NPC / not owned vehicle: random "used" value, only while the server runs
        local r = M.npcRandom
        km = r and math.random(r.min, r.max) + math.random() or 0.0
    end

    cache[plate] = { km = km, persist = persist, dirty = false }
    loading[plate] = nil
    return cache[plate]
end

local function vehicleFromNet(netId)
    netId = tonumber(netId)
    if not netId then return end
    local veh = NetworkGetEntityFromNetworkId(netId)
    if veh == 0 or not DoesEntityExist(veh) or GetEntityType(veh) ~= 2 then return end
    return veh
end

local function publish(veh, entry)
    Entity(veh).state:set('bs_km', math.floor(entry.km * 10 + 0.5) / 10, true)
end

-- Vehicle odometer request (on entering, when there is no state bag yet)
RegisterNetEvent('bs_hud:mileage:get', function(netId)
    local src = source
    local veh = vehicleFromNet(netId)
    if not veh then return end
    if #(GetEntityCoords(GetPlayerPed(src)) - GetEntityCoords(veh)) > 30.0 then return end
    local plate = trimPlate(GetVehicleNumberPlateText(veh))
    if plate == '' then return end
    publish(veh, load(plate))
end)

-- Add driven distance (only from the driver, with a sane limit)
RegisterNetEvent('bs_hud:mileage:add', function(netId, meters)
    local src = source
    local veh = vehicleFromNet(netId)
    meters = tonumber(meters)
    if not veh or not meters or meters <= 0 then return end
    if GetPedInVehicleSeat(veh, -1) ~= GetPlayerPed(src) then return end

    local now = GetGameTimer()
    local elapsed = (now - (lastAdd[src] or (now - M.sendInterval * 1000))) / 1000.0
    lastAdd[src] = now
    -- max ~450 km/h (125 m/s) for the elapsed time, so it cannot be pumped up
    local cap = math.max(1.0, math.min(elapsed, M.sendInterval * 3)) * 125.0
    meters = math.min(meters, cap)

    local plate = trimPlate(GetVehicleNumberPlateText(veh))
    if plate == '' then return end
    local entry = load(plate)
    entry.km = entry.km + meters / 1000.0
    entry.dirty = entry.persist
    publish(veh, entry)
end)

local function flush()
    local rows = {}
    for plate, e in pairs(cache) do
        if e.dirty then
            rows[#rows + 1] = { plate, e.km }
            e.dirty = false
        end
    end
    local q = ('INSERT INTO `%s` (`plate`, `km`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `km` = VALUES(`km`)'):format(TABLE)
    for i = 1, #rows do
        MySQL.prepare.await(q, rows[i])
    end
end

CreateThread(function()
    while true do
        Wait((M.saveInterval or 60) * 1000)
        flush()
    end
end)

AddEventHandler('onResourceStop', function(res)
    if res == GetCurrentResourceName() then flush() end
end)

AddEventHandler('playerDropped', function()
    lastAdd[source] = nil
end)

-- Exports (e.g. garage, car dealer, mechanic)
exports('GetMileage', function(plate)
    return load(trimPlate(plate)).km
end)

exports('SetMileage', function(plate, km)
    local e = load(trimPlate(plate))
    e.km = math.max(0.0, tonumber(km) or 0.0)
    e.dirty = e.persist
    return true
end)
