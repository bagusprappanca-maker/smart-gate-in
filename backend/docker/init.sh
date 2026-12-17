#!/bin/sh

set -eu

cd /app

echo "========================================"
echo " Smart Gate-In - Backend Initialization"
echo "========================================"

echo "[1/6] Preparing environment..."

if [ ! -f .env ]; then
    cp .env.example .env
    echo "Environment file created."
fi

echo "[2/6] Preparing storage directories..."

mkdir -p storage/framework/cache/data
mkdir -p storage/framework/sessions
mkdir -p storage/framework/views
mkdir -p storage/logs
mkdir -p storage/app/private/gate-captures
mkdir -p bootstrap/cache

echo "[3/6] Installing Composer dependencies..."

export COMPOSER_ALLOW_SUPERUSER=1

composer install \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader

echo "[4/6] Preparing application key..."

if ! grep -Eq '^APP_KEY=.+$' .env; then
    php artisan key:generate --force
else
    echo "Existing application key preserved."
fi

echo "[5/6] Running database migrations..."

php artisan optimize:clear

php artisan migrate --force

echo "[6/6] Seeding database..."

php artisan db:seed --force

echo "========================================"
echo " Backend initialization completed."
echo "========================================"