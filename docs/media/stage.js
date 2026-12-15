'use strict';
const $ = selector => document.querySelector(selector);
const video = $('video'), audio = $('audio');
const lead = $('#play'), play = $('#audition'), seek = $('.wave input');
const clips = [
  ['ENG0 / 矩阵参考', 'MIDI 70 · 用 64 个振动模态的浮点矩阵模型计算琴弦运动。', 0, 5],
  ['ENG1 / 二阶递推', 'MIDI 70 · 使用定点二阶递推。选中的 48 个模态中，有 1 个因量化稳定性限制而静音。', 6, 5],
  ['长笛 / 实验预设', '八个音高的连奏示例。留意起音的微小弯音和相邻音符之间的重叠。', 0, 19.03]
];
let index = 0, frame;
const tabs = [...document.querySelectorAll('.tabs button')];
const bars = peaks[0].map(() => $('#bars').appendChild(document.createElement('i')));
function sync() {
  const [, , start, length] = clips[index];
  const elapsed = Math.min(length, Math.max(0, audio.currentTime - start));
  seek.value = Math.round(elapsed * 1000);
  seek.setAttribute('aria-valuetext', elapsed.toFixed(1) + ' 秒');
  $('#time').textContent = elapsed.toFixed(1) + ' / ' + length.toFixed(1) + ' s';
  bars.forEach((bar, i) => bar.classList.toggle('played', i < elapsed * bars.length / length));
}
function tick() {
  sync();
  if (audio.currentTime >= clips[index][2] + clips[index][3]) audio.pause();
  if (!audio.paused) frame = requestAnimationFrame(tick);
}
function listen() {
  video.pause();
  const [, , start, length] = clips[index];
  if (audio.currentTime < start || audio.currentTime >= start + length - .01) audio.currentTime = start;
  audio.play().catch(err => {
    if (err.name !== 'AbortError') $('#note').textContent = '音频加载失败，可下载原文件试听。';
  });
}
function select(next) {
  const resume = !audio.paused;
  audio.pause();
  const previous = index;
  index = next;
  const [label, description, start, length] = clips[index];
  if ((previous === 2) !== (index === 2)) audio.src = index === 2 ? 'flute-legato.mp3' : 'piano-ab.mp3';
  $('#audiofile').href = audio.src;
  $('#audiofile').textContent = index === 2 ? '下载长笛 ↓' : '下载钢琴 A/B ↓';
  $('#engine').textContent = label;
  $('#note').textContent = description;
  tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === index)));
  bars.forEach((bar, i) => bar.style.height = peaks[index][i] + '%');
  seek.max = Math.round(length * 1000);
  audio.currentTime = start;
  sync();
  if (resume) listen();
}
tabs.forEach((tab, i) => tab.onclick = () => select(i));
play.onclick = () => audio.paused ? listen() : audio.pause();
seek.oninput = () => { audio.currentTime = clips[index][2] + Number(seek.value) / 1000; sync(); };
audio.onplay = () => { play.textContent = 'Ⅱ　暂停'; cancelAnimationFrame(frame); tick(); };
audio.onpause = () => { play.textContent = '▶　试听'; cancelAnimationFrame(frame); sync(); };
audio.ontimeupdate = () => { if (audio.currentTime >= clips[index][2] + clips[index][3]) audio.pause(); };
video.onplay = () => { audio.pause(); lead.textContent = 'Ⅱ　暂停实机演奏'; };
video.onpause = () => { lead.textContent = '▶　播放实机演奏'; };
lead.onclick = () => video.paused ? video.play() : video.pause();
document.querySelectorAll('[data-cue]').forEach(button => button.onclick = () => {
  video.currentTime = Number(button.dataset.cue);
  video.play();
});
select(0);
