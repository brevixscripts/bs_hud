# BS HUD

![BS HUD](preview.png)

**Author:** Brevix Scripts
**Version:** 1.0.0
**Discord:** [discord.gg/vKarEkmfXD](https://discord.gg/vKarEkmfXD)

Modern, lightweight HUD for FiveM with a dark glass design. Statuses, money, job, voice, street, a digital speedometer with a per vehicle odometer, notifications, accept / decline requests and (optionally) every ox_lib menu in the same design. Every player can customize it in game. Works with ESX, QBCore, Qbox and standalone.

## Features

- **Header** – Server logo (letters or image), name, player ID, online players, real time clock.
- **Money** – Cash, bank and dirty money (only when > 0), animated +/- change indicator.
- **Job** – Job name, grade and on duty indicator.
- **Minimap** – Native radar with a decorative frame, square or round, in vehicles only or on foot too.
- **Street** – Compass direction, street, crossing and zone.
- **Statuses** – Food, drink, health, armor, stress, stamina and oxygen. 3 styles: rings, bars, minimal. Any custom status through config or export.
- **Voice** – pma-voice range, talking indicator, radio channel.
- **Speedometer** – Arc or simple style: speed, rpm, gear, fuel, engine health, seatbelt, engine / lights / lock / cruise / ABS / handbrake indicators, nitro, altitude (aircraft).
- **Odometer** – Per vehicle (by plate), saved in the database, visible to every passenger, exploit protected.
- **Seatbelt** – Built in (block exit, ejection on crash), can be disabled for your own script.
- **Notifications** – 18 types with color codes, 6 positions, stacking duplicates. CodeM mNotification compatible. ESX / QBCore notifications can be redirected.
- **Requests** – Accept / decline popup (rebindable keys) for any script: `exports.bs_hud:Request(...)`.
- **txAdmin** – Scheduled restart warnings and announcements as HUD notifications.
- **ox_lib UI** – Context, menu, input, alert, progress, text UI, skill check, radial menu and `lib.notify` in the HUD design (optional bridge).
- **Cinematic mode** – Black bars, no HUD and radar.
- **Layout editor** – `/hud` → Layout: every element (header, money, job, statuses, voice, street, speedometer, minimap, notifications, requests) can be dragged and resized with the mouse, saved per player. Server default layout in the config.
- **Player settings** – `/hud`: elements on / off, accent color, status style, opacity, auto hide, 12 / 24 h clock, minimap, speed unit, speedometer style, notifications. Saved per player.
- **Multi language** – English and Hungarian included, add your own in `editable/locale.lua`.
- **Automatic framework detection** – ESX, QBCore, Qbox and standalone through one `Editable` layer. Every integration can be overridden in `editable/custom.lua`.
- **Automatic database** – The odometer table is created on startup. No `.sql` import.
- **Optimized** – Only changed data is sent to the UI, no CSS filters on the gauges.

## Requirements

| Resource | Needed |
|---|---|
| `oxmysql` | Yes |
| ESX, QBCore or Qbox | Optional (without a framework the money and job blocks are hidden) |
| `ox_lib` | Optional (only for the ox_lib UI bridge) |
| `pma-voice` | Optional (voice range / radio). Any Mumble voice shows the talking indicator |
| `esx_status` | Optional on ESX (food / drink) |

## Installation

1. Place the `bs_hud` folder into your resources directory. **Do not rename it** (exports and the ox_lib bridge use the name `bs_hud`).
2. Stop your old HUD (e.g. `esx_hud`, `qb-hud`, `ps-hud`), otherwise you get two HUDs.
3. Add it to `server.cfg` after your framework:

```cfg
ensure oxmysql
ensure es_extended   # or qb-core / qbx_core
ensure bs_hud
```

4. Set your server name / logo in `config/shared.lua` → `Config.Brand` and the language in `Config.Locale`.
5. Optional: install the ox_lib bridge, see [`install/ox_lib/README.md`](install/ox_lib/README.md).

> ESX: set `Config.Display = false` in `esx_status` so its own bars are hidden.

## Configuration

| File | Content |
|---|---|
| `config/shared.lua` | Framework, language, branding, commands / keys, accounts, intervals, minimap, odometer, seatbelt, ox_lib, default player settings, statuses |
| `config/notify.lua` | Notification types, colors, icons, aliases, txAdmin messages |
| `editable/custom.lua` | Framework integration (player data, statuses, fuel, death check, owned vehicles). Override anything here |
| `editable/locale.lua` | Every text (game and UI) |

The most used options:

| Option | Default | Description |
|---|---|---|
| `Config.Framework` | `'auto'` | `'auto'`, `'esx'`, `'qb'`, `'qbox'`, `'standalone'` |
| `Config.Locale` | `'en'` | `'en'`, `'hu'` or your own |
| `Config.Brand` | `RP / YOUR SERVER` | Logo letters or image, server name, subtitle |
| `Config.Commands` | `hud`, `cinema`, `nsettings` | Command names |
| `Config.Keys` | seatbelt `B`, request `Y` / `U` | Default keys (players can rebind them) |
| `Config.HideWhenDead` | `true` | Hide the HUD while dead / in last stand |
| `Config.Mileage.ownedOnly` | `true` | Only player owned vehicles are saved |
| `Config.Seatbelt.enabled` | `true` | Built in seatbelt |
| `Config.OxLib.enabled` | `true` | ox_lib menus in the HUD design (needs the bridge) |
| `Config.Defaults` | – | Default player settings |
| `Config.DefaultLayout` | `{}` | Default HUD layout for new players (see [Layout editor](#layout-editor)) |

## Framework Support

| Framework | Money | Job | Statuses | Owned vehicles |
|---|---|---|---|---|
| ESX | accounts (`money`, `bank`, `black_money`) | label, grade label, `onDuty` | `esx_status` (hunger, thirst) | `owned_vehicles` |
| QBCore | `cash`, `bank` | label, grade name, `onduty` | metadata hunger, thirst, stress + `hud:client:UpdateNeeds` / `UpdateStress` | `player_vehicles` |
| Qbox | `cash`, `bank` | label, grade name, `onduty` | metadata hunger, thirst, stress | `player_vehicles` |
| Standalone | – | – | built in (health, armor, stamina, oxygen) | every vehicle is saved |

Fuel is read automatically from `Entity(veh).state.fuel` (ox_fuel, lc_fuel...), LegacyFuel, cdn-fuel, ps-fuel, lj-fuel, qs-fuelstations, rcore_fuel, otherwise the native level. Your own fuel script: override `Editable.GetFuel` in `editable/custom.lua`.

### Own framework

Fill in `Editable.IsLoaded` and `Editable.GetPlayerData` in `editable/custom.lua` and trigger these client events:

```lua
TriggerEvent('bs_hud:cl:loaded')     -- character loaded (HUD appears)
TriggerEvent('bs_hud:cl:unloaded')   -- character logout (HUD disappears)
TriggerEvent('bs_hud:cl:refresh')    -- money / job changed
```

## Commands / keys

| Command | Default key | Description |
|---|---|---|
| `/hud` | – | Settings panel + layout editor |
| `/cinema` | – | Cinematic mode |
| `/nsettings` | – | Notification settings |
| `+bs_hud_seatbelt` | B | Seatbelt |
| `+bs_hud_req_accept` / `+bs_hud_req_decline` | Y / U | Accept / decline a request |

Players can rebind the keys in *Settings → Key Bindings → FiveM*.

## Layout editor

`/hud` → **Layout** → **Edit layout**. The settings panel closes, every element gets a dashed outline and its name.

| Action | Control |
|---|---|
| Move | Drag with the left mouse button |
| Resize (50% - 200%) | Mouse wheel (Shift = fine steps) |
| Fine move (element under the mouse) | Arrow keys (Shift = 10px) |
| Reset one element | Right click |
| Save / cancel | Toolbar buttons, ESC = cancel |

- The layout is saved per player. **Reset layout** on the Layout tab restores the default.
- Status, voice and street follow the minimap when it is moved.
- **Server default:** arrange the HUD in game, press **Copy layout** (copied to the clipboard and printed in the F8 console) and paste it into `config/shared.lua`:

```lua
Config.DefaultLayout = {
    vehicle = { x = 0.0, y = 0.0, scale = 0.9 },
    minimap = { x = 0.01, y = -0.02, scale = 1.1 },
}
```

Players who never edited their layout get this one. Ids: `brand, money, job, location, status, voice, vehicle, minimap, notify, request`. `x` / `y` are offsets in screen ratio (0.05 = 5% of the screen), `scale` is 0.5 - 2.0.

## Notifications

Types: `server, announcement, info, success, error, warning, saved, status, twitter, phone, sms, bank, police, ems, fire, mechanic, taxi, gang` (`config/notify.lua`). Other scripts' type names (`inform`, `primary`, `lspd`, `ambulance`...) are mapped with `Config.Notify.aliases`.

Color codes: `~r~ ~g~ ~b~ ~y~ ~o~ ~p~ ~c~ ~w~`, `~s~` reset, `~h~` bold, `~n~` new line.

```lua
-- client
exports.bs_hud:Notify('Text with ~g~green~s~ part', 'success', 5000, 'Header')
TriggerEvent('codem-notification:Create', 'Text', 'info', 'Header', 5000)   -- CodeM compatible

-- server
exports.bs_hud:Notify(source, 'Text', 'bank', 5000)           -- source -1 = everyone
TriggerClientEvent('bs_hud:notify', source, 'Text', 'error')
```

### Replace ESX / QBCore notifications (optional)

**ESX** – `es_extended/client/functions.lua`, replace the body of `ESX.ShowNotification`:

```lua
function ESX.ShowNotification(message, notifyType, length, title)
    return exports.bs_hud:EsxNotify(notifyType, length, message, title)
end
```

**QBCore** – `qb-core/client/functions.lua`, replace the body of `QBCore.Functions.Notify`:

```lua
function QBCore.Functions.Notify(text, texttype, length, icon)
    exports.bs_hud:QBNotify(text, texttype, length)
end
```

**Qbox** – `qbx_core` already uses `lib.notify`, install the [ox_lib bridge](install/ox_lib/README.md).

## Requests

```lua
local id = exports.bs_hud:Request({
    header = 'OUTFIT SHARE',
    title = 'Summer outfit',
    text = 'John Doe sent you an outfit.',
    icon = 'shirt',            -- Font Awesome icon name
    timeout = 20,              -- seconds
}, function(result)
    -- 'accept' | 'decline' | 'timeout' | 'cancel'
end)

exports.bs_hud:AnswerRequest(id, true)
exports.bs_hud:CancelRequest(id)
exports.bs_hud:HasRequest()
exports.bs_hud:GetRequestKeys()     -- { accept = 'Y', decline = 'U' }
```

## Exports / events

### Client

```lua
-- hide / show the HUD (e.g. camera, cutscene). Handled per reason.
exports.bs_hud:SetVisible(false, 'cutscene')
exports.bs_hud:SetVisible(true, 'cutscene')
exports.bs_hud:IsVisible()

-- custom status value (0-100), needs an entry in Config.Status. nil = back to the default value
exports.bs_hud:SetStatus('stress', 45)

-- seatbelt (own seatbelt script: Config.Seatbelt.enabled = false)
exports.bs_hud:SetSeatbelt(true)            -- or TriggerEvent('bs_hud:seatbelt', true)
exports.bs_hud:IsSeatbeltOn()

-- indicators
exports.bs_hud:SetCruise(true)              -- or TriggerEvent('bs_hud:cruise', true)
exports.bs_hud:SetNitro(75)

exports.bs_hud:OpenSettings()
exports.bs_hud:GetSettings()
```

Client events: `bs_hud:loaded`, `bs_hud:seatbeltChanged (state)`, `bs_hud:visibilityChanged (state)`.
Server → client: `TriggerClientEvent('bs_hud:setVisible', source, false, 'reason')`.

Compatible events: `seatbelt:client:ToggleSeatbelt` (qb-smallresources), `sendNosVehicle` (nitro), `codem-notification:Create`.

### Server

```lua
exports.bs_hud:Notify(source, text, type, time, header)
exports.bs_hud:GetMileage(plate)        -- km
exports.bs_hud:SetMileage(plate, km)
```

## Odometer

- The `bs_hud_mileage` table is created automatically.
- By default only player owned vehicles are saved (`owned_vehicles` / `player_vehicles`). NPC vehicles get a random value which is not saved (`Config.Mileage`).
- The driver's client measures the distance, the server limits it to a realistic speed, so it cannot be pumped up.
- Own vehicle table: override `Editable.IsVehicleOwned` in `editable/custom.lua`.

## Troubleshooting

| Problem | Solution |
|---|---|
| Two HUDs on screen | Stop your old HUD (`esx_hud`, `qb-hud`...) |
| Minimap frame is a few pixels off (e.g. 21:9) | `Config.Minimap.calibrate` (screen ratio, e.g. `x = 0.002`) |
| Food / drink not shown on ESX | `esx_status` must be running |
| ox_lib menus still look like ox_lib | Install the bridge: `install/ox_lib/README.md`, then restart the server |
| HUD does not appear | Check the F8 console, set `Config.Debug = true` |

## License

See [LICENSE](LICENSE). Copyright (c) 2026 Brevix Scripts. All rights reserved.
