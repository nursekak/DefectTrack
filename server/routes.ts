import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { body, validationResult } from "express-validator";
import { storage } from "./storage";
import { AuthService } from "./services/auth";
import {
  insertProjectSchema,
  insertDefectSchema,
  insertCommentSchema,
  insertActivityLogSchema,
  insertUserSchema,
} from "@shared/schema";
import type { User } from "@shared/schema";
import { 
  requireAuth, 
  requireRole, 
  canEditDefect, 
  canCreateDefect, 
  canManageUsers 
} from "./middleware/auth";
import { authRateLimit } from "./middleware/security";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + "-" + file.originalname);
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.use("/uploads", express.static(uploadsDir));

  // Валидация для регистрации
  const registerValidation = [
    body('username')
      .isLength({ min: 3, max: 50 })
      .withMessage('Имя пользователя должно быть от 3 до 50 символов')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Имя пользователя может содержать только буквы, цифры и подчеркивания'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Пароль должен содержать минимум 8 символов')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Пароль должен содержать минимум одну строчную букву, одну заглавную букву и одну цифру'),
    body('fullName')
      .isLength({ min: 2, max: 100 })
      .withMessage('Полное имя должно быть от 2 до 100 символов'),
    body('role')
      .optional()
      .isIn(['admin', 'manager', 'engineer', 'observer'])
      .withMessage('Неверная роль пользователя'),
  ];

  // Валидация для входа
  const loginValidation = [
    body('username')
      .notEmpty()
      .withMessage('Имя пользователя обязательно'),
    body('password')
      .notEmpty()
      .withMessage('Пароль обязателен'),
  ];

  // Регистрация пользователя
  app.post("/api/auth/register", authRateLimit, registerValidation, async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: "Ошибка валидации", 
          details: errors.array() 
        });
      }

      const { username, password, fullName, role = 'engineer' } = req.body;
      
      const user = await AuthService.register({
        username,
        password,
        fullName,
        role,
      });

      res.status(201).json({ 
        message: "Пользователь успешно зарегистрирован",
        user 
      });
    } catch (error) {
      res.status(400).json({ 
        error: error instanceof Error ? error.message : "Ошибка регистрации" 
      });
    }
  });

  // Вход в систему
  app.post("/api/auth/login", authRateLimit, loginValidation, async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: "Ошибка валидации", 
          details: errors.array() 
        });
      }

      const { username, password } = req.body;
      
      const user = await AuthService.authenticate(username, password);
      if (!user) {
        return res.status(401).json({ error: "Неверное имя пользователя или пароль" });
      }

      // Сохраняем пользователя в сессии
      req.session.user = user;

      res.json({ 
        message: "Успешный вход в систему",
        user 
      });
    } catch (error) {
      res.status(500).json({ error: "Ошибка входа в систему" });
    }
  });

  // Выход из системы
  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Ошибка выхода из системы" });
      }
      res.clearCookie('defect-tracker-session');
      res.json({ message: "Успешный выход из системы" });
    });
  });

  // Получение текущего пользователя
  app.get("/api/auth/me", requireAuth, (req, res) => {
    res.json(req.user);
  });

  // Проверка, нужен ли первый администратор
  app.get("/api/auth/setup-required", async (req, res) => {
    try {
      const isFirstUser = await AuthService.isFirstUser();
      res.json({ setupRequired: isFirstUser });
    } catch (error) {
      res.status(500).json({ error: "Ошибка проверки настройки" });
    }
  });

  // Создание первого администратора
  app.post("/api/auth/setup", authRateLimit, registerValidation, async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: "Ошибка валидации", 
          details: errors.array() 
        });
      }

      const { username, password, fullName } = req.body;
      
      const user = await AuthService.createFirstAdmin(username, password, fullName);
      
      // Автоматически входим в систему
      req.session.user = user;

      res.status(201).json({ 
        message: "Первый администратор создан",
        user 
      });
    } catch (error) {
      res.status(400).json({ 
        error: error instanceof Error ? error.message : "Ошибка создания администратора" 
      });
    }
  });

  // Управление пользователями (только для админов)
  app.get("/api/users", requireAuth, canManageUsers, async (req, res) => {
    try {
      const users = await AuthService.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения пользователей" });
    }
  });

  // Обновление роли пользователя
  app.patch("/api/users/:id/role", requireAuth, canManageUsers, [
    body('role')
      .isIn(['admin', 'manager', 'engineer', 'observer'])
      .withMessage('Неверная роль пользователя'),
  ], async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: "Ошибка валидации", 
          details: errors.array() 
        });
      }

      const { role } = req.body;
      const user = await AuthService.updateUserRole(req.params.id, role);
      
      if (!user) {
        return res.status(404).json({ error: "Пользователь не найден" });
      }

      res.json({ 
        message: "Роль пользователя обновлена",
        user 
      });
    } catch (error) {
      res.status(500).json({ error: "Ошибка обновления роли пользователя" });
    }
  });

  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения проектов" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Проект не найден" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения проекта" });
    }
  });

  app.post("/api/projects", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      const data = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(data);
      res.json(project);
    } catch (error) {
      res.status(400).json({ error: "Ошибка создания проекта" });
    }
  });

  app.patch("/api/projects/:id", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      const data = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(req.params.id, data);
      if (!project) {
        return res.status(404).json({ error: "Проект не найден" });
      }
      res.json(project);
    } catch (error) {
      res.status(400).json({ error: "Ошибка обновления проекта" });
    }
  });

  app.delete("/api/projects/:id", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      await storage.deleteProject(req.params.id);
      res.json({ message: "Проект удален" });
    } catch (error) {
      res.status(500).json({ error: "Ошибка удаления проекта" });
    }
  });

  app.get("/api/defects", async (req, res) => {
    try {
      const { projectId, search, status, priority, assigneeId } = req.query;

      let defects;
      if (search) {
        defects = await storage.searchDefects(search as string);
      } else if (status || priority || assigneeId) {
        defects = await storage.filterDefects({
          status: status as string,
          priority: priority as string,
          assigneeId: assigneeId as string,
        });
      } else if (projectId) {
        defects = await storage.getDefectsByProject(projectId as string);
      } else {
        defects = await storage.getAllDefects();
      }

      res.json(defects);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения дефектов" });
    }
  });

  app.get("/api/defects/:id", async (req, res) => {
    try {
      const defect = await storage.getDefect(req.params.id);
      if (!defect) {
        return res.status(404).json({ error: "Дефект не найден" });
      }
      res.json(defect);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения дефекта" });
    }
  });

  app.post("/api/defects", requireAuth, canCreateDefect, async (req, res) => {
    try {
      const data = insertDefectSchema.parse(req.body);
      const defect = await storage.createDefect({
        ...data,
        createdById: req.user!.id,
      });

      await storage.createActivityLog({
        defectId: defect.id,
        userId: req.user!.id,
        action: "created",
        newValue: "Дефект создан",
      });

      res.json(defect);
    } catch (error) {
      res.status(400).json({ error: "Ошибка создания дефекта" });
    }
  });

  app.patch("/api/defects/:id", requireAuth, canEditDefect, async (req, res) => {
    try {
      const data = insertDefectSchema.partial().parse(req.body);
      
      const oldDefect = await storage.getDefect(req.params.id);
      if (!oldDefect) {
        return res.status(404).json({ error: "Дефект не найден" });
      }

      // Проверяем, может ли пользователь редактировать этот дефект
      const user = req.user!;
      if (user.role === 'engineer' && oldDefect.assigneeId !== user.id) {
        return res.status(403).json({ error: "Вы можете редактировать только назначенные вам дефекты" });
      }

      const defect = await storage.updateDefect(req.params.id, data);

      if (data.status && data.status !== oldDefect.status) {
        await storage.createActivityLog({
          defectId: defect!.id,
          userId: user.id,
          action: "status_changed",
          previousValue: oldDefect.status,
          newValue: data.status,
        });
      }

      res.json(defect);
    } catch (error) {
      res.status(400).json({ error: "Ошибка обновления дефекта" });
    }
  });

  app.delete("/api/defects/:id", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      await storage.deleteDefect(req.params.id);
      res.json({ message: "Дефект удален" });
    } catch (error) {
      res.status(500).json({ error: "Ошибка удаления дефекта" });
    }
  });

  app.get("/api/defects/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getCommentsByDefect(req.params.id);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения комментариев" });
    }
  });

  app.post("/api/defects/:id/comments", requireAuth, async (req, res) => {
    try {
      const { content } = req.body;
      
      const comment = await storage.createComment({
        defectId: req.params.id,
        userId: req.user!.id,
        content,
      });

      res.json(comment);
    } catch (error) {
      res.status(400).json({ error: "Ошибка создания комментария" });
    }
  });

  app.get("/api/defects/:id/attachments", async (req, res) => {
    try {
      const attachments = await storage.getAttachmentsByDefect(req.params.id);
      res.json(attachments);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения вложений" });
    }
  });

  app.post("/api/defects/:id/attachments", requireAuth, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Файл не загружен" });
      }

      const attachment = await storage.createAttachment({
        defectId: req.params.id,
        filename: req.file.originalname,
        filepath: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size,
        uploadedById: req.user!.id,
      });

      res.json(attachment);
    } catch (error) {
      res.status(400).json({ error: "Ошибка загрузки файла" });
    }
  });

  app.get("/api/defects/:id/activity", async (req, res) => {
    try {
      const activity = await storage.getActivityLogByDefect(req.params.id);
      res.json(activity);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения истории" });
    }
  });

  app.get("/api/stats", requireAuth, async (req, res) => {
    try {
      const stats = await storage.getDefectStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения статистики" });
    }
  });

  app.get("/api/reports/export", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      const defects = await storage.getAllDefects();
      
      const csv = [
        ["ID", "Название", "Описание", "Статус", "Приоритет", "Локация", "Срок", "Создано"].join(","),
        ...defects.map((d) =>
          [
            d.id,
            `"${d.title}"`,
            `"${d.description}"`,
            d.status,
            d.priority,
            d.location || "",
            d.dueDate || "",
            d.createdAt,
          ].join(",")
        ),
      ].join("\n");

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", "attachment; filename=defects.csv");
      res.send("\uFEFF" + csv);
    } catch (error) {
      res.status(500).json({ error: "Ошибка экспорта отчета" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
