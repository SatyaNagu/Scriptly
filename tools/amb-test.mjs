// Measures the loudness of each background sound alone, and writes a short sample of each to listen to.
import { ambience } from '../kit/ambience.mjs';
import { writeFileSync } from 'node:fs';
const SR = 48000, out = process.argv[2];
for (const [name, set, mood] of [['rain', 'park', ['rain']], ['storm', 'park', ['storm']], ['wind', 'mountains', []], ['waves', 'beach', []], ['fireworks', 'park', ['fireworks']]]) {
  const film = { DURATION: 12, scenes: [{ s0: 0, set, mood }] }, next = ambience(film, SR), n = SR * 12, buf = new Int16Array(n * 2);
  let sq = 0, peak = 0; for (let i = 0; i < n; i++) { const [l, r] = next(i); sq += l * l + r * r; peak = Math.max(peak, Math.abs(l), Math.abs(r)); buf[i * 2] = Math.max(-1, Math.min(1, l)) * 32767; buf[i * 2 + 1] = Math.max(-1, Math.min(1, r)) * 32767; }
  const rms = Math.sqrt(sq / (2 * n));
  console.log(name.padEnd(10), 'rms', (20 * Math.log10(rms)).toFixed(1), 'dBFS  peak', (20 * Math.log10(peak)).toFixed(1), 'dBFS');
  if (out) { const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + n * 4, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(n * 4, 40);
    writeFileSync(`${out}/${name}.wav`, Buffer.concat([h, Buffer.from(buf.buffer)])); }
}
