-- =====================================================================
--  BS HUD - NOTIFICATIONS
--
--  Client : exports.bs_hud:Notify('Text', 'success', 5000, 'Header')
--  Server : exports.bs_hud:Notify(source, 'Text', 'error', 5000, 'Header')     (source -1 = everyone)
--           TriggerClientEvent('bs_hud:notify', source, 'Text', 'bank', 5000)
--  CodeM mNotification compatible:
--           TriggerEvent('codem-notification:Create', 'Text', 'info', 'Header', 5000)
--
--  Color codes in the text: ~r~ ~g~ ~b~ ~y~ ~o~ ~p~ ~c~ ~w~ ~s~ (reset), ~h~ (bold), ~n~ / ~br~ (new line)
-- =====================================================================

Config.Notify = {
    defaultTime = 5000,
    maxVisible  = 6,
    sound       = { name = 'Text_Arrive_Tone', set = 'Phone_SoundSet_Default' },   -- false = no sound

    -- type = { color, default header, icon }
    -- icons: server, megaphone, info, check, x, alert, save, activity, at, phone, message, bank,
    --        shield, medic, flame, wrench, car, flag, bell, star, wallet, briefcase
    -- The header can be a locale key (editable/locale.lua) or plain text.
    types = {
        server       = { color = '#ffffff', header = 'notify.server',       icon = 'server' },
        announcement = { color = '#f59e0b', header = 'notify.announcement', icon = 'megaphone' },
        info         = { color = '#38bdf8', header = 'notify.info',         icon = 'info' },
        success      = { color = '#34d399', header = 'notify.success',      icon = 'check' },
        error        = { color = '#fb7185', header = 'notify.error',        icon = 'x' },
        warning      = { color = '#fbbf24', header = 'notify.warning',      icon = 'alert' },
        saved        = { color = '#a78bfa', header = 'notify.saved',        icon = 'save' },
        status       = { color = '#f472b6', header = 'notify.status',       icon = 'activity' },
        twitter      = { color = '#5db4f2', header = 'notify.twitter',      icon = 'at' },
        phone        = { color = '#4ade80', header = 'notify.phone',        icon = 'phone' },
        sms          = { color = '#facc15', header = 'notify.sms',          icon = 'message' },
        bank         = { color = '#22c55e', header = 'notify.bank',         icon = 'bank' },
        police       = { color = '#3b82f6', header = 'notify.police',       icon = 'shield' },
        ems          = { color = '#f43f5e', header = 'notify.ems',          icon = 'medic' },
        fire         = { color = '#f97316', header = 'notify.fire',         icon = 'flame' },
        mechanic     = { color = '#eab308', header = 'notify.mechanic',     icon = 'wrench' },
        taxi         = { color = '#fde047', header = 'notify.taxi',         icon = 'car' },
        gang         = { color = '#a855f7', header = 'notify.gang',         icon = 'flag' },
    },

    -- aliases: other scripts' type names -> type above
    aliases = {
        inform = 'info', primary = 'info', ['error'] = 'error', warn = 'warning',
        lspd = 'police', sheriff = 'police', statepolice = 'police', ranger = 'police',
        ambulance = 'ems', lsfd = 'fire', lscustom = 'mechanic', bennys = 'mechanic',
    },
}

-- ---------------------------------------------------------------------
-- txAdmin -> HUD notification
--   txAdmin scheduled restart warnings and announcements are shown to every player
--   as a HUD notification.
-- ---------------------------------------------------------------------
Config.TxAdmin = {
    restart          = true,        -- scheduled restart warnings
    announcement     = true,        -- txAdmin announcements (web panel -> Announcement)
    type             = 'server',    -- Config.Notify.types key
    restartTimes     = { 3600, 1800, 900, 600, 300, 240, 180, 120, 60 },   -- seconds before the restart
    restartTime      = 12000,       -- display time (ms)
    announcementTime = 15000,       -- display time (ms)
    showAuthor       = true,        -- admin name in the announcement header
}
