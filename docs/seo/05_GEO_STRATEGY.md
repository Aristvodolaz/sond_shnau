# GEO-стратегия pet-help.ru (AI-поиск)

Проверено по документации вендоров 22.12.2026. Документы меняются: перепроверять раз в квартал, ближайшие даты — 01.02.2027 и 01.03.2027 (Bing), начало 2027 (Google).

Ни один пункт не гарантирует ни позиции, ни индексацию, ни цитирование.

## 1. Политика владельца

1. Поисковые роботы и загрузки по запросу пользователя разрешены.
2. Обучающие роботы запрещены, пока владелец не решит иначе.
3. Приватные данные не публикуются. robots.txt — не защита доступа: закрытое должно быть закрыто авторизацией.

## 2. Роботы

«Да» — вендор заявляет, что соблюдает robots.txt.

| Токен | Кто | Назначение | robots.txt | Решение | Источник |
|---|---|---|---|---|---|
| `OAI-SearchBot` | OpenAI | поиск ChatGPT | да | разрешить | [1] |
| `ChatGPT-User` | OpenAI | запрос пользователя | правила могут не применяться | разрешить | [1] |
| `GPTBot` | OpenAI | обучение | да | **запретить** | [1] |
| `OAI-AdsBot` | OpenAI | проверка рекламных страниц | не описано | не трогать | [1] |
| `Googlebot` | Google | поиск, включая AI Overviews и AI Mode | да | разрешить | [2] [6] |
| `Google-Extended` | Google | не робот, а токен: обучение и grounding в части генеративных продуктов Google | да | **запретить** (см. ниже) | [2] [7] |
| `GoogleOther` | Google | прочие внутренние загрузки, без привязки к продукту | да | по `*` | [2] |
| `Google-Agent`, `Google-GeminiNotebook` и др. | Google | запрос пользователя | как правило, игнорируют | — | [3] |
| `bingbot` | Microsoft | поиск Bing и ответы Copilot | да | разрешить | [13] |
| `PerplexityBot` | Perplexity | поиск, не для обучения | да | разрешить | [4] |
| `Perplexity-User` | Perplexity | запрос пользователя | как правило, игнорирует | разрешить | [4] |
| `ClaudeBot` | Anthropic | обучение | да | **запретить** | [5] |
| `Claude-SearchBot` | Anthropic | поиск | да | разрешить | [5] |
| `Claude-User` | Anthropic | запрос пользователя | да | разрешить | [5] |
| `YandexBot` | Яндекс | основной индекс | да | разрешить | [8] |
| `YandexAdditional`, `YandexAdditionalBot` | Яндекс | управление показом в быстрых ответах YandexGPT и «Поиске с Алисой»; сам не индексирует | только по своему имени, `*` не учитывает | разрешить (не упоминать) | [8] [9] |
| `CCBot` | Common Crawl | открытый веб-архив, используется в том числе для обучения моделей | robots.txt предложен как способ отказа | **запретить** | [10] |
| `Applebot` | Apple | поиск Siri/Spotlight/Safari; данные могут идти и на обучение | да | разрешить | [11] |
| `Applebot-Extended` | Apple | не робот: отказ от обучения | да | **запретить** | [11] |
| `meta-webindexer` | Meta | AI-поиск Meta | управляется | разрешить | [12] |
| `meta-externalfetcher` | Meta | запрос пользователя | может обходить | разрешить | [12] |
| `meta-externalagent` | Meta | обучение **или** индексирование | да | **запретить** | [12] |
| `facebookexternalhit` | Meta | превью ссылок | может пропускать при проверках безопасности | разрешить | [12] |
| `Amazonbot` | Amazon | продукты Amazon, может обучать модели | да | **запретить** | [17] |
| `Amzn-SearchBot` / `Amzn-User` | Amazon | поиск Alexa / запрос пользователя; не обучение | да / не всегда | разрешить | [17] |
| `DuckAssistBot` | DuckDuckGo | AI-ответы, не обучение | да | разрешить | [18] |
| `MistralAI-Index` / `MistralAI-User` | Mistral | поиск / запрос пользователя | см. источник | разрешить | [19] |
| `MistralAI-Training` | Mistral | обучение | да | **запретить** | [19] |
| `Bytespider` | ByteDance | официальная документация не проверялась | неизвестно | запретить из осторожности | — |
| `__usage_ai-training` | общий сигнал | не робот: отказ от использования для обучения | поддержка вводится | **запретить** | [7] [13] |

### Что теряется при запретах

- `Google-Extended` управляет не только обучением, но и grounding в части продуктов Google [7]. Запрет может снизить шанс использования сайта там. На Google Поиск, включая AI Overviews и AI Mode, не влияет. Это решение владельцу: если важна видимость в Gemini, убрать токен из запрещающей группы.
- `meta-externalagent` совмещает обучение и индексирование, разделить их нельзя. Для AI-поиска Meta остаётся `meta-webindexer`.
- Запрет действует на будущий обход и не отзывает уже собранные данные.

## 3. Правила robots.txt

- Робот читает **одну** группу — самую точную по имени; правила `*` к ней не добавляются [20]. Поэтому разрешённые боты **не перечисляются по именам**: они попадают в `*` и сохраняют все `Disallow`.
- Если добавить именованную группу для разрешённого бота, в неё нужно целиком скопировать правила из `*`.
- У Яндекса группа `User-agent: Yandex` отменяет для его роботов `*`, а группа `YandexBot` отменяет обе [14]. Отдельные группы для Яндекса не нужны. `Clean-param` межсекционная, её можно ставить в любом месте файла [15].
- Applebot следует группе Googlebot, если сам не упомянут [11]. Именованной группы Googlebot нет, так что действует `*`.
- Из пересекающихся `Allow`/`Disallow` выигрывает более длинное правило [20]. Поэтому `Allow: /api/media` сильнее `Disallow: /api/`.
- Нельзя закрывать `/_nuxt/`, `/_ipx/` (оптимизированные изображения), `/api/media` (фото).
- `Allow: /api/animals?city=` — временное: блок похожих животных на `/animals/[slug]` догружается на клиенте этим запросом. После переноса блока в SSR строку удалить. До этого проверить, что ответ API не содержит полей, которых нет на публичных страницах.
- `Disallow` не даёт роботу увидеть `noindex`. Для `/admin` это приемлемо: вход закрыт авторизацией. Если `/favorites` появится в индексе по внешним ссылкам, заменить `Disallow` на `noindex`.

Готовый файл — в конце документа (`public/robots.txt`).

После выкладки: проверить в инструменте «Анализ robots.txt» Яндекс Вебмастера и в отчёте robots.txt Search Console; по логам nginx убедиться, что разрешённые боты не получают 403/429. Подлинность бота проверять по опубликованным вендором IP-диапазонам или reverse DNS, а не по User-Agent.

## 4. Google и Яндекс: что сказано официально

### AI Overviews и AI Mode

- Условия: страница в индексе и может показываться со сниппетом; сайт не исключён из генеративных функций в Search Console. Выполнение условий не гарантирует показ [6] [16].
- Не нужны: llms.txt и другие «AI-файлы», специальная разметка schema.org, дробление текста на куски. Искусственные «упоминания» по сети Google называет малополезными [16]. Разметку для обычных расширенных результатов использовать по-прежнему стоит.
- Управление: настройка генеративных функций в Search Console (на обучение не влияет), `nosnippet` / `max-snippet` / `data-nosnippet`, `noindex` [7]. С 31.08.2026 настройка и отчёты доступны всем сайтам [21]. Оставить сайт **включённым**.

### Алиса и быстрые ответы Яндекса

- Запрет показа задаётся через `User-agent: YandexAdditional` (или `YandexAdditionalBot`); изменения применяются примерно за 2–14 дней [9]. Мы не запрещаем.
- Яндекс называет важными качество, экспертность, полезность, оригинальность и содержательность материалов [22].

### Bing и Copilot

- Обучение и grounding разделены. Обучение можно запретить в robots.txt токеном `__usage_ai-training`; grounding — только на уровне страницы (meta или `X-Robots-Tag`), по умолчанию разрешён. Действует с 01.02.2027 [13].
- `NOARCHIVE` и `NOCACHE` не использовать: раньше `NOARCHIVE` убирал контент из ответов Copilot, а после 01.03.2027 эти теги перестают читаться как настройки обучения и grounding [13].

## 5. IndexNow

Участники по [23]: Bing, Яндекс, Seznam, Naver, Yep, Internet Archive, Amazonbot. **Google в списке нет** — для него остаются sitemap и Search Console.

Рекомендация: отправлять URL при публикации, изменении и удалении карточек, новостей и историй (особенно смена статуса «ищет дом» → «пристроен»). Это уведомление об изменении, а не гарантия переобхода.

## 6. Сущность проекта (entity SEO)

- **Юридический статус не подтверждён.** Сайт называет себя «Фонд помощи шнауцерам», а в `pages/about/rules.vue` — «добровольное объединение людей». «Фонд» в России — это также организационно-правовая форма НКО. Владельцу нужно подтвердить статус. До этого не использовать `NGO`, `nonprofitStatus`, `legalName`, `taxID`, не писать «зарегистрированный», «благотворительный фонд».
- Одно имя, один логотип, одни контакты на сайте, в соцсетях и каталогах.
- Разметка `Organization` с `name`, `url` (`https://pet-help.ru`), `logo`, `contactPoint`, `sameAs` — только реальные подтверждённые профили (см. `06_STRUCTURED_DATA.md`, если он есть).
- Страница «О проекте» отвечает прямо: кто это, чем занимается, в каких городах, как связаться, как принимается помощь. Только подтверждённые факты.
- Не выдумывать отзывы, цифры спасённых собак, партнёров, экспертов и награды.
- Внешние упоминания — только настоящие: приюты, клубы породы, местные СМИ, волонтёрские сообщества.

## 7. Контент, удобный для AI-поиска

Это обычные правила хорошего контента; отдельной «AI-разметки» нет.

1. Важный текст есть в HTML после SSR: статус, порода, возраст, пол, город, здоровье, условия передачи.
2. Начинать страницу с прямого ответа: кто это, где находится, ищет ли дом, что делать дальше.
3. Уникальные `title`, H1 и описание на каждой странице; один URL — одна сущность.
4. Факты — списком или таблицей, с датой обновления. Неизвестное так и называть или не выводить.
5. Статьи о породах и уходе — с автором (если согласен), датой и ссылками на источники; ветеринарные советы — только проверенные специалистом.
6. FAQ — настоящие вопросы людей («как взять», «как отдать», «как стать передержкой»).
7. Осмысленный `alt` у фото; не прятать факты только в картинках.
8. Пристроенных помечать ясно; URL не удалять без редиректа или корректного 404/410.
9. Не делать дорвеи и однотипные «городские» страницы без реальных подопечных или своего содержания.
10. Не публиковать персональные данные прежних и новых хозяев, их адреса и фото без согласия. Телефоны кураторов — только с их согласия.

## 8. llms.txt — эксперимент

- Google Поиск его не использует: файл не помогает и не вредит [6] [16].
- Официального подтверждения от Яндекса, что `llms.txt` на сайте влияет на Алису, не найдено.
- Эффект не обещается. Приоритет низкий; можно не делать.
- Если делать: короткий Markdown в `/llms.txt` — что за проект, ссылки на ключевые разделы. Только публичные факты, без контактов частных лиц. Поддерживать актуальным или удалить.

## 9. Измерение

| Что | Где | Ограничение |
|---|---|---|
| Переходы из AI | Яндекс Метрика (счётчик уже подключён): сегмент по реферерам `chatgpt.com`, `perplexity.ai`, `copilot.microsoft.com`, `gemini.google.com`, `claude.ai`, `alice.yandex.ru` и по `utm_source=chatgpt.com` [24] | часть переходов приходит без реферера |
| Google | Search Console, отчёты генеративных функций: показы, страницы, страны [21] | это показы, не клики |
| Bing / Copilot | Bing Webmaster Tools → AI Performance: цитирования, grounding-запросы, страницы [25] | выборочные данные; цитирование ≠ переход |
| Алиса | Яндекс Вебмастер → «Видимость сайта в Алисе AI»: доля ответов, примеры запросов [26] | 3 месяца, обновление раз в неделю, только где сайт уже высоко в поиске; кликов нет |
| Обход ботами | логи nginx по User-Agent + проверка IP | обход ≠ цитирование |
| Ручная выборка | 15–20 вопросов раз в месяц в ChatGPT, Perplexity, Алисе, Gemini, Copilot; записывать дату, вопрос, есть ли ссылка | ответы персонализированы и нестабильны |

Цели Метрики (заявка на пристройство, клик по телефону или Telegram) считать отдельно для AI-сегмента. Не передавать в аналитику персональные данные из форм.

## 10. Порядок работ

1. Выложить `robots.txt` и `sitemap.xml` (сейчас в репозитории нет ни того, ни другого).
2. Подключить Search Console, Яндекс Вебмастер, Bing Webmaster Tools.
3. Снять базовую выборку вопросов и трафика.
4. IndexNow.
5. Контент и сущность (разделы 6–7).
6. Решения владельца: юридический статус; обучение ИИ; `Google-Extended`.

## 11. Ограничения

- robots.txt — просьба; часть пользовательских загрузчиков и недобросовестные боты её не выполняют. Жёсткая блокировка возможна только на сервере или WAF.
- Нет гарантий позиций, цитирования, точности пересказа нейросетью.
- `Bytespider` не проверен по официальному источнику.
- Параметр `utm_source=chatgpt.com` известен по поисковой выдаче на FAQ OpenAI; саму страницу открыть не удалось.
- Сроки `__usage_ai-training`: Google — начало 2027, Bing — с 01.02.2027. До поддержки сигнал может ничего не делать, поэтому именные запреты обязательны.

## Источники

1. https://developers.openai.com/api/docs/bots
2. https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers
3. https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers
4. https://docs.perplexity.ai/docs/resources/perplexity-crawlers
5. https://support.claude.com/en/articles/8896518
6. https://developers.google.com/search/docs/appearance/ai-features
7. https://developers.google.com/search/docs/fundamentals/gen-ai-controls
8. https://yandex.ru/support/webmaster/ru/robot-workings/check-yandex-robots
9. https://yandex.ru/support/webmaster/ru/adding-site/indexing-prohibition
10. https://commoncrawl.org/ccbot
11. https://support.apple.com/en-us/119829
12. https://developers.facebook.com/docs/sharing/webmasters/web-crawlers
13. https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
14. https://yandex.ru/support/webmaster/ru/robot-workings/user-agent
15. https://yandex.ru/support/webmaster/ru/robot-workings/clean-param
16. https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
17. https://developer.amazon.com/amazonbot
18. https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot
19. https://docs.mistral.ai/robots
20. https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec
21. https://blog.google/products-and-platforms/products/search/new-controls-website-owners/
22. https://yandex.ru/support/webmaster/ru/alice.html
23. https://www.indexnow.org/searchengines.json
24. https://help.openai.com/en/articles/12627856-publishers-and-developers-faq
25. https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/
26. https://yandex.ru/support/webmaster/ru/service/alice-answers

## Приложение: `public/robots.txt`

```
# Search engines and user-initiated fetchers use this group.
# Do not add named groups for allowed bots: they would drop these rules.
User-agent: *
Disallow: /admin
Disallow: /api/
Disallow: /favorites
Allow: /api/media
Allow: /api/animals?city=

# AI model training: blocked until the owner decides otherwise
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
User-agent: meta-externalagent
User-agent: Amazonbot
User-agent: MistralAI-Training
User-agent: Bytespider
Disallow: /

# Shared AI-training preference signal
User-agent: __usage_ai-training
Disallow: /

Clean-param: utm_source&utm_medium&utm_campaign&utm_term&utm_content&yclid

Sitemap: https://pet-help.ru/sitemap.xml
```
