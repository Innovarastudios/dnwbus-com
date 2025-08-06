import React from 'react';
import { BannerData } from '@/lib/banner';
import { Banner } from './Banner';

interface BannerContainerProps {
  banner: BannerData | null;
}

export const BannerContainer: React.FC<BannerContainerProps> = ({ banner }) => {
  if (!banner) {
    return null;
  }

  return (
    <Banner
      title={banner.title}
      description={banner.description || undefined}
      ctaText={banner.cta_text || undefined}
      ctaUrl={banner.cta_url || undefined}
    />
  );
};
