'use client';

import { AppHeader } from '../AppHeader';

const links = [
  { link: '/under-construction', label: 'Charters' },
  { link: '/under-construction', label: 'Policies' },
  { link: '/under-construction', label: 'Contact' },
];

export function SiteHeader() {
  return (
    <AppHeader
      links={links}
      variant="site"
    />
  );
}