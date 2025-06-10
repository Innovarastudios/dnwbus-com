import { AppRouterHighlight } from '@highlight-run/next/server';
import { config } from '@/lib/config';

export const withAppRouterHighlight = AppRouterHighlight({
  projectID: config.highlight.projectId,
  serviceName: config.highlight.serviceName,
});
