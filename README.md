# PirogovX UI

Собственная карточка спальни для Home Assistant в кофейной палитре.

## Сборка

```powershell
cd D:\PirogovX-UI
npm install
npm run check
npm run build
```

Скопируйте `dist/pirogovx-ui.js` в `/config/www/pirogovx-ui.js`, затем добавьте **Dashboard → Resources** URL `/local/pirogovx-ui.js` (JavaScript module). Перезагрузите страницу HA с очисткой кеша.

```yaml
type: custom:pirogovx-room-card
name: Спальня
temperature: sensor.spalnia_datchik_klimata_temperatura
humidity: sensor.spalnia_datchik_klimata_vlazhnost
co2: sensor.datchik_so_uroven_uglekislogo_gaza
cover: cover.shtory_curtain
camera: camera.spalnya
```

Это первая версия. Изменения штор вызывают HA cover service. Графики берутся из истории HA. Сценарии пока отключены — неизвестны их сущности. Значения трендов не придумываются. Для использования через HACS нужен GitHub-репозиторий с релизом и файлом сборки.
