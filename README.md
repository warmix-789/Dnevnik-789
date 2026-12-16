# Электронный дневник

## Запуск

Нужен Python 3.10+.

```bash
python -m venv .venv
# Linux/macOS: source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

При первом запуске приложение создаст администратора и выведет локальные данные входа в консоль. Для собственного пароля задайте `ADMIN_PASSWORD` (рекомендуется не короче 16 символов), затем запустите проект из корня:

```bash
# Linux/macOS
export ADMIN_PASSWORD='ваш-пароль-для-локального-проекта'
python app.py
```

В Windows PowerShell задайте `$env:ADMIN_PASSWORD`, затем выполните `python app.py`. Приложение использует обычную SQLite-базу; по умолчанию Flask создаёт её в `instance/diary.db`.

## Тесты

```bash
python -m unittest discover -s . -p 'test_*.py' -v
```

Тесты задают `DIARY_DATABASE_URL` на временную базу и не открывают файл `diary.db` в корне проекта.
