// The pictures, in order, with their posters, comic pages and reviews.
import type { Reel } from '../reel';
import * as one from './factory';
import * as two from './maple';
import * as three from './nevada';
import * as four from './lagoon';
import * as five from './castle';
import * as six from './diner';
import * as seven from './valley';
import * as eight from './carnival';
import * as nine from './store';
import * as ten from './moon';
import * as eleven from './station';
import { station } from '../sets/station';
import { understudyStage } from '../bosses/understudyStage';
import * as twelve from './starlet';
import { starlet } from '../sets/starlet';
import * as thirteen from './palace';
import { palace } from '../sets/palace';
import { zorvaneStage } from '../bosses/zorvaneStage';
import { doloresStage } from '../bosses/doloresStage';
import { moon } from '../sets/moon';
import { seleniaStage } from '../bosses/seleniaStage';
import { factory } from '../sets/factory';
import { maple } from '../sets/maple';
import { nevada } from '../sets/nevada';
import { lagoon } from '../sets/lagoon';
import { castle } from '../sets/castle';
import { diner } from '../sets/diner';
import { valley } from '../sets/valley';
import { carnival } from '../sets/carnival';
import { store } from '../sets/store';
import { foremanStage } from '../bosses/foremanStage';
import { mothershipStage } from '../bosses/mothershipStage';
import { queenStage } from '../bosses/queenStage';
import { gilbertStage } from '../bosses/gilbertStage';
import { brayneStage } from '../bosses/brayneStage';
import { dessertStage } from '../bosses/dessertStage';
import { reginaStage } from '../bosses/reginaStage';
import { grinStage } from '../bosses/grinStage';
import { managerStage } from '../bosses/managerStage';

const stagehands: Reel = {
  title: ['Attack of the', 'Stagehands!'], tagline: 'They work for scale. They kill for overtime.', scenes: one.levels(), cast: ['stagehand', 'trolley', 'drone', 'foreman'], cues: ['bay', 'line', 'line', 'foreman'], set: factory, stage: foremanStage,
  boss: 'The Foreman', useLever: 'reverse the belt', last: [['foreman', 'Tell the missus… I was… load… bearing…']],
  taunts: { 1: [['vivian', 'He’s back up. Another barrel!']], 2: [['foreman', 'That’s coming out of your deposit! STAGEHANDS!']], 3: [['foreman', 'Forty years without a health and safety form! FORTY!']] },
  splash: { tall: 'splash-tall', wide: 'splash-wide', alt: 'A giant robot looms over {full}, who is running and firing' },
  panels: [
    { art: 'vanish', caption: 'HOLLYWOOD, 1957. Thirteen film sets vanish overnight. So does the catering.', speech: '', sting: 'panel1' },
    { art: 'wake', starring: true, caption: { jet: 'Captain Jet Baptiste, stunt pilot, wakes on the wrong planet.', rosa: 'Rosa “La Cometa” Delgado, undefeated, wakes on the wrong planet.', arjun: 'Dr Arjun Mehta, technical adviser, wakes on the wrong planet.', chip: 'Chip Sterling, TV space captain, wakes on an actual planet.', eight: 'Stagehand 88, robot, clocks on at the wrong planet. For the last time.' }, speech: { jet: 'I was promised a TRAILER.', rosa: 'Whoever carried me here is going to carry themselves OUT.', arjun: 'I SAID the set was a spaceship. I sent a MEMO.', chip: 'Great set! Who do I see about parking?', eight: 'I was promised a PENSION.' }, sting: 'panel2' },
    { art: 'throne', caption: '', speech: 'WELCOME TO MY PICTURE! You will be playing… the VICTIMS!', sting: 'zorvane' },
    { art: 'ready', caption: '', starring: true, speech: { jet: 'Sorry, sweetie. I don’t do death scenes.', rosa: 'I’ve never lost to a man in a cape. And I OWN a cape.', arjun: 'Statistically, you’re about to have a dreadful afternoon.', chip: 'I’ve done this forty times! Indoors! With a stuntman!', eight: 'I am giving notice. The notice is these rivets.' }, sting: 'panel2' },
  ],
  photo: { art: 'wreck', alt: '{full} and the rescued crew in front of the wrecked Foreman' },
  review: (stars, r, dead, lead) => stars === 5 ? { head: `${lead.kind} survives entire picture`, body: 'In a shocking break with tradition, the lead refused to die, the crew went home alive and the crane did not. This paper demands a refund, and a sequel.' }
    : r.crew === 0 ? { head: 'Star saves self, forgets everyone', body: 'Ten crew members were available for rescue. Ten remain available. The caterer is described as “very available”.' }
    : stars >= 3 ? { head: 'Crane ruins otherwise lovely massacre', body: `${lead.paper} shoots well and falls off things beautifully. Regrettably ${dead === 0 ? 'nobody died, which hurt the pacing' : `${dead} of the crew did not make the final cut. Or any cut`}.` }
    : { head: 'Foreman flattened, critic also flat', body: 'It has explosions, a moustache and a tea trolley. It also has far too many takes, and we were made to watch all of them.' },
};
const invaders: Reel = {
  title: ['Invaders over', 'Maple Street!'], tagline: 'They came in peace. They left with the neighbours.', scenes: two.levels(), cast: ['greebly', 'mower', 'scout', 'abductor', 'mothership'], cues: ['maple', 'maple', 'rooftops', 'mothership'], set: maple, stage: mothershipStage,
  boss: 'Grand Admiral Blorp', useLever: '', last: [['blorp', 'Tell my mothership… I was… a good… oh. I’m IN it.']],
  taunts: { 2: [['blorp', 'My HAT! Do you know how hard it is to find a hat with room for the brain?']], 3: [['blorp', 'Enough! Release the ones we do not feed!']] },
  splash: { tall: 'maple-tall', wide: 'maple-wide', alt: 'Flying saucers and a mob of gnome-suited Greeblies close in on {full} outside a pink suburban house' },
  panels: [
    { art: 'street', caption: 'MAPLE STREET. Nice lawns. Nice neighbours. Lately, rather more sky than usual.', speech: '', sting: 'panel1' },
    { art: 'gnomes', caption: 'Nobody remembers buying the gnomes.', speech: 'Hee hee hee.', sting: 'panel2' },
    { art: 'admiral', caption: '', speech: 'EARTHLING! Take me to your LEADER! Or your FRIDGE!', sting: 'zorvane' },
    { art: 'lift', caption: '', starring: true, speech: { jet: 'Going up. I’d like it noted that I didn’t press anything.', rosa: 'Put me down. One of us will regret this, and only one of us is in a jar.', arjun: 'Fascinating. Inverted gravity. I’d take notes, but there goes my pen.', chip: 'Nobody panic! In the script I’m back by page nine!', eight: 'Being carried by management. This never ends in a promotion.' }, sting: 'panel2' },
  ],
  photo: { art: 'crashed', alt: '{full} and the rescued crew in front of the crashed Mothership' },
  review: (stars, r, dead) => stars === 5 ? { head: 'Suburb saved, house prices ruined', body: 'All ten residents are home, the Admiral is in pieces and the lawns have never been shorter. Your critic wept, chiefly at the property tax.' }
    : r.crew === 0 ? { head: 'Neighbours abducted, nobody notices', body: 'Ten people were taken from their gardens and our star walked past every one. In fairness, that is how neighbours work.' }
    : stars >= 3 ? { head: 'Gnomes: the menace at the end of your garden', body: `A brisk picture with first-class hedges. ${dead === 0 ? 'Everybody lived, and the mower deserved better' : `${dead} of the cast ${dead === 1 ? 'is' : 'are'} still in orbit and would like a word`}.` }
    : { head: 'Little green men, long red faces', body: 'The lawnmower gives the performance of the year. Everyone else needed another take, and by our count they got it.' },
};
const anthill: Reel = {
  title: ['The Anthill That', 'Ate Nevada!'], tagline: 'Six legs. No mercy. Somebody else’s sandwich.', scenes: three.levels(), cast: ['ant', 'scorpion', 'weed', 'queen'], cues: ['doomtown', 'doomtown', 'anthill', 'queen'], set: nevada, stage: queenStage,
  boss: 'Queen Megatherma', useLever: '', last: [['queen', 'Four THOUSAND children… and not ONE of them… wrote…']],
  taunts: { 2: [['queen', 'My HAIR! That took nine drones and a WEEK!']], 3: [['queen', 'I have eaten husbands bigger than you! CHILDREN! Lay the table!']] },
  splash: { tall: 'nevada-tall', wide: 'nevada-wide', alt: 'A colossal ant queen with a beehive hairdo rears over a tiny desert town while {full} runs for it' },
  panels: [
    { art: 'testtown', caption: 'NEVADA, 5:29 a.m. The Army builds a town, fills it with dummies, and stands well back.', speech: '', sting: 'panel1' },
    { art: 'picnic', caption: 'Forty feet down, something smells the potato salad.', speech: 'Mother… SANDWICHES.', sting: 'panel2' },
    { art: 'megatherma', caption: '', speech: 'You may call me Your Majesty. You may also call me at DINNER TIME.', sting: 'zorvane' },
    { art: 'sinking', caption: '', starring: true, speech: { jet: 'I’ve ditched planes in softer ground. Not by much.', rosa: 'So the FLOOR wants a fight now.', arjun: 'Quicksand is rarely fatal. The ants are the peer-reviewed part.', chip: 'Is this the sand scene? They told me it would be BRAN!', eight: 'I weigh four hundred pounds. I would like that minuted.' }, sting: 'panel2' },
  ],
  photo: { art: 'buriedqueen', alt: '{full} and the rescued crew in front of the Queen, who is stuck in the ground' },
  review: (stars, r, dead) => stars === 5 ? { head: 'Nevada un-eaten in stunning reversal', body: 'All ten of the crew came up out of the ground alive, which is more than most of us manage. The Queen’s hair deserves its own billing.' }
    : r.crew === 0 ? { head: 'Star digs self out, leaves rest as fertiliser', body: 'Ten people were calling for help from under the sand. Our star is said to have found it “atmospheric”.' }
    : stars >= 3 ? { head: 'Ants steal picture, also camera', body: `A crunchy matinee with a sinking feeling. ${dead === 0 ? 'Everybody lived. The mannequins were robbed' : `${dead} of the crew ${dead === 1 ? 'remains' : 'remain'} below ground, where the reviews cannot reach them`}.` }
    : { head: 'Picture collapses in first reel, then again', body: 'We counted the times the hero fell down a hole. Then we ran out of fingers and borrowed the usher’s.' },
};
const horror: Reel = {
  title: ['Horror of', 'Lagoon Nine!'], tagline: 'Towels provided. Lungs optional.', scenes: four.levels(), cast: ['gill', 'lily', 'leech', 'gilbert'], cues: ['lagoon', 'lagoon', 'showboat', 'gilbert'], set: lagoon, stage: gilbertStage,
  boss: 'Old Gilbert', useLever: '', last: [['gilbert', 'Tell the wives… all four of ’em… I was THIS big…']],
  taunts: { 2: [['gilbert', 'That’s my good side! Boys! Get in there and get STUCK ON!']], 3: [['gilbert', 'Right. I’ve not made waves since nineteen-twelve. Hold on to your hats.']] },
  splash: { tall: 'lagoon-tall', wide: 'lagoon-wide', alt: 'A catfish the size of a bus rears out of a moonlit lagoon over {full}, with fish-people in bathing suits closing in' },
  panels: [
    { art: 'brochure', caption: 'LAGOON NINE. Sun, sea and a very long waiting list. Nobody has checked out since March.', speech: '', sting: 'panel1' },
    { art: 'poolside', caption: 'The other guests keep to themselves. They mostly keep to the deep end.', speech: 'Is anyone… using… this lounger?', sting: 'panel2' },
    { art: 'oldgilbert', caption: '', speech: 'You’re sat in my chair. You’re sat in my LAKE.', sting: 'zorvane' },
    { art: 'swanboat', caption: '', starring: true, speech: { jet: 'Four thousand hours in the air, and I’m going to die in a SWAN.', rosa: 'Keep pedalling, bird. I have a fish to put to sleep.', arjun: 'A freshwater shark is a myth. I am less sure about the freshwater GILBERT.', chip: 'I do my own swimming! In the shallow end! With the armbands!', eight: 'I am not rated for water. The swan is not rated for ME.' }, sting: 'panel2' },
  ],
  photo: { art: 'landed', alt: '{full} and the rescued crew with the biggest fish ever landed' },
  review: (stars, r, dead) => stars === 5 ? { head: 'Biggest fish in history: picture shown', body: 'All ten guests have checked out alive, a first for the resort. Our critic was moved to tears, and then to higher ground.' }
    : r.crew === 0 ? { head: 'Resort praises “very low-maintenance” guests', body: 'Ten people were left at the bottom of a lagoon. The management has charged them for the late check-out.' }
    : stars >= 3 ? { head: 'Fish steals show, returns it damp', body: `Splendid bathing costumes. ${dead === 0 ? 'Everyone got out, though nobody got their deposit back' : `${dead} of the crew ${dead === 1 ? 'is' : 'are'} still in the deep end and ${dead === 1 ? 'has' : 'have'} stopped waving`}.` }
    : { head: 'Picture sinks without trace, resurfaces, sinks', body: 'Our reviewer has never seen a leading player spend so long underwater. There was applause from the front row, but they had gills.' },
};
const gothic: Reel = {
  title: ['Castle of', 'Baroness Brayne!'], tagline: 'She lost her body. She’ll take yours. In pieces.', scenes: five.levels(), cast: ['stitch', 'bat', 'brain', 'brayne'], cues: ['castle', 'castle', 'battlements', 'brayne'], set: castle, stage: brayneStage,
  boss: 'Baroness Brayne', useLever: '', last: [['brayne', 'Impossible… I did… the CROSSWORD… in PEN…']],
  taunts: { 2: [['brayne', 'That was my THINKING jar! Darlings! Bite {her} somewhere expensive!']], 3: [['brayne', 'I have been struck by lightning eleven times and married nine! I ENJOYED the lightning!']] },
  splash: { tall: 'castle-tall', wide: 'castle-wide', alt: 'A vast brain in a jar looms from her walking throne while {full} runs from a stitched man through forks of lightning' },
  panels: [
    { art: 'castle', caption: 'CASTLE BRAYNE. Nine husbands, eleven assistants and one very long extension lead.', speech: '', sting: 'panel1' },
    { art: 'alive', caption: 'The new butler is ready. Most of him is quite old.', speech: 'Whose… LEGS… these?', sting: 'panel2' },
    { art: 'hortensia', caption: '', speech: 'Do come in, darling. I’m simply DYING for a new body.', sting: 'zorvane' },
    { art: 'conductor', caption: '', starring: true, speech: { jet: 'Lady, I’ve seen better legs on a table. Oh. Those WERE a table.', rosa: 'A head with no body. Finally, someone with nowhere to hide the chair.', arjun: 'A brain with no body! In my field we call that “the faculty”.', chip: 'She wants me for my MIND? That’s a first!', eight: 'You kept the head and let the rest go. That is called downsizing.' }, sting: 'panel2' },
  ],
  photo: { art: 'shorted', alt: '{full} and the rescued crew in front of the Baroness’s smoking throne' },
  review: (stars, r, dead) => stars === 5 ? { head: 'Baroness out of her jar, says jar', body: 'All ten of the crew left the castle with the same number of arms they brought. For this genre that is a triumph. Bring a jumper; the wiring is live.' }
    : r.crew === 0 ? { head: 'Ten crew donate bodies to science, unasked', body: 'Our star met ten people who needed help and left all of them on the shelf, in alphabetical order.' }
    : stars >= 3 ? { head: 'Picture has brains, also legs, also elbows', body: `A first-rate shocker. ${dead === 0 ? 'Everybody got out whole, which is more than the butler can say' : `${dead} of the crew ${dead === 1 ? 'has' : 'have'} been reused, and we wish the new butler well`}.` }
    : { head: 'Critic stitched up', body: 'We were promised electricity. What we got was a leading player being electrocuted, again and again, by a lamp they had switched on themselves.' },
};
const ooze: Reel = {
  title: ['It Oozed', 'at Midnight!'], tagline: 'It has no bones! It has no brain! IT HAS YOUR ORDER!', scenes: six.levels(), cast: ['blob', 'greaser', 'jukebox', 'dessert'], cues: ['diner', 'diner', 'drivein', 'dessert'], set: diner, stage: dessertStage,
  boss: 'The Big Dessert', useLever: '', last: [['dessert', 'Blub… tell the chef… I was… set to be… SO much… more…']],
  taunts: { 2: [['dessert', 'BLUB! Who ordered the SECOND SPOON?']], 3: [['dessert', 'No doggy bags! NO SURVIVORS! Everybody finishes their PLATE!']] },
  splash: { tall: 'diner-tall', wide: 'diner-wide', alt: 'A mountain of living dessert looms over a neon diner while {full} runs across a frozen puddle' },
  panels: [
    { art: 'starlite', caption: 'THE STARLITE DINER, 11:58 p.m. Tuesday’s special has been on the counter since Tuesday.', speech: '', sting: 'panel1' },
    { art: 'cool', caption: 'The local youth have gone soft. Then runny.', speech: 'Like, dig it, daddy-o. We’re FORTY PER CENT CREAM.', sting: 'panel2' },
    { art: 'secondhelping', caption: '', speech: 'Blub. We are… the SWEET course. YOU are the starter.', sting: 'zorvane' },
    { art: 'service', caption: '', starring: true, speech: { jet: 'Cheque, please. And a parachute.', rosa: 'I have fought men with less spine. Only two. But still.', arjun: 'It’s a colloid with AMBITION. That is also what they called my uncle.', chip: 'Nobody told me it was dinner THEATRE!', eight: 'It eats through metal. I am mostly metal. I shall take lunch outside.' }, sting: 'panel2' },
  ],
  photo: { art: 'leftovers', alt: '{full} and the rescued crew in front of what is left of the Big Dessert' },
  review: (stars, r, dead) => stars === 5 ? { head: 'Pudding beaten, critics whipped', body: 'All ten of the crew got out before the bill came. It is the first picture we have seen that is improved by being served cold.' }
    : r.crew === 0 ? { head: 'Ten diners now part of the menu', body: 'Our star was asked if anyone else would be joining. Ten people were. They have joined the custard.' }
    : stars >= 3 ? { head: 'A wobbly picture that sets nicely', body: `Rich, sticky and a little hard to swallow. ${dead === 0 ? 'Everybody left alive, and nobody left a tip' : `${dead} of the crew ${dead === 1 ? 'is' : 'are'} still in the fridge, under “Tuesday”`}.` }
    : { head: 'Lead dissolves in own picture', body: 'We were told the ooze could not be reasoned with. Neither, on this evidence, can a leading player who keeps walking into it.' },
};
const lizards: Reel = {
  title: ['Valley of the', 'Lost Lizards!'], tagline: 'Big teeth! Bigger appetites! TINY LITTLE ARMS!', scenes: seven.levels(), cast: ['raptor', 'ptero', 'tank', 'regina'], cues: ['valley', 'volcano', 'valley', 'regina'], set: valley, stage: reginaStage,
  boss: 'Tyrannosaurus Regina', useLever: '', last: [['regina', 'Sixty-five… million years… and nobody… EVER asked me… to DANCE…']],
  taunts: { 2: [['regina', 'I had this SET this MORNING! Do you know how long it takes, with THESE ARMS?']], 3: [['regina', 'BOYS! Leave the filing! Mother needs a HAND!']] },
  splash: { tall: 'valley-tall', wide: 'valley-wide', alt: 'A tyrannosaur in curlers and pearls roars over a jungle valley while {full} runs from a pack of raptors in neckties' },
  panels: [
    { art: 'valley', caption: 'THE LOST VALLEY. Unmapped, untouched, and eleven weeks behind on its paperwork.', speech: '', sting: 'panel1' },
    { art: 'meeting', caption: 'The raptors hunt in packs. They call it a “breakfast meeting”.', speech: 'Let’s put a PIN in this one.', sting: 'panel2' },
    { art: 'madam', caption: '', speech: 'I don’t eat PEOPLE, darling. I eat PORTIONS.', sting: 'zorvane' },
    { art: 'matador', caption: '', starring: true, speech: { jet: 'Easy, big fella. The wall. You hate that WALL.', rosa: '¡Toro! …It is not a bull. It does not matter. ¡TORO!', arjun: 'It’s a herbivore. We’re perfectly safe. It’s a herbivore. We’re perfectly—', chip: 'Nice doggy! Biiiig doggy! Doggy with a MACE!', eight: 'No hard hat. No high-visibility vest. No HORNS below head height, please.' }, sting: 'panel2' },
  ],
  photo: { art: 'flattened', alt: '{full} and the rescued crew in front of Tyrannosaurus Regina, who is lying down' },
  review: (stars, r, dead) => stars === 5 ? { head: 'Dinosaurs extinct again, by popular demand', body: 'All ten of the crew came home, and nobody was eaten who had not asked to be. The lizards are plainly rubber. We were frightened of them anyway.' }
    : r.crew === 0 ? { head: 'Crew survive ice age, not leading player', body: 'Ten people waited in that valley for help. They are now a very promising layer of sediment.' }
    : stars >= 3 ? { head: 'Picture tramples plot, plot had it coming', body: `Thunderous stuff. ${dead === 0 ? 'Everybody got out, though the fence will never be the same' : `${dead} of the crew ${dead === 1 ? 'has' : 'have'} been taken into the lizards’ accounts department`}.` }
    : { head: 'Star run over by own idea', body: 'The trick, we gather, is to get out of the way afterwards. Our leading player had clearly only read the first half of the trick.' },
};
const funfair: Reel = {
  notice: true, title: ['Carnival', 'of Screams!'], tagline: 'Every player wins a prize! Every prize is YOU!', scenes: eight.levels(), cast: ['balloon', 'wax', 'horse', 'grin'], cues: ['midway', 'mirrors', 'midway', 'grin'], set: carnival, stage: grinStage,
  boss: 'Mr. Grin', useLever: '', last: [['grin', 'Gottle… of… geer… oh. My lips moved…']],
  taunts: { 2: [['grin', 'That’s a SCRATCH! That’s VENEER! Hold ’em still, Humphrey!']], 3: [['grin', 'Forty years I’ve had my hand up this man! I know where EVERYTHING is! LAUGH, Humphrey!']] },
  splash: { tall: 'carnival-tall', wide: 'carnival-wide', alt: 'A grinning wooden dummy works a giant limp man like a puppet over a dark funfair while balloons leer and {full} takes aim' },
  panels: [
    { art: 'fair', caption: 'WHISPERING PIER FUNFAIR. Closed since the accident. Closed DURING the accident, too.', speech: '', sting: 'panel1' },
    { art: 'waxworks', caption: 'The waxworks are astonishingly lifelike. The visitors, less so.', speech: 'Youse can look, see? But youse can’t LEAVE.', sting: 'panel2' },
    { art: 'mrgrin', caption: '', speech: 'Say hello to the nice VICTIMS, Humphrey! …He’s shy. He’s been dead since Tuesday.', sting: 'zorvane' },
    { art: 'reflection', caption: '', starring: true, speech: { jet: 'Four of me. That fella’s having a bad night.', rosa: 'Finally. A tag team I can trust.', arjun: 'One of us has the correct answer. Statistically, it’s the short one.', chip: 'At LAST! A picture with enough close-ups!', eight: 'Four of me and still short-staffed.' }, sting: 'panel2' },
  ],
  photo: { art: 'dropped', alt: '{full} and the rescued crew beside Mr. Grin, whose partner has fallen over' },
  review: (stars, r, dead) => stars === 5 ? { head: 'Dummy floored, audience board… bored? NEVER', body: 'All ten of the crew went home with a goldfish. The leading player hit everything they aimed at, and several things they did not, from round the corner.' }
    : r.crew === 0 ? { head: 'Ten crew win permanent places in waxworks', body: 'Our star had a lovely evening on the rides. Ten colleagues are now on display from nine until five, Sundays excepted.' }
    : stars >= 3 ? { head: 'Picture holds mirror up to nature, shoots it', body: `Wicked, creaky fun. ${dead === 0 ? 'Everybody got out, one or two of them the right way round' : `${dead} of the crew ${dead === 1 ? 'is' : 'are'} still going round on the horses, and we have stopped waving`}.` }
    : { head: 'Seven years’ bad luck, two hours’ bad acting', body: 'The mirrors were supposed to bounce the bullets into the villain. In this print, they mostly returned them to sender.' },
};
const shopping: Reel = {
  title: ['The Mummy', 'Wore Mink!'], tagline: 'She came for the sale. She stayed for the CURSE!', scenes: nine.levels(), cast: ['dummy', 'mummy', 'hat', 'manager'], cues: ['store', 'store', 'vault', 'manager'], set: store, stage: managerStage,
  boss: 'The Floor Manager', useLever: '', last: [['manager', 'We regret… that this branch… is CLOSING…']],
  taunts: { 2: [['manager', 'That is a vintage bandage! That is THIRD DYNASTY! You break it, you BUY it!']], 3: [['manager', 'I have embalmed better customers than {her}! Clear the store! Clear it PERMANENTLY!']] },
  splash: { tall: 'store-tall', wide: 'store-wide', alt: 'A towering mummy in a tailcoat and a live mink looms over a department store at night while {full} shines a torch on a crowd of shop dummies' },
  panels: [
    { art: 'window', caption: 'GIMBLE & TOMB. Four floors of finery. Nobody has seen the window dresser since he dressed the window.', speech: '', sting: 'panel1' },
    { art: 'closer', caption: 'Look away for ONE SECOND…', speech: '', sting: 'panel2' },
    { art: 'counter', caption: '', speech: 'I have worked this floor for four thousand years. The customer has NEVER been right.', sting: 'zorvane' },
    { art: 'dontlook', caption: '', starring: true, speech: { jet: 'Ladies. I love the staring. Truly. Now who’s going to blink first?', rosa: 'I have won staring contests against a GOAT. You are only plastic.', arjun: 'I can’t blink. I can’t BLINK. Does anybody have eye drops?', chip: 'Finally, an audience that never looks away!', eight: 'You are standing still on company time. I taught you that. I am so proud.' }, sting: 'panel2' },
  ],
  photo: { art: 'unravelled', alt: '{full} and the rescued crew beside the Floor Manager, who has come completely undone' },
  review: (stars, r, dead) => stars === 5 ? { head: 'Mummy unravels, critic follows', body: 'All ten of the crew went home with free gift wrapping. This paper turned round once during the picture and has not slept since.' }
    : r.crew === 0 ? { head: 'Ten crew join window display', body: 'They are standing very still and look marvellous in tweed. Passers-by are asked not to look away.' }
    : stars >= 3 ? { head: 'Chills! Thrills! Haberdashery!', body: `A first-rate fright with ample parking. ${dead === 0 ? 'Everybody got out, and one of them kept the hat' : `${dead} of the crew ${dead === 1 ? 'is' : 'are'} still waiting to be served`}.` }
    : { head: 'Star turns back on picture, audience does likewise', body: 'We understand that turning one’s back was the idea. Our lead turned it on everything, including the exit.' },
};
const lunacy: Reel = {
  title: ['Spider-Queens', 'of the Moon!'], tagline: 'One small step… into a WEB!', scenes: ten.levels(), cast: ['spider', 'trooper', 'crater', 'selenia'], cues: ['moon', 'moon', 'silk', 'selenia'], set: moon, stage: seleniaStage,
  boss: 'Queen Selenia', useLever: '', last: [['selenia', 'Not… the… HAIR…']],
  taunts: { 2: [['selenia', 'Four hundred years to spin this gown! You would not know QUALITY if it wrapped you up and hung you in a larder!']], 3: [['selenia', 'Enough! No more hostess! I shall use ALL my elbows, and I shall NOT say excuse me!']] },
  splash: { tall: 'moon-tall', wide: 'moon-wide', alt: 'A towering queen in a spider-web gown, standing on eight gloved arms, looms over a cardboard Moon while {full} fires backwards in mid-air' },
  panels: [
    { art: 'moonrise', caption: 'THE MOON! A quarter of a million miles away, and in places nearly an inch thick.', speech: '', sting: 'panel1' },
    { art: 'platoon', caption: 'Zorvane’s crack troops were ordered to fire. That was the first mistake.', speech: '', sting: 'panel2' },
    { art: 'hostess', caption: '', speech: 'Eight elbows, darling. And I put ALL of them on the table.', sting: 'zorvane' },
    { art: 'recoil', caption: '', starring: true, speech: { jet: 'Backwards is just forwards with a better view!', rosa: 'I punch the past and arrive in the future!', arjun: 'For every action… wheeee! …an equal and OPPOSITE reaction!', chip: 'I’m doing my own stunts! Nobody ASKED me to!', eight: 'I am being let go. At speed. I shall want that in writing.' }, sting: 'panel2' },
  ],
  photo: { art: 'curtsy', alt: '{full} and the rescued crew beside Queen Selenia, who has tied herself in a bow' },
  review: (stars, r, dead) => stars === 5 ? { head: 'Moon is triumph, also cardboard', body: 'All ten of the crew came down safely, most of them eventually. This paper has never seen gravity used so sparingly, nor elbows so freely.' }
    : r.crew === 0 ? { head: 'Ten crew remain in orbit', body: 'They wave each time they pass over Burbank. The studio asks that nobody wave back, as it only encourages them.' }
    : stars >= 3 ? { head: 'Out of this world, and nearly off the set', body: `A soaring success with visible strings. ${dead === 0 ? 'Everybody came back down' : `${dead} of the crew ${dead === 1 ? 'is' : 'are'} still coming down`}.` }
    : { head: 'Star falls off Moon, repeatedly', body: 'We counted the falls until we ran out of paper. The spiders, by contrast, were on time and knew their lines.' },
};
const impostors: Reel = {
  title: ['The Pod', 'Beneath the Ice!'], tagline: 'Trust nobody! Especially if they’re LEAFY!', scenes: eleven.levels(), cast: ['pod', 'hound', 'drift'], cues: ['polar', 'polar', 'greenhouse', 'understudy'], set: station, stage: understudyStage,
  boss: 'The Understudy', useLever: '', last: [['understudy', 'I knew… all… the words…']],
  taunts: { 2: [['understudy', 'They LAUGHED at my audition! They said I was WOODEN! I was HERBACEOUS!']], 3: [['understudy', 'One day the star breaks a leg. I have been very PATIENT. Let us make it TODAY!']] },
  splash: { tall: 'pod-tall', wide: 'pod-wide', alt: '{full} stands back to back with an identical green-tinged double who has a leaf growing out of its head, while pod people stagger out of the snow' },
  panels: [
    { art: 'polarnight', caption: 'STATION THIRTEEN, the bottom of the world. Last message: “Please send dressing.”', speech: '', sting: 'panel1' },
    { art: 'lineup', caption: 'Three of the crew. Two of them are breathing.', speech: '', sting: 'panel2' },
    { art: 'botanist', caption: '', speech: 'Why BUY loyal actors, when one can GROW them?', sting: 'zorvane' },
    { art: 'double', caption: '', starring: true, speech: { jet: 'Nice jacket. Now take it OFF.', rosa: 'There is only ONE Rosa. And she eats her greens.', arjun: 'Fascinating! I’m even handsomer from outside.', chip: 'Finally! Someone who GETS me! …Why is it getting me?', eight: 'You are doing my job. That is a union matter.' }, sting: 'panel2' },
  ],
  photo: { art: 'potted', alt: '{full} and the rescued crew beside The Understudy, who has been planted in a large pot' },
  review: (stars, r, dead) => stars === 5 ? { head: 'Star outshines self', body: 'All ten of the crew came home, and all ten have been checked for leaves. This paper watched the picture twice, once with each eye.' }
    : r.crew === 0 ? { head: 'Ten crew return, need watering', body: 'They are very quiet, very polite and turn to face the window at noon. Their families say it is an improvement.' }
    : stars >= 3 ? { head: 'Chilling! Thrilling! High in fibre!', body: `A cracking frost of a picture. ${dead === 0 ? 'Everybody who came home was somebody' : `${dead} of the crew ${dead === 1 ? 'is' : 'are'} still out there, or in the salad`}.` }
    : { head: 'Lead actor upstaged by shrub', body: 'We could not always tell our star from the vegetable, and by the last reel we had stopped trying.' },
};
const leadingLady: Reel = {
  title: ['Revenge of the', '50-Storey Starlet!'], tagline: 'Too BIG for the screen! Too LATE for her cheque!', scenes: twelve.levels(), cast: ['dolores', 'shoe', 'palm', 'tread', 'plane', 'army', 'flagship'], cues: ['downtown', 'electric', 'downtown', 'dolores'], set: starlet, stage: doloresStage,
  boss: 'Dolores DeVane', useLever: '', last: [['dolores', 'Hold on. This says I’m paid WEEKLY. He owes me ELEVEN WEEKS!'], ['zorvane', 'Miss DeVane! Darling! Let us discuss this like—'], ['dolores', 'Let me show you my notice, sugar.']],
  taunts: { 2: [['dolores', 'I was five foot FOUR when I signed that contract! He said the part would GROW on me!']], 3: [['dolores', 'I do my own stunts, my own hair and my own DEMOLITION! Where is my MONEY?']] },
  splash: { tall: 'starlet-tall', wide: 'starlet-wide', alt: 'Dolores DeVane, fifty storeys tall in a circus-tent gown, reaches over a city skyline towards {full}, who is wading through the rooftops among toy biplanes' },
  panels: [
    { art: 'metropolis', caption: 'STAGE THIRTEEN. A city of a million souls, none of them over one inch.', speech: '', sting: 'panel1' },
    { art: 'heels', caption: 'Something is coming down Main Street. It takes a size four hundred and six.', speech: '', sting: 'panel2' },
    { art: 'raise', caption: '', speech: 'My leading lady demanded a RAISE. I have given her FIFTY STOREYS!', sting: 'zorvane' },
    { art: 'giant', caption: '', starring: true, speech: { jet: 'Move along, folks. Nothing to see. Mind your chimneys.', rosa: 'In this town I am the WEATHER.', arjun: 'Do forgive me! Was that the library? …Was it a GOOD library?', chip: 'Ma! Top of the world! …Sorry! Sorry! That was somebody’s garage!', eight: 'At last, a city with adequate legroom.' }, sting: 'panel2' },
  ],
  photo: { art: 'backpay', alt: '{full} and the rescued crew waving in front of Dolores DeVane, who is holding up an extremely large cheque' },
  review: (stars, r, dead) => stars === 5 ? { head: 'The biggest star in Hollywood', body: 'All ten of the crew came home. Miss DeVane came too, and has asked us to print that she is now BETWEEN engagements, and also between two hills.' }
    : r.crew === 0 ? { head: 'City flattened, crew forgotten', body: 'Our star broke every window in town and did not look behind one of them. Ten small voices were heard. They were not listened to.' }
    : stars >= 3 ? { head: 'A smash! And a crunch! And a splinter!', body: `Nine hundred sheets of balsa gave their lives for this picture. ${dead === 0 ? 'Nobody else did' : `${dead} of the crew ${dead === 1 ? 'is' : 'are'} still under one of them`}.` }
    : { head: 'Insurers walk out', body: 'They stayed for the first reel, holding hands. By the second they had stopped counting houses and started counting exits.' },
};
const finalReel: Reel = {
  title: ['Emperor of the', 'Final Reel!'], tagline: 'Nine galaxies! One seat left! It’s YOURS!', scenes: thirteen.levels(), cast: ['usher', 'stagehand', 'hound', 'trooper', 'tread', 'zorvane'], cues: ['palace', 'palace', 'jammed', 'emperor'], set: palace, stage: zorvaneStage,
  boss: 'Emperor Zorvane', useLever: '', last: [['zorvane', 'My CAPE! Who put a FLOOR there? CUT! CUT! Stop FILMING!'], ['vivian', 'Oh, we’re not going to stop filming.']],
  taunts: { 2: [['zorvane', 'You dare touch my CHAIR? Then I shall be the BIGGEST star there has EVER been! LITERALLY!']], 3: [['zorvane', 'Very well! A DUEL! I do my own stunts! I have NEVER ONCE fallen over!']] },
  splash: { tall: 'final-tall', wide: 'final-wide', alt: 'Emperor Zorvane towers over his Art Deco palace with a strip of film in each fist, while {full} charges up the steps through rocket ushers' },
  panels: [
    { art: 'premiere', caption: 'TONIGHT! Live from Neptune! Nine galaxies have tuned in to watch the Earth surrender.', speech: '', sting: 'panel1' },
    { art: 'frontrow', caption: 'By the end of the picture, they have been told, there will be no Earth left to refund.', speech: '', sting: 'panel2' },
    { art: 'topbilling', caption: '', speech: 'Written by ME! Directed by ME! Starring ME! Catering by MY MOTHER!', sting: 'zorvane' },
    { art: 'splice', caption: '', starring: true, speech: { jet: 'Thirteen pictures, one paycheck. Let’s finish this and go get a hamburger.', rosa: 'For twelve reels I have been polite. That was the warm-up.', arjun: 'If we swap the last reel, he can’t end the world. He can only end the film.', chip: 'I finally learned my line! …Line?', eight: 'I began this picture as scenery. I intend to finish it as a problem.' }, sting: 'panel2' },
  ],
  ending: {
    title: ['The', 'End!'], tagline: 'No Earths were harmed.', splash: { tall: 'end-tall', wide: 'end-wide', alt: '{full} and the whole crew ride home on a rocket bike and a borrowed scissors, waving, as the palace fizzles behind them' },
    panels: [
      { art: 'trip', loop: true, caption: 'That night nine galaxies sat down to watch the world end. Somebody had changed the last reel.', speech: '', sting: 'panel1' },
      { art: 'housefull', caption: 'It ran for eleven years.', speech: 'AGAIN! Show it AGAIN!', sting: 'panel2' },
      { art: 'beloved', caption: '', speech: 'It is a TRAGEDY! Why are they LAUGHING? Why do they LOVE me? STOP IT!', sting: 'zorvane' },
      { art: 'lastcall', caption: '', starring: true, speech: { jet: 'So, Vivian. What’s shooting Monday?', rosa: 'I would like it noted that I never once took off the mask.', arjun: 'Correct about everything. And this time somebody said thank you!', chip: 'They want me for the sequel! I’m playing ME!', eight: 'I have joined the union. I AM the union.' }, sting: 'panel2' },
    ],
  },
  photo: { art: 'standingovation', alt: '{full} takes a bow with the whole crew in front of the palace, while Emperor Zorvane lies face down in his own cape' },
  review: (stars, r, dead) => stars === 5 ? { head: 'The Emperor has no close', body: 'Nine galaxies tuned in for the end of the world and got the funniest fall in motion picture history. Ten crew home, one tyrant flat, and not a dry eye stalk in the house.' }
    : r.crew === 10 ? { head: 'All ten home in time for the credits', body: `It took ${r.takes} takes, and one of them was mostly shouting, but our star has emptied the palace and filled every seat in the galaxy.` }
    : r.crew === 0 ? { head: 'Tyrant toppled, crew still upstairs', body: 'A magnificent victory, marred only by ten people on various balconies asking whether anybody was coming back.' }
    : stars >= 3 ? { head: 'Galaxy laughs itself hoarse', body: `The villain fell over his cape and ${dead === 1 ? 'one member of the crew has' : `${dead} of the crew have`} been left behind to sweep up. We laughed until the third thing.` }
    : { head: 'Final reel just about reaches the end', body: 'Our star was trodden on, set alight and shown to the wrong seat. Then the Emperor fell over. We are calling it a triumph.' },
};
export const REELS: Reel[] = [stagehands, invaders, anthill, horror, gothic, ooze, lizards, funfair, shopping, lunacy, impostors, leadingLady, finalReel];
