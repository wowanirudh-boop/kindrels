# Menu memory

Each UI kit listens once for device changes and updates only the key hints under its root.
Previously each hint stayed subscribed until the next device change, keeping its entire closed
dialog alive when the player kept using the keyboard.

In desktop Chromium, six menu cycles retained 168 page nodes and 15 event listeners per cycle
before the change and zero afterward. The same 30-minute route with 172 menu openings ended
with 1,198 nodes and 111 listeners after cleanup, matching the counts after ten openings.
