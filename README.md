# КТ 3. CI/CD в GitHub Actions

Требуется Node.js-приложение, ESLint, Jest, Dockerfile и последовательность lint → test → build-and-push. Маршруты GET / и GET /health возвращают `KT3 App` и `{"status":"ok"}`.

## Локальная проверка

```cmd
npm ci
npm run lint
npm test
npm start
```

Из второй консоли выполните `curl http://localhost:3000/` и `curl http://localhost:3000/health`. Jest содержит два теста обработчиков, HTTP-проверки и проверку PostgreSQL. Последняя пропускается в локальном запуске без DATABASE_URL. В GitHub Actions она обязательна и выполняет SELECT 1.

## Как работает workflow

1. **lint** устанавливает Node.js 20 и зависимости из lock-файла, затем запускает ESLint.
2. **test** ожидает lint, проверяет готовность postgres:16-alpine и передаёт тестам DATABASE_URL. Пароль в workflow относится только к одноразовой базе CI.
3. **build-and-push** ожидает test и выполняется только для push в main. GitHub Actions использует GITHUB_TOKEN с правом packages: write и публикует latest и текущий SHA. [Сервис PostgreSQL в GitHub Actions](https://docs.github.com/en/actions/tutorials/use-containerized-services/create-postgresql-service-containers)

## Настройка GitHub

Нужен отдельный репозиторий с именем **devops-kt3**. Добавьте в его корень файлы из этой папки, включая скрытую папку .github. Пример для Git Bash, где LOGIN — ваш логин, а удалённый репозиторий создан пустым:

```bash
git init -b main
git add .
git commit -m "Initialize devops-kt3"
git remote add origin https://github.com/LOGIN/devops-kt3.git
git push -u origin main
git switch -c develop
git push -u origin develop
```

После первого CI включите правило защиты main. Требуйте PR и успешные проверки **lint** и **test**. Job build-and-push появляется после merge, поэтому делать его обязательной проверкой для PR нельзя. Если настройка защиты недоступна на вашем тарифе для приватного репозитория, проверьте доступные правила вашего аккаунта. [Публикация Docker-образов в GitHub Actions](https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images)

Создайте ветку `git switch -c feature/kt3` из develop. Внесите небольшое изменение, например добавьте описание проверки, сделайте commit и push. Откройте PR в develop и дождитесь lint и test. Слейте его, затем откройте PR develop → main. После merge проверьте push-run на main: там появится build-and-push. На вкладке Packages откройте ghcr.io/LOGIN/devops-kt3 и проверьте наличие latest и тега с полным SHA коммита.

## Показать намеренно упавший тест

Создайте отдельную ветку из develop. В __tests__/handler.test.js временно замените ожидаемую строку KT3 App на WRONG, сделайте commit и push. В Actions покажите красный job test и отсутствие публикации. На feature-ветке публикация также отключена по условию ветки. На защищённом main провалившиеся тесты дополнительно блокируют merge, а зависимость needs видна в workflow. Верните исходный тест отдельным коммитом и покажите повторный успешный запуск.

## Запуски CI

Результаты проверок lint, test и build-and-push доступны на [вкладке Actions](https://github.com/alexandrnix1/devops-kt3/actions).

Проверка обработки ошибки есть в [отдельном прогоне Actions](https://github.com/alexandrnix1/devops-kt3/actions/runs/46934524355). Задание test завершилось с ошибкой, build-and-push пропущен.
