import type { Request, Response } from 'express';

import { errors } from '../../core/errors/index.js';
import { NavEntry } from './nav-entry.model.js';
import { User, moduleAccessPermissions, type ModuleAccessLevel } from './user.model.js';

/**
 * Builds the navigation catalogue for one user.
 *
 * Two filters, in order:
 *   1. Permission. Only entries the user's effective permissions allow.
 *   2. Module allow-list. When an admin set a per-user moduleAccess map, it
 *      acts as a strict allow-list: only nav entries whose modules are in the
 *      map show. When it is empty, the role's base permissions decide.
 *
 * The CRM is a single app in the `shared` suite, so there is no service-line
 * union here. The result is cached in memory for a short time, because this is
 * fetched on every page load and changes only when an admin edits the catalogue.
 */

interface NavItem {
  path: string;
  label: string;
  icon: string;
  modules: string[];
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

interface SuiteCatalogue {
  suite: string;
  groups: NavGroup[];
}

const CACHE_TTL_MS = 60_000;
const cache = new Map<string, { at: number; data: SuiteCatalogue[] }>();

export async function navController(req: Request, res: Response): Promise<void> {
  const user = req.user;
  if (!user) {
    throw errors.unauthenticated();
  }

  const cached = cache.get(user.id);
  const now = Date.now();

  if (cached && now - cached.at < CACHE_TTL_MS) {
    res.json({ ok: true, data: cached.data });
    return;
  }

  const data = await buildCatalogue(user);

  cache.set(user.id, { at: now, data });
  res.json({ ok: true, data });
}

/** Exported for the approval flow, which must not serve a stale catalogue. */
export function clearNavCache(userId?: string): void {
  if (userId) cache.delete(userId);
  else cache.clear();
}

/**
 * The effective permissions: the role's base set from the JWT, plus whatever
 * the admin's per-user moduleAccess grants add. moduleAccess is additive only,
 * so it can never reduce access the role already gives.
 */
async function effectivePermissions(user: {
  id: string;
  permissions: string[];
}): Promise<{ perms: string[]; moduleAllowList: Set<string> | null }> {
  const doc = await User.findById(user.id)
    .select('moduleAccess')
    .exec();
  const moduleAccess = (doc?.moduleAccess as Record<string, ModuleAccessLevel>) ?? {};

  const perms =
    Object.keys(moduleAccess).length === 0
      ? user.permissions
      : (() => {
          const extra: string[] = [];
          for (const [mod, lvl] of Object.entries(moduleAccess)) {
            for (const p of moduleAccessPermissions(lvl, mod)) {
              if (!user.permissions.includes(p)) extra.push(p);
            }
          }
          return [...user.permissions, ...extra];
        })();

  return { perms, moduleAllowList: Object.keys(moduleAccess).length ? new Set(Object.keys(moduleAccess)) : null };
}

async function buildCatalogue(user: {
  id: string;
  role: string;
  permissions: string[];
}): Promise<SuiteCatalogue[]> {
  const { perms, moduleAllowList } = await effectivePermissions(user);

  const entries = await NavEntry.find({ isActive: true }).sort({ sortOrder: 1 }).exec();

  const byGroup = new Map<string, NavItem[]>();

  for (const entry of entries) {
    if (!perms.includes(entry.requiredPermission)) continue;

    // A per-user module allow-list hides every entry whose modules are not
    // in the list. Entries with no module mapping are general suite entries
    // and stay visible when the allow-list exists.
    if (moduleAllowList !== null && entry.modules.length > 0) {
      if (!entry.modules.some((m) => moduleAllowList.has(m))) continue;
    }

    let items = byGroup.get(entry.group);
    if (!items) {
      items = [];
      byGroup.set(entry.group, items);
    }
    items.push({ path: entry.path, label: entry.label, icon: entry.icon, modules: entry.modules });
  }

  return [
    {
      suite: 'shared',
      groups: [...byGroup.entries()].map(([group, items]) => ({ group, items })),
    },
  ];
}
