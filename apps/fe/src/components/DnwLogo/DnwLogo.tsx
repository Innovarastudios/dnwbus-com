import Image from 'next/image';
import logo from '@/assets/images/logo.svg';
import { scalePreservingRatios } from '@/lib/images';

const logoDimensions = {
  width: 110,
  height: 53,
};

export interface DnwLogoProps {
  width?: number;
  height?: number;
  alt?: string;
}

export const DnwLogo = (props: DnwLogoProps) => {
  const { width, height } = scalePreservingRatios(logoDimensions, props);
  return (
    <Image src={logo} alt={props.alt ?? ''} width={width} height={height} />
  );
};
