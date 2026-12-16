// Writes "8 Scriptly/Everything you can write.md": every place, thing, action, feeling, outfit and effect the studio knows,
// read from the live library so the list is never out of date.   node tools/library-list.js
globalThis.window = globalThis; globalThis.el = () => ({}); globalThis.picPlace = () => ({});
const fs = require('fs'), path = require('path'), KIT = path.join(__dirname, '..', 'kit');
for (const f of ['story.js', 'sets.js', 'things.js', 'places-indoor.js', 'places-outdoor.js', 'places-more.js', 'places-extra.js', 'places-plus.js', 'things-more.js', 'things-extra.js', 'things-plus.js', 'things-home.js', 'things-animals.js', 'hinglish.js']) {
  try { require(path.join(KIT, f)); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } }
const S = globalThis.Story, P = Object.values(S.places).filter(p => !p.mine), T = Object.values(S.things).filter(t => !t.mine);
const words = (ws, n = 4) => ws.filter(w => /^[\x20-\x7E]+$/.test(w)).slice(0, n).map(w => '`' + w + '`').join(', ');
const row = (a, b) => `| ${a} | ${b} |`;
let md = `# Everything you can write\n\nThe studio knows **${P.length} places** and **${T.length} things**, plus everything you add from your own pictures.\n`
  + `This list is made from the studio itself (\`node Workshop/studio/tools/library-list.js\`), so it is always up to date.\n\n`;

md += `## The four kinds of line\n\n| You write | What happens |\n|---|---|\n`
  + row('`# Title`', 'The title card') + '\n' + row('`[cafe, evening]`', 'A new scene: a place, and the light or weather') + '\n'
  + row('A plain line', 'The storyteller says it') + '\n' + row('`Riya: ...`', 'Riya says it, in her own voice') + '\n'
  + row('`Riya (text): ...`', 'A text message on a phone screen, read in her voice') + '\n'
  + row('`Riya sits`', 'A stage direction, in plain English (see below)') + '\n' + row('`== 3 saal baad ==`', 'A card between moments') + '\n'
  + row('`Close up on Riya` / `Wide shot` / `Two shot`', 'Choose the camera for the next line') + '\n'
  + row('`... | Your own caption`', 'Write the caption yourself (after a |)') + '\n'
  + row('`[laughter]` `[sigh]` `[surprise-oh]`', 'A laugh, sigh or gasp inside a spoken line') + '\n\n'
  + `Lines can be in Hindi letters (हिंदी) or in English letters (Hinglish): Hinglish is turned into Hindi letters for the voice, and the caption keeps what you typed.\n\n`;

md += `## Places (write the first word inside [ ])\n\n| Place | Words that find it |\n|---|---|\n` + P.map(p => row(p.name, words(p.words, 5))).join('\n') + '\n\n';
md += `## Light and weather (add inside the [ ] after the place)\n\n`
  + `\`day\`, \`evening\` (also sunset, sunrise), \`night\`, \`rain\`, \`storm\` (rain, lightning and thunder), \`snow\`, \`fog\`, \`wind\` (falling leaves), \`petals\`, \`hearts\`, \`confetti\`, \`fireworks\`, \`crowd\` (people walking past), \`flashback\` (old-photo colours), \`dream\` (soft white edges).\n`
  + `Example: \`[beach, night, fireworks]\`. Rain, storm, wind, the sea and fireworks also add background sound.\n\n`;

const kind = t => t.wear ? 'wear' : t.ground ? 'ground' : 'hand';
md += `## Things to hold: \`Riya has a guitar\`\n\n` + T.filter(t => kind(t) === 'hand').map(t => `**${t.name}** (${words(t.words, 3)})`).join(' · ') + '\n\n';
md += `## Things to wear: \`Aman wears sunglasses\` (they stay on until \`Aman takes off the sunglasses\`)\n\n` + T.filter(t => kind(t) === 'wear').map(t => `**${t.name}** (${words(t.words, 3)})`).join(' · ') + '\n\n';
md += `## Things beside a person: \`Riya has a dog\`\n\n` + T.filter(t => kind(t) === 'ground').map(t => `**${t.name}** (${words(t.words, 3)})`).join(' · ') + '\n\n'
  + `\`Riya has nothing\` empties her hands. Things the story mentions in Hindi (like "नीली छतरी") are often put in a hand by themselves.\n\n`;

md += `## Clothes: \`Riya wears a red saree\`\n\n`
  + Object.entries(S.GARMENTS).map(([k, ws]) => '`' + ws[0] + '`').join(', ') + '.\n\nColours: ' + Object.keys(S.COLOURS).map(c => '`' + c + '`').join(', ')
  + '.\nClothes stay on in the scenes after, until changed. Names like Doctor, Police, Pandit, Dulhan and Dulha get their clothes by themselves.\n\n';

md += `## Actions\n\n| Write | What they do |\n|---|---|\n` + [
  ['`Riya walks in` / `walks out` / `runs in` / `runs out`', 'Comes into or leaves the scene'], ['`Riya sits` / `stands` / `kneels` / `sleeps` / `falls`', 'Changes how she is, until changed again'],
  ['`Riya dances`', 'Dances until she stands'], ['`Riya waves` / `jumps` / `claps` / `nods` / `shakes her head` / `laughs` / `thinks`', 'A short piece of acting'],
  ['`Riya folds her hands` / `prays`', 'Namaste, or prays with eyes closed'], ['`Riya eats` / `drinks` / `cooks` / `writes` / `reads` / `sings`', 'A short piece of acting'],
  ['`Riya points at Aman` / `hugs Aman` / `slaps Aman` / `feeds Aman`', 'Acting towards someone'], ['`Riya gives Aman a flower`', 'The thing moves from her hand to his'],
  ['`Riya shakes hands with Aman`', 'A handshake'], ['`Riya touches Dadi\'s feet`', 'Bows down; Dadi blesses her'],
  ['`Riya holds hands with Aman`', 'They stand close, holding hands, until `Riya lets go`'], ['`Riya talks on the phone` / `calls Aman`', 'Phone at the ear until `Riya hangs up`'],
  ['`Riya looks at Aman` / `turns away`', 'Where she looks'], ['`Riya and Aman walk in` (or sit, dance, are happy, hold hands)', 'Two people at once'],
].map(([a, b]) => row(a, b)).join('\n') + '\n\n';
md += `## Feelings: \`Riya is shy\` (lasts until changed, \`Riya is fine\` ends it)\n\n` + Object.entries(S.FEELINGS).filter(([k]) => k !== 'normal').map(([k, ws]) => '`' + ws[0] + '`').join(', ') + '.\n\n';
md += `## Who is in the story\n\nAny name works. The studio guesses man or woman from the name (you can change the clothes and voice by clicking their card).\n`
  + `Family names like Mummy, Papa, Dadi, Nani, Dada are drawn older; Bunty, Chhotu, Munni, Pinky are drawn as children.\n\n`;
md += `## Your own pictures\n\nAnything missing: add your own picture as a place or a thing in the studio, give it a name, and write that name like any other.\n`;
const out = path.join(KIT, '..', '..', '..', '8 Scriptly', 'Everything you can write.md');
fs.writeFileSync(out, md, 'utf8'); console.log(`wrote ${out}: ${P.length} places, ${T.length} things`);
