import { HomePage } from '@/components/pages/home/HomePage';
import { getActiveBanner } from '@/lib/banner';

export default async function Page() {
  const activeBanner = await getActiveBanner();

  return <HomePage activeBanner={activeBanner} />;
}
