# Windows12-ReSTYLED: feature inventory

Source: module header comments, `SUMMARY.md`, and code searches. "Unverified" means I found code for it but did not run it. Check this file before proposing new features.

## Shell and taskbar
- Taskbar: Start, search field (button expands), Assistant button, Task view, running-app indicator pill (`.run`, longer when `.front`), 54px tall, hover/press icon animations (`shell/polish.js`, `css/polish.css`)
- Pinning and unpinning apps (`shell/pins.js`, default pins: explorer, browser, settings)
- Drag to reorder taskbar icons, neighbours slide aside, order saved in `D.order` (`shell/place.js`); Start and Task view are fixed
- Right-click close on both the taskbar icon and the title bar (`shell/menus.js`, `shell/interactions.js`)
- Hover previews / thumbnails (`shell/interactions.js`, `shell/real.js`)
- Minimize flies to the taskbar; windows fade on open and close (`shell/polish.js`)
- Tray flyouts, sliders (volume, brightness), clock, show-desktop peek button (`shell/interactions.js`, `shell/sliders.js`)
- Notification island that drops from the top, plus a notification center (`shell/island.js`)
- Task view and virtual desktops (`shell/desks.js`)
- Start menu and Start search; power menu (`shell/interactions.js`, `shell/search.js`, `core/power.js`)
- Resizable left/top/right panels (`shell/panels.js`)

## Windows
- Snap assistant, snap layouts strip, fill-the-other-half (`shell/interactions.js`, `shell/feel.js`)
- Alt+Shift+Arrow shortcuts to snap/maximize/minimize (`shell/interactions.js`); Escape closes snap/preview
- Shared-edge resize of tiled windows: seams and junctions (`shell/split.js`)
- Placement survives desktop resizes (`shell/place.js`)
- Tabs in windows: reorder, move between windows of the same app, tear off into a new window (`shell/place.js`)
- Multiple instances of one app (`clone` in `shell/place.js`)

## Desktop and files
- Desktop icons with box selection, drag and drop, right-click menus (`shell/desktop.js`, `shell/menus.js`, `shell/real.js`)
- Virtual file system with Explorer, This PC, protected system items (`apps/explorer.js`)
- File transfers with conflicts and progress dialogs, thumbnails (`shell/real.js`)
- Two simulated disks with Disk Management: new volume, rename, extend, shrink, format, delete (`apps/disks.js`)
- Delete key removes multiple selected files (`shell/interactions.js`)

## Apps
Explorer, Browser (Edge-style, Wikipedia results), Settings, Notepad, Terminal (`d:` drive switching), Task Manager, Photos, Calculator, Disk Management. News/widgets page (`apps/extras.js`).

## System feel
- Boot / installer / setup with password hashing (`boot/setup.js`); startup and shutdown sounds (`core/power.js`, `assets/sounds`)
- Settings prefs: animations, glass, shadows, left-aligned taskbar, scale; light and dark theme (`apps/system.js`)
- Simulated hiccups, offline state, focus handling (`shell/real.js`)
- Device-aware tray (`?device=desktop|laptop`)
- State saved to localStorage key `win12concept` (`core/state.js`)

## Added in `js/shell/more.js` + `css/more.css` (untested in a browser)
- Session restore: open windows, positions, maximized/minimized state saved to `D.winLayout` (the restart/hibernate snapshot in `D.session` from `shell/desks.js` is separate) and reopened once the desktop appears (turn off with `D.prefs.restore=false`); clones (`app#2`) and tab contents are not restored
- Win+Arrow (same as Alt+Shift+Arrow) and Win+D (show desktop); the browser or OS may swallow the Win key
- Taskbar progress: green bar on the Explorer icon during file transfers
- Taskbar badge (unread count) and orange flash on the Explorer icon for File Explorer notifications, cleared when focused
- Notification chime (two notes), only with prefs.sounds on, volume above 0, and not in Do not disturb
- Notepad jump list: right-click shows documents opened this session (not saved across reloads)

## Also found
- Clock calendar and notification panel: the clock opens the right panel (`shell/panels.js` contains a calendar)
- Existing tones in `shell/real.js` and `beep` in `shell/panels.js`

## Still not present
- Jump lists with recent files for apps other than Notepad
- Error sound
- Badges or progress for apps other than Explorer

## Known housekeeping
- `index.html` loads `js/shell/{disks,extras,panels,polish}.js`. The copies in `js/apps/` (disks, extras, panels, polish) are not loaded, so edit the `shell/` ones. `apps/disks.js` is byte-identical to `shell/disks.js`.

## Added in `js/shell/dialogs.js` (untested in a browser)
- `OS.dialog(opts)`: real modal and modeless dialogs (fields, checkboxes, several buttons, Esc/Enter/Tab handling); `OS.alertBox(title,text)`
- All old `ask([...])` one-button menus now open real confirmations (`OS.confirm`); unsaved Notepad text gets Save / Don't save / Cancel
- Notepad: Find…, Replace… (Ctrl+F / Ctrl+H, match case, replace all), Print…
- Calculator: Scientific mode (√, x², 1/x, ±, %, sin, cos, tan in degrees, log, ln, π, e, n!) and a history list; Programmer mode is not built
- Photos: Rotate and Slideshow (3 s) buttons

## Corrections to my earlier backlog
Already existed: Notepad menu bar (File/Edit/View, zoom, word wrap, status bar, Save as, Open), Explorer Properties / Duplicate / Open with Notepad / Copy path, Task Manager End task and Run new task, Photos zoom and Set as wallpaper, Browser favorites (`D.favs`).

## Added in the third batch (untested in a browser)
- Explorer: real Properties dialog (type, location, size, contents, modified, attributes); Open with… (Notepad / Photos); Create shortcut (.lnk, follows its target); Compress to ZIP file and Extract all; Share (copy link)
- Errors as dialogs: "Access denied" for protected items; "Not enough space on X:" when a copy or cross-volume move exceeds the free space of the target volume
- Browser: History menu (last 10 pages, Clear history; kept in `D.hist`) and Find in page (Ctrl+F, highlights, Next/Previous)
- Photos: Delete (moves the picture to the Recycle Bin after a confirmation)
- Calculator: Programmer mode (AND, OR, XOR, NOT, <<, >>, live HEX/DEC/OCT/BIN readout, 32-bit); no hex digit keys

## Added in the fourth batch (smoke-tested in jsdom: loads, opens apps, renders the dialogs and the Performance tab without errors; visuals not checked)
- Task Manager Performance: compact left rail, bounded graph, live numbers plus spec panel; new GPU tile; fake hardware in `OS.hw` (Intel Core i7-13700H, 32 GB (laptop) or 64 GB (desktop) DDR5 Samsung, Samsung SSD 980 PRO 512GB NVMe, NVIDIA GeForce RTX 4060 Laptop GPU, Intel Wi-Fi 6E AX211 / Realtek 2.5GbE); caches, cores, slots, drivers, IP addresses, temperature Laptop mode shows mobile parts (i7-13700H, RTX 4060 Laptop, SODIMM); desktop mode shows i7-13700K, RTX 4060, DIMM.
- Tabbed Properties for files and folders (General, Security, Details, Previous Versions); Read-only attribute works (blocks delete, move and Notepad save)
- Drive Properties (right-click a drive): capacity donut, Tools (check, optimize, backup messages), Hardware
- Delete permanently dialog shows the item name, type, size and modified date
- `OS.tabsDialog`, `OS.propsDialog`, `OS.driveDialog`, `OS.hw`, `OS.fmtBytes`, `OS.rows` helpers in `shell/dialogs.js`
- Session restore uses `D.winLayout`; the older restart/hibernate snapshot in `D.session` (`shell/desks.js`) is separate

- Sign-in transition: the desktop eases in after the login screen (wallpaper settles, shell fades, taskbar rises, icons pop in turn); skipped with reduced motion (`more.js` + `more.css`, class `.signin` on the body for 1.6 s)

## Still missing
- Browser downloads (nothing in the simulation downloads files)
- Hex digit keys (A–F) in the Calculator, and bit toggling
- Explorer: Open with other installed apps (only Notepad and Photos exist), real ZIP contents browsing
- "File in use" is still a notification, not a dialog
- Unfinished or unpolished parts need a run-through in a browser

## Added in the fifth batch (run in headless Chrome, laptop mode)
- Welcome spinner between login and desktop; PIN sign-in (set in Settings → Accounts) and Sign-in options
- Update and restart, "Working on updates" screens, update history in Settings → Update
- Blue screen from ending a critical process in Task Manager (scannable QR code)
- Not responding dialog (test: Alt+Shift+H), Settings → System → About with Copy
- Snip (Win/Alt+Shift+S: real tab capture, copied and saved to Pictures), clipboard (Win/Alt+V), emoji (Win/Alt+.), Sticky Keys prompt (tap a modifier to latch it)
- Start panel All apps; battery flyout status and Battery saver
- Assistant: real replies from Groq (gpt-oss-20b) with your own key, 3 messages a day, each up to 500 characters; offline demo without a key

## Sixth batch
- State in IndexedDB (old localStorage data moves over), Full screen with Keyboard Lock, Alt+Tab / Alt+` switcher
- `server.js` with start scripts; optional Groq proxy through `.env`
