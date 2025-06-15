import { config } from '@/lib/config';

export async function register() {
  const { registerHighlight } = await import('@highlight-run/next/server');

  registerHighlight({
    projectID: config.highlight.projectId,
    serviceName: config.highlight.serviceName,
  });
}
