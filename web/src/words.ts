// The word book: everything a person can do or feel, the light and the weather, and the camera, as tiles the picker shows.
// Each one writes a line the story reader understands; "also" holds the other ways of saying it, which search finds too.
// {who} is the person chosen at the top of the picker, {other} is someone else in the story.

export interface WordTile { key: string; label: string; line: string; also: string[]; group: string; air?: string }

const DO: [string, [string, string, string][]][] = [
  ['Moving', [
    ['walks in', '{who} walks in', 'comes in, enters, arrives, aata hai, aayi, shows up, comes home, returns'],
    ['walks out', '{who} walks out', 'leaves, goes away, exits, chala jata hai, walks off, storms out'],
    ['runs in', '{who} runs in', 'comes running, rushes in'],
    ['runs away', '{who} runs away', 'runs out, rushes out, runs off'],
    ['sits', '{who} sits', 'sits down, takes a seat, baith'],
    ['stands up', '{who} stands up', 'gets up, rises, stands'],
    ['kneels', '{who} kneels', 'goes down on one knee, proposes, sits on the floor'],
    ['sleeps', '{who} sleeps', 'lies down, falls asleep, naps, so jata hai'],
    ['wakes up', '{who} wakes up', 'gets up, jaagta hai'],
    ['falls', '{who} falls', 'falls down, trips, faints, gir'],
    ['dances', '{who} dances', 'naachta hai, starts dancing'],
    ['jumps', '{who} jumps', 'jumps with joy, uchhalta hai'],
    ['bends down', '{who} bends down', 'picks something up, jhukta hai'],
    ['climbs the stairs', '{who} climbs the stairs', 'goes upstairs, comes downstairs, seedhiyan'],
    ['rides the scooter', '{who} rides the scooter', 'rides a bike, motorbike, cycle, horse, elephant, camel, scooty chalata hai (they sit on it)'],
    ['drives the car', '{who} drives the car', 'taxi, truck, auto, tractor, jeep, ambulance, van, gaadi chalata hai (they sit inside)'],
    ['gets off', '{who} gets off the scooter', 'gets out of the car, utarta hai'],
    ['drives', '{who} drives', 'steering only, no car shown'],
    ['swims', '{who} swims', 'is swimming, goes swimming, tairta hai'],
  ]],
  ['With someone', [
    ['hugs', '{who} hugs {other}', 'embraces, cuddles, gale lagta hai, hug, carries, lifts'],
    ['holds hands', '{who} holds hands with {other}', 'takes her hand, haath pakadta hai, pulls'],
    ['lets go', '{who} lets go', 'lets go of her hand, haath chhodta hai'],
    ['shakes hands', '{who} shakes hands with {other}', 'handshake, haath milata hai'],
    ['gives a rose', '{who} gives {other} a rose', 'gives a gift, hands over, deta hai, gives a ring'],
    ['feeds', '{who} feeds {other}', 'khilata hai, feeds her a laddoo'],
    ['touches feet', "{who} touches {other}'s feet", 'pair chhuta hai, takes blessings'],
    ['looks at', '{who} looks at {other}', 'stares at, watches, sees, smiles at, dekhta hai, turns to'],
    ['turns away', '{who} turns away', 'looks away, munh pher leta hai'],
    ['slaps', '{who} slaps {other}', 'hits, smacks, thappad'],
    ['pushes', '{who} pushes {other}', 'shoves, dhakka'],
    ['points', '{who} points at {other}', 'points to, ishara karta hai'],
    ['dances with', '{who} dances with {other}', 'dance together, saath naachte hain'],
    ['kisses', '{who} kisses {other} on the cheek', 'kiss, peck, chumma, gives a kiss'],
    ['cries on shoulder', "{who} cries on {other}'s shoulder", 'weeps on, sobs on, kandhe pe rota hai'],
    ['holds face', "{who} holds {other}'s face", 'cups her cheeks, touches her face'],
    ['runs to', '{who} runs to {other}', 'rushes to, dashes to, daud ke aata hai'],
    ['toast', '{who} toasts with {other}', 'cheers, raises her cup, clinks glasses'],
    ['head on shoulder', "{who} puts her head on {other}'s shoulder", 'leans on, rests her head, kandhe pe sar'],
    ['pats', '{who} pats {other} on the back', 'pats her head, shabaash, comforts'],
    ['high five', '{who} high fives {other}', 'gives a high five, taali'],
    ['wipes tears', "{who} wipes {other}'s tears", 'aansu ponchhta hai, comforts'],
    ['plays holi', '{who} plays holi with {other}', 'throws colour, pichkari, rang'],
    ['puts colour', '{who} puts colour on {other}', 'gulal, abir, rang lagata hai'],
    ['puts sindoor', '{who} puts sindoor on {other}', "fills her maang, sindoor daan, wedding"],
    ['carries', '{who} carries {other}', 'lifts, picks her up, holds her in his arms, god mein uthata hai'],
    ['proposes', '{who} proposes to {other}', 'goes down on one knee, asks her to marry him, ring (the ring appears in hand)'],
    ['flying kiss', '{who} blows a kiss to {other}', 'gives a flying kiss, sends a kiss'],
    ['ties rakhi', '{who} ties rakhi to {other}', 'raksha bandhan, rakhi bandhti hai'],
    ['garlands', '{who} garlands {other}', 'varmala, puts a garland on, mala pehnata hai'],
  ]],
  ['Hands and face', [
    ['waves', '{who} waves', 'waves her hand, says bye, says hello, raises her hand, haath hilata hai'],
    ['folds hands', '{who} folds her hands', 'namaste, greets, joins her hands, bows'],
    ['claps', '{who} claps', 'claps her hands, applauds, taali'],
    ['nods', '{who} nods', 'says yes, nods her head, agrees, haan mein sir'],
    ['shakes head', '{who} shakes her head', 'says no, refuses, disagrees, naa mein sir'],
    ['laughs', '{who} laughs', 'giggles, chuckles, bursts out laughing, hasta hai'],
    ['smiles', '{who} smiles', 'grins, winks, beams, muskurata hai'],
    ['cries', '{who} cries', 'weeps, sobs, in tears, bursts into tears, rota hai'],
    ['thinks', '{who} thinks', 'waits, remembers, wonders, looks out of the window, daydreams, sochta hai'],
    ['knocks', '{who} knocks on the door', 'darwaza khatkhatata hai'],
    ['rings the bell', '{who} rings the bell', 'doorbell, temple bell, ghanti bajata hai'],
    ['hands on hips', '{who} puts her hands on her hips', 'angry stance, kamar pe haath'],
    ['opens the door', '{who} opens the door', 'closes the door, opens the window, switches on the light, opens the gift'],
    ['salutes', '{who} salutes', 'gives a salute, salaam'],
    ['shrugs', '{who} shrugs', "says I don't know, pata nahi"],
    ['facepalm', '{who} hits her forehead', 'facepalms, holds her head, sir pakad leta hai'],
    ['covers ears', '{who} covers her ears', 'blocks her ears, kaan band karta hai'],
    ['crosses arms', '{who} crosses her arms', 'folds her arms, haath baandh ke'],
    ['checks the time', '{who} checks the time', 'looks at her watch, ghadi dekhta hai'],
    ['celebrates', '{who} celebrates', 'cheers, raises both hands, wins, khushi se uchhalta hai'],
  ]],
  ['Doing things', [
    ['eats', '{who} eats', 'has food, has lunch, has dinner, khaata hai'],
    ['drinks', '{who} drinks', 'sips chai, has tea, drinks water, peeta hai'],
    ['cooks', '{who} cooks', 'makes food, makes chai, stirs, khana banata hai'],
    ['writes', '{who} writes', 'writes a letter, takes notes, likhta hai'],
    ['reads', '{who} reads', 'is reading, padhta hai'],
    ['sings', '{who} sings', 'hums, gaata hai'],
    ['prays', '{who} prays', 'puja karta hai, closes her eyes and prays'],
    ['plays the guitar', '{who} plays the guitar', 'plays the flute, plays music, plays cricket, plays football (the thing appears in her hand)'],
    ['types on a laptop', '{who} types on her laptop', 'works on the laptop, is typing'],
    ['takes a photo', '{who} takes a photo', 'takes a selfie, clicks a picture'],
    ['throws', '{who} throws the ball', 'kicks the ball, tosses it, phenkta hai'],
    ['reads a letter', '{who} reads the letter', 'reads the book, reads the newspaper (anything named appears in hand)'],
    ['sits on a seat', '{who} sits on the bench', 'sofa, chair, bed, steps, wall, charpai, rock, stool: that seat is drawn under her'],
    ['plays a mobile game', '{who} plays a game on her phone', 'plays pubg, bgmi, free fire, ludo, is gaming (the game fills the screen)'],
    ['checks phone', '{who} checks her phone', 'scrolls the phone, looks at the phone, counts the money'],
    ['opens a gift', '{who} opens the gift', 'unwraps the gift, opens the box'],
    ['packs a bag', '{who} packs her suitcase', 'packs the bag, saamaan baandhta hai'],
    ['twirls', '{who} twirls', 'spins, ghoomti hai, does a twirl'],
    ['blows candles', '{who} blows out the candles', 'makes a wish, birthday (the cake appears)'],
    ['whistles', '{who} whistles', 'seeti bajata hai'],
    ['flies a kite', '{who} flies a kite', 'patang udata hai, Makar Sankranti'],
    ['swings', '{who} swings on the jhoola', 'swing, jhoola jhoolti hai, sawan'],
    ['does yoga', '{who} does yoga', 'exercises, works out, push ups, jogs'],
    ['irons clothes', '{who} irons clothes', 'press, istri karta hai'],
    ['rolls rotis', '{who} rolls rotis', 'belan, makes chapati, roti belti hai'],
    ['sews', '{who} sews', 'silai, stitches, sewing machine'],
    ['applies mehendi', '{who} applies mehendi', 'mehndi lagati hai, henna'],
    ['eats jalebi', '{who} eats jalebi', 'eats pani puri, eats samosa, eats cake (the food appears)'],
    ['sweeps', '{who} sweeps the floor', 'cleans the house, jhadu lagata hai, mops (a broom appears)'],
    ['cuts the cake', '{who} cuts the cake', 'birthday cake, cake kaatta hai'],
    ['lights a diya', '{who} lights a diya', 'lights the candles, diya jalata hai, Diwali'],
    ['plays the flute', '{who} plays the flute', 'bansuri, dhol, violin, tabla, harmonium'],
  ]],
  ['Phone', [
    ['calls', '{who} calls {other}', 'phones, rings, talks on the phone, picks up the phone, phone karta hai'],
    ['hangs up', '{who} hangs up', 'ends the call, cuts the call, puts the phone down'],
    ['texts', '{who} texts {other}', 'messages, chats with, sends a message'],
    ['a text message', '{who} (text): Kahan ho?', 'message on the phone screen, sms, chat, whatsapp'],
  ]],
  ['Camera and cards', [
    ['close up', 'Close up on {who}', 'zoom in, close shot, face'],
    ['wide shot', 'Wide shot', 'long shot, show the place, zoom out'],
    ['two shot', 'Two shot', 'both of them, two people'],
    ['slow motion', 'Slow motion', 'slow mo, the next moment plays slowly'],
    ['split screen', 'Split screen', 'phone call shown side by side (happens by itself on a call)'],
    ['journey on a map', 'Journey: Delhi to Jaipur, 800 km', 'safar, trip: the route draws itself, the ride travels it, the km count up'],
    ['time card', '== 3 saal baad ==', 'years later, kuch din baad, title card, chapter'],
  ]],
];

const FEEL_NAMES: Record<string, string> = { crying: 'in tears', laughing: 'laughing', love: 'in love', normal: 'calm again' };
const AIR_NAMES: Record<string, string> = { day: 'day', evening: 'evening', night: 'night', rain: 'rain', snow: 'snow', fog: 'fog', fireworks: 'fireworks', petals: 'petals falling', leaves: 'wind and leaves',
  hearts: 'hearts', confetti: 'confetti', crowd: 'a crowd', storm: 'storm', flashback: 'flashback', dream: 'dream' };
const plain = (ws: string[]) => ws.filter(w => /^[\x20-\x7E]+$/.test(w));

/** Every tile, built from the reader's own word lists where it has them, so the book never says what the story can't do. */
export function wordTiles(): WordTile[] {
  const out: WordTile[] = [];
  for (const [group, list] of DO) for (const [label, line, also] of list) out.push({ key: group + ':' + label, label, line, also: also.split(/,\s*/), group });
  const F = (Story as unknown as { FEELINGS: Record<string, string[]> }).FEELINGS;
  for (const k of Object.keys(F)) { const ws = plain(F[k]); const word = k === 'love' ? 'in love' : k === 'normal' ? 'calm' : k === 'crying' ? 'crying' : ws[0] || k;
    out.push({ key: 'feel:' + k, label: FEEL_NAMES[k] || k, line: '{who} is ' + word, also: ws.filter(w => w !== word), group: 'Feelings' }); }
  const M = Story.MOODS as unknown as Record<string, string[]>;
  for (const k of Object.keys(AIR_NAMES)) if (M[k]) out.push({ key: 'air:' + k, label: AIR_NAMES[k], line: '', also: plain(M[k]).filter(w => w !== k), group: 'Light and weather', air: k });
  return out;
}
export const WORD_GROUPS = ['Moving', 'With someone', 'Hands and face', 'Doing things', 'Feelings', 'Phone', 'Light and weather', 'Camera and cards'];
