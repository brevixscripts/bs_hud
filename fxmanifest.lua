fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'bs_hud'
author 'Brevix Scripts'
description 'BS HUD - modern HUD with statuses, speedometer, odometer, notifications, requests and ox_lib UI. ESX / QBCore / Qbox / standalone.'
version '1.0.0'

shared_scripts {
    'config/shared.lua',
    'config/notify.lua',
    'editable/locale.lua',
    'editable/custom.lua',
}

client_scripts {
    'client/main.lua',
    'client/minimap.lua',
    'client/vehicle.lua',
    'client/settings.lua',
    'client/notify.lua',
    'client/request.lua',
    'client/ox.lua',
}

server_scripts {
    '@oxmysql/lib/MySQL.lua',
    'server/main.lua',
    'server/mileage.lua',
    'server/notify.lua',
}

ui_page 'html/index.html'

files {
    'html/index.html',
    'html/style.css',
    'html/app.js',
    'html/ox.css',
    'html/ox.js',
}

dependencies {
    'oxmysql',
}

-- Optional: es_extended / qb-core / qbx_core, ox_lib (+ install/ox_lib bridge), pma-voice, esx_status
