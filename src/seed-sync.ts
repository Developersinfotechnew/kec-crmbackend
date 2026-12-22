import { logger } from './core/logger/index.js';
import { NavEntry, Role, User } from './modules/admin/index.js';
import { NAV_SEED } from './modules/admin/nav.seed.js';
import { ROLES } from './modules/admin/role.seed.js';
import { RecordType } from './modules/records/record-type.model.js';
import { RECORD_TYPE_SEED } from './modules/records/record.seed.js';
import { Counter, DataRecord } from './modules/records/record.model.js';
import { DEMO_ACTOR, DEMO_SEED } from './modules/records/record.demo.js';

/**
 * Catalogue sync, run on every boot.
 *
 * The nav catalogue, roles and record types are all code-defined. Without this,
 * they only reach the database through a manual `npm run seed`, which means
 * every catalogue entry added to the code is invisible until someone remembers
 * to re-seed.
 *
 * Each catalogue syncs independently. An operator can still edit the records
 * in the admin UI — these upserts only add missing keys and refresh the
 * code-owned fields.
 *
 * Tradeoff: for system catalogues the code wins over a database edit. Editing
 * a role's permissions in Mongo directly is overwritten at the next restart.
 * That is deliberate; the code is the source of truth for system catalogues.
 */

let syncing: Promise<void> | null = null;

/**
 * Syncs every code-defined catalogue into the database.
 *
 * Runs at most once concurrently. A boot that hits two catalogue gaps in quick
 * succession shares one sync rather than racing two upsert loops.
 */
export function syncCatalogues(): Promise<void> {
  if (syncing) return syncing;

  syncing = (async () => {
    try {
      await Promise.all([
        syncNavEntries(),
        syncRoles(),
        syncRecordTypes(),
      ]);
      // Users carry a denormalised copy of their role's permissions; after a
      // role rewrite (seed or admin edit) the copies must follow, or JWTs
      // issued at the next login keep serving yesterday's permission set.
      await syncUserPermissions();
      // Demo rows land after the register types exist, so their options and
      // status ladders are already defined.
      await ensureDemoRows();
    } catch (err) {
      logger.warn({ err }, 'catalogue sync failed');
    } finally {
      syncing = null;
    }
  })();

  return syncing;
}

async function syncNavEntries(): Promise<void> {
  let upserted = 0;

  for (const entry of NAV_SEED) {
    const res = await NavEntry.findOneAndUpdate(
      { path: entry.path },
      { $set: { ...entry, isActive: true } },
      { upsert: true, new: true },
    ).exec();
    upserted += res ? 1 : 0;
  }

  // Prune pass. Upserts above only add-or-refresh entries in NAV_SEED; they
  // never delete. A register that was removed from the seed would otherwise
  // linger in the DB and keep showing in every sidebar. Register paths are
  // fully code-owned — so any active /registers/* path missing from NAV_SEED
  // is stale and gets disabled, not hard-deleted. Deactivate, not delete: a
  // DataRecord row still points at the register.
  const seededRegisterPaths = new Set(
    NAV_SEED.filter((e) => e.path.startsWith('/registers/')).map((e) => e.path),
  );
  const orphaned = await NavEntry.find({
    path: { $regex: '^/registers/' },
    isActive: true,
  }).exec();

  let pruned = 0;
  for (const entry of orphaned) {
    if (seededRegisterPaths.has(entry.path)) continue;
    entry.isActive = false;
    await entry.save();
    pruned += 1;
  }

  logger.info({ upserted, pruned }, 'nav entries synced');
}

async function syncRoles(): Promise<void> {
  let upserted = 0;

  for (const seed of ROLES) {
    const res = await Role.findOneAndUpdate(
      { name: seed.name },
      {
        $set: {
          label: seed.label,
          description: seed.description,
          permissions: seed.permissions,
          projectScopeAll: seed.projectScopeAll,
          approvalLimit: seed.approvalLimit,
          isSystem: true,
        },
        $setOnInsert: { name: seed.name },
      },
      { upsert: true, new: true },
    ).exec();
    upserted += res ? 1 : 0;
  }

  logger.info({ count: upserted }, 'roles synced');
}

/**
 * Reconcile every user's denormalised permission copy with their current
 * role document.
 *
 * Roles are authoritative and can change three ways: the seed above, the
 * admin role editor, or a user's role reassignment. Each is supposed to push
 * the new set into the member's user document; this boot-time pass is the
 * safety net for any that slipped through, so a restart never keeps serving
 * a permission set older than the role it belongs to.
 */
async function syncUserPermissions(): Promise<void> {
  let updated = 0;

  const users = await User.find({ roleId: { $ne: null } }).select('roleId permissions projectScopeAll').exec();
  for (const user of users) {
    if (!user.roleId) continue;
    const role = await Role.findById(user.roleId).exec();
    if (!role) continue;
    if (role.permissions.length === user.permissions.length && role.permissions.every((p) => user.permissions.includes(p))) {
      continue;
    }
    user.permissions = [...role.permissions];
    user.projectScopeAll = role.projectScopeAll;
    await user.save();
    updated += 1;
  }

  if (updated) logger.info({ updated }, 'user permissions resynced from roles');
}

async function syncRecordTypes(): Promise<void> {
  let upserted = 0;

  for (const seed of RECORD_TYPE_SEED) {
    const res = await RecordType.findOneAndUpdate(
      { key: seed.key },
      {
        $set: {
          label: seed.label,
          description: seed.description,
          permissionModule: seed.permissionModule,
          suite: seed.suite,
          icon: seed.icon,
          refPrefix: seed.refPrefix,
          titleField: seed.titleField,
          fields: seed.fields,
          isSystem: true,
          isActive: true,
          deletedAt: null,
        },
        $setOnInsert: { key: seed.key },
      },
      { upsert: true, new: true },
    ).exec();
    upserted += res ? 1 : 0;
  }

  logger.info({ count: upserted }, 'record types synced');
}

/**
 * First-boot demo rows.
 *
 * A register with zero live rows gets its starter rows from record.demo.ts:
 * a fresh deployment shows a populated pipeline instead of empty tables.
 * Idempotent — a register that already has any row (demo or live) is left
 * alone, and the first real create in a register soft-deletes its demo rows
 * (clearDemoRows), so live data always replaces the samples.
 */
async function ensureDemoRows(): Promise<void> {
  let seeded = 0;

  for (const row of DEMO_SEED) {
    const existing = await DataRecord.countDocuments({
      typeKey: row.typeKey,
      deletedAt: null,
    }).exec();
    if (existing > 0) continue;

    // Refs come from the same per-type counter the record engine uses, so a
    // real create never collides with a demo row's reference.
    const doc = await Counter.findByIdAndUpdate(
      row.typeKey,
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    ).exec();
    const seq = doc ? doc.seq : 0;

    await DataRecord.create({
      typeKey: row.typeKey,
      seq,
      ref: refFor(row.typeKey, seq),
      projectId: null,
      clientId: null,
      data: row.data,
      createdBy: DEMO_ACTOR,
      updatedBy: DEMO_ACTOR,
      isActive: true,
      deletedAt: null,
    });
    seeded += 1;
  }

  if (seeded) logger.info({ seeded }, 'demo rows seeded');
}

function refFor(typeKey: string, seq: number): string {
  // Read the prefix from the seeded register type so demo refs match the
  // engine's format (e.g. DEAL-0004). The type was upserted just above.
  const type = RECORD_TYPE_SEED.find((t) => t.key === typeKey);
  const prefix = type ? type.refPrefix : typeKey.slice(0, 3).toUpperCase();
  return `${prefix}-${String(seq).padStart(4, '0')}`;
}
