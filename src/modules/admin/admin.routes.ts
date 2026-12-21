import { Router } from 'express';

import { asyncHandler } from '../../core/middleware/index.js';
import { authenticate } from './auth.middleware.js';
import { requirePerm } from './authz.middleware.js';
import { Role } from './role.model.js';
import {
  createRoleController,
  deleteRoleController,
  serializeRole,
  updateRoleController,
} from './role-admin.controller.js';
import {
  createUserController,
  deleteUserController,
  listManagersController,
  listUsersController,
  updateUserController,
} from './user.controller.js';
import {
  approveUserController,
  getUserDetailController,
  listPendingUsersController,
  rejectUserController,
  setModuleAccessController,
} from './user.approval.controller.js';
import {
  createWebhookConfigController,
  deleteWebhookConfigController,
  listWebhookConfigsController,
  updateWebhookConfigController,
} from '../webhooks/webhook-admin.controller.js';

export const adminRouter = Router();

// Every admin route requires a valid token, and most require admin:update.
adminRouter.use(authenticate);

// ---- users ----
adminRouter.get('/users', requirePerm('admin:view'), asyncHandler(listUsersController));
adminRouter.post('/users', requirePerm('admin:create'), asyncHandler(createUserController));
adminRouter.patch('/users/:id', requirePerm('admin:update'), asyncHandler(updateUserController));
adminRouter.get('/users/:id', requirePerm('admin:view'), asyncHandler(getUserDetailController));
adminRouter.delete('/users/:id', requirePerm('admin:delete'), asyncHandler(deleteUserController));

// ---- user approval ----
adminRouter.get('/users-pending', requirePerm('admin:approve'), asyncHandler(listPendingUsersController));
adminRouter.post('/users/:id/approve', requirePerm('admin:approve'), asyncHandler(approveUserController));
adminRouter.post('/users/:id/reject', requirePerm('admin:approve'), asyncHandler(rejectUserController));
adminRouter.post('/users/:id/module-access', requirePerm('admin:update'), asyncHandler(setModuleAccessController));

// ---- roles ----
adminRouter.get('/roles', requirePerm('admin:view'), asyncHandler(async (_req, res) => {
  const roles = await Role.find({}).sort({ label: 1 }).exec();
  res.json({ ok: true, data: roles.map(serializeRole) });
}));
adminRouter.post('/roles', requirePerm('admin:create'), asyncHandler(createRoleController));
adminRouter.patch('/roles/:id', requirePerm('admin:update'), asyncHandler(updateRoleController));
adminRouter.delete('/roles/:id', requirePerm('admin:delete'), asyncHandler(deleteRoleController));

// ---- managers (read-only) ----
adminRouter.get('/managers', requirePerm('crm:view'), asyncHandler(listManagersController));

// ---- permissions matrix ----
adminRouter.get('/permissions', requirePerm('admin:view'), asyncHandler(async (_req, res) => {
  const { MODULES, ACTIONS, PERMISSIONS, MODULE_SUITE } = await import('./permissions.js');
  const moduleLabels = Object.fromEntries(
    MODULES.map((m) => [m, m.charAt(0).toUpperCase() + m.slice(1)]),
  );
  res.json({
    ok: true,
    data: { modules: MODULES, actions: ACTIONS, permissions: PERMISSIONS, moduleSuite: MODULE_SUITE, moduleLabels },
  });
}));

// ---- webhook configs (social media lead integrations) ----
adminRouter.get('/webhooks', requirePerm('admin:view'), asyncHandler(listWebhookConfigsController));
adminRouter.post('/webhooks', requirePerm('admin:create'), asyncHandler(createWebhookConfigController));
adminRouter.patch('/webhooks/:id', requirePerm('admin:update'), asyncHandler(updateWebhookConfigController));
adminRouter.delete('/webhooks/:id', requirePerm('admin:delete'), asyncHandler(deleteWebhookConfigController));
