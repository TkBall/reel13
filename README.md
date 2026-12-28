# It Came From Reel 13!

A browser game: isometric platform action in the spirit of *Escape from the Planet of the Robot Monsters*, spoofing the science fiction and horror B movies of the 1940s, 50s and 60s. One or two players on one screen, on desktop or phone.

**Built so far (Act One, and the start of Act Two):**

| | Picture | Boss |
|---|---|---|
| Reel 1 | The factory | The Foreman |
| Reel 2 | Maple Street | The Mothership |
| Reel 3 | The Anthill That Ate Nevada! | The Queen |
| Reel 4 | Horror of Lagoon Nine! | Old Gilbert |
| Chapter 1 | Flight of the Rocket Bike! (a chase between acts) | Zorvane's flagship |
| Reel 5 | Castle of Baroness Brayne! | Baroness Brayne |
| Reel 6 | It Oozed at Midnight! | The Big Dessert |
| Reel 7 | Valley of the Lost Lizards! | Tyrannosaurus Regina |
| Reel 8 | Carnival of Screams! | Mr. Grin |
| Chapter 2 | The Runaway Wheel! (the second chase) | The big wheel, with Zorvane jogging on it |
| Reel 9 | The Mummy Wore Mink! | The Floor Manager |
| Reel 10 | Spider-Queens of the Moon! | Queen Selenia |
| Reel 11 | The Pod Beneath the Ice! | The Understudy |
| Reel 12 | Revenge of the 50-Storey Starlet! | Dolores DeVane |
| Chapter 3 | The Final Cut! (the last chase) | Zorvane's giant scissors |
| Reel 13 | Emperor of the Final Reel! | Emperor Zorvane |

That is all thirteen, and an ending.

## Play it now

https://tkball.github.io/reel13/

That page shows whatever is in the `dist` folder, so run `npm run build` and push `dist` to update it.

## Play it on your computer

1. Install [Node.js](https://nodejs.org) (version 22 is the one used here).
2. Download this repository and open a terminal in its folder.
3. Type `npm install` and press Enter. You only need to do this once.
4. Type `npm run dev` and press Enter, then open the address it shows you.

Opening `index.html` by double-clicking won't work, because the game loads its characters and music as separate files.

## Commands

| Type this | What it does |
|---|---|
| `npm run dev` | Runs the game and updates it as you change files |
| `npm run build` | Makes the finished game in a `dist` folder, ready to put on a website |
| `npm test` | Scripted players finish every reel and the chase, and check the rules |
| `npm run sculpt` | Remakes the characters from their sculpting code |
| `npm run press` | Reprints the comic pages. Needs Google Chrome at `/usr/bin/google-chrome`, and `npm run sculpt` first |

`node press.mjs share && node badge.mjs` remakes the picture shown when the link is shared, and the icons. `gauge.ts` sends the same ordinary player through every room and counts the knocks, and `human.ts` does it for the chases: run both before and after changing how hard anything is. `comfort.mjs` checks that each comfort setting does what it says. `wall.mjs` wins a poster and checks it stays on the wall. The voices are made by `score/voice.py` (people) and `score/monsters.py`, packed by `score/cries.py`, and `src/cries.ts` decides who shouts when; `cries.ts` and `voices.mjs` check it. `doors.mjs` leaves the game from every screen and checks that everything stops. `fresh.mjs` opens every reel and chase as a first-time visitor, to catch anything a reel forgets to download. `flow.mjs`, `shot.mjs`, `hear.mjs`, `look.mjs` and the `act*.mjs` files drive a real Chrome to check screens and take pictures. Most of them need `npm run build`, then `npm run preview` running in another window.

## Where things are

- `src/`: the game. `sim.ts` holds the rules, `view.ts` draws them, `hud.ts` is the comic pages and on-screen display.
- `src/reels/`, `src/sets/`, `src/bosses/`: each picture's levels, scenery and boss.
- `src/chase/`: the rocket-bike chase, which has its own rules and camera.
- `sculpt/`: code that sculpts the characters.
- `public/`: finished characters, comic pages, music and sound effects.
- `score/`: Python code that performs the music and sound effects. It reads the free VSCO 2 Community Edition samples from the folder named at the top of `band.py`; change that line to wherever you keep them.

Credits for samples, fonts and libraries are in [`public/credits.txt`](public/credits.txt).
