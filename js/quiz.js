const Quiz = {
  normalize(val) {
    return String(val ?? '').trim().toLowerCase().replace(',', '.');
  },

  check(userInput, task) {
    const correct = this.normalize(task.answer);
    const given = this.normalize(userInput);

    if (task.type === 'number') {
      const c = parseFloat(correct);
      const g = parseFloat(given);
      const ok = !isNaN(c) && !isNaN(g) && Math.abs(c - g) < 1e-6;
      return ok;
    }
    return correct === given;
  },

  renderQuestion(task, level, subject, onAnswered) {
    const container = document.createElement('div');
    container.className = 'question-box';

    const badge = `<span class="topic-badge">${task.topic || 'Без темы'}</span>`;
    const text = `<div class="question-text">${escapeHtml(task.question)}</div>`;

    let inputHtml = '';
    if (task.type === 'choice') {
      const choices = task.choices || [];
      inputHtml = `<div class="choices" id="choices">
        ${choices.map(c =>
          `<div class="choice" data-value="${escapeAttr(c)}">${escapeHtml(c)}</div>`
        ).join('')}
      </div>`;
    } else if (task.type === 'number') {
      inputHtml = `<input type="text" id="answerInput" placeholder="Введи число${task.unit ? ' (' + task.unit + ')' : ''}" autocomplete="off">`;
    } else {
      inputHtml = `<input type="text" id="answerInput" placeholder="Введи ответ" autocomplete="off">`;
    }

    container.innerHTML = `
      ${badge}${text}${inputHtml}
      <div class="actions">
        <button class="btn-primary" id="checkBtn">Проверить</button>
        <button class="btn-secondary" id="showBtn">Показать ответ</button>
      </div>
      <div class="feedback" id="feedback" style="display:none"></div>
    `;

    let selected = null;
    const choicesEl = container.querySelector('#choices');
    if (choicesEl) {
      choicesEl.addEventListener('click', e => {
        const el = e.target.closest('.choice');
        if (!el) return;
        container.querySelectorAll('.choice').forEach(c => c.classList.remove('selected'));
        el.classList.add('selected');
        selected = el.dataset.value;
      });
    }

    const feedback = container.querySelector('#feedback');

    const showExplanation = (correct) => {
      const title = correct ? '✅ Верно!' : '❌ Неверно';
      const ansLine = correct ? '' : `\nПравильный ответ: ${task.answer}${task.unit ? ' ' + task.unit : ''}\n`;
      feedback.style.display = 'block';
      feedback.className = 'feedback ' + (correct ? 'correct' : 'wrong');
      feedback.textContent =
        `${title}\n` +
        `${ansLine}\n` +
        `📖 Подробное решение:\n${task.explanation || '—'}`;
    };

    const doCheck = () => {
      let value;
      if (task.type === 'choice') value = selected;
      else value = container.querySelector('#answerInput')?.value || '';

      if (!value) {
        feedback.style.display = 'block';
        feedback.className = 'feedback wrong';
        feedback.textContent = 'Сначала выбери или введи ответ 🙂';
        return;
      }

      const ok = this.check(value, task);
      Storage.saveAnswer(level, subject, task.id, ok);
      showExplanation(ok);
      if (onAnswered) onAnswered(ok);
    };

    container.querySelector('#checkBtn').addEventListener('click', doCheck);

    container.querySelector('#showBtn').addEventListener('click', () => {
      feedback.style.display = 'block';
      feedback.className = 'feedback wrong';
      feedback.textContent =
        `Правильный ответ: ${task.answer}${task.unit ? ' ' + task.unit : ''}\n\n` +
        `📖 Подробное решение:\n${task.explanation || '—'}`;
    });

    return container;
  }
};

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
}
function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, '&quot;');
}