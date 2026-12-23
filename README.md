# Lammer / Xenat

Адаптивная визитка в сдержанном готическом стиле. Сайт включает заставку загрузки, мобильные искры, анимацию перехода к ресурсам и локальный аудиоплеер.

## Запуск

```sh
npm install
npm run dev
```

Для production-сборки:

```sh
npm run build
```

## GitHub Pages

В репозитории уже настроена автоматическая публикация через GitHub Actions.

1. Создай на GitHub новый репозиторий, например `lammer-portfolio`.
2. В папке проекта выполни команды, заменив `YOUR-NAME` на свой логин GitHub:

```sh
git init
git add .
git commit -m "Create Lammer portfolio"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/lammer-portfolio.git
git push -u origin main
```

3. В репозитории открой **Settings -> Pages** и выбери **GitHub Actions** как источник публикации.
4. После завершения workflow сайт будет доступен по адресу `https://YOUR-NAME.github.io/lammer-portfolio/`.

При каждом push в ветку `main` сайт будет пересобираться и публиковаться автоматически.

## Авторство музыки

`Ghost Processional` by Kevin MacLeod (`incompetech.com`), лицензия [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Музыка включается только после нажатия кнопки плеера.