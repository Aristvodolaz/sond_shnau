# Итоговый отчёт (22.12.2026)

**Статус:** изменения закоммичены в ветке `seo-work`, в `develop` не влиты и **не выложены**. Production не менялся.

## Сделано
- Sitemap, robots.txt, llms.txt, canonical, OG/Twitter, JSON-LD, уникальные title и description.
- Настоящие 404 вместо soft 404; при сбое базы отдаётся 500, а не «не найдено».
- Страницы пород и городов, ссылки на них из каталога; `/about/rules` и «В памяти» добавлены в подвал.
- Фото: WebP 480/960, lazy, alt, удаление EXIF при загрузке.
- Админка → SEO; цели Метрики; `npm run seo:audit`; `npm test`.
- Даты без сдвига на сутки (`DATE` из базы читается строкой).
- Переход на Nuxt 4.7.1 (отдельная сессия, коммит `9de3bf0`), `npm audit`: 0 уязвимостей.
- Документы: семантика, конкуренты, GEO, контент-план (50 тем, 10 черновиков), внешнее продвижение.

## Результаты проверок (локальная сборка, временная база с тестовыми данными)
| Проверка | Результат |
|---|---|
| `npm ci`, `npm test`, `npm run build` | прошли |
| `npm run seo:audit` (35 адресов, 29 в sitemap) | прошла |
| Админка SEO: сохранение и сброс в браузере (Nuxt 4) | прошли |
| Права доступа, удаление EXIF, ресайз (на Nuxt 3, до переноса) | прошли |
| Повреждённое фото, фильтры и пагинация, коды при отключённой базе | прошли |
| Независимое ревью | 13 замечаний, исправлены основные; остаток ниже |

## До и после (Lighthouse, mobile)
«До» — production с настоящими фото, «после» — локальная сборка **без фото** и без nginx. **Напрямую сравнивать Performance и вес нельзя.**

| Страница | Perf | A11y | SEO | LCP, мс |
|---|---|---|---|---|
| Главная | 85 → 75 | 88 → 95 | 100 → 100 | 3637 → 5813 |
| Каталог | 66 → 95 | 86 → 92 | 100 → 100 | 8420 → 2364 |
| Анкета | 81 → 97 | 81 → 81 | 100 → 100 | 4893 → 2100 |
| «Взять шнауцера» | 98 → 96 | 95 → 95 | 100 → 100 | 1935 → 2259 |
| Город (новая) | — → 97 | — → 93 | 69 (noindex, одна собака) | 2083 |

Цели «Performance 95+ и LCP ≤ 2,5 с» на главной **не достигнуты**: главный абзац появляется с анимацией из прозрачности, а Google Fonts блокируют отрисовку. Менять это — менять дизайн, нужно решение владельца. Доступность анкеты измерена до добавления `aria-label`, повторно не измерялась; замечания по контрасту остаются (цвета дизайна).

## Ограничения
- Не проверено: настоящие S3, nginx, внешние валидаторы разметки, частотности и позиции, поведение на телефонах.
- Нет статусов «на лечении», «забронирована», «дома», «архив» и страниц пристроенных собак.
- Кеш уменьшенных фото в памяти процесса (200 штук); при росте нагрузки нужен `proxy_cache` в nginx.
- Страница породы показывает не больше 48 собак.
- Цели `donation_click`, `volunteer_form_submit`, `foster_form_submit`, `share_dog` не сделаны: таких элементов на сайте нет.
- Посадочные из контент-плана (`/blog`, передержка, волонтёрство) не созданы: сначала нужны факты и проверка текстов.
- Ни попадание в топ, ни цитирование нейросетями не гарантируются.

## Нужен доступ или решение владельца
1. Сменить пароли из истории git и выполнить шаги `SECURITY.md` и `10_DEPLOYMENT.md`.
2. Выяснить, чей `schnauzer-help.ru`, и настроить 301 на `pet-help.ru`.
3. Подтвердить юридический статус, условия пристройства и передержки, телефоны (в коде они расходятся), порядок пожертвований.
4. Подключить Вебмастер, Search Console, Bing; создать цели в Метрике.
5. Решить: закрывать ли Google-Extended от обучения (см. GEO).
6. Нормализовать города в анкетах; проверить, нет ли в базе статусов вне списка.

## План
| Срок | Действия |
|---|---|
| 30 дней | Выкладка, главное зеркало, поисковые кабинеты, 301 старых адресов, первые 5 статей после проверки |
| 60 дней | Семантика по данным Вордстата и кабинетов, ещё 10 статей, первые партнёры |
| 90 дней | Разбор запросов и отказов, правка title/description в админке, страницы передержки и волонтёрства |
| 180 дней | Остальной контент-план, решение о новых статусах и историях пристроенных, пересмотр городов и пород |

## Изменённые файлы
```
 M components/AdoptionRequestModal.vue
 M components/AppFooter.vue
 M components/DogCard.vue
 M composables/useMediaUrl.ts
 M layouts/admin.vue
 M nuxt.config.ts
 M package-lock.json
 M package.json
 M pages/about/index.vue
 M pages/about/rules.vue
 M pages/animals/[slug].vue
 M pages/animals/index.vue
 M pages/contacts.vue
 D pages/dogs/[slug].vue
 D pages/dogs/index.vue
 M pages/favorites.vue
 M pages/forum-news.vue
 M pages/index.vue
 M pages/lost-found.vue
 M pages/news/[slug].vue
 M pages/news/index.vue
 M pages/results/adopted.vue
 M pages/results/memorial.vue
 M pages/results/stories.vue
 M pages/stories/[slug].vue
 M pages/support.vue
 M pages/useful/adopt.vue
 M pages/useful/faq.vue
 M pages/useful/give-away.vue
 M pages/useful/legal.vue
 M server/api/admin/upload.post.ts
 M server/api/media.get.ts
 M server/database/db.ts
 M server/routes/rss.xml.get.ts
 M server/utils/schemas.ts
?? composables/useSeo.ts
?? pages/admin/seo.vue
?? pages/breeds/[slug].vue
?? pages/cities/[city].vue
?? plugins/analytics.client.ts
?? public/robots.txt
?? scripts/check-seo.ts
?? scripts/seo-audit.ts
?? server/api/admin/seo.get.ts
?? server/api/admin/seo.put.ts
?? server/api/cities/[slug].get.ts
?? server/api/cities/index.get.ts
?? server/api/seo.get.ts
?? server/routes/llms.txt.get.ts
?? server/routes/sitemap.xml.get.ts
?? server/utils/seoPages.ts
?? server/utils/seoStore.ts
?? utils/analytics.ts
?? utils/seo.ts
```
