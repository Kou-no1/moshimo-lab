/* S55 v0.3.4 — a session-only comparison notebook, using the experiment's own outputs. */
(function (g) {
  'use strict';

  const MAX_RECORDS = 3;
  const MAX_NOTE_LENGTH = 1000;
  const labels = ['A', 'B', 'C'];

  function validTopic(id) {
    return typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(id);
  }

  function copyPairs(pairs) {
    return pairs.map(pair => [pair[0], pair[1]]);
  }

  function copyRecord(record) {
    return {key: record.key, conditions: copyPairs(record.conditions), rows: copyPairs(record.rows)};
  }

  function normalizeSnapshot(snapshot) {
    try {
      if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return null;
      const {key, conditions, rows} = snapshot;
      if (typeof key !== 'string' || !key.trim() || key.length > 256) return null;
      const validPairs = (pairs, max) => Array.isArray(pairs) && pairs.length > 0 && pairs.length <= max &&
        pairs.every(pair => Array.isArray(pair) && pair.length === 2 &&
          pair.every(value => typeof value === 'string' && value.length <= 2000) && pair[0].trim().length > 0);
      if (!validPairs(conditions, 8) || !validPairs(rows, 24)) return null;
      return {key, conditions: copyPairs(conditions), rows: copyPairs(rows)};
    } catch (_) {
      return null;
    }
  }

  function createStore() {
    const topics = new Map();
    const empty = () => ({records: [], note: ''});
    const stateFor = id => topics.get(id) || empty();

    function get(id) {
      if (!validTopic(id)) return null;
      const state = stateFor(id);
      return {records: state.records.map(copyRecord), note: state.note};
    }

    function record(id, snapshot) {
      if (!validTopic(id)) return {status: 'invalid', index: null};
      const next = normalizeSnapshot(snapshot);
      if (!next) return {status: 'invalid', index: null};
      const state = stateFor(id);
      const index = state.records.findIndex(entry => entry.key === next.key);
      if (index >= 0) {
        state.records[index] = next;
        topics.set(id, state);
        return {status: 'updated', index};
      }
      if (state.records.length >= MAX_RECORDS) return {status: 'full', index: null};
      state.records.push(next);
      topics.set(id, state);
      return {status: 'added', index: state.records.length - 1};
    }

    function remove(id, key) {
      if (!validTopic(id) || typeof key !== 'string') return false;
      const state = topics.get(id);
      if (!state) return false;
      const index = state.records.findIndex(entry => entry.key === key);
      if (index < 0) return false;
      state.records.splice(index, 1);
      return true;
    }

    function setNote(id, text) {
      if (!validTopic(id) || typeof text !== 'string') return false;
      const state = stateFor(id);
      state.note = text.slice(0, MAX_NOTE_LENGTH);
      topics.set(id, state);
      return true;
    }

    return Object.freeze({get, record, remove, setNote});
  }

  const sessionStore = createStore();

  function mount({root, item, getSnapshot} = {}) {
    if (!root || !item || !validTopic(item.id) || typeof getSnapshot !== 'function' ||
        root.querySelector('#notebook-034')) return false;
    const controls = root.querySelector('#values') || root.querySelector('#axes');
    const panel = controls?.closest('section.panel');
    const doc = root.ownerDocument;
    if (!panel || !doc) return false;

    const make = (tag, className, text) => {
      const node = doc.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    };
    const section = make('section', 'notebook034');
    section.id = 'notebook-034';
    section.setAttribute('aria-labelledby', 'notebook-034-title');
    section.dataset.topic = item.id;
    const eyebrow = make('p', 'notebook034-eyebrow', '条件を変えて、発見を残そう');
    const heading = make('h3', '', 'くらべるノート');
    heading.id = 'notebook-034-title';
    const help = make('p', 'notebook034-help', '今の結果を3つまで記録できます。条件を変えて、同じ項目どうしを見くらべよう。');
    const save = make('button', 'notebook034-save', '今の結果を記録');
    save.id = 'notebook-034-save';
    save.type = 'button';
    const status = make('p', 'notebook034-status');
    status.id = 'notebook-034-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    const cards = make('div', 'notebook034-cards');
    cards.setAttribute('role', 'list');
    cards.setAttribute('aria-label', '記録した条件と結果');
    const empty = make('p', 'notebook034-empty', 'まず1つ記録しよう。次に条件を変えて記録すると、違いが見つけやすくなるよ。');

    const reflection = make('div', 'notebook034-reflection');
    const label = make('label', 'notebook034-note-label', '気づいたこと');
    label.htmlFor = 'notebook-034-note';
    const hint = make('p', 'notebook034-hint', '「どの条件を変えた？」「何が変わった？」「変わらなかったことは？」を言葉にしてみよう。');
    hint.id = 'notebook-034-hint';
    const note = make('textarea', 'notebook034-note');
    note.id = 'notebook-034-note';
    note.rows = 4;
    note.maxLength = MAX_NOTE_LENGTH;
    note.placeholder = '条件を変えると、結果は……';
    note.value = sessionStore.get(item.id).note;
    const privacy = make('p', 'notebook034-privacy', '記録とメモは、このページを開いている間だけ残ります。一覧や別の実験から戻っても続けられますが、再読み込みやページを閉じると消えます。名前の入力は不要です。');
    privacy.id = 'notebook-034-privacy';
    const counter = make('p', 'notebook034-counter');
    counter.id = 'notebook-034-counter';
    note.setAttribute('aria-describedby', 'notebook-034-hint notebook-034-counter notebook-034-privacy');
    save.setAttribute('aria-describedby', 'notebook-034-privacy');
    reflection.append(label, hint, note, counter);
    section.append(eyebrow, heading, help, save, status, empty, cards, reflection, privacy);
    panel.append(section);
    const exportController = g.S55_NOTEBOOK_EXPORT_035?.mount({root: section, item, getState: () => sessionStore.get(item.id)});
    if (exportController) privacy.textContent += ' 残したい記録は、印刷やテキスト保存で持ち帰れます。';

    function updateCounter() {
      counter.textContent = note.value.length + ' / ' + MAX_NOTE_LENGTH + ' 文字';
      exportController?.update();
    }

    function pairsList(pairs, className) {
      const list = make('dl', className);
      pairs.forEach(([name, value]) => {
        const row = make('div', 'notebook034-row');
        row.append(make('dt', '', name), make('dd', '', value));
        list.append(row);
      });
      return list;
    }

    function renderRecords() {
      const state = sessionStore.get(item.id);
      cards.replaceChildren();
      cards.dataset.count = String(state.records.length);
      empty.hidden = state.records.length > 0;
      state.records.forEach((entry, index) => {
        const letter = labels[index];
        const card = make('article', 'notebook034-card');
        card.setAttribute('role', 'listitem');
        card.dataset.key = entry.key;
        const top = make('div', 'notebook034-card-top');
        const title = make('h4', '', '記録 ' + letter);
        title.id = 'notebook-034-card-' + letter;
        card.setAttribute('aria-labelledby', title.id);
        const remove = make('button', 'notebook034-remove', '外す');
        remove.type = 'button';
        remove.setAttribute('aria-label', '記録 ' + letter + ' を外す');
        remove.addEventListener('click', () => {
          if (!sessionStore.remove(item.id, entry.key)) return;
          renderRecords();
          status.textContent = '記録 ' + letter + ' を外しました。新しい条件を記録できます。';
          save.focus({preventScroll: true});
        });
        top.append(title, remove);
        card.append(top, make('h5', 'notebook034-subtitle', '条件'), pairsList(entry.conditions, 'notebook034-conditions'),
          make('h5', 'notebook034-subtitle', '結果'), pairsList(entry.rows, 'notebook034-results'));
        cards.append(card);
      });
      exportController?.update();
    }

    save.addEventListener('click', () => {
      let snapshot;
      try {
        snapshot = getSnapshot();
      } catch (_) {
        snapshot = null;
      }
      const result = sessionStore.record(item.id, snapshot);
      if (result.status === 'invalid') {
        status.textContent = '今の結果を読み取れませんでした。条件を選び直してから、もう一度記録してください。';
        return;
      }
      if (result.status === 'full') {
        status.textContent = '記録は3つまでです。どれか1つを外してから、新しい条件を記録しよう。今ある記録は残っています。';
        return;
      }
      renderRecords();
      const letter = labels[result.index];
      const count = sessionStore.get(item.id).records.length;
      status.textContent = result.status === 'updated'
        ? '同じ条件の記録 ' + letter + ' を今の結果に更新しました。'
        : '記録 ' + letter + ' に残しました。' + (count < MAX_RECORDS ? '条件を変えて、もう一度記録してみよう。' : '3つの結果を見くらべよう。');
    });
    note.addEventListener('input', () => {
      sessionStore.setNote(item.id, note.value);
      const stored = sessionStore.get(item.id).note;
      if (stored !== note.value) note.value = stored;
      updateCounter();
    });

    renderRecords();
    updateCounter();
    return true;
  }

  g.S55_NOTEBOOK_034 = Object.freeze({mount, createStore, normalizeSnapshot, MAX_RECORDS, MAX_NOTE_LENGTH});
})(globalThis);
