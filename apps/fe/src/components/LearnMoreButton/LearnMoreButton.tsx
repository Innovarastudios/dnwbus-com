import Link from 'next/link';
import classes from './LearnMoreButton.module.scss';
import { Button } from '@mantine/core';

export const LearnMoreButton = () => {
  return (
    <Button
      component={Link}
      href="/under-construction"
      color="stopSignRed"
      classNames={{
        root: classes.button,
      }}
      radius="lg"
      size="lg"
    >
      Book a charter
    </Button>
  );
};
