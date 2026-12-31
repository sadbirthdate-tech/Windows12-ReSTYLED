# Windows 12 concept: summary of changes

Project: `win12-context-menus.zip`. Open `os/instant.html` (default) or `os/index.html` (with the incomplete installer).

## Look
- White border lines removed; window borders use the accent color.
- Scrollbars styled with the accent color.
- US spelling throughout.
- Dark theme rebuilt around one set of surfaces.

## Title bars
- Window controls are full height, edge to edge, with a rounded top-right corner and no resting background.
- Window controls and navigation icons are white; text labels are near-black in light theme and white in dark theme; no shadows.
- Explorer and Edge tabs are separate rounded chips.
- Settings and Task Manager pills show a name only for the selected or hovered tab.

## Taskbar
- 54px tall, wider gaps between apps, tight status group by the clock.
- No button backgrounds; icons animate on hover, press and click.
- The search button turns into the search field.

## Behavior
- Most other text buttons are icons; menus have icons and labels.
- Right-click menus on desktop icons.
- Windows fade on open and close; minimize flies to the taskbar.
- Startup sound plays when the desktop appears.
- Desktops show Ethernet and Dark mode instead of Wi-Fi, Bluetooth and Airplane mode. Force with `?device=desktop` or `?device=laptop`.
- Edge searches open inside the app, with results from **Wikipedia, not Bing**.
- Right panel layout fixed, both expanded and collapsed.

## Disks and This PC
- This PC (desktop icon and Explorer sidebar) shows folders and drives with capacity bars.
- Two simulated disks: a 512 GB NVMe (System, C:, Recovery) and a 1 TB SATA (D:, 400 GB unallocated).
- Disk Management (Start, search, or right-click in This PC): new volume, rename, extend, shrink, format, delete.
- Windows system items on C: are protected. Terminal switches drives with `d:`.
- Start menu search stays in place while the list scrolls.
- Not done: installer partition choices don't carry into Windows; copying doesn't check free space.

## Not verified
- Full installer run and laptop mode.
- Startup sound and how the animations feel.
- Live Wikipedia search (tested with stand-in results).
- Dark theme after the latest round of changes.
- Battery detection may read a full, plugged-in laptop as a desktop.
