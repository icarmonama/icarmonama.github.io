const flow = {
  alarm: { kind: 'NATIVE ALARM INTEGRATION', title: 'AlarmService', text: 'Requests AlarmKit authorisation, cancels the previous saved alarm, and schedules a new one. The alarm’s stop intent is IniciarRetoIntent.', files: ['AlarmService.swift', 'AlarmManager.shared'], benefit: 'The current implementation schedules a one-off alarm and stores its identifier and selected time in UserDefaults.' },
  intent: { kind: 'SYSTEM → APP HANDOFF', title: 'IniciarRetoIntent', text: 'A LiveActivityIntent configured for immediate foreground execution. Its perform() method sets the iniciarReto flag in UserDefaults.', files: ['IniciaRetoIntent.swift', 'LiveActivityIntent', 'iniciarReto'], benefit: 'The native alarm action communicates a pending challenge to the app through a persisted flag.' },
  home: { kind: 'SWIFTUI PRESENTATION', title: 'ContentView', text: 'Observes the pending flag through @AppStorage and checks it when the screen appears or the app becomes active. It presents RetoView as a full-screen cover.', files: ['ContentView.swift', '@AppStorage', '.fullScreenCover'], benefit: 'The home view coordinates navigation, the alarm sheet, and refreshing progress when a challenge closes.' },
  challenge: { kind: 'CHALLENGE COORDINATION', title: 'RetoView', text: 'Asks GeneradorCartas for three cards and starts the timer when one is selected. CameraManager handles the camera session and photo capture; a successful image moves the view to the result screen.', files: ['RetoView.swift', 'GeneradorCartas.swift', 'CameraManager.swift'], benefit: 'Card selection, elapsed time, and the captured image are explicit view state. This version completes a challenge on photo capture without recognising the object automatically.' },
  result: { kind: 'PROGRESS & LOCAL DATA', title: 'Progress services', text: 'The result updates completion time, per-object learning, points, and the daily streak, then stores the photo and challenge metadata in history.', files: ['TiempoManager', 'AprendizajeObjetosManager', 'RachaManager', 'HistorialManager'], benefit: 'The reward is guarded against duplicate application. Time records and preferences are stored locally; photo history uses JPEG files and a JSON index.' }
};
document.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => {
  const detail = flow[button.dataset.step];
  document.querySelectorAll('[data-step]').forEach(item => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  document.getElementById('flow-kind').textContent = detail.kind;
  document.getElementById('flow-title').textContent = detail.title;
  document.getElementById('flow-text').textContent = detail.text;
  document.getElementById('flow-benefit').textContent = detail.benefit;
  document.getElementById('flow-files').replaceChildren(...detail.files.map(file => {
    const item = document.createElement('code'); item.textContent = file; return item;
  }));
}));
const timeInput = document.getElementById('attempt-times');
const baseInput = document.getElementById('base-difficulty');
const names = { green: 'Green · Easy', yellow: 'Yellow · Medium', red: 'Red · Hard' };
function renderLearning() {
  const raw = timeInput.value.trim();
  const parts = raw === '' ? [] : raw.split(',').map(part => part.trim());
  const valid = parts.every(part => /^\d+$/.test(part) && Number.isSafeInteger(Number(part)) && Number(part) <= 86400);
  timeInput.setAttribute('aria-invalid', String(!valid));
  document.getElementById('times-error').textContent = valid ? '' : 'Use whole seconds between 0 and 86,400, separated by commas.';
  const result = document.getElementById('effective-difficulty');
  const reason = document.getElementById('learning-reason');
  const medianText = document.getElementById('median-detail');
  if (!valid) {
    result.textContent = 'Check the input'; result.className = 'difficulty'; reason.textContent = 'Correct the times to calculate the difficulty.'; medianText.textContent = ''; document.getElementById('retained-times').replaceChildren(); return;
  }
  const retained = parts.map(Number).slice(-5);
  const sorted = [...retained].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length === 0 ? null : sorted.length % 2 ? sorted[mid] : Math.floor((sorted[mid - 1] + sorted[mid]) / 2);
  const learned = retained.length >= 3;
  const difficulty = learned ? (median < 45 ? 'green' : median <= 90 ? 'yellow' : 'red') : baseInput.value;
  result.textContent = names[difficulty]; result.className = 'difficulty ' + difficulty;
  reason.textContent = learned ? `Median ${median}s across the latest ${retained.length} attempts.` : `${retained.length} of 3 required attempts: keep the original difficulty.`;
  document.getElementById('retained-times').replaceChildren(...retained.map(seconds => {
    const item = document.createElement('span'); item.textContent = seconds + 's'; return item;
  }));
  medianText.textContent = sorted.length ? `Sorted times: ${sorted.join(', ')}. Median: ${median}s.${parts.length > 5 ? ' Earlier attempts were discarded.' : ''}` : 'No attempts recorded yet.';
}
timeInput.addEventListener('input', renderLearning);
baseInput.addEventListener('change', renderLearning);
document.querySelectorAll('[data-times]').forEach(button => button.addEventListener('click', () => { timeInput.value = button.dataset.times; renderLearning(); }));
const scoreTime = document.getElementById('score-time');
const scoreDifficulty = document.getElementById('score-difficulty');
function renderScore() {
  const seconds = Math.max(0, Math.min(3600, Math.floor(Number(scoreTime.value) || 0)));
  const multiplier = Number(scoreDifficulty.value);
  const score = Math.floor(Math.max(0, 100 - Math.floor(seconds / 10)) * multiplier);
  document.getElementById('score-value').textContent = String(score);
  document.getElementById('score-formula').textContent = `max(0, 100 − floor(${seconds} / 10)) × ${multiplier} → ${score}`;
}
scoreTime.addEventListener('input', renderScore);
scoreTime.addEventListener('change', () => { scoreTime.value = Math.max(0, Math.min(3600, Math.floor(Number(scoreTime.value) || 0))); renderScore(); });
scoreDifficulty.addEventListener('change', renderScore);
renderLearning(); renderScore();

const screenLinks = [...document.querySelectorAll('[data-shot]')];
const viewer = document.getElementById('screenshot-viewer');
let activeShot = 0;
function showShot(index) {
  activeShot = (index + screenLinks.length) % screenLinks.length;
  const link = screenLinks[activeShot];
  const figure = link.closest('figure');
  const thumb = link.querySelector('img');
  const full = document.getElementById('viewer-image');
  full.src = link.href;
  full.alt = thumb.alt;
  document.getElementById('viewer-title').textContent = figure.querySelector('figcaption strong').textContent;
  document.getElementById('viewer-caption').textContent = figure.querySelector('figcaption > span').textContent;
  document.getElementById('viewer-count').textContent = `${activeShot + 1} / ${screenLinks.length}`;
}
screenLinks.forEach((link, index) => link.addEventListener('click', event => {
  if (typeof viewer.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault(); showShot(index); viewer.showModal();
}));
document.getElementById('viewer-prev').addEventListener('click', () => showShot(activeShot - 1));
document.getElementById('viewer-next').addEventListener('click', () => showShot(activeShot + 1));
document.getElementById('viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); showShot(activeShot - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); showShot(activeShot + 1); }
});
document.querySelectorAll('[data-screen-filter]').forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.screenFilter;
  document.querySelectorAll('[data-screen-filter]').forEach(item => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  document.querySelectorAll('[data-screen-category]').forEach(figure => {
    figure.hidden = category !== 'all' && figure.dataset.screenCategory !== category;
  });
}));
