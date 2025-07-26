import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertProjectSchema,
  insertBudgetCategorySchema,
  insertBudgetApprovalSchema,
  insertResourceAllocationSchema,
  updateUserAccountTypeSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard metrics
  app.get('/api/dashboard/metrics', isAuthenticated, async (req, res) => {
    try {
      const metrics = await storage.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching dashboard metrics:", error);
      res.status(500).json({ message: "Failed to fetch dashboard metrics" });
    }
  });

  // Projects endpoints
  app.get('/api/projects', isAuthenticated, async (req, res) => {
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get('/api/projects/:id', isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const project = await storage.getProject(id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const projectData = insertProjectSchema.parse({
        ...req.body,
        createdById: req.user.claims.sub,
      });
      
      const project = await storage.createProject(projectData);
      
      // Create activity log
      await storage.createActivity({
        userId: req.user.claims.sub,
        projectId: project.id,
        action: "project_created",
        description: `Created project "${project.name}"`,
      });
      
      res.status(201).json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.put('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      const project = await storage.updateProject(id, updates);
      
      // Create activity log
      await storage.createActivity({
        userId: req.user.claims.sub,
        projectId: project.id,
        action: "project_updated",
        description: `Updated project "${project.name}"`,
      });
      
      res.json(project);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Create activity log before deletion
      const project = await storage.getProject(id);
      if (project) {
        await storage.createActivity({
          userId: req.user.claims.sub,
          projectId: project.id,
          action: "project_deleted",
          description: `Deleted project "${project.name}"`,
        });
      }
      
      await storage.deleteProject(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Budget categories endpoints
  app.get('/api/projects/:projectId/budget-categories', isAuthenticated, async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const categories = await storage.getBudgetCategories(projectId);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching budget categories:", error);
      res.status(500).json({ message: "Failed to fetch budget categories" });
    }
  });

  app.post('/api/projects/:projectId/budget-categories', isAuthenticated, async (req: any, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const categoryData = insertBudgetCategorySchema.parse({
        ...req.body,
        projectId,
      });
      
      const category = await storage.createBudgetCategory(categoryData);
      
      // Create activity log
      await storage.createActivity({
        userId: req.user.claims.sub,
        projectId,
        action: "budget_category_created",
        description: `Added budget category "${category.name}"`,
      });
      
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating budget category:", error);
      res.status(500).json({ message: "Failed to create budget category" });
    }
  });

  // Budget approvals endpoints
  app.get('/api/budget-approvals', isAuthenticated, async (req, res) => {
    try {
      const approvals = await storage.getBudgetApprovals();
      res.json(approvals);
    } catch (error) {
      console.error("Error fetching budget approvals:", error);
      res.status(500).json({ message: "Failed to fetch budget approvals" });
    }
  });

  app.post('/api/budget-approvals', isAuthenticated, async (req: any, res) => {
    try {
      const approvalData = insertBudgetApprovalSchema.parse({
        ...req.body,
        requestedById: req.user.claims.sub,
      });
      
      const approval = await storage.createBudgetApproval(approvalData);
      
      // Create activity log
      await storage.createActivity({
        userId: req.user.claims.sub,
        projectId: approval.projectId,
        action: "budget_approval_requested",
        description: `Requested budget approval for $${approval.amount}`,
      });
      
      res.status(201).json(approval);
    } catch (error) {
      console.error("Error creating budget approval:", error);
      res.status(500).json({ message: "Failed to create budget approval" });
    }
  });

  app.put('/api/budget-approvals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== 'admin' && user.role !== 'manager')) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const id = parseInt(req.params.id);
      const { status } = req.body;
      
      const approval = await storage.updateBudgetApproval(id, {
        status,
        approvedById: req.user.claims.sub,
      });
      
      // Create activity log
      await storage.createActivity({
        userId: req.user.claims.sub,
        projectId: approval.projectId,
        action: `budget_approval_${status}`,
        description: `${status === 'approved' ? 'Approved' : 'Rejected'} budget request for $${approval.amount}`,
      });
      
      res.json(approval);
    } catch (error) {
      console.error("Error updating budget approval:", error);
      res.status(500).json({ message: "Failed to update budget approval" });
    }
  });

  // Resource allocations endpoints
  app.get('/api/resource-allocations', isAuthenticated, async (req, res) => {
    try {
      const projectId = req.query.projectId ? parseInt(req.query.projectId as string) : undefined;
      const allocations = await storage.getResourceAllocations(projectId);
      res.json(allocations);
    } catch (error) {
      console.error("Error fetching resource allocations:", error);
      res.status(500).json({ message: "Failed to fetch resource allocations" });
    }
  });

  app.post('/api/resource-allocations', isAuthenticated, async (req: any, res) => {
    try {
      const allocationData = insertResourceAllocationSchema.parse(req.body);
      const allocation = await storage.createResourceAllocation(allocationData);
      
      // Create activity log
      await storage.createActivity({
        userId: req.user.claims.sub,
        projectId: allocation.projectId,
        action: "resource_allocated",
        description: `Allocated ${allocation.allocationPercentage}% of ${allocation.userId}'s time`,
      });
      
      res.status(201).json(allocation);
    } catch (error) {
      console.error("Error creating resource allocation:", error);
      res.status(500).json({ message: "Failed to create resource allocation" });
    }
  });

  // Activities endpoint
  app.get('/api/activities', isAuthenticated, async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const activities = await storage.getActivities(limit);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // User management endpoints
  app.get('/api/users', isAuthenticated, async (req: any, res) => {
    try {
      const currentUser = await storage.getUser(req.user.claims.sub);
      if (!currentUser || currentUser.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.put('/api/users/:id/role', isAuthenticated, async (req: any, res) => {
    try {
      const currentUser = await storage.getUser(req.user.claims.sub);
      if (!currentUser || currentUser.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const userId = req.params.id;
      const { role } = req.body;
      
      const user = await storage.updateUserRole(userId, role);
      
      // Create activity log
      await storage.createActivity({
        userId: req.user.claims.sub,
        action: "user_role_updated",
        description: `Updated ${user.firstName} ${user.lastName}'s role to ${role}`,
      });
      
      res.json(user);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  app.put('/api/users/account-type', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { accountType } = updateUserAccountTypeSchema.parse(req.body);
      
      const user = await storage.updateUserAccountType(userId, accountType);
      
      // Create activity log
      await storage.createActivity({
        userId: req.user.claims.sub,
        action: "account_type_updated",
        description: `Updated account type to ${accountType}`,
      });
      
      res.json(user);
    } catch (error) {
      console.error("Error updating account type:", error);
      res.status(500).json({ message: "Failed to update account type" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
