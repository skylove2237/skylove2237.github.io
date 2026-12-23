// Nhạc nền tự tổng hợp, 120 BPM, 15 giây (không dùng mẫu có bản quyền).
import {writeFileSync} from 'node:fs';
const sr = 44100, N = sr * 15, L = new Float32Array(N), R = new Float32Array(N);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const add = (t, len, f, pan = 0) => {
  const s = Math.floor(t * sr);
  for (let i = 0; i < len * sr && s + i < N; i++) {
    const v = f(i / sr);
    L[s + i] += v * (1 - Math.max(0, pan));
    R[s + i] += v * (1 + Math.min(0, pan));
  }
};
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const T = 2 * Math.PI;
const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]];
for (let beat = 0; beat < 30; beat++) {
  const t = beat * 0.5, c = chords[Math.floor(beat / 4) % 4], last = beat >= 28;
  if (beat >= 2 && !last) add(t, 0.3, (x) => 0.5 * Math.sin(T * (48 * x + 9 * (1 - Math.exp(-x * 28)))) * Math.exp(-x * 11));
  if (beat >= 6 && beat % 2 === 1 && !last) add(t, 0.18, (x) => 0.16 * rnd() * Math.exp(-x * 26));
  if (beat >= 6 && !last) for (const o of [0, 0.25]) add(t + o, 0.05, () => 0.035 * rnd(), 0.3);
  if (beat % 4 === 0) for (const n of c) add(t, 2.3, (x) => 0.035 * (Math.sin(T * hz(n) * x) + 0.4 * Math.sin(T * hz(n) * 1.004 * x)) * Math.min(1, x * 12) * Math.exp(-x * 0.9));
  if (!last) [0, 0.25].forEach((o, k) => {
    const n = c[(beat * 2 + k * 3) % 4] + 12;
    add(t + o, 0.7, (x) => 0.1 * (Math.sin(T * hz(n) * x) + 0.3 * Math.sin(T * hz(n) * 3 * x) * Math.exp(-x * 14)) * Math.exp(-x * 6), k ? 0.4 : -0.4);
  });
  if (beat >= 2 && !last) add(t + (beat % 2 ? 0.25 : 0), 0.32, (x) => 0.2 * Math.sin(T * hz(c[0] - 12) * x) * Math.min(1, x * 90) * Math.exp(-x * 5));
}
for (const t of [3, 6, 9, 12]) add(t - 0.25, 0.4, (x) => 0.09 * rnd() * Math.sin((Math.PI * x) / 0.4) ** 2);
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(sr, 24);
buf.writeUInt32LE(sr * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const g = Math.min(1, (N - i) / (sr * 0.8));
  buf.writeInt16LE(Math.round(Math.tanh(L[i] * 1.3) * g * 30000), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.tanh(R[i] * 1.3) * g * 30000), 46 + i * 4);
}
writeFileSync(process.argv[2], buf);
