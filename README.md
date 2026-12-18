# PirogovX UI

Собственные карточки для Home Assistant в фирменной **кофейно-коричневой** палитре PirogovX. TypeScript + Lit, без зависимости от Mushroom, button-card, card-mod или mini-graph-card.

![PirogovX UI — рабочая демонстрация на тестовых значениях](docs/images/desktop.png)

*На изображении — автономный демонстрационный стенд с имитацией состояний, истории и изображения камеры. В установленном Home Assistant карточки используют реальные сущности.*

## Карточки

- **PirogovX Room** — температура, влажность, CO₂, 24-часовые графики истории, управление шторами (открыть / остановить / закрыть), снимок камеры и оценка микроклимата.
- **PirogovX Device** — универсальная карточка выключателя/светильника/штор/кондиционера с изображением устройства, которое меняется вместе с состоянием. Поддерживает домены `cover`, `light`, `switch`, `fan`, `input_boolean`, `climate`, `media_player`.
- **Visual Editors** — встроенные редакторы параметров и выбора сущности (можно редактировать карточку без YAML).
- **PirogovX Icons** — 12 оригинальных векторных иллюстраций: шторы, чайник, ванна, кондиционер, светильник и телевизор, для двух состояний. Иллюстрации SVG, **не фотореалистичные фотографии**.
- Адаптация под узкую ширину контейнера, в том числе мобильные устройства.

![PirogovX UI на экране смартфона](docs/images/mobile.png)

## Установка

Для Home Assistant **2026.12+**: добавьте этот репозиторий в Marketplace / HACS как пользовательский репозиторий типа **Dashboard**, установите последний релиз. Файл `pirogovx-ui.zip` содержит и JavaScript, и каталог `pirogovx-icons/`; новая система установки распаковывает оба. Ресурс обычно регистрируется автоматически. **Не загружайте одновременно две копии скрипта** через `/local/` и `/hacsfiles/`.

Ручная установка без HACS: извлеките **содержимое** `pirogovx-ui.zip` в `/config/www/`, чтобы пути стали `/config/www/pirogovx-ui.js` и `/config/www/pirogovx-icons/*.svg`. Добавьте в ресурсы панели `/local/pirogovx-ui.js?v=0.2.5` с типом JavaScript module. После обновления ресурса обновите браузер с очисткой кеша.

## Карточка спальни

```yaml
type: custom:pirogovx-room-card
name: Спальня
temperature: sensor.spalnia_datchik_klimata_temperatura
humidity: sensor.spalnia_datchik_klimata_vlazhnost
co2: sensor.datchik_so_uroven_uglekislogo_gaza
cover: cover.shtory_curtain
camera: camera.spalnya
```

Изображение камеры — последний кадр через HA Camera Proxy, **не видеопоток в реальном времени**. Если доступ к снимку запрещён камерой, появляется нейтральная заглушка. График будет пустым, если для сущности нет сохранённой истории в Recorder, значения не подделываются.

## Универсальная карточка устройства

```yaml
type: custom:pirogovx-device-card
entity: switch.kettle
name: Чайник
device: kettle
```

`device` принимает значения `curtains`, `kettle`, `bathtub`, `aircon`, `lamp`, `tv`.

Для `cover` используются `open_cover`/`close_cover`, для большинства переключаемых устройств — `toggle`, для кондиционеров и медиа — `turn_on`/`turn_off`. Убедитесь, что сущность поддерживает выбранные сервисы. Режимы работы кондиционера пока не настраиваются.

## Локальная сборка (Windows PowerShell)

```powershell
cd D:\PirogovX-UI
npm ci
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build
node test/smoke.mjs
node test/visual.mjs
```

Визуальные тесты используют установленный Chrome Windows. `node scripts/generate-icons.cjs` регенерирует иллюстрации из SVG-кода. Сборка создаёт `dist/pirogovx-ui.js` и `dist/pirogovx-icons/*.svg`.

## Ограничения первой версии

Сценарии «Ночь» и «Утро» по умолчанию отключены: укажите `scene_night` и `scene_morning` как `scene.*` или `script.*`, чтобы активировать кнопки. Реализована только оценка комфортности без автоматических действий над устройствами. Набор 3D/фотореалистичных моделей, живое видео, полноценная графическая студия Drag & Drop и отдельные карточки климат-контроля — будущие релизы. Пока доступны простые визуальные редакторы.

License: MIT.

Для спальни можно добавить сцены:

```yaml
scene_night: scene.bedroom_night
scene_morning: scene.bedroom_morning
```

Имена scene.bedroom_* — примеры, замените их на реально существующие сущности.

