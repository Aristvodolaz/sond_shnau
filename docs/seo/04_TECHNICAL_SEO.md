# Техническое SEO: что реализовано

| Что | Где в коде |
|---|---|
| Title, description, canonical, OG, Twitter, robots, JSON-LD | `composables/useSeo.ts`, `utils/seo.ts` |
| 404 для отсутствующих анкет, новостей, историй, пород, городов | страницы `animals/[slug]`, `news/[slug]`, `stories/[slug]`, `breeds/[slug]`, `cities/[city]` |
| Фильтры каталога: `noindex, follow`, canonical на `/animals`; `?page=N` self-canonical | `pages/animals/index.vue` |
| `/favorites`, `/forum-news`, админка: noindex | там же и `nuxt.config.ts` |
| `/sitemap.xml` из БД, `lastmod` только из `updated_at` | `server/routes/sitemap.xml.get.ts` |
| `/llms.txt` (эксперимент) | `server/routes/llms.txt.get.ts` |
| RSS на `pet-help.ru`, строится по запросу (раньше замораживался при сборке) | `server/routes/rss.xml.get.ts` |
| `robots.txt` | `public/robots.txt` |
| `/dogs…` → `/animals…` 301 | `nuxt.config.ts` |
| Фото: WebP 480/960, lazy, `fetchpriority`, описательный `alt`; EXIF удаляется при загрузке | `components/DogCard.vue`, `server/api/media.get.ts`, `server/api/admin/upload.post.ts` |

Одна карта сайта вместо индекса: страниц десятки, лимит протокола 50 000.

## Проверка

`npm test` (логика), `npm run seo:audit -- http://адрес` (обход собранного сайта: статусы, title, description, H1, canonical, alt, JSON-LD, sitemap, robots, сироты). CI в проекте нет; при появлении добавьте эти две команды перед выкладкой.

## Не сделано

- IndexNow, AVIF, `width/height` у всех изображений, самостоятельный хостинг шрифтов.
- Уже загруженные фото не очищены от EXIF в хранилище (очищаются только новые; отдаваемые с `?w=` копии метаданных не содержат).
- Статусы «на лечении», «забронирована», «дома», «архив»: в базе их нет, новые статусы меняют бизнес-правила. Пристроенная и удалённая из каталога собака отвечает 404.
- Редирект со старого slug после переименования.
