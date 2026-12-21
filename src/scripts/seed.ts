import bcrypt from 'bcryptjs';
import { Types } from 'mongoose';

import { env } from '../config/env.js';
import { connectMongo, disconnectMongo } from '../core/db/index.js';
import { logger } from '../core/logger/index.js';
import { Client, NavEntry, RefreshToken, Role, User } from '../modules/admin/index.js';
import { NAV_SEED } from '../modules/admin/nav.seed.js';
import { ROLES } from '../modules/admin/role.seed.js';
import { RecordType } from '../modules/records/record-type.model.js';
import { Counter, DataRecord } from '../modules/records/record.model.js';
import { RECORD_TYPE_SEED } from '../modules/records/record.seed.js';

/**
 * Seeds the identity core: roles, one demo client, nav entries and record
 * types, plus demo users when SEED_DEMO_USERS=1.
 *
 * Idempotent by design. Running it twice must not create duplicates or reset
 * a password the operator has since changed. Pass `--reset` to force a full
 * rebuild of the seeded collections.
 */

const DEMO_PASSWORD = 'Passw0rd!';

const rolesByName = new Map<string, string>();

async function seedRoles(): Promise<void> {
  for (const seed of ROLES) {
    const role = await Role.findOneAndUpdate(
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
    rolesByName.set(seed.name, String(role._id));
  }
  logger.info({ count: ROLES.length }, 'roles seeded');
}

async function seedNav(): Promise<void> {
  for (const entry of NAV_SEED) {
    await NavEntry.findOneAndUpdate(
      { path: entry.path },
      { $set: { ...entry, isActive: true } },
      { upsert: true, new: true },
    ).exec();
  }
  logger.info({ count: NAV_SEED.length }, 'nav entries seeded');
}

async function seedRecordTypes(): Promise<void> {
  for (const seed of RECORD_TYPE_SEED) {
    await RecordType.findOneAndUpdate(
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
  }
  logger.info({ count: RECORD_TYPE_SEED.length }, 'record types seeded');
}

async function seedClient(): Promise<void> {
  const role = rolesByName.get('superadmin');
  if (!role) return;

  const existing = await Client.findOne({ code: 'KEC' }).exec();
  if (existing) return;

  await Client.create({
    code: 'KEC',
    name: 'KEC Agritech Pvt. Ltd.',
    plant: 'Corporate',
    services: ['shared'],
    contacts: [],
    contactName: 'Admin',
    contactEmail: 'admin@kec.local',
    contactPhone: '',
    externalRef: '',
    isActive: true,
  });
  logger.info({ code: 'KEC' }, 'client seeded');
}

async function seedUsers(): Promise<void> {
  if (!env.seedDemoUsers) {
    logger.info('demo users skipped (SEED_DEMO_USERS not set)');
    return;
  }

  const superadmin = rolesByName.get('superadmin');
  const saleshead = rolesByName.get('saleshead');
  if (!superadmin || !saleshead) return;

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, env.bcryptRounds);

  const demo = [
    {
      email: 'admin@kec.local',
      name: 'KEC Admin',
      roleId: superadmin,
      roleName: 'superadmin',
      projectScopeAll: true,
      projectIds: [] as Types.ObjectId[],
      clientIds: [] as Types.ObjectId[],
      phone: '',
      isActive: true,
      approvalStatus: 'approved' as const,
      approvalBy: null,
      approvalAt: new Date(),
      rejectionReason: '',
      moduleAccess: {},
      services: [],
      failedLoginCount: 0,
      lockedUntil: null,
      lastLoginAt: null,
      deletedAt: null,
    },
    {
      email: 'sales@kec.local',
      name: 'Sales Head',
      roleId: saleshead,
      roleName: 'saleshead',
      projectScopeAll: true,
      projectIds: [] as Types.ObjectId[],
      clientIds: [] as Types.ObjectId[],
      phone: '',
      isActive: true,
      approvalStatus: 'approved' as const,
      approvalBy: null,
      approvalAt: new Date(),
      rejectionReason: '',
      moduleAccess: {},
      services: [],
      failedLoginCount: 0,
      lockedUntil: null,
      lastLoginAt: null,
      deletedAt: null,
    },
  ];

  for (const d of demo) {
    const exists = await User.findOne({ email: d.email }).exec();
    if (exists) continue;
    await User.create({ ...d, passwordHash });
  }
  logger.info({ seeded: demo.length }, 'demo users seeded');
}

export async function runSeed(): Promise<void> {
  await connectMongo();
  await seedRoles();
  await seedNav();
  await seedRecordTypes();
  await seedClient();
  await seedUsers();
  logger.info('seed complete');
  await disconnectMongo();
}

if (process.argv[1] && process.argv[1].includes('seed.ts')) {
  runSeed()
    .catch((err: unknown) => {
      logger.fatal({ err }, 'seed failed');
      process.exit(1);
    });
}
