// Форма добавления своей задачи
const TaskForm = {
  render(onSubmit) {
    const form = document.createElement('div');
    form.className = 'question-box';
    form.innerHTML = `
      <h2>➕ Добавить задачу</h2>

      <div class="form-row">
        <label>Уровень</label>
        <select id="fLevel">
          <option value="oge">ОГЭ</option>
          <option value="ege">ЕГЭ</option>
        </select>
      </div>

      <div class="form-row">
        <label>Предмет</label>
        <select id="fSubject"></select>
      </div>

      <div class="form-row">
        <label>Тема</label>
        <input type="text" id="fTopic" placeholder="Например: Кинематика">
      </div>

      <div class="form-row">
        <label>Тип ответа</label>
        <select id="fType">
          <option value="number">Число</option>
          <option value="choice">Выбор варианта</option>
          <option value="text">Текст</option>
        </select>
      </div>

      <div class="form-row">
        <label>Формулировка задачи</label>
        <textarea id="fQuestion" rows="3" placeholder="Текст задачи..."></textarea>
      </div>

      <div class="form-row" id="choicesRow" style="display:none">
        <label>Варианты ответа (через запятую)</label>
        <input type="text" id="fChoices" placeholder="2 м/с, 4 м/с, 8 м/с">
      </div>

      <div class="form-row">
        <label>Правильный ответ</label>
        <input type="text" id="fAnswer" placeholder="Например: 32">
      </div>
      <div class="hint">Для числа можно вводить 32 или 32.5 (запятая тоже сработает)</div>

      <div class="form-row">
        <label>Единица измерения (необязательно)</label>
        <input type="text" id="fUnit" placeholder="м/с, г, % ...">
      </div>

      <div class="form-row">
        <label>Объяснение</label>
        <textarea id="fExplanation" rows="3" placeholder="s = v₀t + at²/2 = ..."></textarea>
      </div>

      <div class="actions">
        <button class="btn-primary" id="fSave">Сохранить задачу</button>
      </div>

      <div class="feedback" id="fFeedback" style="display:none"></div>
    `;

    // предмет зависит от уровня
    const levelSel = form.querySelector('#fLevel');
    const subjectSel = form.querySelector('#fSubject');
    const typeSel = form.querySelector('#fType');
    const choicesRow = form.querySelector('#choicesRow');
    const feedback = form.querySelector('#fFeedback');

    const fillSubjects = () => {
      const level = levelSel.value;
      const list = level === 'oge'
        ? [['math', 'Математика'], ['physics', 'Физика'], ['chemistry', 'Химия']]
        : [['math', 'Математика (профиль)'], ['physics', 'Физика'], ['chemistry', 'Химия']];
      subjectSel.innerHTML = list.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
    };
    fillSubjects();
    levelSel.addEventListener('change', fillSubjects);

    typeSel.addEventListener('change', () => {
      choicesRow.style.display = typeSel.value === 'choice' ? 'block' : 'none';
    });

    form.querySelector('#fSave').addEventListener('click', () => {
      const level = levelSel.value;
      const subject = subjectSel.value;
      const type = typeSel.value;
      const question = form.querySelector('#fQuestion').value.trim();
      const answer = form.querySelector('#fAnswer').value.trim();
      const topic = form.querySelector('#fTopic').value.trim() || 'Без темы';
      const unit = form.querySelector('#fUnit').value.trim();
      const explanation = form.querySelector('#fExplanation').value.trim();

      if (!question || !answer) {
        feedback.style.display = 'block';
        feedback.className = 'feedback wrong';
        feedback.textContent = 'Заполни хотя бы формулировку и правильный ответ.';
        return;
      }

      const task = {
        id: 'custom_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        level, subject, topic, type, question, answer, unit, explanation
      };

      if (type === 'choice') {
        const raw = form.querySelector('#fChoices').value.trim();
        task.choices = raw.split(',').map(s => s.trim()).filter(Boolean);
        if (!task.choices.includes(answer)) task.choices.push(answer);
      }

      Storage.addCustomTask(task);
      feedback.style.display = 'block';
      feedback.className = 'feedback correct';
      feedback.textContent = 'Задача сохранена ✅';

      form.querySelector('#fQuestion').value = '';
      form.querySelector('#fAnswer').value = '';
      form.querySelector('#fExplanation').value = '';
      form.querySelector('#fTopic').value = '';
      form.querySelector('#fUnit').value = '';
      form.querySelector('#fChoices').value = '';

      if (onSubmit) onSubmit();
    });

    return form;
  }
};