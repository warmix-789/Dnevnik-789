# Электронный дневник

## Запуск

Нужен Python 3.10+.

```bash
python -m venv .venv
# Linux/macOS: source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Для SQLite обязательны ключ SQLCipher и пароль первого администратора. Сгенерируйте **один раз** ключ и храните его отдельно от проекта; потерянный ключ нельзя восстановить.

```bash
python -c 'import secrets; print(secrets.token_hex(32))'
```

Задайте `DIARY_DATABASE_KEY` полученными 64 hex-символами (или `DIARY_DATABASE_KEY_FILE` — путь к файлу ключа; на Linux/macOS у файла должны быть права `600`). Также задайте свой `ADMIN_PASSWORD` длиной не менее 16 символов. Не коммитьте ключи и пароли.

Запустите из корня проекта:

```bash
python app.py
```

Приложение создаёт зашифрованную SQLite-базу в `instance/diary-encrypted.db` и слушает порт `5000`.

## Перенос базы проекта

В корне проекта находится прежняя незашифрованная `diary.db`; приложение её автоматически не открывает. После настройки ключа перенесите её в новый зашифрованный файл (исходник остаётся без изменений):

```bash
flask --app app encrypt-db --source diary.db --destination instance/diary-encrypted.db
```

Команда откажется перезаписывать существующую цель. Перед переносом сделайте защищённую резервную копию.

## Тесты

```bash
python -m unittest discover -s . -p 'test_*.py' -v
```

Тесты создают отдельную временную зашифрованную SQLite-базу; `diary.db` не используется.
