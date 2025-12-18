# Deployment Guide - Ubuntu Server

## Способ 1: Docker (Рекомендуется)

### Установка Docker на Ubuntu Server

```bash
# Обновление системы
sudo apt update && sudo apt upgrade -y

# Установка зависимостей
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common

# Добавление GPG ключа Docker
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Добавление репозитория Docker
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Установка Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Добавление пользователя в группу docker (чтобы не использовать sudo)
sudo usermod -aG docker $USER
newgrp docker
```

### Развёртывание игры

```bash
# Клонирование/копирование проекта на сервер
# Если используете git:
git clone <your-repo-url> slither-game
cd slither-game

# Или копирование через SCP с локальной машины:
# scp -r "/Users/m1sh4xd/Downloads/snake game" user@server:/home/user/slither-game

# Запуск с помощью Docker Compose
docker compose up -d

# Проверка статуса
docker compose ps
docker compose logs -f

# Остановка
docker compose down
```

---

## Способ 2: Нативная установка (без Docker)

### Установка Node.js на Ubuntu

```bash
# Установка через NodeSource (Node.js 18 LTS)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Проверка версий
node --version
npm --version
```

### Развёртывание игры

```bash
# Копирование проекта на сервер
cd /home/user
mkdir slither-game
cd slither-game

# Копирование файлов (через SCP или rsync)
# scp -r "/Users/m1sh4xd/Downloads/snake game/"* user@server:/home/user/slither-game/

# Установка зависимостей
npm install --production

# Запуск
npm start
```

### Запуск как системный сервис (systemd)

Создайте файл сервиса:

```bash
sudo nano /etc/systemd/system/slither-game.service
```

Содержимое:

```ini
[Unit]
Description=Slither Arena Game Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/home/user/slither-game
ExecStart=/usr/bin/node server/index.js
Restart=on-failure
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=slither-game
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
```

Активация сервиса:

```bash
# Перезагрузка конфигурации systemd
sudo systemctl daemon-reload

# Включение автозапуска
sudo systemctl enable slither-game

# Запуск сервиса
sudo systemctl start slither-game

# Проверка статуса
sudo systemctl status slither-game

# Просмотр логов
sudo journalctl -u slither-game -f
```

---

## Способ 3: PM2 (Process Manager)

```bash
# Установка PM2 глобально
sudo npm install -g pm2

# Запуск приложения
cd /home/user/slither-game
pm2 start server/index.js --name slither-game

# Автозапуск при перезагрузке сервера
pm2 startup systemd
pm2 save

# Полезные команды
pm2 status
pm2 logs slither-game
pm2 restart slither-game
pm2 stop slither-game
```

---

## Настройка Nginx (Reverse Proxy)

### Установка Nginx

```bash
sudo apt install -y nginx
```

### Конфигурация

```bash
sudo nano /etc/nginx/sites-available/slither-game
```

Содержимое:

```nginx
upstream slither_backend {
    server 127.0.0.1:3000;
    keepalive 64;
}

server {
    listen 80;
    server_name your-domain.com;  # Замените на ваш домен или IP

    location / {
        proxy_pass http://slither_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket settings
        proxy_read_timeout 86400;
        proxy_send_timeout 86400;
    }
}
```

Активация:

```bash
# Создание символической ссылки
sudo ln -s /etc/nginx/sites-available/slither-game /etc/nginx/sites-enabled/

# Проверка конфигурации
sudo nginx -t

# Перезапуск Nginx
sudo systemctl restart nginx
```

---

## SSL сертификат (HTTPS) с Let's Encrypt

```bash
# Установка Certbot
sudo apt install -y certbot python3-certbot-nginx

# Получение сертификата
sudo certbot --nginx -d your-domain.com

# Автообновление (уже настроено автоматически)
sudo systemctl status certbot.timer
```

---

## Настройка файрвола (UFW)

```bash
# Разрешить SSH
sudo ufw allow ssh

# Разрешить HTTP и HTTPS
sudo ufw allow 80
sudo ufw allow 443

# Если без Nginx, открыть порт 3000 напрямую
# sudo ufw allow 3000

# Включить файрвол
sudo ufw enable
sudo ufw status
```

---

## Быстрый скрипт развёртывания

Создайте файл `deploy.sh`:

```bash
#!/bin/bash
set -e

echo "🐍 Deploying Slither Arena..."

# Обновление кода (если используете git)
git pull origin main

# Установка зависимостей
npm ci --production

# Перезапуск приложения
if command -v pm2 &> /dev/null; then
    pm2 restart slither-game || pm2 start server/index.js --name slither-game
elif command -v docker &> /dev/null; then
    docker compose down
    docker compose up -d --build
else
    sudo systemctl restart slither-game
fi

echo "✅ Deployment complete!"
```

```bash
chmod +x deploy.sh
./deploy.sh
```

---

## Мониторинг

### Проверка здоровья сервера

```bash
# Проверка эндпоинта health
curl http://localhost:3000/health

# Ожидаемый ответ:
# {"status":"ok","uptime":123.456,"rooms":0,"players":0}
```

### Просмотр использования ресурсов

```bash
# Если используете PM2
pm2 monit

# Или htop
htop
```

---

## Переменные окружения

Создайте файл `.env` для настройки:

```bash
NODE_ENV=production
PORT=3000
```

---

## Требования к серверу

- **Минимум**: 1 CPU, 512MB RAM, 10GB диск
- **Рекомендуется**: 2 CPU, 1GB RAM, 20GB диск
- **ОС**: Ubuntu 20.04 LTS или 22.04 LTS

---

## Копирование файлов с локальной машины

```bash
# С вашего Mac на Ubuntu сервер:
scp -r "/Users/m1sh4xd/Downloads/snake game" user@SERVER_IP:/home/user/slither-game

# Или используя rsync (быстрее для больших проектов):
rsync -avz --exclude 'node_modules' "/Users/m1sh4xd/Downloads/snake game/" user@SERVER_IP:/home/user/slither-game/
```

---

## Устранение неполадок

### Порт занят
```bash
sudo lsof -i :3000
sudo kill -9 <PID>
```

### Проверка логов
```bash
# Docker
docker compose logs -f

# PM2
pm2 logs slither-game

# Systemd
sudo journalctl -u slither-game -f
```

### Проверка соединения
```bash
# Локально на сервере
curl http://localhost:3000

# Снаружи
curl http://SERVER_IP:3000
```
