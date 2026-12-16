// ============ Константы ============
const LEVELS = {
  oge: { name: 'ОГЭ', subjects: ['math', 'physics', 'chemistry'] },
  ege: { name: 'ЕГЭ', subjects: ['math', 'physics', 'chemistry'] }
};
const SUBJECT_NAMES = {
  math: { oge: 'Математика', ege: 'Математика (профиль)' },
  physics: { oge: 'Физика', ege: 'Физика' },
  chemistry: { oge: 'Химия', ege: 'Химия' }
};

// ============ Помощники ============
function getAllTasks(level, subject) {
  const builtin = BUILTIN_TASKS.filter(t => t.level === level && t.subject === subject);
  const custom = Storage.getCustomTasks().filter(t => t.level === level && t.subject === subject);
  return [...builtin, ...custom];
}

function el(tag, html) {
  const e = document.createElement(tag);
  if (html !== undefined) e.innerHTML = html;
  return e;
}

const app = document.getElementById('app');
const breadcrumb = document.getElementById('breadcrumb');

function setBreadcrumb(parts) {
  breadcrumb.innerHTML = parts.map((p, i) => {
    if (i === parts.length - 1) return `<span>${p.label}</span>`;
    return `<a href="#" data-nav="${p.nav}">${p.label}</a>`;
  }).join(' → ');

  breadcrumb.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      navigate(a.dataset.nav);
    });
  });
}

// ============ Тема (тёмная/светлая) ============
const THEME_KEY = 'examPrep_theme';

function applyTheme(theme) {
  if (theme === 'dark') document.body.classList.add('dark');
  else document.body.classList.remove('dark');
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  let theme = saved;
  if (!theme) {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark' : 'light';
  }
  applyTheme(theme);

  document.getElementById('themeToggle').addEventListener('click', () => {
    const isDark = document.body.classList.contains('dark');
    const next = isDark ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });
}

// ============ Роутер ============
function navigate(route) {
  if (route === 'home') return renderHome();
  if (route === 'theory') return renderTheoryHome();

  const parts = route.split('/');
  const [level, subject, mode, slug] = parts;

  // theory-маршруты:
  if (level === 'theory') {
    // format: theory/{level}/{subject}  или theory/{level}/{subject}/{slug}
    const lvl = parts[1], sub = parts[2], sl = parts[3];
    if (!sub) return renderTheoryHome();
    if (!sl) return renderTheorySubject(lvl, sub);
    return renderTheoryArticle(lvl, sub, sl);
  }

  // обычные маршруты:
  if (level && !subject) return renderSubjectChoice(level);
  if (level && subject && !mode) return renderSubjectMenu(level, subject);
  if (mode === 'train') return renderTraining(level, subject);
  if (mode === 'add') return renderAddTask(level, subject);

  renderHome();
}

// ============ Главная ============
function renderHome() {
  setBreadcrumb([{ label: 'Главная', nav: 'home' }]);
  app.innerHTML = `<h2>Выбери уровень экзамена</h2>`;
  const cards = el('div', '');
  cards.className = 'cards';
  Object.entries(LEVELS).forEach(([key, lvl]) => {
    const c = el('div', `<h3>${lvl.name}</h3><p>${lvl.subjects.length} предмета</p>`);
    c.className = 'card';
    c.addEventListener('click', () => navigate(key));
    cards.appendChild(c);
  });
  app.appendChild(cards);
}

// ============ Выбор предмета ============
function renderSubjectChoice(level) {
  setBreadcrumb([
    { label: 'Главная', nav: 'home' },
    { label: LEVELS[level].name, nav: level }
  ]);
  app.innerHTML = `<h2>${LEVELS[level].name}: выбери предмет</h2>`;
  const cards = el('div', '');
  cards.className = 'cards';
  LEVELS[level].subjects.forEach(sub => {
    const count = getAllTasks(level, sub).length;
    const c = el('div',
      `<h3>${SUBJECT_NAMES[sub][level]}</h3><p>Задач в базе: ${count}</p>`);
    c.className = 'card';
    c.addEventListener('click', () => navigate(`${level}/${sub}`));
    cards.appendChild(c);
  });
  app.appendChild(cards);
}

// ============ Меню предмета ============
function renderSubjectMenu(level, subject) {
  setBreadcrumb([
    { label: 'Главная', nav: 'home' },
    { label: LEVELS[level].name, nav: level },
    { label: SUBJECT_NAMES[subject][level], nav: `${level}/${subject}` }
  ]);
  app.innerHTML = `<h2>${SUBJECT_NAMES[subject][level]} — ${LEVELS[level].name}</h2>`;

  const tasks = getAllTasks(level, subject);
  const stats = Storage.getStats(level, subject, tasks);

  const statsBox = el('div', `
    <div class="stats-grid">
      <div class="stat"><div class="stat-value">${tasks.length}</div><div class="stat-label">Всего задач</div></div>
      <div class="stat"><div class="stat-value">${stats.solved}</div><div class="stat-label">Решено верно</div></div>
      <div class="stat"><div class="stat-value">${stats.totalAttempts}</div><div class="stat-label">Попыток</div></div>
      <div class="stat"><div class="stat-value">${stats.totalAttempts ? Math.round(100 * stats.totalCorrect / stats.totalAttempts) : 0}%</div><div class="stat-label">Точность</div></div>
    </div>
  `);
  statsBox.className = 'stats';
  app.appendChild(statsBox);

  const actions = el('div', '');
  actions.className = 'actions';
  actions.innerHTML = `
    <button class="btn-primary" id="startBtn">▶ Начать тренировку</button>
    <button class="btn-secondary" id="theoryBtn">📖 Конспекты</button>
    <button class="btn-secondary" id="addBtn">➕ Добавить задачу</button>
    <button class="btn-danger" id="resetBtn">🗑 Сбросить прогресс</button>
  `;
  app.appendChild(actions);

  actions.querySelector('#startBtn').addEventListener('click', () =>
    navigate(`${level}/${subject}/train`));
  actions.querySelector('#theoryBtn').addEventListener('click', () =>
    navigate(`theory/${level}/${subject}`));
  actions.querySelector('#addBtn').addEventListener('click', () =>
    navigate(`${level}/${subject}/add`));
  actions.querySelector('#resetBtn').addEventListener('click', () => {
    if (confirm('Сбросить прогресс по всем предметам?')) {
      Storage.resetProgress();
      renderSubjectMenu(level, subject);
    }
  });
}

// ============ Тренировка ============
function renderTraining(level, subject) {
  setBreadcrumb([
    { label: 'Главная', nav: 'home' },
    { label: LEVELS[level].name, nav: level },
    { label: SUBJECT_NAMES[subject][level], nav: `${level}/${subject}` },
    { label: 'Тренировка', nav: `${level}/${subject}/train` }
  ]);
  app.innerHTML = `<h2>Тренировка</h2>`;

  const tasks = getAllTasks(level, subject);
  if (!tasks.length) {
    app.appendChild(el('div',
      `<p>Задач пока нет. <a href="#" id="addLink">Добавь первую</a>.</p>`));
    app.querySelector('#addLink').addEventListener('click', e => {
      e.preventDefault();
      navigate(`${level}/${subject}/add`);
    });
    return;
  }

  let order = shuffle([...tasks]);
  let index = 0;

  const wrapper = el('div', '');
  app.appendChild(wrapper);

  const renderNext = () => {
    if (index >= order.length) {
      wrapper.innerHTML = '';
      const done = el('div',
        `<h3>🎉 Круг завершён!</h3>
         <p>Задач пройдено: ${order.length}.</p>
         <div class="actions">
           <button class="btn-primary" id="againBtn">Пройти ещё раз</button>
           <button class="btn-secondary" id="menuBtn">В меню</button>
         </div>`);
      done.className = 'question-box';
      wrapper.appendChild(done);
      done.querySelector('#againBtn').addEventListener('click', () => {
        order = shuffle([...tasks]);
        index = 0;
        wrapper.innerHTML = '';
        renderNext();
      });
      done.querySelector('#menuBtn').addEventListener('click', () =>
        navigate(`${level}/${subject}`));
      return;
    }

    wrapper.innerHTML = '';
    const task = order[index];
    const counter = el('div', `<p style="color:var(--text-muted);font-size:.9rem">Задача ${index + 1} из ${order.length}</p>`);
    wrapper.appendChild(counter);

    const q = Quiz.renderQuestion(task, level, subject, () => {
      if (!wrapper.querySelector('#nextBtn')) {
        const btn = el('button', 'Следующая задача →');
        btn.className = 'btn-primary';
        btn.id = 'nextBtn';
        btn.addEventListener('click', () => { index++; renderNext(); });
        wrapper.appendChild(btn);
      }
    });
    wrapper.appendChild(q);
  };

  renderNext();
}

// ============ Добавление задачи ============
function renderAddTask(level, subject) {
  setBreadcrumb([
    { label: 'Главная', nav: 'home' },
    { label: LEVELS[level].name, nav: level },
    { label: SUBJECT_NAMES[subject][level], nav: `${level}/${subject}` },
    { label: 'Добавить задачу', nav: `${level}/${subject}/add` }
  ]);
  app.innerHTML = `<h2>Добавить задачу</h2>`;

  const form = TaskForm.render();
  app.appendChild(form);

  form.querySelector('#fLevel').value = level;
  form.querySelector('#fLevel').dispatchEvent(new Event('change'));
  form.querySelector('#fSubject').value = subject;

  const mine = Storage.getCustomTasks().filter(t => t.level === level && t.subject === subject);
  if (mine.length) {
    const listBox = el('div', `<h3>Мои задачи (${mine.length})</h3>`);
    listBox.className = 'question-box';
    mine.forEach(t => {
      const row = el('div', `
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-soft)">
          <div>
            <strong>${escapeHtml(t.topic)}</strong> — ${escapeHtml(t.question.slice(0, 60))}${t.question.length > 60 ? '…' : ''}
            <div style="font-size:.8rem;color:var(--text-muted)">Ответ: ${escapeHtml(t.answer)}</div>
          </div>
          <button class="btn-danger" style="padding:6px 12px;font-size:.85rem">Удалить</button>
        </div>
      `);
      row.querySelector('button').addEventListener('click', () => {
        Storage.deleteCustomTask(t.id);
        renderAddTask(level, subject);
      });
      listBox.appendChild(row);
    });
    app.appendChild(listBox);
  }

  const back = el('button', '← В меню предмета');
  back.className = 'btn-secondary';
  back.style.marginTop = '10px';
  back.addEventListener('click', () => navigate(`${level}/${subject}`));
  app.appendChild(back);
}

// ============ КОНСПЕКТЫ ============
function renderTheoryHome() {
  setBreadcrumb([
    { label: 'Главная', nav: 'home' },
    { label: 'Конспекты', nav: 'theory' }
  ]);
  app.innerHTML = `<h2>📖 Конспекты</h2>
    <p style="color:var(--text-muted);margin-bottom:16px">Выбери уровень и предмет, чтобы изучить теорию по темам.</p>`;

  const container = el('div', '');

  Object.entries(LEVELS).forEach(([level, lvl]) => {
    const lvlHeader = el('h3', lvl.name);
    lvlHeader.style.marginTop = '20px';
    container.appendChild(lvlHeader);

    const cards = el('div', '');
    cards.className = 'cards';
    lvl.subjects.forEach(sub => {
      const count = getTheoryList(level, sub).length;
      const c = el('div',
        `<h3>${SUBJECT_NAMES[sub][level]}</h3><p>Тем: ${count}</p>`);
      c.className = 'card';
      c.addEventListener('click', () => navigate(`theory/${level}/${sub}`));
      cards.appendChild(c);
    });
    container.appendChild(cards);
  });

  app.appendChild(container);
}

function renderTheorySubject(level, subject) {
  setBreadcrumb([
    { label: 'Главная', nav: 'home' },
    { label: 'Конспекты', nav: 'theory' },
    { label: LEVELS[level].name, nav: `theory/${level}` },
    { label: SUBJECT_NAMES[subject][level], nav: `theory/${level}/${subject}` }
  ]);
  app.innerHTML = `<h2>📖 ${SUBJECT_NAMES[subject][level]} — ${LEVELS[level].name}</h2>`;

  const topics = getTheoryList(level, subject);
  if (!topics.length) {
    app.appendChild(el('div', `<p>Конспектов пока нет для этого предмета.</p>`));
  } else {
    const list = el('div', '');
    list.className = 'theory-topic-list';
    topics.forEach(t => {
      const card = el('div',
        `<h4>${escapeHtml(t.title)}</h4><p>${escapeHtml(t.summary)}</p>`);
      card.className = 'theory-topic';
      card.addEventListener('click', () =>
        navigate(`theory/${level}/${subject}/${t.slug}`));
      list.appendChild(card);
    });
    app.appendChild(list);
  }

  const back = el('button', '← Назад к предмету');
  back.className = 'btn-secondary';
  back.style.marginTop = '16px';
  back.addEventListener('click', () => navigate(`${level}/${subject}`));
  app.appendChild(back);
}

function renderTheoryArticle(level, subject, slug) {
  const t = getTheory(level, subject, slug);
  if (!t) {
    app.innerHTML = `<p>Конспект не найден.</p>`;
    return;
  }
  setBreadcrumb([
    { label: 'Главная', nav: 'home' },
    { label: 'Конспекты', nav: 'theory' },
    { label: LEVELS[level].name, nav: `theory/${level}` },
    { label: SUBJECT_NAMES[subject][level], nav: `theory/${level}/${subject}` },
    { label: t.title, nav: `theory/${level}/${subject}/${slug}` }
  ]);

  app.innerHTML = `
    <h2>${escapeHtml(t.title)}</h2>
    <p style="color:var(--text-muted);margin-bottom:16px">${escapeHtml(t.summary)}</p>
    <div class="theory-content">${t.html}</div>
  `;

  const actions = el('div', '');
  actions.className = 'actions';
  actions.innerHTML = `
    <button class="btn-primary" id="practiceBtn">▶ Практика по предмету</button>
    <button class="btn-secondary" id="backBtn">← К списку тем</button>
  `;
  app.appendChild(actions);

  actions.querySelector('#practiceBtn').addEventListener('click', () =>
    navigate(`${level}/${subject}/train`));
  actions.querySelector('#backBtn').addEventListener('click', () =>
    navigate(`theory/${level}/${subject}`));
}

// ============ Утилиты ============
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ============ Старт ============
initTheme();

document.getElementById('navHome').addEventListener('click', () => navigate('home'));
document.getElementById('navTheory').addEventListener('click', () => navigate('theory'));

renderHome();