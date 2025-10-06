import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import {
  insertProjectSchema,
  insertDefectSchema,
  insertCommentSchema,
  insertActivityLogSchema,
} from "@shared/schema";
import type { User } from "@shared/schema";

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

// Создаем фиктивного пользователя для демонстрации
const mockUser: User = {
  id: "mock-user-id",
  username: "demo",
  fullName: "Демо пользователь",
  role: "engineer",
  password: "",
  createdAt: new Date(),
};

export async function registerRoutes(app: Express): Promise<Server> {
  app.use("/uploads", express.static(uploadsDir));

  // Простые заглушки для аутентификации
  app.post("/api/auth/register", (req, res) => {
    res.json({ message: "Регистрация отключена в демо-режиме" });
  });

  app.post("/api/auth/login", (req, res) => {
    const { password, ...userWithoutPassword } = mockUser;
    res.json(userWithoutPassword);
  });

  app.post("/api/auth/logout", (req, res) => {
    res.json({ message: "Успешный выход" });
  });

  app.get("/api/auth/me", (req, res) => {
    const { password, ...userWithoutPassword } = mockUser;
    res.json(userWithoutPassword);
  });

  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения пользователей" });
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

  app.post("/api/projects", async (req, res) => {
    try {
      const data = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(data);
      res.json(project);
    } catch (error) {
      res.status(400).json({ error: "Ошибка создания проекта" });
    }
  });

  app.patch("/api/projects/:id", async (req, res) => {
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

  app.delete("/api/projects/:id", async (req, res) => {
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

  app.post("/api/defects", async (req, res) => {
    try {
      const data = insertDefectSchema.parse(req.body);
      const defect = await storage.createDefect({
        ...data,
        createdById: mockUser.id,
      });

      await storage.createActivityLog({
        defectId: defect.id,
        userId: mockUser.id,
        action: "created",
        newValue: "Дефект создан",
      });

      res.json(defect);
    } catch (error) {
      res.status(400).json({ error: "Ошибка создания дефекта" });
    }
  });

  app.patch("/api/defects/:id", async (req, res) => {
    try {
      const data = insertDefectSchema.partial().parse(req.body);
      
      const oldDefect = await storage.getDefect(req.params.id);
      if (!oldDefect) {
        return res.status(404).json({ error: "Дефект не найден" });
      }

      const defect = await storage.updateDefect(req.params.id, data);

      if (data.status && data.status !== oldDefect.status) {
        await storage.createActivityLog({
          defectId: defect!.id,
          userId: mockUser.id,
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

  app.delete("/api/defects/:id", async (req, res) => {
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

  app.post("/api/defects/:id/comments", async (req, res) => {
    try {
      const user = mockUser;
      const { content } = req.body;
      
      const comment = await storage.createComment({
        defectId: req.params.id,
        userId: user.id,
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

  app.post("/api/defects/:id/attachments", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Файл не загружен" });
      }

      const user = mockUser;
      const attachment = await storage.createAttachment({
        defectId: req.params.id,
        filename: req.file.originalname,
        filepath: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size,
        uploadedById: user.id,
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

  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getDefectStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Ошибка получения статистики" });
    }
  });

  app.get("/api/reports/export", async (req, res) => {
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
