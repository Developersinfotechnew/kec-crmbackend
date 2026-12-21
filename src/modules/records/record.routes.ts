import { Router } from 'express';

import { asyncHandler } from '../../core/middleware/index.js';
import { authenticate } from '../admin/auth.middleware.js';
import { requirePerm, scopeProjects } from '../admin/authz.middleware.js';
import { errors } from '../../core/errors/index.js';
import {
  createRecordController,
  createTypeController,
  deleteRecordController,
  deleteTypeController,
  fieldVocabularyController,
  getRecordController,
  getTypeController,
  listRecordsController,
  listTypesController,
  updateRecordController,
  updateTypeController,
} from './record.controller.js';
import { dealsPipeline, registerStatusCounts, registerSum } from './record.service.js';
import { crmDashboard } from './crm-dashboard.service.js';

/**
 * Record engine routes.
 *
 * Authentication is the only gate applied here at the router level. The
 * per-type permission is checked inside each controller, because it depends on
 * the type being addressed: a compliance register needs `compliance:create`,
 * a risk register needs `quality:create`. A static `requirePerm` on the route
 * cannot express that, since the type is a path parameter.
 *
 * Type management is different. Editing the metadata itself is a platform act,
 * so those routes gate on `admin:*` directly.
 */
export const recordRouter = Router();

recordRouter.use(authenticate);

// Field-type vocabulary for the admin type editor.
recordRouter.get('/vocabulary', asyncHandler(fieldVocabularyController));

// ---- type catalogue ----
recordRouter.get('/types', asyncHandler(listTypesController));
recordRouter.get('/types/:key', asyncHandler(getTypeController));

recordRouter.post(
  '/types',
  requirePerm('admin:create'),
  asyncHandler(createTypeController),
);
recordRouter.patch(
  '/types/:id',
  requirePerm('admin:update'),
  asyncHandler(updateTypeController),
);
recordRouter.delete(
  '/types/:id',
  requirePerm('admin:delete'),
  asyncHandler(deleteTypeController),
);

// ---- records ----
// The deals pipeline roll-up: funnel by stage, open/won/lost counts and
// weighted value. The CRM dashboard tile reads it; it is a plain
// aggregation over live deal rows, so no engine redesign.
// The composite CRM dashboard read: every tile is a plain aggregation over
// the live registers, so nothing on the dashboard is static demo data.
recordRouter.get(
  '/crm-dashboard',
  asyncHandler(async (_req, res) => {
    const data = await crmDashboard();
    res.json({ ok: true, data });
  }),
);

recordRouter.get(
  '/deals-pipeline',
  asyncHandler(async (_req, res) => {
    const data = await dealsPipeline();
    res.json({ ok: true, data });
  }),
);

recordRouter.get('/:key', asyncHandler(listRecordsController));
recordRouter.post('/:key', asyncHandler(createRecordController));
recordRouter.get('/:key/:id', asyncHandler(getRecordController));
recordRouter.patch('/:key/:id', asyncHandler(updateRecordController));
recordRouter.delete('/:key/:id', asyncHandler(deleteRecordController));

// ---- dashboard roll-ups ----
//
// The CRM dashboard tiles read straight from the live registers. These two
// endpoints keep that loose: they are plain aggregations, no engine redesign.

recordRouter.get(
  '/:key/status-counts',
  asyncHandler(async (req, res) => {
    const key = Array.isArray(req.params.key) ? req.params.key[0] : req.params.key;
    if (!key) throw errors.validation('key is required');
    const data = await registerStatusCounts(key);
    res.json({ ok: true, data });
  }),
);

recordRouter.get(
  '/:key/sum/:field',
  asyncHandler(async (req, res) => {
    const key = Array.isArray(req.params.key) ? req.params.key[0] : req.params.key;
    const field = Array.isArray(req.params.field) ? req.params.field[0] : req.params.field;
    if (!key || !field) throw errors.validation('key and field are required');
    const data = await registerSum(key, field);
    res.json({ ok: true, data });
  }),
);

