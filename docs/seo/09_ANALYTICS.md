# Аналитика

Используется Яндекс Метрика 89861167 (уже была). Новые счётчики и Google Analytics не добавлялись.

Цели (создать в Метрике как «JavaScript-событие» с тем же идентификатором):
`dog_view`, `dog_gallery_open`, `adoption_form_open`, `adoption_form_submit`, `contact_click`, `telegram_click`, `vk_click`, `filter_apply`, `search_performed`.

Не реализованы, потому что таких элементов на сайте нет: `donation_click`, `volunteer_form_submit`, `foster_form_submit`, `share_dog`.

Персональные данные и текст поиска не передаются. Переходы из ИИ-сервисов: параметр визита `ai_source` (по `utm_source=chatgpt.com` или домену-источнику); если сервис не передаёт источник, переход не распознаётся.

## Подключение поисковых систем (делает владелец)

1. [Яндекс Вебмастер](https://webmaster.yandex.ru): добавить `https://pet-help.ru`, подтвердить (файл в `public/` или DNS), указать `sitemap.xml`, регион, главное зеркало.
2. [Google Search Console](https://search.google.com/search-console): ресурс «домен», подтверждение через DNS, отправить sitemap.
3. [Bing Webmaster Tools](https://www.bing.com/webmasters): импорт из Search Console.
4. Через 2–4 недели: проверить «Страницы» / «Индексирование», 404 старых адресов (для списка 301), реальные запросы.
