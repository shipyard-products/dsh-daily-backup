import path from 'node:path'

export const DEFAULT_WORKSPACES_ROOT = '/mnt/xworkmate'
export const DEFAULT_MAX_BACKUP_MB = 512

export function sanitizeTenantId(raw) {
  const s = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '_')
  if (!s || s === '.' || s === '..') throw new Error('invalid tenant_id')
  return s
}

export function resolveTenantBackupTarget(tenantId, dateStr, env = process.env) {
  const safeTenant = sanitizeTenantId(tenantId)
  const date = String(dateStr || new Date().toISOString().slice(0, 10)).replace(/[^0-9-]/g, '')
  const root = path.resolve((env.XWORKMATE_WORKSPACES_ROOT || DEFAULT_WORKSPACES_ROOT).trim())
  const s3Prefix = `tenants/${safeTenant}/backups/${date}/`
  return {
    tenantId: safeTenant,
    mountDir: path.join(root, 'tenants', safeTenant, 'backups', date),
    s3Bucket: (env.XWORKMATE_R2_BUCKET || '').trim() || null,
    s3Endpoint: (env.XWORKMATE_R2_ENDPOINT || '').trim() || null,
    s3Prefix,
    maxBackupMb: Number(env.XWORKMATE_BACKUP_MAX_MB || DEFAULT_MAX_BACKUP_MB),
  }
}

export function assertBackupWithinQuota(sizeBytes, maxBackupMb = DEFAULT_MAX_BACKUP_MB) {
  const limitBytes = Math.max(1, maxBackupMb) * 1024 * 1024
  if (sizeBytes > limitBytes) {
    return { allowed: false, code: 'backup_quota_exceeded', sizeBytes, limitBytes }
  }
  return { allowed: true, sizeBytes, limitBytes }
}
