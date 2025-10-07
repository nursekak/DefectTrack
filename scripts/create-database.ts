#!/usr/bin/env tsx

import { Client } from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// Загружаем переменные окружения
dotenv.config({ path: path.join(process.cwd(), '.env') });

async function createDatabase() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error("❌ DATABASE_URL не найден в переменных окружения");
    console.log("💡 Создайте файл .env на основе env.example");
    process.exit(1);
  }

  try {
    // Парсим URL для получения параметров подключения
    const url = new URL(databaseUrl);
    const host = url.hostname;
    const port = parseInt(url.port) || 5432;
    const username = url.username;
    const password = url.password;
    const databaseName = url.pathname.slice(1); // убираем первый слеш

    console.log("🗄️  Создание базы данных PostgreSQL для DefectTrack\n");
    console.log(`📡 Подключение к серверу: ${host}:${port}`);
    console.log(`👤 Пользователь: ${username}`);
    console.log(`🗃️  База данных: ${databaseName}`);

    // Подключаемся к серверу PostgreSQL (без указания базы данных)
    const client = new Client({
      host,
      port,
      user: username,
      password,
      database: 'postgres', // подключаемся к системной базе данных
    });

    await client.connect();
    console.log("✅ Подключение к серверу PostgreSQL успешно!");

    // Проверяем, существует ли база данных
    const checkDbQuery = `
      SELECT 1 FROM pg_database WHERE datname = $1
    `;
    const dbExists = await client.query(checkDbQuery, [databaseName]);

    if (dbExists.rows.length > 0) {
      console.log(`ℹ️  База данных '${databaseName}' уже существует`);
    } else {
      // Создаем базу данных
      console.log(`🔨 Создание базы данных '${databaseName}'...`);
      await client.query(`CREATE DATABASE "${databaseName}"`);
      console.log(`✅ База данных '${databaseName}' создана успешно!`);
    }

    await client.end();

    console.log("\n🎉 Настройка базы данных завершена!");
    console.log("\n📝 Следующие шаги:");
    console.log("1. Примените миграции: npm run db:push");
    console.log("2. Создайте первого администратора: npm run create-admin");
    console.log("3. Запустите приложение: npm run dev");

  } catch (error) {
    console.error("❌ Ошибка создания базы данных:", error);
    
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        console.log("\n💡 Возможные решения:");
        console.log("1. Убедитесь, что PostgreSQL запущен");
        console.log("2. Проверьте правильность хоста и порта в DATABASE_URL");
        console.log("3. Убедитесь, что PostgreSQL принимает подключения");
      } else if (error.message.includes('password authentication failed')) {
        console.log("\n💡 Возможные решения:");
        console.log("1. Проверьте имя пользователя и пароль в DATABASE_URL");
        console.log("2. Убедитесь, что пользователь имеет права на создание баз данных");
      } else if (error.message.includes('permission denied')) {
        console.log("\n💡 Возможные решения:");
        console.log("1. Убедитесь, что пользователь имеет права CREATEDB");
        console.log("2. Или создайте базу данных от имени суперпользователя postgres");
      }
    }
    
    process.exit(1);
  }
}

// Запускаем скрипт
createDatabase().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error("❌ Критическая ошибка:", error);
  process.exit(1);
});
