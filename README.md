# Электронный дневник

## Windows (PowerShell)

Если команда `python` предлагает Microsoft Store, установите Python 3.10+ с [python.org](https://www.python.org/downloads/windows/), отметьте **Add python.exe to PATH** и перезапустите PowerShell. Затем из папки проекта:

```powershell
py -3 --version
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:ADMIN_PASSWORD = "свой-уникальный-пароль"
.\.venv\Scripts\python.exe app.py
```

Если `py` тоже не найден, Python или Python Launcher не установлен — установите их с python.org.

## Linux/macOS

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
export ADMIN_PASSWORD='свой-уникальный-пароль'
python app.py
```

Задайте собственный пароль администратора (рекомендуется не короче 16 символов). При первом запуске приложение создаёт обычную SQLite-базу в `instance/diary.db` и показывает начальные данные входа в консоли. Веб-приложение доступно на `http://127.0.0.1:5000`.

## Тесты

```bash
python -m unittest discover -s . -p 'test_*.py' -v
```

Тесты используют отдельную временную базу через `DIARY_DATABASE_URL`; корневой `diary.db` не открывается.

## Мобильный макет (React Native)

Учебная версия расписания находится в `mobile-app/`. Запуск через Expo Go и проверка данных описаны в [`mobile-app/README.md`](mobile-app/README.md).
