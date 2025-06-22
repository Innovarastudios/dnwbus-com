import { Title, TitleProps } from '@mantine/core';
import { roboto } from '@/theme';
import classes from './DnwTitle.module.scss';

export interface DnwTitleProps extends TitleProps {
  // Additional props if needed
}

export function DnwTitle({ order = 1, className, ...props }: DnwTitleProps) {
  // Apply Roboto font for h3 titles
  const isH3 = order === 3;
  const combinedClassName = isH3 
    ? `${classes.h3Title} ${className || ''}`
    : className;

  return (
    <Title 
      order={order} 
      className={combinedClassName}
      {...props} 
    />
  );
}