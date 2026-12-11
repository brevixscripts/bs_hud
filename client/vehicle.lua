-- =====================================================================
--  BS HUD - vehicle: speed, rpm, gear, fuel, seatbelt, odometer
-- =====================================================================

local seatbelt = false
local cruise = false
local wasInVehicle = false

local function hasBelt(veh)
    if not Config.Seatbelt.enabled then return false end
    return Config.Seatbelt.classes[GetVehicleClass(veh)] ~= false
end

local function setSeatbelt(state)
    seatbelt = state and true or false
    TriggerEvent('bs_hud:seatbeltChanged', seatbelt)
    Editable.OnSeatbelt(seatbelt)
    HUD.Send('seatbelt', seatbelt)
end

-- From outside (own seatbelt script): TriggerEvent('bs_hud:seatbelt', true)
AddEventHandler('bs_hud:seatbelt', function(state) setSeatbelt(state) end)
exports('SetSeatbelt', setSeatbelt)
exports('IsSeatbeltOn', function() return seatbelt end)

-- Cruise control indicator from outside: TriggerEvent('bs_hud:cruise', true)
AddEventHandler('bs_hud:cruise', function(state) cruise = state and true or false end)
exports('SetCruise', function(state) cruise = state and true or false end)

-- Nitro level (0-100) for nitro scripts
local nitro = 0
exports('SetNitro', function(value) nitro = tonumber(value) or 0 end)
RegisterNetEvent('sendNosVehicle', function(value) nitro = tonumber(value) or 0 end)  -- FS_Speedometer compatible

-- qb-smallresources compatible seatbelt event
RegisterNetEvent('seatbelt:client:ToggleSeatbelt', function(toggle)
    if toggle == nil then setSeatbelt(not seatbelt) else setSeatbelt(toggle) end
end)

if Config.Seatbelt.enabled then
    RegisterCommand('+bs_hud_seatbelt', function()
        local veh = GetVehiclePedIsIn(PlayerPedId(), false)
        if veh == 0 or not hasBelt(veh) then return end
        setSeatbelt(not seatbelt)
        PlaySoundFrontend(-1, seatbelt and 'Faster_Click' or 'Slower_Click', 'RESPAWNABLE_MENU_SOUNDSET', true)
    end, false)
    RegisterCommand('-bs_hud_seatbelt', function() end, false)
    RegisterKeyMapping('+bs_hud_seatbelt', L('key.seatbelt'), 'keyboard', Config.Keys.seatbelt)
end

-- ─────────── Odometer ───────────
-- The odometer of the vehicle: Entity(veh).state.bs_km (set by the server, every passenger sees it).
-- The driver measures the driven distance and sends it every MC.sendInterval seconds.
local MC = Config.Mileage or {}
local odo = { veh = 0, pending = 0.0, inflight = 0.0, stateKm = nil, lastPos = nil, lastSend = 0 }

local function odoKm(veh)
    if not MC.enabled or veh ~= odo.veh then return nil end
    local km = Entity(veh).state.bs_km
    if km == nil then return nil end
    if km ~= odo.stateKm then odo.stateKm, odo.inflight = km, 0.0 end -- server update arrived
    return km + (odo.pending + odo.inflight) / 1000.0
end

CreateThread(function()
    if not MC.enabled then return end
    while true do
        local ped = PlayerPedId()
        local veh = GetVehiclePedIsIn(ped, false)
        if veh ~= 0 and NetworkGetEntityIsNetworked(veh) then
            local netId = NetworkGetNetworkIdFromEntity(veh)
            local now = GetGameTimer()
            if veh ~= odo.veh then
                odo.veh, odo.pending, odo.inflight, odo.stateKm, odo.lastPos, odo.lastSend = veh, 0.0, 0.0, nil, nil, now
                if Entity(veh).state.bs_km == nil then TriggerServerEvent('bs_hud:mileage:get', netId) end
            end

            if GetPedInVehicleSeat(veh, -1) == ped then
                local pos = GetEntityCoords(veh)
                if odo.lastPos then
                    local d = #(pos - odo.lastPos)
                    if d < 60.0 then odo.pending = odo.pending + d end -- ignore teleport / respawn
                end
                odo.lastPos = pos
                if now - odo.lastSend >= MC.sendInterval * 1000 then
                    odo.lastSend = now
                    if odo.pending >= 1.0 then
                        TriggerServerEvent('bs_hud:mileage:add', netId, odo.pending)
                        odo.inflight = odo.inflight + odo.pending
                        odo.pending = 0.0
                    end
                end
            else
                odo.lastPos = nil
            end
        elseif odo.veh ~= 0 then
            odo.veh = 0
        end
        Wait(250)
    end
end)

-- ─────────── Main vehicle loop ───────────
CreateThread(function()
    local lastSpeed, ejectArmed = 0.0, false
    local lastSend = 0
    while true do
        local sleep = 500
        local ped = PlayerPedId()
        local veh = GetVehiclePedIsIn(ped, false)

        if veh ~= 0 then
            if not wasInVehicle then
                wasInVehicle = true
                setSeatbelt(false)
            end

            sleep = Config.Tick.vehicle
            local now = GetGameTimer()
            if HUD.ShouldShow() and now - lastSend >= Config.Tick.vehicle then
                lastSend = now
                local mph = HUD.settings and HUD.settings.speedUnit == 'mph'
                local class = GetVehicleClass(veh)
                local _, lightsOn, highbeams = GetVehicleLightsState(veh)
                local engineOn = GetIsVehicleEngineRunning(veh)
                local km = odoKm(veh)
                local air = class == 15 or class == 16

                HUD.Send('vehicle', {
                    inVehicle = true,
                    speed = math.floor(GetEntitySpeed(veh) * (mph and 2.236936 or 3.6)),
                    rpm = engineOn and (math.floor(GetVehicleCurrentRpm(veh) * 100 + 0.5) / 100) or 0.0,
                    gear = GetVehicleCurrentGear(veh),
                    fuel = math.floor((tonumber(Editable.GetFuel(veh)) or 0) + 0.5),
                    engine = math.floor(math.max(0, GetVehicleEngineHealth(veh)) / 10),
                    engineOn = engineOn,
                    lights = lightsOn == 1 and (highbeams == 1 and 2 or 1) or 0,
                    locked = GetVehicleDoorLockStatus(veh) >= 2,
                    seatbelt = seatbelt,
                    hasBelt = hasBelt(veh),
                    cruise = cruise,
                    abs = GetVehicleWheelBrakePressure(veh, 0) > 0.0,
                    handbrake = GetVehicleHandbrake(veh),
                    nitro = math.floor(nitro + 0.5),
                    air = air,
                    altitude = air and math.floor(GetEntityHeightAboveGround(veh) * (mph and 3.28084 or 1.0)) or nil,
                    reverse = GetEntitySpeedVector(veh, true).y < -1.0,
                    class = class,
                    odo = km and (math.floor(km * 10) / 10) or nil,
                    mph = mph,
                })
            end

            -- Seatbelt: block exit + ejection
            if Config.Seatbelt.enabled and hasBelt(veh) then
                sleep = math.min(sleep, seatbelt and Config.Seatbelt.blockExit and 0 or 50)
                if seatbelt and Config.Seatbelt.blockExit then
                    DisableControlAction(0, 75, true)
                    DisableControlAction(27, 75, true)
                end

                local kmh = GetEntitySpeed(veh) * 3.6
                if not seatbelt then
                    if ejectArmed and lastSpeed > Config.Seatbelt.ejectSpeed
                        and (lastSpeed - kmh) > lastSpeed * Config.Seatbelt.ejectDelta
                        and HasEntityCollidedWithAnything(veh) then
                        local co = GetEntityCoords(ped)
                        local fw = GetEntityForwardVector(veh)
                        SetEntityCoords(ped, co.x + fw.x, co.y + fw.y, co.z + 0.5, true, true, true, false)
                        SetEntityVelocity(ped, fw.x * lastSpeed / 5.0, fw.y * lastSpeed / 5.0, 1.0)
                        Wait(1)
                        SetPedToRagdoll(ped, 1500, 1500, 0, false, false, false)
                    end
                end
                ejectArmed = kmh > Config.Seatbelt.ejectSpeed
                lastSpeed = kmh
            end
        elseif wasInVehicle then
            wasInVehicle = false
            lastSpeed, ejectArmed = 0.0, false
            if seatbelt then setSeatbelt(false) end
            cruise = false
            HUD.Send('vehicle', { inVehicle = false })
        end

        Wait(sleep)
    end
end)
