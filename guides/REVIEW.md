# Проверка перед выпуском

Сборка подготовлена для тестирования. Официальное ревью и публикация не проводились.

## Реализовано

- SDK загружается до игрового кода. Сигнал firstFrameReady сопровождается экраном загрузки. gameReady отправляется после включения интерфейса.
- Выбор языка через getLanguage с английским по умолчанию. Поддерживаются ru, en, es и региональные варианты. Кнопка языка меняет настройку профиля.
- Аудио подчиняется isAudioEnabled и onAudioEnabledChange. onPause останавливает таймер, анимации, звук и ввод. onResume возобновляет выполнение. Игровая пауза сохраняется.
- Сохранения описаны в STATE.md. Реклама, внешние ссылки, личные данные, платёжные операции и рейтинги платформы отсутствуют.
- Иллюстрации созданы для проекта генератором изображений. Звуки синтезируются Web Audio. Используются системные шрифты. Перед отправкой владелец подтверждает права на название и материалы.
- Локальные тесты используют упрощённые объекты DOM и SDK. Они не проверяют реальную отрисовку, звук, облако или частоту кадров.

## До отправки

1. В Developer Portal загрузить ZIP с index.html в корне. Запустить Playables Test Suite и предпросмотр. Проверить порядок сигналов и время до доступности игры. Цель — до пяти секунд.
2. Проверить телефоны Android и iOS и настольные браузеры, узкие и широкие окна, поворот экрана, мышь и касания. Особое внимание полю 10×10, четырём игрокам и испанским подписям.
3. Проверить отключение звука в YouTube во время мелодии. Проверить паузу на этапе запоминания, открытия и передачи хода. На слабом устройстве измерить память, загрузку и отзывчивость.
4. На тестовом профиле закрыть и открыть игру после найденной пары и после промаха. Проверить раскладку, очки, язык, переход хода и повторную загрузку после завершения.
5. Подготовить метаданные, оригинальные миниатюры, корректные теги и рейтинг IARC. Игра рассчитана на общую аудиторию 13+. Не позиционировать как специально детскую. Не заявлять непроверенные функции доступности.
6. После прохождения проверок владелец принимает решение об отправке на ревью. Ссылки тестирования не публиковать.

## Официальные источники

- https://developers.google.com/youtube/gaming/playables/developer_portal
- https://developers.google.com/youtube/gaming/playables/reference/sdk
- https://developers.google.com/youtube/gaming/playables/certification/requirements
- https://developers.google.com/youtube/gaming/playables/certification/requirements_integration
- https://developers.google.com/youtube/gaming/playables/certification/requirements_i18n_l10n
- https://developers.google.com/youtube/gaming/playables/certification/requirements_stability
- https://developers.google.com/youtube/gaming/playables/certification/requirements_design
- https://developers.google.com/youtube/gaming/playables/certification/requirements_monetization
