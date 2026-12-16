// Работа с localStorage: сохранение своих задач и прогресса
const STORAGE_KEYS = {
  CUSTOM_TASKS: 'examPrep_customTasks',
  PROGRESS: 'examPrep_progress'
};

const Storage = {
  // ---------- СВОИ ЗАДАЧИ ----------
  getCustomTasks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_TASKS)) || [];
    } catch (e) { return []; }
  },

  saveCustomTasks(tasks) {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_TASKS, JSON.stringify(tasks));
  },

  addCustomTask(task) {
    const tasks = this.getCustomTasks();
    tasks.push(task);
    this.saveCustomTasks(tasks);
  },

  deleteCustomTask(id) {
    const tasks = this.getCustomTasks().filter(t => t.id !== id);
    this.saveCustomTasks(tasks);
  },

  // ---------- ПРОГРЕСС ----------
  getProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROGRESS)) || {};
    } catch (e) { return {}; }
  },

  // ключ: `${level}_${subject}_${taskId}` -> { correct: bool, attempts: n }
  saveAnswer(level, subject, taskId, isCorrect) {
    const progress = this.getProgress();
    const key = `${level}_${subject}_${taskId}`;
    const prev = progress[key] || { correct: 0, attempts: 0 };
    progress[key] = {
      correct: prev.correct + (isCorrect ? 1 : 0),
      attempts: prev.attempts + 1,
      lastCorrect: isCorrect
    };
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  },

  getStats(level, subject, tasks) {
    const progress = this.getProgress();
    let totalAttempts = 0, totalCorrect = 0, solved = 0;
    tasks.forEach(task => {
      const key = `${level}_${subject}_${task.id}`;
      const p = progress[key];
      if (p) {
        totalAttempts += p.attempts;
        totalCorrect += p.correct;
        if (p.lastCorrect) solved++;
      }
    });
    return { totalAttempts, totalCorrect, solved, total: tasks.length };
  },

  resetProgress() {
    localStorage.removeItem(STORAGE_KEYS.PROGRESS);
  }
};