import argon2 from "argon2";
import { db } from "../db";
import { users, insertUserSchema } from "@shared/schema";
import { eq } from "drizzle-orm";
import type { User, InsertUser } from "@shared/schema";

export class AuthService {
  // Хеширование пароля
  static async hashPassword(password: string): Promise<string> {
    return await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16, // 64 MB
      timeCost: 3,
      parallelism: 1,
    });
  }

  // Проверка пароля
  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    try {
      return await argon2.verify(hashedPassword, password);
    } catch (error) {
      return false;
    }
  }

  // Регистрация пользователя
  static async register(userData: Omit<InsertUser, 'password'> & { password: string }): Promise<Omit<User, 'password'>> {
    const { password, ...userWithoutPassword } = userData;
    
    // Проверяем, что пользователь с таким username не существует
    const existingUser = await db.select().from(users).where(eq(users.username, userData.username)).limit(1);
    if (existingUser.length > 0) {
      throw new Error("Пользователь с таким именем уже существует");
    }

    // Хешируем пароль
    const hashedPassword = await this.hashPassword(password);

    // Создаем пользователя
    const [newUser] = await db.insert(users).values({
      ...userWithoutPassword,
      password: hashedPassword,
    }).returning();

    // Возвращаем пользователя без пароля
    const { password: _, ...userWithoutPasswordResult } = newUser;
    return userWithoutPasswordResult;
  }

  // Аутентификация пользователя
  static async authenticate(username: string, password: string): Promise<Omit<User, 'password'> | null> {
    // Находим пользователя по username
    const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
    
    if (!user) {
      return null;
    }

    // Проверяем пароль
    const isValidPassword = await this.verifyPassword(password, user.password);
    if (!isValidPassword) {
      return null;
    }

    // Возвращаем пользователя без пароля
    const { password: _, ...userWithoutPasswordAuth } = user;
    return userWithoutPasswordAuth;
  }

  // Получение пользователя по ID
  static async getUserById(id: string): Promise<Omit<User, 'password'> | null> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    
    if (!user) {
      return null;
    }

    const { password: _, ...userWithoutPasswordById } = user;
    return userWithoutPasswordById;
  }

  // Получение всех пользователей
  static async getAllUsers(): Promise<Omit<User, 'password'>[]> {
    const allUsers = await db.select().from(users);
    return allUsers.map(({ password, ...user }) => user);
  }

  // Обновление роли пользователя
  static async updateUserRole(userId: string, newRole: User['role']): Promise<Omit<User, 'password'> | null> {
    const [updatedUser] = await db
      .update(users)
      .set({ role: newRole })
      .where(eq(users.id, userId))
      .returning();

    if (!updatedUser) {
      return null;
    }

    const { password: _, ...userWithoutPasswordUpdate } = updatedUser;
    return userWithoutPasswordUpdate;
  }

  // Проверка, является ли пользователь первым в системе
  static async isFirstUser(): Promise<boolean> {
    const userCount = await db.select({ count: users.id }).from(users);
    return userCount.length === 0;
  }

  // Создание первого администратора
  static async createFirstAdmin(username: string, password: string, fullName: string): Promise<Omit<User, 'password'>> {
    const isFirst = await this.isFirstUser();
    if (!isFirst) {
      throw new Error("Первый администратор уже создан");
    }

    return await this.register({
      username,
      password,
      fullName,
      role: 'admin',
    });
  }
}
