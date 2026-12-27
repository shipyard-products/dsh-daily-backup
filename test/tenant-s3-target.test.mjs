import test from 'node:test'
import assert from 'node:assert/strict'
import { assertBackupWithinQuota, resolveTenantBackupTarget } from '../lib/tenant-s3-target.js'

test('resolves tenant-isolated JuiceFS/R2 backup target and enforces size quota', () => {
  const target = resolveTenantBackupTarget('nora@svc.plus', '2026-12-27', {
    XWORKMATE_WORKSPACES_ROOT: '/mnt/xworkmate',
    XWORKMATE_R2_BUCKET: 'xworkmate-workspaces',
    XWORKMATE_BACKUP_MAX_MB: '100',
  })
  assert.equal(target.mountDir, '/mnt/xworkmate/tenants/nora_svc.plus/backups/2026-12-27')
  assert.equal(target.s3Prefix, 'tenants/nora_svc.plus/backups/2026-12-27/')
  assert.equal(target.s3Bucket, 'xworkmate-workspaces')
  assert.equal(assertBackupWithinQuota(50 * 1024 * 1024, target.maxBackupMb).allowed, true)
  assert.equal(assertBackupWithinQuota(150 * 1024 * 1024, target.maxBackupMb).allowed, false)
})
