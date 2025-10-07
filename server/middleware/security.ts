import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { Request, Response, NextFunction } from "express";

// Защита от XSS и других атак
export const securityHeaders = helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'development' ? false : {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-eval'"], // Нужно для Vite в режиме разработки
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "ws:", "wss:"], // Нужно для Vite HMR
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
});

// Ограничение скорости запросов для аутентификации
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // максимум 5 попыток входа за 15 минут
  message: {
    error: "Слишком много попыток входа. Попробуйте позже.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Общее ограничение скорости запросов
export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // максимум 100 запросов за 15 минут
  message: {
    error: "Слишком много запросов. Попробуйте позже.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware для защиты от CSRF
export const csrfProtection = (req: Request, res: Response, next: NextFunction) => {
  // Для API endpoints используем проверку Origin/Referer
  if (req.path.startsWith('/api/')) {
    const origin = req.get('Origin');
    const referer = req.get('Referer');
    const host = req.get('Host');
    
    // Разрешаем запросы с того же домена
    if (origin && origin.includes(host || '')) {
      return next();
    }
    
    // Разрешаем запросы без Origin/Referer для GET запросов
    if (req.method === 'GET' && !origin && !referer) {
      return next();
    }
    
    // Для POST/PUT/DELETE запросов требуем правильный Origin
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
      if (!origin || !origin.includes(host || '')) {
        return res.status(403).json({ error: 'CSRF защита: неверный Origin' });
      }
    }
  }
  
  next();
};

// Middleware для валидации входных данных
export const sanitizeInput = (req: Request, res: Response, next: NextFunction) => {
  // Функция для очистки строк от потенциально опасных символов
  const sanitizeString = (str: string): string => {
    return str
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Удаляем script теги
      .replace(/javascript:/gi, '') // Удаляем javascript: протоколы
      .replace(/on\w+\s*=/gi, '') // Удаляем event handlers
      .trim();
  };

  // Рекурсивно очищаем все строковые значения в body
  const sanitizeObject = (obj: any): any => {
    if (typeof obj === 'string') {
      return sanitizeString(obj);
    }
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }
    if (obj && typeof obj === 'object') {
      const sanitized: any = {};
      for (const key in obj) {
        sanitized[key] = sanitizeObject(obj[key]);
      }
      return sanitized;
    }
    return obj;
  };

  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  next();
};
