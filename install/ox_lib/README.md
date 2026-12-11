# ox_lib UI in the BS HUD design (optional)

With this small bridge every ox_lib menu (context, list menu, input dialog, alert dialog,
progress bar / circle, text UI, skill check, radial menu) and `lib.notify` is shown in the
BS HUD design. Every resource that uses ox_lib gets the new look, no other change needed.

The ox_lib logic is not modified, only the rendering is forwarded to `bs_hud`.
When `bs_hud` is stopped or `Config.OxLib.enabled = false`, ox_lib uses its own UI again.

## Install

1. Copy `bs_hud.lua` from this folder into the **root** of your ox_lib folder:
   `resources/[ox]/ox_lib/bs_hud.lua`
2. Open `ox_lib/fxmanifest.lua` and add it as the **first** client script:

```lua
client_scripts {
    'bs_hud.lua',                       -- BS HUD bridge (must be the first one)
    'imports/callback/client.lua',
    'imports/requestModel/client.lua',
    -- ... the rest stays unchanged
}
```

3. Restart the server (restarting ox_lib alone is not enough, every resource using ox_lib needs it).

> Updating ox_lib overwrites `fxmanifest.lua`: repeat step 2 after every ox_lib update.

## Settings

`config/shared.lua`:

```lua
Config.OxLib = {
    enabled = true,   -- ox_lib menus in the HUD design
    notify  = true,   -- lib.notify -> HUD notification
}
```

## Uninstall

Remove the `'bs_hud.lua',` line from `ox_lib/fxmanifest.lua` and delete the file.
