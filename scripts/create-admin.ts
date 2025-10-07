#!/usr/bin/env tsx

import { AuthService } from "../server/services/auth";
import { db } from "../server/db";
import readline from "readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function createAdmin() {
  try {
    console.log("🔧 Создание первого администратора системы DefectTrack\n");

    // Проверяем, есть ли уже пользователи в системе
    const isFirstUser = await AuthService.isFirstUser();
    if (!isFirstUser) {
      console.log("❌ В системе уже есть пользователи. Создание первого администратора невозможно.");
      rl.close();
      return;
    }

    // Запрашиваем данные администратора
    const fullName = await question("Введите полное имя администратора: ");
    if (!fullName.trim()) {
      console.log("❌ Полное имя не может быть пустым.");
      rl.close();
      return;
    }

    const username = await question("Введите имя пользователя: ");
    if (!username.trim()) {
      console.log("❌ Имя пользователя не может быть пустым.");
      rl.close();
      return;
    }

    // Проверяем, что имя пользователя содержит только допустимые символы
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      console.log("❌ Имя пользователя может содержать только буквы, цифры и подчеркивания.");
      rl.close();
      return;
    }

    const password = await question("Введите пароль (минимум 8 символов, включая заглавные буквы и цифры): ");
    if (password.length < 8) {
      console.log("❌ Пароль должен содержать минимум 8 символов.");
      rl.close();
      return;
    }

    // Проверяем сложность пароля
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      console.log("❌ Пароль должен содержать минимум одну строчную букву, одну заглавную букву и одну цифру.");
      rl.close();
      return;
    }

    console.log("\n⏳ Создание администратора...");

    // Создаем администратора
    const admin = await AuthService.createFirstAdmin(username, password, fullName);

    console.log("✅ Администратор успешно создан!");
    console.log(`👤 Имя: ${admin.fullName}`);
    console.log(`🔑 Имя пользователя: ${admin.username}`);
    console.log(`🛡️  Роль: ${admin.role}`);
    console.log(`📅 Создан: ${new Date(admin.createdAt).toLocaleString('ru-RU')}`);
    console.log("\n🚀 Теперь вы можете войти в систему с этими учетными данными.");

  } catch (error) {
    console.error("❌ Ошибка создания администратора:", error instanceof Error ? error.message : error);
  } finally {
    rl.close();
  }
}

// Запускаем скрипт
createAdmin().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error("❌ Критическая ошибка:", error);
  process.exit(1);
});
