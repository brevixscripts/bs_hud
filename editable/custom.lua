--[[
    BS HUD - editable integrations
    ---------------------------------------------------------------------
    This file is loaded on the client AND the server. Everything below has a
    working default for ESX, QBCore, Qbox and standalone. To plug in your own
    system, overwrite the function you need in the "YOUR OVERRIDES" blocks at
    the bottom of the matching section.

    Your own framework: call these client events and fill in Editable.GetPlayerData:
        TriggerEvent('bs_hud:cl:loaded')     -- character loaded (HUD appears)
        TriggerEvent('bs_hud:cl:unloaded')   -- character logout (HUD disappears)
        TriggerEvent('bs_hud:cl:refresh')    -- money / job changed (HUD updates)
]]

Editable = Editable or {}

local function started(name) return GetResourceState(name) == 'started' end

local function detectFramework()
    local want = tostring(Config.Framework or 'auto'):lower()
    if want ~= 'auto' then return want end
    local order = { { 'qbx_core', 'qbox' }, { 'qb-core', 'qb' }, { 'es_extended', 'esx' } }
    for _, f in ipairs(order) do
        if started(f[1]) then return f[2] end
    end
    for _, f in ipairs(order) do
        local state = GetResourceState(f[1])
        if state ~= 'missing' and state ~= 'unknown' then return f[2] end
    end
    return 'standalone'
end

Editable.Framework = detectFramework()
local FW = Editable.Framework
local IS_QB = FW == 'qb' or FW == 'qbox'

local ESX, QB
local function getESX()
    if not ESX then local ok, o = pcall(function() return exports['es_extended']:getSharedObject() end) ESX = ok and o or nil end
    return ESX
end
local function getQB()
    if not QB then local ok, o = pcall(function() return exports['qb-core']:GetCoreObject() end) QB = ok and o or nil end
    return QB
end

-- =====================================================================
--  CLIENT
-- =====================================================================
if not IsDuplicityVersion() then
    local cache = nil          -- framework player data snapshot
    local status = {}          -- framework status values (0-100)

    local function loaded() TriggerEvent('bs_hud:cl:loaded') end
    local function unloaded() cache = nil TriggerEvent('bs_hud:cl:unloaded') end
    local function refresh() TriggerEvent('bs_hud:cl:refresh') end

    -- ------------------------------------------------------------------
    -- ESX
    -- ------------------------------------------------------------------
    if FW == 'esx' then
        local function fetch()
            local x = getESX()
            if x then local ok, d = pcall(x.GetPlayerData) if ok and type(d) == 'table' then cache = d end end
            return cache
        end

        RegisterNetEvent('esx:playerLoaded', function(xPlayer)
            if type(xPlayer) == 'table' then cache = xPlayer end
            loaded()
        end)
        RegisterNetEvent('esx:onPlayerLogout', unloaded)

        RegisterNetEvent('esx:setAccountMoney', function(account)
            if cache and cache.accounts and type(account) == 'table' then
                for i, acc in pairs(cache.accounts) do
                    if acc.name == account.name then cache.accounts[i] = account end
                end
            end
            refresh()
        end)

        RegisterNetEvent('esx:setJob', function(job)
            if cache then cache.job = job end
            refresh()
        end)

        -- esx_status
        AddEventHandler('esx_status:onTick', function(data)
            for i = 1, #data do status[data[i].name] = data[i].percent end
        end)

        function Editable.IsLoaded()
            local x = getESX()
            return x ~= nil and x.IsPlayerLoaded() == true
        end

        function Editable.GetPlayerData(fresh)
            local d = (fresh or not cache) and fetch() or cache
            if not d or not d.job then return nil end
            local A = Config.Accounts.esx
            local function acc(name)
                for _, a in pairs(d.accounts or {}) do if a.name == name then return a.money or 0 end end
                return nil
            end
            local j = d.job
            return {
                cash = acc(A.cash) or 0,
                bank = acc(A.bank) or 0,
                black = acc(A.black),
                job = {
                    name = j.name,
                    label = j.label or j.name,
                    grade = j.grade_label or j.grade_name or tostring(j.grade or ''),
                    onDuty = j.onDuty,
                },
            }
        end

    -- ------------------------------------------------------------------
    -- QBCore / Qbox
    -- ------------------------------------------------------------------
    elseif IS_QB then
        local function fetch()
            local ok, d
            if FW == 'qbox' then
                ok, d = pcall(function() return exports.qbx_core:GetPlayerData() end)
            else
                local q = getQB()
                if q then ok, d = pcall(q.Functions.GetPlayerData) end
            end
            if ok and type(d) == 'table' and d.citizenid then cache = d end
            return cache
        end

        local function readMeta(d)
            local m = d and d.metadata
            if not m then return end
            status.hunger = m.hunger
            status.thirst = m.thirst
            status.stress = m.stress
        end

        RegisterNetEvent('QBCore:Client:OnPlayerLoaded', function()
            readMeta(fetch())
            loaded()
        end)
        RegisterNetEvent('QBCore:Client:OnPlayerUnload', unloaded)
        RegisterNetEvent('qbx_core:client:playerLoggedOut', unloaded)

        RegisterNetEvent('QBCore:Player:SetPlayerData', function(data)
            if type(data) == 'table' then cache = data readMeta(data) end
            refresh()
        end)

        -- qb-hud compatible status events (qb-smallresources, consumables...)
        RegisterNetEvent('hud:client:UpdateNeeds', function(hunger, thirst)
            status.hunger, status.thirst = tonumber(hunger), tonumber(thirst)
        end)
        RegisterNetEvent('hud:client:UpdateStress', function(stress)
            status.stress = tonumber(stress)
        end)

        function Editable.IsLoaded()
            return LocalPlayer.state.isLoggedIn == true
        end

        function Editable.GetPlayerData(fresh)
            local d = (fresh or not cache) and fetch() or cache
            if not d or not d.job then return nil end
            if fresh then readMeta(d) end
            local A = Config.Accounts.qb
            local m = d.money or {}
            local j = d.job
            return {
                cash = m[A.cash] or 0,
                bank = m[A.bank] or 0,
                black = m[A.black],
                job = {
                    name = j.name,
                    label = j.label or j.name,
                    grade = type(j.grade) == 'table' and (j.grade.name or tostring(j.grade.level or '')) or tostring(j.grade or ''),
                    onDuty = j.onduty,
                },
            }
        end

    -- ------------------------------------------------------------------
    -- Standalone: the HUD appears when the player spawns, no money / job blocks
    -- ------------------------------------------------------------------
    else
        function Editable.IsLoaded()
            return NetworkIsPlayerActive(PlayerId())
        end

        function Editable.GetPlayerData()
            return nil
        end
    end

    -- Status value (0-100) from the framework: 'hunger', 'thirst', 'stress' ... (Config.Status -> framework)
    function Editable.GetStatus(name)
        return status[name]
    end

    -- Is the player dead / in last stand? (Config.HideWhenDead)
    function Editable.IsDead()
        local ped = PlayerPedId()
        if IsEntityDead(ped) or IsPedFatallyInjured(ped) then return true end
        if IS_QB and cache and cache.metadata then
            return cache.metadata.isdead == true or cache.metadata.inlaststand == true
        end
        return LocalPlayer.state.isDead == true or LocalPlayer.state.dead == true
    end

    -- Fuel level (0-100) of a vehicle
    local FUEL_EXPORTS = { 'LegacyFuel', 'cdn-fuel', 'ps-fuel', 'lj-fuel', 'qs-fuelstations', 'rcore_fuel' }
    function Editable.GetFuel(veh)
        local st = Entity(veh).state.fuel          -- ox_fuel / lc_fuel and most new fuel scripts
        if st then return st + 0.0 end
        for _, res in ipairs(FUEL_EXPORTS) do
            if started(res) then
                local ok, v = pcall(function() return exports[res]:GetFuel(veh) end)
                if ok and tonumber(v) then return tonumber(v) end
            end
        end
        return GetVehicleFuelLevel(veh)
    end

    -- Extra condition to hide the HUD (e.g. your own phone camera, cutscene...). true = hidden
    function Editable.IsHudBlocked()
        return false
    end

    -- Called when the seatbelt state changes (e.g. send it to your own script)
    function Editable.OnSeatbelt(state) end

    -- ==================================================================
    --  YOUR OVERRIDES (client)
    -- ==================================================================
    -- function Editable.GetFuel(veh) return exports['my_fuel']:GetFuel(veh) end
    -- function Editable.IsDead() return exports['my_ambulance']:IsDead() end

-- =====================================================================
--  SERVER
-- =====================================================================
else
    local ownedTable = false     -- false = not probed yet, nil = no table
    local OWNED_TABLES = { esx = 'owned_vehicles', qb = 'player_vehicles', qbox = 'player_vehicles' }

    local function probe()
        if ownedTable ~= false then return ownedTable end
        local name = OWNED_TABLES[FW]
        if name then
            local ok = pcall(function() MySQL.scalar.await(('SELECT 1 FROM `%s` LIMIT 1'):format(name)) end)
            ownedTable = ok and name or nil
        else
            ownedTable = nil
        end
        return ownedTable
    end

    -- Is the vehicle with this plate owned by a player? (odometer: Config.Mileage.ownedOnly)
    -- Return nil when it cannot be decided: then every vehicle is saved.
    function Editable.IsVehicleOwned(plate)
        local tbl = probe()
        if not tbl then return nil end
        return MySQL.scalar.await(('SELECT 1 FROM `%s` WHERE TRIM(`plate`) = ? LIMIT 1'):format(tbl), { plate }) ~= nil
    end

    -- ==================================================================
    --  YOUR OVERRIDES (server)
    -- ==================================================================
    -- function Editable.IsVehicleOwned(plate)
    --     return MySQL.scalar.await('SELECT 1 FROM `my_vehicles` WHERE `plate` = ?', { plate }) ~= nil
    -- end
end
