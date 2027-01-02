# Sundown Territory

An original isometric western that runs in the browser. Ride between towns, take bounties and quests, hunt, catch the train and stay on the right side of the law, or don't.

It is plain JavaScript drawn on a canvas, with no libraries and no build step.

## Play

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Choose **Start a new trail**.

Progress is saved in your browser. The game pauses when you switch to another tab. The fonts load from Google Fonts, so the lettering looks different offline.

## Story

Follow the arrow to Mae Holloway. There are ten chapters in two acts, The Holloway Ranch and Ash on the Gauge, with choices that change the final fight and the epilogue. Press Space or click to move through a scene, and Esc to skip it. **Story so far** in the pause menu recaps your chapters.

## Controls

| Key | Action |
|---|---|
| W A S D or arrow keys | Move |
| Shift | Run or gallop |
| E | Use or talk |
| F | Whistle or mount |
| Mouse | Aim and fire |
| 1 to 5 | Pick a gun or item |
| Tab | Next gun |
| R | Reload |
| X | Fan the hammer |
| Space | Steady Hand |
| C | Dodge or rear |
| G | Dynamite |
| Z | Lasso |
| T | Tonic |
| V | Bandana |
| I | Satchel |
| M | Map |
| J | Journal |
| L | Quests |
| N | Sound |
| + and - | Zoom |
| Esc | Pause |

Keys can be changed in the game's control settings. Touch screens get on-screen buttons.

Open the map and tap anywhere to set a marker. The arrow and compass lead you to it.

## Places to find

Sundown, Holloway Ranch, Iron Creek, Old Gold Mine, Mirror Lake, Blackwater Marsh, Pinecrest Timber, Stone Circle and the Wrecked Wagon Train.

## If it runs slowly

The game always draws at the screen's full sharpness. Make sure hardware acceleration is turned on in your browser. The pause screen shows the frame rate, the drawing size and the browser, which helps when reporting a problem. Its **Speed test** button shows which part of the drawing is slow on your device.

## Project layout

`index.html` holds the page and the core game. The other scripts add to it and are loaded in order, so keep the order of the `<script>` tags.

| File | What it covers |
|---|---|
| `extras.js`, `story.js`, `trails.js`, `frontier.js` | Weapons, activities, story, quests and frontier systems |
| `world.js`, `towns.js`, `bustle.js` | Map, towns, townsfolk and animals |
| `art.js`, `detail.js`, `life.js`, `textures.js` | Scenery, buildings and ground |
| `anim.js`, `dir.js`, `horse.js` | Train and character animation |
| `ui.js`, `hud2.js`, `front.js` | Title screen, controls and HUD |
| `saga.js` | Story mode: scenes, subtitles, portraits, choices and the second act |
| `aid.js` | Animal health bars, hit direction, chapter retry, first-time tips and shop door fixes |
| `pad.js` | Game controller, volume levels, full screen and the completion score |
| `depth.js` | Soft sun shadows, ground relief and warm light |
| `real.js` | Ground variation, shorelines and detailed rocks and plants |
| `scenery.js` | Extra ground detail |
| `home.js` | Main menu: animated painting and the hanging signboard |
| `vigor.js` | Townsfolk activities, footprints, night lights and dodge roll |
| `wilds.js` | Ground litter, extra props and birds |
| `polish.js` | Gunfight tactics, menu layouts, quest list and map labels |
| `feel.js` | Hit feedback, map markers, ambient sound, auto-pause and the speed line |
| `nav.js` | How people and animals get around obstacles |
| `escape.js` | Escaping the law: line of sight, hiding, losing hounds and giving yourself up |
| `look.js` | Townsfolk who keep their portrait looks, and building paint |
| `skin.js` | Building shapes with plank, brick, stucco and batten walls, and tiled, tar or slate roofs |
| `trees.js` | Oak, maple, birch, poplar, willow, juniper, Joshua and dead trees |
| `roads.js` | Road surfaces, one kind for each town |
| `train.js` | The black, red and gold engine and coaches |
| `vary.js` | Several looks for rocks, cactus, wagons, lamps, fences and other objects |
| `interior.js` | Rooms you can walk into behind each door |
| `rooms.js` | Textured floors and walls, window light, wall fittings and pets inside buildings |
| `vista.js` | Mountains, the painted territory map and soft ground beyond the map edge |
| `aaa.js` | Weapon wheel, sneaking and takedowns, plants and crafting, field guide, awards, photo mode |
| `moves.js` | Action animations (eating, picking, digging, throwing, lasso, casting) and falling animals |
| `spice.js` | Powder kegs, grass fire, last-man slow motion, tracker's eye and insults |
| `nemesis.js` | Wounded outlaws who yield, grudges that return and debts repaid |
| `living.js` | Gang camp jobs, food, trust and daily perks |
| `past.js` | The hidden-past story: clues, choices and changed endings |
| `events.js` | Random town events: robberies, stampedes and fires |
| `river.js` | Rounded banks, glassy water, ducks, fish and lily pads |
| `colour.js` | Clearer, richer colours |
| `layout.js` | Where things are placed around towns and the map |
| `mockhud.js`, `hud/` | The desktop HUD and its pictures and fonts |
| `boardmenu.js` | Pause and other menus as wooden signboards |
| `camps.js` | Lived-in gang and outlaw camps |
| `fast.js` | Cached drawing, lighting and shadows, and starts the game (load it last) |
