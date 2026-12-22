# Выкладка

Нужен Node `^22.22.3` или `^24.15.0` (требование Nuxt 4). Требования из `SECURITY.md` (новые пароли, `admin:2fa`) обязательны: эти изменения тоже ещё не на сервере.

```bash
# на сервере: сначала резервная копия базы
npm ci
npm run db:init        # только если обновляете со старой версии впервые
npm run build
npm run pm2:restart
npm run seo:audit -- https://pet-help.ru
```

Таблица `seo_overrides` создаётся сама; откат: `DROP TABLE seo_overrides;`. Откат кода: вернуть прежний коммит и пересобрать.

`sharp` ставит бинарный модуль: устанавливайте зависимости на самом сервере (не копируйте `node_modules` с Windows).

## nginx (делает владелец)

Один основной хост; `www.pet-help.ru` и `schnauzer-help.ru` сейчас отдают тот же сайт с кодом 200:

```nginx
server {
    listen 443 ssl http2;
    server_name www.pet-help.ru schnauzer-help.ru www.schnauzer-help.ru;
    # ssl_certificate ... для этих имён
    return 301 https://pet-help.ru$request_uri;
}
```

Сначала убедитесь, что `schnauzer-help.ru` принадлежит вам. Форум на `/forum/` не трогайте: его `location` должен остаться как есть. Включите `gzip` для `text/css`, `application/javascript`, `image/svg+xml`, `application/xml`.
