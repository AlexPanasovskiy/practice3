(function () {
  'use strict';

  // ---- Тарифы (учебные, ₽ за страницу) ----
  const RATES = {
    bw:    { single: 5, double: 4 },   // ЧБ: односторонняя / двусторонняя
    color: { single: 15, double: 12 }  // Цветная: односторонняя / двусторонняя
  };

  const DISCOUNT_THRESHOLD = 100; // страниц
  const DISCOUNT_RATE = 0.10;     // 10 %

  // ---- Хранилище заявок (в памяти браузера) ----
  const store = {
    items: [],
    nextId: 1,
    selectedId: null
  };

  // ---- Утилиты ----
  const $ = (id) => document.getElementById(id);
  const fmtMoney = (n) => n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₽';

  function setMessage(el, text, kind) {
    el.textContent = text || '';
    el.className = 'message' + (kind ? ' ' + kind : '');
  }

  function clearNewFormState() {
    $('result').hidden = true;
    $('btnSubmit').disabled = true;
    store.pendingCalc = null;
  }

  // ---- Расчёт по введённым параметрам ----
  // Возвращает { ok: true, data } либо { ok: false, error, field }
  function calculate() {
    const fileName = $('fileName').value.trim();
    const pagesRaw = $('pages').value.trim();
    const copiesRaw = $('copies').value.trim();
    const printType = document.querySelector('input[name="printType"]:checked').value;
    const side = document.querySelector('input[name="side"]:checked').value;

    // 1. Обязательные поля
    if (!fileName) return { ok: false, error: 'Укажите имя файла.', field: 'fileName' };
    if (!pagesRaw) return { ok: false, error: 'Укажите число страниц.', field: 'pages' };
    if (!copiesRaw) return { ok: false, error: 'Укажите число копий.', field: 'copies' };

    // 2. Страницы — целое > 0
    const pages = Number(pagesRaw);
    if (!Number.isInteger(pages) || pages <= 0) {
      return { ok: false, error: 'Число страниц должно быть целым и больше 0.', field: 'pages' };
    }

    // 3. Копии — целое 1..100
    const copies = Number(copiesRaw);
    if (!Number.isInteger(copies) || copies < 1 || copies > 100) {
      return { ok: false, error: 'Число копий должно быть целым от 1 до 100.', field: 'copies' };
    }

    // 4. Расчёт
    const totalPages = pages * copies;
    const rate = RATES[printType][side];
    const base = totalPages * rate;
      const discountRate = (printType === 'color') ? 0
          : totalPages >= 500 ? 0.15
              : totalPages >= 100 ? 0.10
                  : 0;
      const discount = base * discountRate;
    const final = base - discount;

    return {
      ok: true,
      data: { fileName, pages, copies, printType, side, totalPages, rate, base, discount, final }
    };
  }

  function renderResult(data) {
    $('rTotal').textContent = String(data.totalPages);
    $('rBase').textContent = fmtMoney(data.base);
    $('rDiscount').textContent = data.discount > 0 ? '−' + fmtMoney(data.discount) : '0,00 ₽';
    $('rFinal').textContent = fmtMoney(data.final);
    $('result').hidden = false;
  }

  // ---- Обработчики экрана 1 ----
  $('btnCalc').addEventListener('click', () => {
    setMessage($('msgNew'), '', null);
    clearNewFormState();

    const res = calculate();
    if (!res.ok) {
      setMessage($('msgNew'), res.error, 'error');
      const el = $(res.field);
      if (el) el.focus();
      return;
    }

    renderResult(res.data);
    store.pendingCalc = res.data;
    $('btnSubmit').disabled = false;
    setMessage($('msgNew'), 'Расчёт выполнен. Проверьте итог и отправьте заявку.', 'ok');
  });

  $('btnSubmit').addEventListener('click', () => {
    if (!store.pendingCalc) return;
    const d = store.pendingCalc;

    const item = {
      id: store.nextId++,
      fileName: d.fileName,
      pages: d.pages,
      copies: d.copies,
      printType: d.printType,
      side: d.side,
      totalPages: d.totalPages,
      final: d.final,
      status: 'Новая'
    };
    store.items.push(item);

    setMessage($('msgNew'), 'Заявка №' + String(item.id).padStart(3, '0') + ' создана.', 'ok');

    // сброс формы
    $('fileName').value = '';
    $('pages').value = '';
    $('copies').value = '';
    $('result').hidden = true;
    $('btnSubmit').disabled = true;
    store.pendingCalc = null;

    renderQueue();
  });

  // ---- Экран 2: очередь ----
  function renderQueue() {
    const tbody = $('queueBody');
    const table = $('queueTable');
    const empty = $('queueEmpty');

    tbody.innerHTML = '';

    if (store.items.length === 0) {
      table.hidden = true;
      empty.hidden = false;
      $('btnTake').disabled = true;
      $('btnDone').disabled = true;
      return;
    }

    table.hidden = false;
    empty.hidden = true;

    store.items.forEach((it) => {
      const tr = document.createElement('tr');
      tr.dataset.id = String(it.id);
      if (store.selectedId === it.id) tr.classList.add('selected');

      tr.innerHTML =
        '<td>' + String(it.id).padStart(3, '0') + '</td>' +
        '<td>' + escapeHtml(it.fileName) + '</td>' +
        '<td>' + it.totalPages + '</td>' +
        '<td>' + fmtMoney(it.final) + '</td>' +
        '<td class="status">' + escapeHtml(it.status) + '</td>';

      tr.addEventListener('click', () => {
        store.selectedId = it.id;
        renderQueue();
      });

      tbody.appendChild(tr);
    });

    updateQueueButtons();
  }

  function updateQueueButtons() {
    const item = store.items.find((x) => x.id === store.selectedId);
    $('btnTake').disabled = !item || item.status !== 'Новая';
    $('btnDone').disabled = !item || item.status !== 'В работе';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  $('btnTake').addEventListener('click', () => {
    const item = store.items.find((x) => x.id === store.selectedId);
    if (!item || item.status !== 'Новая') return;
    item.status = 'В работе';
    setMessage($('msgQueue'), 'Заявка №' + String(item.id).padStart(3, '0') + ' взята в работу.', 'ok');
    renderQueue();
  });

  $('btnDone').addEventListener('click', () => {
    const item = store.items.find((x) => x.id === store.selectedId);
    if (!item || item.status !== 'В работе') return;
    item.status = 'Завершена';
    setMessage($('msgQueue'), 'Заявка №' + String(item.id).padStart(3, '0') + ' завершена.', 'ok');
    renderQueue();
  });

  $('btnRefresh').addEventListener('click', () => {
    setMessage($('msgQueue'), 'Список обновлён.', null);
    renderQueue();
  });

  // ---- Навигация между экранами ----
  function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((s) => {
      s.classList.toggle('active', s.id === screenId);
    });
    document.querySelectorAll('nav button').forEach((b) => {
      b.classList.toggle('active', b.dataset.screen === screenId);
    });
    if (screenId === 'screenQueue') renderQueue();
  }

  $('navNew').addEventListener('click', () => showScreen('screenNew'));
  $('navQueue').addEventListener('click', () => showScreen('screenQueue'));

  // ---- Стартовая инициализация ----
  clearNewFormState();
  renderQueue();
})();