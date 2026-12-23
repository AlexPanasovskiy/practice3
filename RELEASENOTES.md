# PrintDesk v0.3.0 — учебный релиз

## Ключевое в релизе
- Исправлен дефект D-3: пояснение о скидке теперь точно отражает правило ФТ-06 (10 % при ≥100 и 15 % при ≥500 — только ЧБ; цветная — без скидки).
- Рефакторинг правила «расчёт страниц и стоимости»: выделены C4 Pricing Engine и C6 Rate Catalog в прототипе.
- Обновлена инструкция демонстрации сценария «отправка задания на печать».

## Состав поставки
- `src/index.html`, `src/calc.js` — браузерный прототип (UI + расчёт).
- `prototype/calc.js`, `prototype/rates.js`, `prototype/pricing.js`, `prototype/run.js`, `prototype/run-tests.js` — минимальный прототип и тесты.
- `docs/` — требования, сценарии, backlog, план итерации, review-log, tech-debt, диаграммы (PlantUML).
- `tests/test-cases-lr4.md` — тест-кейсы.
- `CHANGELOG.md`, `README.md` — changelog и инструкция.
- `openapi.yaml` — контракт API.

## Как проверить
См. раздел «Демонстрация» в README.md.