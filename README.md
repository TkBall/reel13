# It Came From Reel 13!

![A pulp movie poster: Emperor Zorvane looms over four heroes and the title](.github/social-preview.jpg)

**He watched all our movies. He thought they were the news.**

Emperor Zorvane has conquered nine galaxies, and he learned everything he knows about Earth from its worst films. Now he's bringing them to life. Shoot, jump and wisecrack your way through thirteen B movies to stop him.

### [▶ Play it in your browser](https://tkball.github.io/reel13/)

It's free, with nothing to install. It runs on computers and phones, for one or two players on the same screen.

> ⚠️ **Contains flashing lights and a shaking camera.** Both can be turned off under **Comfort settings** on the title screen.

This is a loving spoof of the science fiction and horror B movies of the 1940s, 50s and 60s, and of isometric arcade games like *Escape from the Planet of the Robot Monsters*. Expect dark jokes and cartoon monsters.

| | |
|---|---|
| ![Arjun in the Baroness's laboratory, beside a lightning coil](.github/castle.jpg) | ![Chip in the valley, about to be charged by a large purple dinosaur](.github/valley.jpg) |
| ![Arjun, giant-sized, among the wires and toy tanks of a model city](.github/city.jpg) | ![Jet riding a rocket bike down a road made of film](.github/chase.jpg) |

## What's in it

- **Thirteen reels**, each a different film with its own monsters, boss, music and rule to learn.
- **Three rocket-bike chases** between the reels, in the style of an old cliffhanger serial.
- **Four heroes** to start with, each with their own gun, bomb, special move and voice. A fifth joins after Reel 8.
- **Two players on one screen**, one of them using a gamepad.
- **Light and weather**: most films have their own, from a rainy street lit by lamps to a red volcanic sunset.
- **Comic pages** before every film, starring whichever hero you picked, and a newspaper review after it.
- **Sixteen posters to win** for your poster wall. Free all ten crew in a reel, or beat the villain in a chase.
- **An original orchestral score**, plus effects and voices made for this game.
- **Comfort settings**: turn off screen shake or flashing lights, or turn on easier aiming, slower action or bigger words.

## The programme

| | Film | What's different about it | Boss |
|---|---|---|---|
| Reel 1 | Attack of the Stagehands! | Conveyor belts, levers and spotlights | The Foreman |
| Reel 2 | Invaders over Maple Street! | Flying saucer beams carry you up to the rooftops | The Mothership |
| Reel 3 | The Anthill That Ate Nevada! | Thin sand gives way, and there are tunnels underneath | Queen Megatherma |
| Reel 4 | Horror of Lagoon Nine! | Valves drain and flood the whole place | Old Gilbert |
| *Chapter 1* | *Flight of the Rocket Bike!* | *Chase* | *Zorvane's Flagship* |
| Reel 5 | Castle of Baroness Brayne! | Aim lightning at sockets to power doors and bridges | Baroness Brayne |
| Reel 6 | It Oozed at Midnight! | Ooze eats the floor until you freeze it | The Big Dessert |
| Reel 7 | Valley of the Lost Lizards! | Trick unstoppable dinosaurs into breaking things for you | Tyrannosaurus Regina |
| Reel 8 | Carnival of Screams! | Shots bounce off mirrors, yours and theirs | Mr. Grin |
| *Chapter 2* | *The Runaway Wheel!* | *Chase* | *A runaway big wheel* |
| Reel 9 | The Mummy Wore Mink! | Shop dummies move only when you aren't looking | The Floor Manager |
| Reel 10 | Spider-Queens of the Moon! | Low gravity, and guns that kick you backwards | Queen Selenia |
| Reel 11 | The Pod Beneath the Ice! | Some of the crew are impostors, and the ice is slippery | The Understudy |
| Reel 12 | Revenge of the 50-Storey Starlet! | You're the giant, in a model city with real electricity | Dolores DeVane |
| *Chapter 3* | *The Final Cut!* | *Chase* | *A giant pair of scissors* |
| Reel 13 | Emperor of the Final Reel! | Swap the film in the projector and the room changes with it | Emperor Zorvane |

You can start at any reel from the title screen.

## The heroes

| | | Gun | Bomb | Special move |
|---|---|---|---|---|
| **Captain Jet Baptiste** | Stunt pilot | Twin blasters | A ring of fire | Rocket pack: hold it to hover |
| **Rosa "La Cometa" Delgado** | Masked wrestler | Thunder gauntlets: short reach, big shove | A slam that stuns everything nearby | Shoulder charge |
| **Dr Arjun Mehta** | Rocket scientist | Lightning that jumps between monsters | Monsters float, then don't | Blinks past gaps and monsters |
| **Chip Sterling** | TV space captain | Prop pistol: slow and very strong | An exploding stunt double | A roll that nothing can hit |

**Mind the crew.** You can't kill them, but shoot one and they faint, and nobody can free them for five seconds.

## Controls

| | Keyboard and mouse | Gamepad (Xbox names) | Phone |
|---|---|---|---|
| Move | W A S D | Left stick | Left thumb |
| Aim | Mouse | Right stick | Right thumb |
| Shoot | Left click | Right trigger | Drag and hold right thumb |
| Jump | Space | A | Jump button |
| Special move | Shift | Left trigger | Its own round button |
| Bomb | Right click or Q | Right bumper | Bomb button |
| Use levers, free crew | E | X | Use button |
| Pause | Esc or P | – | Pause button |

**Two players:** connect a gamepad and press Start. Player one uses the keyboard and mouse or the touchscreen, and player two uses the gamepad.

Your posters and settings are remembered in your browser, on that device only.

---

## Run it on your own computer

1. Install [Node.js](https://nodejs.org) (version 22 is the one used here).
2. Download this repository and open a terminal in its folder.
3. Type `npm install` and press Enter. You only need to do this once.
4. Type `npm run dev` and press Enter, then open the address it shows you.

Opening `index.html` by double-clicking won't work, because the game loads its characters and music as separate files.

| Type this | What it does |
|---|---|
| `npm run dev` | Runs the game and updates it as you change files |
| `npm run build` | Makes the finished game in the `dist` folder |
| `npm run preview` | Shows the finished game on your computer |
| `npm test` | Checks the rules, with scripted players finishing every reel and chase |
| `npm run sculpt` | Remakes the characters from their sculpting code |
| `npm run press` | Reprints the comic pages. Run `sculpt` first |

The public site shows whatever is in `dist`, so build and push that folder to update it.

## How it's made

The game is written in TypeScript with [Three.js](https://threejs.org) and built with [Vite](https://vite.dev). The characters, comic pages, music, effects and voices are all made by code in this repository.

| Folder | What's in it |
|---|---|
| `src/` | The game. `sim.ts` holds the rules, `view.ts` draws them and `hud.ts` handles the menus and comic pages |
| `src/reels/`, `src/sets/`, `src/bosses/` | Each film's levels, scenery and boss |
| `src/chase/` | The rocket-bike chases, which have their own rules and camera |
| `sculpt/` | Code that sculpts the characters and poses the comic pages |
| `score/` | Python code that performs the music, effects and voices |
| `badge/` | The picture shown with shared links, and the icons |
| `public/` | The finished characters, pages and sounds |
| `dist/` | The finished game |

<details>
<summary><b>Tools for working on the game</b></summary>

These need `npm run build`, then `npm run preview` running in another window. They drive Google Chrome, which they expect at `/usr/bin/google-chrome`. `press` and `badge.mjs` need Chrome too, but not the preview.

| Type this | What it does |
|---|---|
| `node flow.mjs` | Plays through the whole game, checking every screen |
| `node fresh.mjs` | Opens each reel and chase as a first-time visitor, to catch missing files |
| `node doors.mjs` | Leaves the game from every screen and checks that everything stops |
| `node count.mjs` | Checks that every reel and chase counts in, and holds still until it has |
| `node clue.mjs` | Checks that every clue card fits on small phones |
| `node comfort.mjs` | Checks that each comfort setting does what it says |
| `node wall.mjs` | Wins a poster and checks it stays on the wall |
| `node night.mjs` | Checks which reels are dark, and that lightning obeys the flashing lights setting |
| `node oops.mjs` | Checks what happens on screen when you shoot one of the crew |
| `node smash.mjs` | Checks breaking scenery and the prizes inside it, in Reel 2 |
| `node voices.mjs` | Checks who speaks, when, and how loudly |
| `node press.mjs share && node badge.mjs` | Remakes the share picture and the icons |

These two run on their own. Use them before and after changing how hard anything is:

| Type this | What it does |
|---|---|
| `npx tsx gauge.ts` | Sends the same ordinary player through every room and counts the hits |
| `npx tsx human.ts` | Does the same for the chases |

To remake the sound, download the free [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) samples and put their location at the top of `score/band.py`. The scripts in `score/` also need Python with NumPy, SciPy and SoundFile, and FFmpeg.

</details>

## Licence

[MIT](LICENSE). That covers everything made for this game: code, characters, artwork, music, sounds and words. You can use, change, share and sell it, as long as you keep the copyright notice.

A few things inside it belong to other people, and keep their own licences:

- **Three.js**: MIT.
- **Fonts** (Bangers, Anton, Comic Neue and Old Standard TT): SIL Open Font License 1.1.
- **Orchestra samples** (Versilian Studios Chamber Orchestra 2: Community Edition): CC0, public domain.

The full MIT and font licences are in [`public/credits.txt`](public/credits.txt).

This is an independent spoof. It isn't connected with, or endorsed by, the makers of any film or game that inspired it.
