# Worker для OAuth SoundCloud (только собственный аккаунт)

Этот Worker нужен только для обмена OAuth-кода/refresh token на OAuth-токены.
Он не ищет и не проксирует треки, не хранит токены и не получает метаданные
аккаунта. Страница `my-soundcloud.html` напрямую обращается к официальным
SoundCloud API endpoints `/me`, `/me/tracks`, `/me/playlists` и `/disconnect`.

## 1. Зарегистрировать приложение SoundCloud

1. Прочитай [SoundCloud API Terms of Use](https://developers.soundcloud.com/docs/api/terms-of-use)
   и прими их самостоятельно при регистрации.
2. Открой [Your Apps](https://soundcloud.com/you/apps) и создай приложение с
   точным и честным описанием. Например:
   - **Name:** `VOLNA My Account`
   - **Description:** `A personal dashboard for the authenticated account owner to view their own track and playlist metadata and open the original content on SoundCloud. It does not aggregate other users' tracks, download audio, or provide an alternative streaming service.`
   - **Website:** `https://olek123123s.github.io/volna/`
3. Добавь этот exact redirect URI в настройки приложения:

   `https://olek123123s.github.io/volna/my-soundcloud.html`

4. Сохрани `Client ID` и `Client Secret`. Не отправляй Client Secret в чат,
   не публикуй в GitHub и не вставляй на страницу VOLNA.

## 2. Развернуть Worker

В Cloudflare Dashboard создай Worker `volna-oauth-token` и вставь
`soundcloud-token-worker.js`. Либо разверни папку через Wrangler, если он уже
установлен и настроен на твой Cloudflare account.

В Worker → **Settings → Variables and Secrets** задай:

- обычные variables из `wrangler.toml`: `ALLOWED_ORIGIN` и `SC_REDIRECT_URI`;
- secrets: `SC_CLIENT_ID` и `SC_CLIENT_SECRET`.

Значения:

- `ALLOWED_ORIGIN`: `https://olek123123s.github.io`
- `SC_REDIRECT_URI`: `https://olek123123s.github.io/volna/my-soundcloud.html`
- `SC_CLIENT_ID`: Client ID приложения SoundCloud
- `SC_CLIENT_SECRET`: Client Secret приложения SoundCloud

Сохрани и Deploy. Скопируй базовый Worker URL, например
`https://volna-oauth-token.<account>.workers.dev`.

Worker разрешает запросы только с `ALLOWED_ORIGIN` и только на
`POST /oauth/token`. Client Secret остаётся в Cloudflare. Коды OAuth и refresh
tokens передаются Worker только для обмена и не сохраняются на сервере.

## 3. Подключить аккаунт

На странице [Мой SoundCloud аккаунт](https://olek123123s.github.io/volna/my-soundcloud.html)
введи Client ID и базовый URL Worker, сохрани настройки и нажми
**«Подключить SoundCloud»**. Client Secret на эту страницу не вводится.

После подключения страница показывает данные только авторизованного аккаунта.
Треки и плейлисты остаются в памяти вкладки, OAuth tokens — в `sessionStorage`.
Кнопка **«Отключить аккаунт»** вызывает официальный `/disconnect` и очищает
токены из вкладки. Если запрос отзыва недоступен, отключи приложение в настройках
SoundCloud.

## Ограничения

- Это не общий поиск SoundCloud и не каталог чужих профилей.
- API используется только для `/me`, `/me/tracks`, `/me/playlists` и `/disconnect`.
- VOLNA не скачивает аудио; прослушивание и управление контентом остаются на
  SoundCloud.
- SoundCloud API usage всё равно подчиняется текущим API Terms of Use и rate
  limits. Artist Pro даёт возможность зарегистрировать приложение, но не
  заменяет права на User Content и не отменяет ограничения API.

Официальные источники:

- [API Guide: OAuth 2.1](https://developers.soundcloud.com/docs/api/guide#authentication)
- [API Terms of Use](https://developers.soundcloud.com/docs/api/terms-of-use)
- [OAuth token endpoint](https://developers.soundcloud.com/docs/api/explorer/open-api)
