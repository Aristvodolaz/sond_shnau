# Конкуренты и соседи по выдаче

Метод: веб-поиск (инструмент работает из США, выдача может отличаться от российской) и HTTP-запросы, 22.12.2026. Позиции и трафик не измерялись — нет данных. Для реальной картины проверьте приоритетные запросы в Яндексе по нужным регионам.

## Собственные и связанные площадки (не конкуренты, но делят выдачу)

| URL | Что это |
|---|---|
| https://pet-help.ru/ и https://pet-help.ru/forum/ | основной сайт и форум phpBB |
| https://www.schnauzer-help.ru/ | тот же сайт на втором домене, отдаёт 200 — дубль |
| https://pikabu.ru/community/pet_help | сообщество с анкетами, ссылается на форум, Telegram, Дзен; часто всплывает в поиске |
| https://schnauzerhelp.livejournal.com/ | старое сообщество, последняя запись 2014 г., ссылается на оба домена |
| https://pesikot.org/forum/index.php?/topic/13325-fond-pomoschi-shnauceram/ | тема с 2005 г., старые ссылки `*.html` |

## Конкуренты по запросам «в добрые руки / в дар»

| URL | Что делает | Слабое место |
|---|---|---|
| https://kinpet.ru/moskva/dobrye-ruki-otdam_sobaki_mittelshnautser/ | страница «порода + город + даром», блок о породе; в H1 город и порода | на странице 1 объявление, оно помечено «Нашел дом» |
| https://podberi-sobaku.ru/sobaki-v-dobrie-ruki/pohog/metis-mittelshnautser-v-dar | каталог приютских и отдаваемых собак с посадочной под метисов породы | не специализирован на шнауцерах |
| http://www.hochusobaku.ru/mboard/otdam/10/ | доска «отдам цвергшнауцера» | объявления 2015–2016 гг. |
| https://t-j.ru/how-to-adopt-dog/ , https://t-j.ru/dog-shelter/ | статьи о том, как взять собаку из приюта | общие, без породы |

## Коммерческие (интент «купить»)

https://spb.gde.ru/zhivotnye_i_rasteniya/sobaki/schnauzer , https://pet-yes.com/sankt-peterburg/for-sale/dog/tsvergshnautser , https://zvero.ru/sankt-peterburg/obyavleniya/sobaki/porody/tsvergshnautser , https://pet-mir.ru/adverts/sankt-peterburg/cvergshnaucer/ — не конкурировать напрямую.

## Информационные

| URL | Тема |
|---|---|
| https://lifehacker.ru/cvergshnaucer/ | большой гид по цвергшнауцеру |
| https://www.kp.ru/family/domashnie-zhivotnye/rizenshnaucer-sobaka/ | ризеншнауцер: характер, размеры |
| https://t-j.ru/guide/searchdog/ | как искать пропавшую собаку |
| https://rkf.org.ru/wp-content/uploads/2020/09/pamjatka-poterjalas-sobaka.pdf | памятка РКФ |
| https://www.sravni.ru/text/komu-otdat-sobaku-ili-kota/ | куда отдать собаку или кота |

## Породные команды

Другой действующей команды именно по шнауцерам поиск не нашёл. Страница https://shmel-bonus.mirbb.com/t223-topic («Шнауцеры. Команда помощи») перенаправляет дальше, содержимое не прочитано. Обзор породных команд на moskvichmag.ru не открылся.

## Выводы

1. В нише «шнауцер + пристройство» у проекта главный конкурент — доски и агрегаторы, их выдача часто устаревшая. Преимущество — свежие анкеты с кураторами.
2. Агрегаторы выигрывают структурой «порода + город»: это закрывают `/breeds/*` и `/cities/*`.
3. Не проверено: Авито и Юла, группы ВКонтакте, выдача Яндекса.
