// Хранит статистику по каждой задаче: попытки, правильные, "проблемные"
const KEY = 'exam-prep-progress';

export function loadProgress() {
  return JSON.parse(localStorage.getItem(KEY) || '{}');
}

export function saveProgress(p) {
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function recordAttempt(taskId, isCorrect) {
  const p = loadProgress();
  if (!p[taskId]) p[taskId] = { attempts: 0, correct: 0, lastWrong: false };
  p[taskId].attempts++;
  if (isCorrect) p[taskId].correct++;
  p[taskId].lastWrong = !isCorrect;
  saveProgress(p);
}

export function getOverallStats(tasks) {
  const p = loadProgress();
  let totalAttempts = 0, totalCorrect = 0;
  const byTopic = {};
  for (const t of tasks) {
    const s = p[t.id];
    if (!s) continue;
    totalAttempts += s.attempts;
    totalCorrect += s.correct;
    byTopic[t.topic] = byTopic[t.topic] || { attempts: 0, correct: 0 };
    byTopic[t.topic].attempts += s.attempts;
    byTopic[t.topic].correct += s.correct;
  }
  return { totalAttempts, totalCorrect, byTopic };
}

export function resetProgress() {
  localStorage.removeItem(KEY);
}