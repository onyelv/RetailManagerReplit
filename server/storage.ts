import {
  users,
  projects,
  budgetCategories,
  budgetApprovals,
  resourceAllocations,
  activities,
  type User,
  type UpsertUser,
  type Project,
  type InsertProject,
  type BudgetCategory,
  type InsertBudgetCategory,
  type BudgetApproval,
  type InsertBudgetApproval,
  type ResourceAllocation,
  type InsertResourceAllocation,
  type Activity,
  type InsertActivity,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, sum } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Project operations
  getProjects(): Promise<(Project & { manager: User; createdBy: User })[]>;
  getProject(id: number): Promise<(Project & { manager: User; createdBy: User; budgetCategories: BudgetCategory[] }) | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, updates: Partial<Project>): Promise<Project>;
  deleteProject(id: number): Promise<void>;

  // Budget operations
  getBudgetCategories(projectId: number): Promise<BudgetCategory[]>;
  createBudgetCategory(category: InsertBudgetCategory): Promise<BudgetCategory>;
  updateBudgetCategory(id: number, updates: Partial<BudgetCategory>): Promise<BudgetCategory>;

  // Budget approval operations
  getBudgetApprovals(): Promise<(BudgetApproval & { requestedBy: User; project: Project })[]>;
  createBudgetApproval(approval: InsertBudgetApproval): Promise<BudgetApproval>;
  updateBudgetApproval(id: number, updates: Partial<BudgetApproval>): Promise<BudgetApproval>;

  // Resource allocation operations
  getResourceAllocations(projectId?: number): Promise<(ResourceAllocation & { user: User; project: Project })[]>;
  createResourceAllocation(allocation: InsertResourceAllocation): Promise<ResourceAllocation>;
  updateResourceAllocation(id: number, updates: Partial<ResourceAllocation>): Promise<ResourceAllocation>;
  deleteResourceAllocation(id: number): Promise<void>;

  // Activity operations
  getActivities(limit?: number): Promise<(Activity & { user: User; project?: Project })[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;

  // Dashboard metrics
  getDashboardMetrics(): Promise<{
    totalBudget: string;
    activeProjects: number;
    budgetUtilization: number;
    teamMembers: number;
  }>;

  // Users for management
  getAllUsers(): Promise<User[]>;
  updateUserRole(id: string, role: string): Promise<User>;
  updateUserAccountType(id: string, accountType: string): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Project operations
  async getProjects(): Promise<(Project & { manager: User; createdBy: User })[]> {
    const result = await db
      .select({
        project: projects,
        manager: users,
        createdBy: users,
      })
      .from(projects)
      .leftJoin(users, eq(projects.managerId, users.id))
      .leftJoin(users, eq(projects.createdById, users.id))
      .orderBy(desc(projects.createdAt));

    return result.map((row) => ({
      ...row.project,
      manager: row.manager!,
      createdBy: row.createdBy!,
    }));
  }

  async getProject(id: number): Promise<(Project & { manager: User; createdBy: User; budgetCategories: BudgetCategory[] }) | undefined> {
    const [projectResult] = await db
      .select({
        project: projects,
        manager: users,
        createdBy: users,
      })
      .from(projects)
      .leftJoin(users, eq(projects.managerId, users.id))
      .leftJoin(users, eq(projects.createdById, users.id))
      .where(eq(projects.id, id));

    if (!projectResult) return undefined;

    const categories = await this.getBudgetCategories(id);

    return {
      ...projectResult.project,
      manager: projectResult.manager!,
      createdBy: projectResult.createdBy!,
      budgetCategories: categories,
    };
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async updateProject(id: number, updates: Partial<Project>): Promise<Project> {
    const [updated] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Budget operations
  async getBudgetCategories(projectId: number): Promise<BudgetCategory[]> {
    return await db
      .select()
      .from(budgetCategories)
      .where(eq(budgetCategories.projectId, projectId));
  }

  async createBudgetCategory(category: InsertBudgetCategory): Promise<BudgetCategory> {
    const [newCategory] = await db.insert(budgetCategories).values(category).returning();
    return newCategory;
  }

  async updateBudgetCategory(id: number, updates: Partial<BudgetCategory>): Promise<BudgetCategory> {
    const [updated] = await db
      .update(budgetCategories)
      .set(updates)
      .where(eq(budgetCategories.id, id))
      .returning();
    return updated;
  }

  // Budget approval operations
  async getBudgetApprovals(): Promise<(BudgetApproval & { requestedBy: User; project: Project })[]> {
    const result = await db
      .select({
        approval: budgetApprovals,
        requestedBy: users,
        project: projects,
      })
      .from(budgetApprovals)
      .leftJoin(users, eq(budgetApprovals.requestedById, users.id))
      .leftJoin(projects, eq(budgetApprovals.projectId, projects.id))
      .where(eq(budgetApprovals.status, "pending"))
      .orderBy(desc(budgetApprovals.requestedAt));

    return result.map((row) => ({
      ...row.approval,
      requestedBy: row.requestedBy!,
      project: row.project!,
    }));
  }

  async createBudgetApproval(approval: InsertBudgetApproval): Promise<BudgetApproval> {
    const [newApproval] = await db.insert(budgetApprovals).values(approval).returning();
    return newApproval;
  }

  async updateBudgetApproval(id: number, updates: Partial<BudgetApproval>): Promise<BudgetApproval> {
    const [updated] = await db
      .update(budgetApprovals)
      .set({ ...updates, respondedAt: new Date() })
      .where(eq(budgetApprovals.id, id))
      .returning();
    return updated;
  }

  // Resource allocation operations
  async getResourceAllocations(projectId?: number): Promise<(ResourceAllocation & { user: User; project: Project })[]> {
    let query = db
      .select({
        allocation: resourceAllocations,
        user: users,
        project: projects,
      })
      .from(resourceAllocations)
      .leftJoin(users, eq(resourceAllocations.userId, users.id))
      .leftJoin(projects, eq(resourceAllocations.projectId, projects.id));

    if (projectId) {
      query = query.where(eq(resourceAllocations.projectId, projectId));
    }

    const result = await query.orderBy(desc(resourceAllocations.createdAt));

    return result.map((row) => ({
      ...row.allocation,
      user: row.user!,
      project: row.project!,
    }));
  }

  async createResourceAllocation(allocation: InsertResourceAllocation): Promise<ResourceAllocation> {
    const [newAllocation] = await db.insert(resourceAllocations).values(allocation).returning();
    return newAllocation;
  }

  async updateResourceAllocation(id: number, updates: Partial<ResourceAllocation>): Promise<ResourceAllocation> {
    const [updated] = await db
      .update(resourceAllocations)
      .set(updates)
      .where(eq(resourceAllocations.id, id))
      .returning();
    return updated;
  }

  async deleteResourceAllocation(id: number): Promise<void> {
    await db.delete(resourceAllocations).where(eq(resourceAllocations.id, id));
  }

  // Activity operations
  async getActivities(limit = 10): Promise<(Activity & { user: User; project?: Project })[]> {
    const result = await db
      .select({
        activity: activities,
        user: users,
        project: projects,
      })
      .from(activities)
      .leftJoin(users, eq(activities.userId, users.id))
      .leftJoin(projects, eq(activities.projectId, projects.id))
      .orderBy(desc(activities.createdAt))
      .limit(limit);

    return result.map((row) => ({
      ...row.activity,
      user: row.user!,
      project: row.project || undefined,
    }));
  }

  async createActivity(activity: InsertActivity): Promise<Activity> {
    const [newActivity] = await db.insert(activities).values(activity).returning();
    return newActivity;
  }

  // Dashboard metrics
  async getDashboardMetrics(): Promise<{
    totalBudget: string;
    activeProjects: number;
    budgetUtilization: number;
    teamMembers: number;
  }> {
    // Get total budget across all projects
    const [budgetResult] = await db
      .select({
        totalBudget: sum(projects.budget),
        totalSpent: sum(projects.spent),
      })
      .from(projects);

    // Get active projects count
    const [activeProjectsResult] = await db
      .select({
        count: sql<number>`count(*)`,
      })
      .from(projects)
      .where(eq(projects.status, "active"));

    // Get team members count
    const [teamMembersResult] = await db
      .select({
        count: sql<number>`count(*)`,
      })
      .from(users);

    const totalBudget = parseFloat(budgetResult.totalBudget || "0");
    const totalSpent = parseFloat(budgetResult.totalSpent || "0");
    const budgetUtilization = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

    return {
      totalBudget: `$${(totalBudget / 1000000).toFixed(1)}M`,
      activeProjects: activeProjectsResult.count,
      budgetUtilization,
      teamMembers: teamMembersResult.count,
    };
  }

  // User management
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.firstName, users.lastName);
  }

  async updateUserRole(id: string, role: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  async updateUserAccountType(id: string, accountType: string): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ accountType, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();