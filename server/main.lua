-- =====================================================================
--  BS HUD - server: online player count for the HUD header
-- =====================================================================

local function update()
    GlobalState.bs_hud_players = #GetPlayers()
end

AddEventHandler('playerJoining', function() update() end)
AddEventHandler('playerDropped', function() SetTimeout(500, update) end)

CreateThread(function()
    GlobalState.bs_hud_maxPlayers = GetConvarInt('sv_maxclients', 48)
    while true do
        update()
        Wait(30000)
    end
end)

CreateThread(function()
    local name = GetCurrentResourceName()
    if name ~= 'bs_hud' then
        print(('^3[bs_hud] The resource is named "%s". Exports and the ox_lib bridge expect "bs_hud", please rename the folder.^0'):format(name))
    end
    print(('^2[bs_hud]^7 started - framework: ^5%s^7, locale: ^5%s^7'):format(Editable.Framework, Config.Locale))
end)
