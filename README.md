# Shuffle & Solve

Сайт shuffleandsolve.com: 17 пасьянсов, word search, судоку и печатные PDF. Без базы данных и без серверного кода.

## Как устроено

- `src/data/` тексты страниц, темы word search и описания пасьянсов;
- `src/js/` игры (`rules.js` — правила пасьянсов, без привязки к браузеру);
- `src/styles/site.css` оформление;
- `build.mjs` и `tools/pdfs.py` собирают готовый сайт в `public/`.

Папка `public/` лежит в репозитории: сервер берёт из неё готовые файлы и ничего не собирает.

## Изменить и пересобрать

```
npm install
pip install reportlab
npm run build
npm test
```
