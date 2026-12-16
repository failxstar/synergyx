import type { ProjectStatus } from '@/config/site';

export function getProjectStatusTone(
  status: ProjectStatus
): 'live' | 'active' | 'beta' | 'neutral' {
  if (status === 'DEPLOYED') return 'live';
  if (status === 'IN DEVELOPMENT') return 'active';
  if (status === 'PROTOTYPE') return 'beta';
  return 'neutral';
}
