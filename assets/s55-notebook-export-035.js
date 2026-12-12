/* S55 v0.3.5 — user-initiated printing and UTF-8 text export of the comparison notebook. */
(function (g) {
  'use strict';

  const APP_TITLE = 'もしも科学ラボ｜くらべるノート';
  const asText = value => typeof value === 'string' ? value : '';
  let activeController = null;

  function pairs(value) {
    if (!Array.isArray(value)) return [];
    return value.filter(pair => Array.isArray(pair) && pair.length === 2 &&
      typeof pair[0] === 'string' && typeof pair[1] === 'string').map(pair => [pair[0], pair[1]]);
  }

  function reportData(item, state) {
    const topic = item && typeof item === 'object' ? item : {};
    const notebook = state && typeof state === 'object' ? state : {};
    const records = Array.isArray(notebook.records) ? notebook.records.filter(record =>
      record && typeof record === 'object').map(record => ({
      key: asText(record.key), conditions: pairs(record.conditions), rows: pairs(record.rows)
    })) : [];
    return {
      title: asText(topic.title), id: asText(topic.id), limit: asText(topic.limit),
      formula: asText(topic.formula), sources: pairs(topic.sources), records,
      note: asText(notebook.note)
    };
  }

  function recordLabel(index) {
    return '記録 ' + String.fromCharCode(65 + index);
  }

  function buildReport(item, state) {
    const data = reportData(item, state);
    const lines = [APP_TITLE, 'テーマ：' + data.title, 'テーマID：' + data.id, '', '【条件と結果】'];
    if (!data.records.length) lines.push('（記録なし）');
    data.records.forEach((record, index) => {
      lines.push('', '【' + recordLabel(index) + '】', '条件');
      record.conditions.forEach(([label, value]) => lines.push(label + '：' + value));
      lines.push('結果');
      record.rows.forEach(([label, value]) => lines.push(label + '：' + value));
    });
    lines.push('', '【気づいたこと】', data.note.trim() ? data.note : '（未記入）',
      '', '【モデルの仮定・限界】', data.limit || '（記載なし）');
    if (data.formula) lines.push('', '【式】', data.formula);
    lines.push('', '【参考資料】');
    if (!data.sources.length) lines.push('（記載なし）');
    data.sources.forEach(([label, url]) => lines.push(label, url));
    return lines.join('\n') + '\n';
  }

  function mount({root, item, getState} = {}) {
    if (!root || typeof root.querySelector !== 'function' || !root.ownerDocument ||
        !item || typeof item.id !== 'string' || typeof getState !== 'function') return null;
    const doc = root.ownerDocument;
    const view = doc.defaultView || g;
    if (!doc.body) return null;
    activeController?.dispose();
    doc.getElementById('notebook-035-print-sheet')?.remove();
    doc.body.classList.remove('notebook035-printing');

    const make = (tag, className, text) => {
      const node = doc.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    };
    const box = make('div', 'notebook035-export');
    box.id = 'notebook-035-export';
    const actions = make('div', 'notebook035-actions');
    const printButton = make('button', 'notebook035-print', '印刷・PDF保存');
    printButton.id = 'notebook-035-print';
    printButton.type = 'button';
    const downloadButton = make('button', 'notebook035-download', 'テキストで保存');
    downloadButton.id = 'notebook-035-download';
    downloadButton.type = 'button';
    const hint = make('p', 'notebook035-hint');
    hint.id = 'notebook-035-export-hint';
    printButton.setAttribute('aria-describedby', hint.id);
    downloadButton.setAttribute('aria-describedby', hint.id);
    const status = make('p', 'notebook035-export-status');
    status.id = 'notebook-035-export-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    actions.append(printButton, downloadButton);
    box.append(actions, hint, status);
    root.append(box);
    let disposed = false;
    let cleanupPrint = null;

    function readState() {
      try {
        const state = getState();
        return state && typeof state === 'object' ? state : null;
      } catch (_) {
        return null;
      }
    }

    function hasContent(state) {
      return Boolean(state && ((Array.isArray(state.records) && state.records.length) ||
        (typeof state.note === 'string' && state.note.trim())));
    }

    function update() {
      if (disposed) return;
      const enabled = hasContent(readState());
      printButton.disabled = !enabled;
      downloadButton.disabled = !enabled;
      hint.textContent = enabled
        ? '今の記録とメモを、モデルの仮定・式・出典と一緒にまとめます。'
        : '結果を1つ記録するか、気づいたことを書くと、保存や印刷ができます。';
    }

    function appendPairs(parent, values, className) {
      const list = make('dl', className);
      values.forEach(([label, value]) => {
        const row = make('div');
        row.append(make('dt', '', label), make('dd', '', value));
        list.append(row);
      });
      parent.append(list);
    }

    function printSheet(state) {
      const data = reportData(item, state);
      const sheet = make('section', 'notebook035-print-sheet');
      sheet.id = 'notebook-035-print-sheet';
      sheet.dataset.topic = data.id;
      sheet.setAttribute('aria-label', 'くらべるノートの印刷用記録');
      const header = make('header', 'notebook035-print-header');
      header.append(make('p', '', APP_TITLE), make('h1', '', data.title), make('p', '', 'テーマID：' + data.id));
      const records = make('div', 'notebook035-print-records');
      if (!data.records.length) records.append(make('h2', '', '条件と結果'), make('p', '', '（記録なし）'));
      data.records.forEach((record, index) => {
        const card = make('article', 'notebook035-print-record');
        card.dataset.key = record.key;
        card.append(make('h2', '', recordLabel(index)), make('h3', '', '条件'));
        appendPairs(card, record.conditions, 'notebook035-print-conditions');
        card.append(make('h3', '', '結果'));
        appendPairs(card, record.rows, 'notebook035-print-results');
        records.append(card);
      });
      const section = (className, title, text) => {
        const node = make('section', className);
        node.append(make('h2', '', title), make('p', '', text));
        return node;
      };
      sheet.append(header, records,
        section('notebook035-print-reflection', '気づいたこと', data.note.trim() ? data.note : '（未記入）'),
        section('notebook035-print-model', 'モデルの仮定・限界', data.limit || '（記載なし）'));
      if (data.formula) sheet.append(section('notebook035-print-formula', '式', data.formula));
      const sources = make('section', 'notebook035-print-sources');
      sources.append(make('h2', '', '参考資料'));
      if (data.sources.length) {
        const list = make('ul');
        data.sources.forEach(([label, url]) => {
          const li = make('li');
          li.append(make('span', 'notebook035-source-label', label), make('span', 'notebook035-source-url', url));
          list.append(li);
        });
        sources.append(list);
      } else sources.append(make('p', '', '（記載なし）'));
      sheet.append(sources);
      doc.getElementById(sheet.id)?.remove();
      doc.body.append(sheet);
      return sheet;
    }

    printButton.addEventListener('click', () => {
      const state = readState();
      if (disposed || !hasContent(state)) { update(); return; }
      if (typeof view.print !== 'function') {
        status.textContent = 'このブラウザでは印刷を開けません。テキスト保存をご利用ください。';
        return;
      }
      cleanupPrint?.();
      printSheet(state);
      const printMedia = typeof view.matchMedia === 'function' ? view.matchMedia('print') : null;
      let enteredPrint = Boolean(printMedia?.matches);
      const beforePrint = () => {
        enteredPrint = true;
        doc.body.classList.add('notebook035-printing');
      };
      const mediaChanged = event => {
        if (event.matches) beforePrint();
        else if (enteredPrint) finish();
      };
      const finish = () => {
        doc.body.classList.remove('notebook035-printing');
        view.removeEventListener('afterprint', finish);
        view.removeEventListener('beforeprint', beforePrint);
        if (typeof printMedia?.removeEventListener === 'function') printMedia.removeEventListener('change', mediaChanged);
        else printMedia?.removeListener?.(mediaChanged);
        if (cleanupPrint === finish) cleanupPrint = null;
      };
      cleanupPrint = finish;
      view.addEventListener('afterprint', finish, {once: true});
      view.addEventListener('beforeprint', beforePrint);
      if (typeof printMedia?.addEventListener === 'function') printMedia.addEventListener('change', mediaChanged);
      else printMedia?.addListener?.(mediaChanged);
      doc.body.classList.add('notebook035-printing');
      try {
        view.print();
        status.textContent = '印刷画面を開きました。印刷を取りやめても、記録は残ります。';
      } catch (_) {
        finish();
        status.textContent = '印刷画面を開けませんでした。テキスト保存も利用できます。';
      }
    });

    downloadButton.addEventListener('click', () => {
      const state = readState();
      if (disposed || !hasContent(state)) { update(); return; }
      const urlApi = view.URL;
      let objectUrl = null;
      let link = null;
      try {
        if (typeof view.Blob !== 'function' || typeof urlApi?.createObjectURL !== 'function') throw new Error('download unavailable');
        const blob = new view.Blob(['\uFEFF', buildReport(item, state)], {type: 'text/plain;charset=utf-8'});
        objectUrl = urlApi.createObjectURL(blob);
        link = make('a');
        link.href = objectUrl;
        const id = /^s55-[0-9]{2,}$/.test(item.id) ? item.id : 's55-topic';
        link.download = 'moshimo-lab-' + id + '-notebook.txt';
        link.hidden = true;
        doc.body.append(link);
        link.click();
        status.textContent = 'テキストファイルの保存を開始しました。保存先はブラウザで確認できます。';
      } catch (_) {
        status.textContent = 'テキスト保存を開始できませんでした。印刷・PDF保存も利用できます。';
      } finally {
        link?.remove();
        if (objectUrl) {
          const pendingUrl = objectUrl;
          view.setTimeout(() => urlApi.revokeObjectURL(pendingUrl), 30000);
        }
      }
    });

    function dispose() {
      if (disposed) return;
      disposed = true;
      cleanupPrint?.();
      doc.getElementById('notebook-035-print-sheet')?.remove();
      box.remove();
      if (activeController === controller) activeController = null;
    }

    const controller = Object.freeze({update, dispose});
    activeController = controller;
    update();
    return controller;
  }

  g.S55_NOTEBOOK_EXPORT_035 = Object.freeze({mount, buildReport, disposeActive: () => activeController?.dispose()});
})(globalThis);
