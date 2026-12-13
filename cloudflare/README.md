# Живой поиск SoundCloud через Cloudflare Worker

Поиск по встроенной базе работает и без этого Worker. Он нужен только для
поиска по всему каталогу SoundCloud: браузер не может вызывать SoundCloud
Search API напрямую из-за CORS.

SoundCloud требует активную подписку Artist Pro для создания нового API-
приложения. Не покупай её ради VOLNA: без Worker остаются встроенный каталог и
ручное добавление ссылок SoundCloud.

## Развернуть

1. Создай Worker в панели Cloudflare и вставь содержимое
   `soundcloud-search-worker.js`.
2. В **Settings → Variables and Secrets** добавь секрет `SC_CLIENT_ID`
   со своим SoundCloud API `client_id`. Client secret не нужен и не должен
   попадать в VOLNA.
3. Нажми **Deploy** и скопируй публичный HTTPS URL Worker.
4. В VOLNA открой **Поиск → Настроить поиск SoundCloud** и вставь URL Worker.
    Если client_id задан секретом Worker, поле client_id в VOLNA можно оставить
    пустым.

Этот Worker использует совместимый endpoint `api-v2.soundcloud.com` с
`client_id`. В актуальной документации SoundCloud для официального API описан
OAuth 2.1; если SoundCloud отклонит запросы только с `client_id`, может
понадобиться OAuth client secret, сохранённый исключительно в Cloudflare Worker.
Не добавляй такой секрет в VOLNA или репозиторий.

Worker отдаёт только метаданные поиска; само воспроизведение запускается
официальным SoundCloud Widget. Некоторые результаты живого поиска могут быть
пользовательскими загрузками — проверяй источник и права на странице трека.

## Обновить статический каталог профилей артистов

Локально установи переменную окружения `SC_CLIENT_ID` со своим client_id и
запусти из папки `volna`:

```powershell
$env:SC_CLIENT_ID = "твой_client_id"
python tools/build_catalog.py
Remove-Item Env:\SC_CLIENT_ID
```

Скрипт проходит публичный список треков каждого настроенного профиля и страницы
API до конца, после чего сохраняет каталог в `catalog/tracks.json`. В нём
исключаются заблокированные/недоступные треки и названия, похожие на ремиксы и
каверы. Частные, удалённые и скрытые SoundCloud записи получить нельзя.

Не добавляй client_id или client secret в исходный код/коммиты.
