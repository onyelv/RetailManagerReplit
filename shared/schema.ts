import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("viewer"), // admin, manager, viewer
  accountType: varchar("account_type").notNull().default("Corporate Transport"), // Corporate Transport, Airport Transport, NEMT, Pharmacy Deliveries
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Projects table
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  budget: decimal("budget", { precision: 12, scale: 2 }).notNull(),
  spent: decimal("spent", { precision: 12, scale: 2 }).notNull().default("0"),
  progress: integer("progress").notNull().default(0), // percentage 0-100
  status: varchar("status").notNull().default("planning"), // planning, active, on-track, at-risk, completed, cancelled
  managerId: varchar("manager_id").notNull().references(() => users.id),
  createdById: varchar("created_by_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Budget categories
export const budgetCategories = pgTable("budget_categories", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // Staff, Equipment, Marketing, Operations, Other
  budgetAllocated: decimal("budget_allocated", { precision: 12, scale: 2 }).notNull(),
  budgetSpent: decimal("budget_spent", { precision: 12, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Budget approval requests
export const budgetApprovals = pgTable("budget_approvals", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  requestedById: varchar("requested_by_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  reason: text("reason").notNull(),
  status: varchar("status").notNull().default("pending"), // pending, approved, rejected
  approvedById: varchar("approved_by_id").references(() => users.id),
  requestedAt: timestamp("requested_at").defaultNow(),
  respondedAt: timestamp("responded_at"),
});

// Resource allocations
export const resourceAllocations = pgTable("resource_allocations", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: text("role").notNull(), // project role
  allocationPercentage: integer("allocation_percentage").notNull(), // percentage of time allocated
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Activity log
export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  projectId: integer("project_id").references(() => projects.id),
  action: text("action").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  managedProjects: many(projects, { relationName: "manager" }),
  createdProjects: many(projects, { relationName: "creator" }),
  budgetApprovalRequests: many(budgetApprovals, { relationName: "requester" }),
  budgetApprovalResponses: many(budgetApprovals, { relationName: "approver" }),
  resourceAllocations: many(resourceAllocations),
  activities: many(activities),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  manager: one(users, {
    fields: [projects.managerId],
    references: [users.id],
    relationName: "manager",
  }),
  createdBy: one(users, {
    fields: [projects.createdById],
    references: [users.id],
    relationName: "creator",
  }),
  budgetCategories: many(budgetCategories),
  budgetApprovals: many(budgetApprovals),
  resourceAllocations: many(resourceAllocations),
  activities: many(activities),
}));

export const budgetCategoriesRelations = relations(budgetCategories, ({ one }) => ({
  project: one(projects, {
    fields: [budgetCategories.projectId],
    references: [projects.id],
  }),
}));

export const budgetApprovalsRelations = relations(budgetApprovals, ({ one }) => ({
  project: one(projects, {
    fields: [budgetApprovals.projectId],
    references: [projects.id],
  }),
  requestedBy: one(users, {
    fields: [budgetApprovals.requestedById],
    references: [users.id],
    relationName: "requester",
  }),
  approvedBy: one(users, {
    fields: [budgetApprovals.approvedById],
    references: [users.id],
    relationName: "approver",
  }),
}));

export const resourceAllocationsRelations = relations(resourceAllocations, ({ one }) => ({
  project: one(projects, {
    fields: [resourceAllocations.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [resourceAllocations.userId],
    references: [users.id],
  }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, {
    fields: [activities.userId],
    references: [users.id],
  }),
  project: one(projects, {
    fields: [activities.projectId],
    references: [projects.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const updateUserAccountTypeSchema = z.object({
  accountType: z.enum(["Corporate Transport", "Airport Transport", "NEMT", "Pharmacy Deliveries"]),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  spent: true,
  progress: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBudgetCategorySchema = createInsertSchema(budgetCategories).omit({
  id: true,
  budgetSpent: true,
  createdAt: true,
});

export const insertBudgetApprovalSchema = createInsertSchema(budgetApprovals).omit({
  id: true,
  status: true,
  approvedById: true,
  requestedAt: true,
  respondedAt: true,
});

export const insertResourceAllocationSchema = createInsertSchema(resourceAllocations).omit({
  id: true,
  createdAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertBudgetCategory = z.infer<typeof insertBudgetCategorySchema>;
export type BudgetCategory = typeof budgetCategories.$inferSelect;
export type InsertBudgetApproval = z.infer<typeof insertBudgetApprovalSchema>;
export type BudgetApproval = typeof budgetApprovals.$inferSelect;
export type InsertResourceAllocation = z.infer<typeof insertResourceAllocationSchema>;
export type ResourceAllocation = typeof resourceAllocations.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;
