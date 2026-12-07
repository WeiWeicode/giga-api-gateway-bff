/**
 * 畫面節點綁定 API 權限的防提權檢查(PUT /api/admin/permissions/:code/includes,PRD §8.3.4)× SQL Server。
 * 有效角色含 gw-super-admin 的登入者可綁定 / 移除自己沒有的權限(稽核標記 bypassEscalation);其他登入者與 API Key 一樣被擋。
 * 路由、資料庫與 API Key 驗證為真;登入者與權限清單以替身取代(標頭 x-test-user),Redis 以空物件替代(API Key 退回查資料庫)。
 */
import { and, desc, eq } from 'drizzle-orm';
import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { apiClient, apiClientPermission, auditLog, permission, role, user, userRole } from '../../src/db/schema/index.js';
import roles from '../../src/modules/admin/roles.js';
import { generateApiKey } from '../../src/modules/auth/api-key.js';
import { includesOf } from '../../src/modules/rbac/permission.js';
import errorsPlugin from '../../src/plugins/errors.js';
import { openTestDb, type TestDb } from './helpers.js';

const WRITE = 'gw.admin.rbac.write';
const tag = Date.now().toString(36).slice(-5);
const SYS = `zb${tag}`;
const NODE = `${SYS}.report-page.manage`;
const OWNED = `${SYS}.ai.use`;
const ORPHAN = `${SYS}.report.write`;

interface TestUser {
  userId: number;
  emp: string;
  perms: Set<string>;
}
const U: Record<'superAdmin' | 'itAdmin', TestUser> = {} as never;
let t: TestDb;
let app: FastifyInstance;
let apiKey: string;

async function addUser(key: keyof typeof U, perms: string[]) {
  const emp = `Z${tag}${key === 'superAdmin' ? 'S' : 'I'}`;
  const [u] = await t.db
    .insert(user)
    .output({ id: user.userId })
    .values({
      employeeNo: emp,
      displayName: `測試${key}`,
      profileSource: 'ad_only',
      employmentStatus: 'active',
      createdBy: 'it-include',
      updatedBy: 'it-include',
    });
  U[key] = { userId: u!.id, emp, perms: new Set(perms) };
}

async function addPermission(code: string, kind: string) {
  const [, resource, action] = code.split('.');
  await t.db
    .insert(permission)
    .values({ code, name: code, systemCode: SYS, resource: resource!, action: action!, kind, createdBy: 'it-include', updatedBy: 'it-include' });
}

const who = (req: FastifyRequest) => Object.values(U).find((u) => u.emp === req.headers['x-test-user']);

async function put(headers: Record<string, string>, includes: string[]) {
  const res = await app.inject({ method: 'PUT', url: `/api/admin/permissions/${NODE}/includes`, headers, payload: { includes } });
  return { status: res.statusCode, json: res.json() as Record<string, unknown> };
}
const as = (k: keyof typeof U) => ({ 'x-test-user': U[k].emp });

async function lastAudit() {
  const [a] = await t.db
    .select()
    .from(auditLog)
    .where(and(eq(auditLog.action, 'permission.includes'), eq(auditLog.entityId, NODE)))
    .orderBy(desc(auditLog.auditId));
  return a!;
}

beforeAll(async () => {
  t = await openTestDb();
  await addPermission(NODE, 'button');
  await addPermission(OWNED, 'api');
  await addPermission(ORPHAN, 'api');
  // 兩人都有 rbac 寫入與 OWNED;沒有人擁有 ORPHAN
  await addUser('superAdmin', [WRITE, OWNED]);
  await addUser('itAdmin', [WRITE, OWNED]);
  const [sa] = await t.db.select({ id: role.roleId }).from(role).where(eq(role.code, 'gw-super-admin'));
  await t.db.insert(userRole).values({ userId: U.superAdmin.userId, roleId: sa!.id, validFrom: new Date(Date.now() - 60_000), createdBy: 'it-include' });

  const k = await generateApiKey();
  apiKey = k.key;
  const [c] = await t.db
    .insert(apiClient)
    .output({ id: apiClient.clientId })
    .values({ code: `it-inc-${tag}`, name: 'it-include', keyPrefix: k.keyPrefix, keyHash: k.keyHash, createdBy: 'it-include', updatedBy: 'it-include' });
  for (const code of [WRITE, OWNED]) {
    const [p] = await t.db.select({ id: permission.permissionId }).from(permission).where(eq(permission.code, code));
    await t.db.insert(apiClientPermission).values({ clientId: c!.id, permissionId: p!.id });
  }

  app = Fastify({ logger: false });
  await app.register(errorsPlugin);
  app.decorate('db', t.db);
  app.decorate('redis', {} as never);
  app.decorate('perms', {
    has: async (userId: number, _pv: number, perm: string) =>
      Object.values(U)
        .find((u) => u.userId === userId)
        ?.perms.has(perm) ?? false,
    list: async (userId: number) => [...(Object.values(U).find((u) => u.userId === userId)?.perms ?? [])],
    invalidatePv: async () => undefined,
  } as never);
  app.decorateRequest('principal', async function (this: FastifyRequest) {
    const u = who(this);
    return u ? ({ userId: u.userId, claims: { emp: u.emp, pv: 1 } } as never) : null;
  });
  app.decorateRequest('requirePrincipal', async function (this: FastifyRequest) {
    const p = await this.principal();
    if (!p) throw Object.assign(new Error('請先登入'), { statusCode: 401 });
    return p;
  });
  await app.register(roles);
  await app.ready();
});

afterAll(async () => {
  await app?.close();
  await t?.close();
});

const current = async () => (await includesOf(t.db, [NODE])).get(NODE) ?? [];

describe('畫面節點綁定 API 權限:防提權', () => {
  it('一般管理員:綁定自己有的權限可以,不記 bypassEscalation', async () => {
    const r = await put(as('itAdmin'), [OWNED]);
    expect(r.status).toBe(200);
    expect(await current()).toEqual([OWNED]);
    expect(JSON.parse((await lastAudit()).afterJson!)).toEqual({ includes: [OWNED] });
  });

  it('一般管理員:綁定沒人擁有的權限 403', async () => {
    const r = await put(as('itAdmin'), [OWNED, ORPHAN]);
    expect(r.status).toBe(403);
    expect(r.json.code).toBe('PERMISSION_DENIED');
    expect(r.json.details).toEqual([{ field: 'includes', message: ORPHAN }]);
    expect(await current()).toEqual([OWNED]);
  });

  it('API Key:綁定自己沒有的權限一樣 403', async () => {
    const r = await put({ 'x-api-key': apiKey }, [OWNED, ORPHAN]);
    expect(r.status).toBe(403);
    expect(r.json.code).toBe('PERMISSION_DENIED');
    expect(await current()).toEqual([OWNED]);
  });

  it('超級管理員:可綁定自己沒有的權限,稽核標記 bypassEscalation 與清單', async () => {
    const r = await put(as('superAdmin'), [OWNED, ORPHAN]);
    expect(r.status).toBe(200);
    expect(await current()).toEqual([OWNED, ORPHAN].sort());
    const a = await lastAudit();
    expect(a.actorName).toBe(U.superAdmin.emp);
    expect(JSON.parse(a.afterJson!)).toEqual({ includes: [OWNED, ORPHAN].sort(), bypassEscalation: true, bypassed: [ORPHAN], superAdminSources: ['user'] });
  });

  it('一般管理員:移除自己沒有的權限一樣 403;超級管理員可移除', async () => {
    expect((await put(as('itAdmin'), [OWNED])).status).toBe(403);
    expect(await current()).toEqual([OWNED, ORPHAN].sort());
    const r = await put(as('superAdmin'), [OWNED]);
    expect(r.status).toBe(200);
    expect(await current()).toEqual([OWNED]);
    expect(JSON.parse((await lastAudit()).afterJson!)).toMatchObject({ bypassEscalation: true, bypassed: [ORPHAN] });
  });

  it('超級管理員:只變動自己有的權限時不記 bypassEscalation', async () => {
    expect((await put(as('superAdmin'), [])).status).toBe(200);
    expect(await current()).toEqual([]);
    expect(JSON.parse((await lastAudit()).afterJson!)).toEqual({ includes: [] });
  });

  it('超級管理員的個別指派過期後不再放寬', async () => {
    const [sa] = await t.db.select({ id: role.roleId }).from(role).where(eq(role.code, 'gw-super-admin'));
    await t.db
      .update(userRole)
      .set({ validTo: new Date(Date.now() - 1000) })
      .where(and(eq(userRole.userId, U.superAdmin.userId), eq(userRole.roleId, sa!.id)));
    expect((await put(as('superAdmin'), [OWNED, ORPHAN])).status).toBe(403);
  });
});
