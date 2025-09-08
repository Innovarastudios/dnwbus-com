'use client';

import { AppHeader } from '../AppHeader';

const links = [
  { link: '/charters', label: 'Charters' },
  { link: '/terms-and-conditions', label: 'Policies' },
  { link: '/under-construction', label: 'Contact' },
];

export function SiteHeader() {
  return <AppHeader links={links} variant="site" />;
}
