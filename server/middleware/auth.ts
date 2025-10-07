import { Request, Response, NextFunction } from "express";
import { User, UserRole } from "@shared/schema";

// Расширяем типы для сессии
declare module 'express-session' {
  interface SessionData {
    user?: Omit<User, 'password'>;
  }
}

// Расширяем интерфейс Request для добавления пользователя
declare global {
  namespace Express {
    interface Request {
      user?: Omit<User, 'password'>;
    }
  }
}

// Middleware для проверки аутентификации
export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session?.user) {
    return res.status(401).json({ error: "Требуется аутентификация" });
  }
  
  req.user = req.session.user;
  next();
};

// Middleware для проверки ролей
export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Требуется аутентификация" });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Недостаточно прав доступа" });
    }
    
    next();
  };
};

// Middleware для проверки, что пользователь может редактировать дефект
export const canEditDefect = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: "Требуется аутентификация" });
  }
  
  const { role } = req.user;
  
  // Админ и менеджер могут редактировать любые дефекты
  if (role === 'admin' || role === 'manager') {
    return next();
  }
  
  // Инженер может редактировать только назначенные ему дефекты
  if (role === 'engineer') {
    // Проверка будет выполнена в самом endpoint'е
    return next();
  }
  
  // Наблюдатель не может редактировать дефекты
  return res.status(403).json({ error: "Недостаточно прав для редактирования дефекта" });
};

// Middleware для проверки, что пользователь может создавать дефекты
export const canCreateDefect = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: "Требуется аутентификация" });
  }
  
  const { role } = req.user;
  
  // Только админ и менеджер могут создавать дефекты
  if (role === 'admin' || role === 'manager') {
    return next();
  }
  
  return res.status(403).json({ error: "Недостаточно прав для создания дефекта" });
};

// Middleware для проверки, что пользователь может управлять пользователями
export const canManageUsers = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: "Требуется аутентификация" });
  }
  
  // Только админ может управлять пользователями
  if (req.user.role === 'admin') {
    return next();
  }
  
  return res.status(403).json({ error: "Недостаточно прав для управления пользователями" });
};
