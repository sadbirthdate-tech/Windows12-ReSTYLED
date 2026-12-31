# Windows12-ReSTYLED

A frontend manual, full reimplementation of the famous, conceptual Windows 12 OS.

**Note:** this is still a prototype. Many interactions are either simulated or incomplete, so do NOT expect a professional experience out of it! :)

## Running it

**The easy way:** install Node.js 18 or newer (once), then double-click `start.bat` (Windows) or `start.command` (macOS), or run `./start.sh` (Linux). Your browser opens at http://localhost:8712. There is nothing else to install.

**Note:** `index.html` runs the installer before you try the OS out. (Not Recommended) Or, open `instant.html` (http://localhost:8712/instant.html) to immediately boot the OS after the PC boots up!

For a better experience, use Chrome or Edge, then right-click the desktop and choose **Full screen**. The Win key and Alt+Tab will work inside the OS, and holding Esc leaves it. F11 still works too.

## Features

- **Boot to desktop:** installer and setup, startup and shutdown sounds, lock screen, password or PIN sign-in, and a welcome screen.
- **Windows:** dragging, resizing, snapping and snap layouts, tabs you can tear off, task view, virtual desktops and an Alt+Tab switcher.
- **Apps:** File Explorer, an Edge-style browser (results come from Wikipedia), Settings, Notepad, Terminal, Task Manager, Photos, Calculator and Disk Management.
- **System moments:** Update and restart, update history, "Not responding" windows, and a blue screen if you end a critical process. Go on, try it in Task Manager.
- **Tools:** screenshots (Alt+Shift+S), clipboard history (Alt+V), emoji (Alt+.), Sticky Keys (press Shift five times) and right-click menus that follow what you clicked.
- **Assistant:** demo replies by default, real ones through Groq if you add your own key.

## Real assistant replies (optional)

Copy `.env.example` to `.env`, add your free key from https://console.groq.com, and start it again with the start script. The key stays on your computer. The chat is limited to three messages a day to keep usage predictable. Do NOT share your `.env` file!

## Key Insights

1. The operating system has a few solid architectural decisions that have been built into it to feel like a truly new experience of Windows, not just another Windows version that has been restyled or refurbished.
2. DWM functionality feels built so far, but not in full. Snap assist and snap layouts are in, and you can use interactions such as dragging, resizing, maximizing, minimizing, restoring, and dragging to window edges (Aero-snap). New in Windows*: Dragging the window towards the taskbar triggers a bottom-half Aero-snap. A plan to make a shortcut (such as holding both LMB and RMB while dragging towards the top edge triggering a top-half-only Aero-snap) is in mind and will be implemented soon.
3. Layout still has bugs, and final optimization of interactions still requires a while.
4. Desktop is treated as a panel you can split, but that's limited by now, and only happens when opening the start menu, notifications, and controls right-side panel. They can be resized.
5. Both startup and shutdown sounds have been created using Suno V6-mini and V6 for honesty. They might not sound the best, but I tried! Soon, there'll be more. I promise!
6. There's a lot to tell. I'd prefer letting you explore yourself how much I've built different into it. So... Enjoy!

## Good to know

- Your files and settings are saved in your browser, on your device. Clearing the browser data erases them.
- The browser's search and the assistant (with a key) need the internet.
- Your real system or browser may keep some shortcuts for itself.

## Feedback

You can contact me here if you think you have optimization feedback. I respect your opinions a lot. Spam messages or negative ones with offensive ones will be blocked and reported! :(

ahmedabdulhaffez27@gmail.com

## Rights

This code repo has been uploaded for both safety and testing purposes. Do NOT consider reusing this code under your respected rights or name(s) without returning to the creator. Otherwise, the creator (Ahmed Abdul-Haffez) has the full rights to legally sue you! :)(:

All Intellectual Property (IP) and conceptual implementation rights are preserved 2026-2027.
"Microsoft and Windows are trademarks of the Microsoft group of companies."

Thanks for trying Windows12-ReSTYLED by Ahmed Abdul-Haffez! :)
