#!/usr/bin/env tsx

import dotenv from "dotenv";
import path from "path";
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { sql } from "drizzle-orm";

// Загружаем переменные окружения
dotenv.config({ path: path.join(process.cwd(), '.env') });

if (!process.env.DATABASE_URL) {
  console.error("❌ DATABASE_URL не найден в переменных окружения");
  process.exit(1);
}

// Создаем подключение к PostgreSQL
const client = postgres(process.env.DATABASE_URL);
const db = drizzle(client);

async function setupDatabase() {
  try {
    console.log("🗄️  Настройка базы данных PostgreSQL для DefectTrack\n");

    // Проверяем подключение к базе данных
    console.log("📡 Проверка подключения к базе данных...");
    const result = await db.execute(sql`SELECT 1 as test`);
    console.log("✅ Подключение к базе данных успешно!");

    // Проверяем существование таблиц
    console.log("\n📋 Проверка существования таблиц...");
    
    const tables = await db.execute(sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `);

    const tableNames = tables.map((row: any) => row.table_name);
    console.log(`Найдено таблиц: ${tableNames.length}`);
    
    if (tableNames.length > 0) {
      console.log("Существующие таблицы:");
      tableNames.forEach(name => console.log(`  - ${name}`));
    } else {
      console.log("Таблицы не найдены. Необходимо применить миграции.");
    }

    // Проверяем количество пользователей
    if (tableNames.includes('users')) {
      const userCount = await db.execute(sql`SELECT COUNT(*) as count FROM users`);
      const count = (userCount[0] as any).count;
      console.log(`\n👥 Пользователей в системе: ${count}`);
      
      if (count === 0) {
        console.log("ℹ️  Система готова к созданию первого администратора");
      } else {
        console.log("ℹ️  В системе уже есть пользователи");
      }
    }

    console.log("\n🎉 Настройка базы данных завершена!");
    console.log("\n📝 Следующие шаги:");
    console.log("1. Если таблицы отсутствуют, выполните: npm run db:push");
    console.log("2. Если нет пользователей, создайте первого администратора:");
    console.log("   - Через веб-интерфейс: npm run dev");
    console.log("   - Через командную строку: npm run create-admin");

  } catch (error) {
    console.error("❌ Ошибка настройки базы данных:", error);
    
    if (error instanceof Error) {
      if (error.message.includes('ECONNREFUSED')) {
        console.log("\n💡 Возможные решения:");
        console.log("1. Убедитесь, что PostgreSQL запущен");
        console.log("2. Проверьте правильность DATABASE_URL в .env файле");
        console.log("3. Убедитесь, что база данных 'defecttrack' существует");
      } else if (error.message.includes('password authentication failed')) {
        console.log("\n💡 Возможные решения:");
        console.log("1. Проверьте имя пользователя и пароль в DATABASE_URL");
        console.log("2. Убедитесь, что пользователь имеет права доступа к базе данных");
      } else if (error.message.includes('database "defecttrack" does not exist')) {
        console.log("\n💡 Возможные решения:");
        console.log("1. Создайте базу данных: CREATE DATABASE defecttrack;");
        console.log("2. Или измените DATABASE_URL на существующую базу данных");
      }
    }
    
    process.exit(1);
  }
}

// Запускаем скрипт
setupDatabase().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error("❌ Критическая ошибка:", error);
  process.exit(1);
});
