-- =====================================================================
--  BS HUD - GENERAL SETTINGS
--  This file is also sent to the clients: never put secrets here.
--  Notifications and txAdmin messages: config/notify.lua
--  Framework integration (money, job, status, fuel...): editable/custom.lua
--  Texts / language: editable/locale.lua
-- =====================================================================
Config = {}

Config.Framework = 'auto'           -- 'auto' | 'esx' | 'qb' | 'qbox' | 'standalone'  (auto = detect the running framework)
Config.Locale    = 'en'             -- 'en' | 'hu'  (see editable/locale.lua, you can add your own language there)
Config.Debug     = false            -- debug prints in the F8 console. Keep it false on a live server!

-- ---------------------------------------------------------------------
-- Server branding (header in the top right corner and the settings panel)
-- ---------------------------------------------------------------------
Config.Brand = {
    short = 'RP',                   -- 1-3 letters shown in the logo box (used when no logo image is set)
    name  = 'YOUR SERVER',
    sub   = 'ROLEPLAY',
    logo  = nil,                    -- optional image instead of the letters, e.g. 'https://i.imgur.com/xxxx.png' or 'nui://my_resource/logo.png'
}

-- ---------------------------------------------------------------------
-- Commands / keys (players can rebind the keys: Settings -> Key Bindings -> FiveM)
-- ---------------------------------------------------------------------
Config.Commands = {
    settings = 'hud',               -- settings panel
    cinema   = 'cinema',            -- cinematic mode (black bars, no HUD)
    notify   = 'nsettings',         -- notification settings (position, sound, on / off)
}
Config.Keys = {
    settings = '',                  -- e.g. 'F9' ('' = no default key)
    seatbelt = 'B',
    requestAccept  = 'Y',           -- accept a request (exports.bs_hud:Request)
    requestDecline = 'U',           -- decline a request
}

-- ---------------------------------------------------------------------
-- Money accounts
--   ESX    : account names (xPlayer accounts)
--   QBCore / Qbox : money types (PlayerData.money). Dirty money is an item on QB by default,
--                   so 'black' is only shown when a money type with that name exists.
-- ---------------------------------------------------------------------
Config.Accounts = {
    esx = { cash = 'money', bank = 'bank', black = 'black_money' },
    qb  = { cash = 'cash',  bank = 'bank', black = 'black_money' },
}

-- Currency format
Config.Currency = { symbol = '$', position = 'before', separator = ' ' }   -- position: 'before' | 'after'

-- Jobs that count as "no job" (the on duty indicator is hidden for them)
Config.UnemployedJobs = { unemployed = true }

-- ---------------------------------------------------------------------
-- Update intervals (ms). Higher = less CPU, slower updates.
-- ---------------------------------------------------------------------
Config.Tick = {
    status   = 250,
    vehicle  = 60,
    location = 500,
    voice    = 150,
}

-- Hide the HUD while the player is dead / in last stand (see Editable.IsDead in editable/custom.lua)
Config.HideWhenDead = true

-- Native GTA HUD components hidden every frame (HideHudComponentThisFrame)
-- 1 wanted stars, 2 weapon icon, 3 cash, 4 MP cash, 6 vehicle name, 7 area name, 8 vehicle class,
-- 9 street name, 13 cash change, 17 save game, 20 weapon stats
Config.HideNativeComponents = { 1, 2, 3, 4, 6, 7, 8, 9, 13, 17, 20 }

-- ---------------------------------------------------------------------
-- Minimap
--   The native minimap stays at the default GTA position / size, the HUD draws a frame on it
--   and places the status / voice / street blocks next to it.
-- ---------------------------------------------------------------------
Config.Minimap = {
    hideNativeHealthArmour = true,  -- hide the native health / armour bar under the minimap
    -- Frame fine tuning if it does not fit the map exactly on your resolution
    -- (screen ratio, e.g. 0.002 = 0.2% of the width)
    calibrate = { x = 0.0, y = 0.0, w = 0.0, h = 0.0 },
}

-- ---------------------------------------------------------------------
-- Odometer (per vehicle, by plate). The `bs_hud_mileage` table is created automatically.
-- ---------------------------------------------------------------------
Config.Mileage = {
    enabled      = true,
    ownedOnly    = true,            -- only player owned vehicles are saved (owned_vehicles / player_vehicles)
    startKm      = 0.0,             -- start value of a new owned vehicle
    npcRandom    = { min = 8000, max = 180000 }, -- random value for NPC / not owned vehicles (false = 0)
    sendInterval = 5,               -- the driver sends the driven distance every X seconds
    saveInterval = 60,              -- database save every X seconds
}

-- ---------------------------------------------------------------------
-- Seatbelt (built in, disable it if you use another seatbelt script)
-- ---------------------------------------------------------------------
Config.Seatbelt = {
    enabled    = true,
    blockExit  = true,              -- cannot leave the vehicle with the belt on
    ejectSpeed = 45.0,              -- km/h above which the player can fly out without a belt on a crash
    ejectDelta = 0.30,              -- speed drop ratio that counts as a crash (0.30 = 30%)
    -- vehicle classes without a belt (8 motorcycle, 13 bicycle, 14 boat, 15 heli, 16 plane, 21 train)
    classes    = { [8] = false, [13] = false, [14] = false, [15] = false, [16] = false, [21] = false },
}

-- ---------------------------------------------------------------------
-- ox_lib UI (context, menu, input, alert, progress, textUI, skillcheck, radial) in the HUD design.
-- Needs the small bridge file in ox_lib, see install/ox_lib/README.md.
-- Without the bridge ox_lib keeps its own UI, nothing breaks.
-- ---------------------------------------------------------------------
Config.OxLib = {
    enabled = true,                 -- use the HUD design for ox_lib menus
    notify  = true,                 -- lib.notify -> HUD notification
}

-- ---------------------------------------------------------------------
-- Default player settings (every player can change them with /hud, they are saved per player)
-- ---------------------------------------------------------------------
Config.Defaults = {
    show = {
        brand      = true,
        money      = true,
        bank       = true,
        black      = false,
        job        = true,
        serverInfo = true,
        clock      = true,
        status     = true,
        voice      = true,
        street     = true,
        vehicle    = true,
    },
    accent          = 'white',      -- white | emerald | sky | violet | amber | rose
    statusStyle     = 'rings',      -- rings | bars | minimal
    opacity         = 1.0,
    autoHideStatus  = false,        -- hide full hunger / thirst / stamina
    autoHideThreshold = 90,
    minimap = {
        onFoot = false,             -- show the minimap on foot too
        shape  = 'square',          -- square | circle
        frame  = true,
    },
    speedUnit   = 'kmh',            -- kmh | mph
    speedoStyle = 'advanced',       -- advanced (arc) | basic (number + bar)
    clock24     = true,
    notify = {
        position = 'top-left',      -- top-left | top-center | top-right | bottom-left | bottom-center | bottom-right
        sound    = true,
        enabled  = true,
    },
}

-- ---------------------------------------------------------------------
-- Default HUD layout (players move / resize the elements in /hud -> Layout -> Edit layout)
--   ids  : brand, money, job, location, status, voice, vehicle, minimap, notify, request
--   x, y : offset from the default position in screen ratio (0.05 = 5% of the screen)
--   scale: size multiplier (0.5 - 2.0)
--   Tip: arrange it in game, then copy the values from the F8 console ("Copy layout" button).
-- ---------------------------------------------------------------------
Config.DefaultLayout = {
    -- vehicle = { x = 0.0, y = 0.0, scale = 0.9 },
    -- minimap = { x = 0.0, y = -0.02, scale = 1.1 },
}

-- ---------------------------------------------------------------------
-- Statuses (order = display order)
--   id            : unique id. Built in: health, armor, stamina, oxygen
--   framework     : value from the framework (esx_status / QB metadata), see Editable.GetStatus
--   export        : { resource, function } value (0-100) from another resource's client export
--   hideWhenFull  : only visible when it is not full
--   hideWhenZero  : only visible when it is above 0
--   color         : white | emerald | sky | violet | amber | rose
--   icon          : heart | shield | food | drop | run | wind | battery | brain | star | activity
--   The label comes from editable/locale.lua ('status.<id>'), or set `label = '...'` here.
--   Any resource can also push a value: exports.bs_hud:SetStatus('stress', 40)
-- ---------------------------------------------------------------------
Config.Status = {
    { id = 'hunger',  color = 'amber',   icon = 'food',   framework = 'hunger' },
    { id = 'thirst',  color = 'sky',     icon = 'drop',   framework = 'thirst' },
    { id = 'health',  color = 'rose',    icon = 'heart' },
    { id = 'armor',   color = 'violet',  icon = 'shield' },
    { id = 'stress',  color = 'rose',    icon = 'brain',  framework = 'stress', hideWhenZero = true },
    { id = 'stamina', color = 'emerald', icon = 'run',    hideWhenFull = true },
    { id = 'oxygen',  color = 'sky',     icon = 'wind',   hideWhenFull = true },
    -- example: value from another resource's export
    -- { id = 'energy', color = 'white', icon = 'battery', export = { 'my_gym', 'GetEnergyPercent' } },
}
