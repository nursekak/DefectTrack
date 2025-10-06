import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";
import { eq, and, desc, sql } from "drizzle-orm";
import * as schema from "@shared/schema";
import type {
  User,
  InsertUser,
  Project,
  InsertProject,
  Defect,
  InsertDefect,
  Comment,
  InsertComment,
  Attachment,
  InsertAttachment,
  ActivityLog,
  InsertActivityLog,
} from "@shared/schema";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;

  createProject(project: InsertProject): Promise<Project>;
  getProject(id: string): Promise<Project | undefined>;
  getAllProjects(): Promise<Project[]>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<void>;

  createDefect(defect: InsertDefect): Promise<Defect>;
  getDefect(id: string): Promise<Defect | undefined>;
  getAllDefects(): Promise<Defect[]>;
  getDefectsByProject(projectId: string): Promise<Defect[]>;
  updateDefect(id: string, defect: Partial<InsertDefect>): Promise<Defect | undefined>;
  deleteDefect(id: string): Promise<void>;
  searchDefects(query: string): Promise<Defect[]>;
  filterDefects(filters: { status?: string; priority?: string; assigneeId?: string }): Promise<Defect[]>;

  createComment(comment: InsertComment): Promise<Comment>;
  getCommentsByDefect(defectId: string): Promise<Comment[]>;

  createAttachment(attachment: InsertAttachment): Promise<Attachment>;
  getAttachmentsByDefect(defectId: string): Promise<Attachment[]>;
  getAttachment(id: string): Promise<Attachment | undefined>;

  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  getActivityLogByDefect(defectId: string): Promise<ActivityLog[]>;

  getDefectStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
  }>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(schema.users).values(insertUser).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(schema.users);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(schema.projects).values(insertProject).returning();
    return project;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(schema.projects).where(eq(schema.projects.id, id));
    return project;
  }

  async getAllProjects(): Promise<Project[]> {
    return await db.select().from(schema.projects).orderBy(desc(schema.projects.createdAt));
  }

  async updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined> {
    const [updated] = await db
      .update(schema.projects)
      .set({ ...project, updatedAt: new Date() })
      .where(eq(schema.projects.id, id))
      .returning();
    return updated;
  }

  async deleteProject(id: string): Promise<void> {
    await db.delete(schema.projects).where(eq(schema.projects.id, id));
  }

  async createDefect(insertDefect: InsertDefect): Promise<Defect> {
    const [defect] = await db.insert(schema.defects).values(insertDefect).returning();
    return defect;
  }

  async getDefect(id: string): Promise<Defect | undefined> {
    const [defect] = await db.select().from(schema.defects).where(eq(schema.defects.id, id));
    return defect;
  }

  async getAllDefects(): Promise<Defect[]> {
    return await db.select().from(schema.defects).orderBy(desc(schema.defects.createdAt));
  }

  async getDefectsByProject(projectId: string): Promise<Defect[]> {
    return await db
      .select()
      .from(schema.defects)
      .where(eq(schema.defects.projectId, projectId))
      .orderBy(desc(schema.defects.createdAt));
  }

  async updateDefect(id: string, defect: Partial<InsertDefect>): Promise<Defect | undefined> {
    const [updated] = await db
      .update(schema.defects)
      .set({ ...defect, updatedAt: new Date() })
      .where(eq(schema.defects.id, id))
      .returning();
    return updated;
  }

  async deleteDefect(id: string): Promise<void> {
    await db.delete(schema.defects).where(eq(schema.defects.id, id));
  }

  async searchDefects(query: string): Promise<Defect[]> {
    const searchPattern = `%${query}%`;
    return await db
      .select()
      .from(schema.defects)
      .where(
        sql`${schema.defects.title} ILIKE ${searchPattern} OR ${schema.defects.description} ILIKE ${searchPattern}`
      )
      .orderBy(desc(schema.defects.createdAt));
  }

  async filterDefects(filters: {
    status?: string;
    priority?: string;
    assigneeId?: string;
  }): Promise<Defect[]> {
    const conditions = [];
    if (filters.status) conditions.push(eq(schema.defects.status, filters.status));
    if (filters.priority) conditions.push(eq(schema.defects.priority, filters.priority));
    if (filters.assigneeId) conditions.push(eq(schema.defects.assigneeId, filters.assigneeId));

    if (conditions.length === 0) {
      return await this.getAllDefects();
    }

    return await db
      .select()
      .from(schema.defects)
      .where(and(...conditions))
      .orderBy(desc(schema.defects.createdAt));
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(schema.comments).values(insertComment).returning();
    return comment;
  }

  async getCommentsByDefect(defectId: string): Promise<Comment[]> {
    return await db
      .select()
      .from(schema.comments)
      .where(eq(schema.comments.defectId, defectId))
      .orderBy(desc(schema.comments.createdAt));
  }

  async createAttachment(insertAttachment: InsertAttachment): Promise<Attachment> {
    const [attachment] = await db.insert(schema.attachments).values(insertAttachment).returning();
    return attachment;
  }

  async getAttachmentsByDefect(defectId: string): Promise<Attachment[]> {
    return await db
      .select()
      .from(schema.attachments)
      .where(eq(schema.attachments.defectId, defectId))
      .orderBy(desc(schema.attachments.createdAt));
  }

  async getAttachment(id: string): Promise<Attachment | undefined> {
    const [attachment] = await db.select().from(schema.attachments).where(eq(schema.attachments.id, id));
    return attachment;
  }

  async createActivityLog(insertLog: InsertActivityLog): Promise<ActivityLog> {
    const [log] = await db.insert(schema.activityLog).values(insertLog).returning();
    return log;
  }

  async getActivityLogByDefect(defectId: string): Promise<ActivityLog[]> {
    return await db
      .select()
      .from(schema.activityLog)
      .where(eq(schema.activityLog.defectId, defectId))
      .orderBy(desc(schema.activityLog.createdAt));
  }

  async getDefectStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
  }> {
    const allDefects = await this.getAllDefects();
    
    const byStatus: Record<string, number> = {};
    const byPriority: Record<string, number> = {};
    
    allDefects.forEach(defect => {
      byStatus[defect.status] = (byStatus[defect.status] || 0) + 1;
      byPriority[defect.priority] = (byPriority[defect.priority] || 0) + 1;
    });
    
    return {
      total: allDefects.length,
      byStatus,
      byPriority,
    };
  }
}

export const storage = new DbStorage();
