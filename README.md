# Moonpetal

A hand-drawn style 3D flower garden to stroll through with friends: missions, a tea house, a bakery, a flower piano, a brick corner, a rowing boat and little games. Open `index.html` through a web server, or visit the live page.

The picture is drawn with plain WebGL2 and no libraries: instanced and procedural plants, generated surface textures with physically based highlights, planar water reflections, HDR bloom, light in the air and colour grading (`gfx.js`). Slower devices switch the costly parts off by themselves.

The trees and flowers are modelled in Blender by a script, `art/plants.py`. Run `pip install bpy` and then `python art/plants.py` to rebuild `plants.js` and `plants.bin`; `plantbox.js` unpacks them in the browser.

The friends are sculpted the same way by `art/folk.py`, which writes `folk.js` and `folk.bin`. It reads `art/notes.json`, a record of what each friend wears: run `node art/notes.js` first if you change anyone's clothes in `people.js`.
