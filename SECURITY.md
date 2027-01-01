# Безопасность: запуск и обслуживание

## Один раз перед запуском

1. Смените утёкшие в git пароли: пользователя PostgreSQL и администратора (и всё, где они повторялись).
2. Закройте порт PostgreSQL от интернета (firewall, `listen_addresses`, `pg_hba.conf`). Если база на другой машине, включите `DB_SSL=true`.
3. В `.env` на сервере: `NODE_ENV=production`, `HOST=127.0.0.1`, новые `DB_PASSWORD` и `ADMIN_PASSWORD` (12–72 байта).
   `ecosystem.config.cjs` больше не содержит запасных значений: всё берётся из `.env`.
4. Создайте администратора. 2FA необязательна, но рекомендуется:

   ```
   npm run admin:reset
   npm run admin:2fa -- <логин>
   ```

   У кого есть ключ, вводит код при входе. Без ключа нужен пароль от 12 символов. Потеряли телефон: выполните `admin:2fa` ещё раз.
5. Проверьте, нет ли чужих учётных записей: `SELECT id, username, created_at FROM users;`
6. nginx должен передавать `Host`, `X-Real-IP`, `X-Forwarded-Proto` (как в `deploy/nginx.conf`).
   Там же можно ограничить `/fond-office` своими IP.

## Регулярно

- `npm audit` и `npm test`.
- Лимиты: вход 5 попыток за 15 минут, заявки 5 за 10 минут с одного IP. Сброс: `DELETE FROM rate_limits;`
