ASTRO SLASH
===========

This package contains the complete static browser game, including all three levels,
four difficulty settings, the latest boss island-slam attacks, and the one-heart
portal recovery rule for Impossible. It includes the local game engine, fonts,
sound code, artwork code, and third-party license notices. No ChatGPT account,
server-side application, API keys, or external asset downloads are needed to run it.

QUICK START (PLAY LOCALLY)
-------------------------
1. Extract this ZIP into a new folder.
2. Open a terminal in the extracted folder (the one containing index.html).
3. With Python 3 installed, start a local server:

   Windows: py -m http.server 8000 --bind 127.0.0.1
   macOS/Linux: python3 -m http.server 8000 --bind 127.0.0.1

4. Open http://localhost:8000 in a modern browser with WebGL enabled.
5. To stop the server, press Ctrl+C in the terminal.

The game uses JavaScript modules, so opening index.html directly from the file
system may not work. Use the local server or a static hosting service.

SHARE ONLINE
------------
Use a static website hosting service. Upload the extracted folder's contents
so index.html is at the root of the site. Keep all the JavaScript, CSS, font and
license files alongside it. There is no build step or package installation.
Configure your desired access settings on the hosting service. When the site
is published, share its URL. Before distributing or publishing, make sure
you have permission to do so under any applicable workplace policies.

CONTROLS
--------
WASD or arrow keys: Move
Space: Jump
J: Slash (hold off for a full second for maximum damage)
Shift: Dash
Esc: Pause
M: Toggle sound
F: Fullscreen

Choose the difficulty in Settings on the home menu. On Hard and Impossible,
bosses can chase you between islands. Jump when a landing wave is approaching.
On Impossible, entering a portal restores one heart up to the five-heart cap.
