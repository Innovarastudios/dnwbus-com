import React from 'react';
import { Container } from '@mantine/core';
import { BannerContainer } from '@/components/Banner';
import { PortalHeader } from '@/components/PortalHeader/PortalHeader';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { getActiveBanner } from '@/lib/banner';

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [authServiceFactory, activeBanner] = await Promise.all([
    getAuthServiceFactory(),
    getActiveBanner(),
  ]);

  const authService = await authServiceFactory.fromServerContext();
  const isAdmin = await authService.isAdmin();

  return (
    <>
      <BannerContainer banner={activeBanner} />
      <PortalHeader isAdmin={isAdmin} />
      {children}
    </>
  );
}
