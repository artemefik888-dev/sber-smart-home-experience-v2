# Откат самостоятельного проекта V2

Этот репозиторий выделен из опубликованного релиза 2. Базовая версия приложения совпадает с деревом `site` исходного коммита `ced55a7f3aad14ed0cc1dceca4740f959a3eff46`. Тег `v2-baseline-2026-11-25` фиксирует стартовую версию самостоятельного проекта.

Для последующих релизов фиксируйте стабильный тег. При необходимости используйте обычный отменяющий коммит по SHA конкретного изменения, затем push в main и проверку GitHub Pages. Не переписывайте историю ветки main и не откатывайте исходный проект V1 из этого репозитория.

- [Публичный прототип V2](https://artemefik888-dev.github.io/sber-smart-home-experience-v2/)
- [История публикаций V2](https://github.com/artemefik888-dev/sber-smart-home-experience-v2/actions/workflows/pages.yml)
- [Отдельный проект V1](https://github.com/artemefik888-dev/sber-smart-home-experience)

## Обновление интерьера и B2B от 29 ноября

Точка до обновления — тег `v2-before-interior-update-2026-11-29`, SHA `05626563f453ed16eadfbc13a5f6b183b14d7816`. Его GitHub Pages опубликовал до начала работ.

Коммит выпуска отмечен тегом `v2.1-stable-2026-11-29`. Команды для отката в этом репозитории

```bash
git fetch origin --tags
git switch main
git pull --ff-only origin main
git revert --no-edit v2.1-stable-2026-11-29
git push origin main
```

После публикации проверьте отдельный адрес V2 и совпадение дерева `site` с точкой до обновления.
