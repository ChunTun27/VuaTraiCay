const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const props = new Map();
const user = { getEmail: () => 'owner@example.com' };
const ctx = {
  Session: { getActiveUser: () => user, getEffectiveUser: () => user },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  PropertiesService: { getScriptProperties: () => ({
    getProperty: k => props.get(k) ?? null,
    getProperties: () => Object.fromEntries(props),
    getKeys: () => [...props.keys()],
    deleteProperty: k => props.delete(k),
    setProperties: obj => Object.entries(obj).forEach(([k,v]) => props.set(k,v))
  }) },
  Utilities: {
    getUuid: crypto.randomUUID,
    computeHmacSha256Signature: (s,k) => crypto.createHmac('sha256',k).update(s).digest(),
    base64EncodeWebSafe: b => b.toString('base64url')
  }
};
require('node:vm').runInNewContext(require('node:fs').readFileSync('Code.gs','utf8'),ctx);
assert.throws(() => ctx.configureAdminPin('', '123'), /PIN/);
assert.equal(ctx.configureAdminPin('', '012345'), true);
assert.equal(props.get('ADMIN_PIN_LENGTH'), '6');
props.delete('ADMIN_PIN_LENGTH');
const { token } = ctx.unlockAdmin('012345');
assert.equal(props.get('ADMIN_PIN_LENGTH'), '6');
assert.throws(() => ctx.configureAdminPin('', '12345678'), /PIN/);
assert.throws(() => ctx.configureAdminPin('111111', '12345678'), /PIN/);
assert.equal(ctx.configureAdminPin('012345', '12345678'), true);
assert.equal(props.get('ADMIN_PIN_LENGTH'), '8');
assert.equal(ctx.isAdmin_(token), false);
assert.throws(() => ctx.unlockAdmin('012345'), /PIN/);
assert.ok(ctx.unlockAdmin('12345678').token);
console.log('PIN OK');
