import Link from 'next/link';
import classes from './LearnMoreButton.module.scss';
import { Button } from '../Button';

export const LearnMoreButton = () => {
  return (
    <Button
      component={Link}
      href="/under-construction"
      color="stopSignRed"
      variant="filled"
      classNames={{
        root: classes.button,
      }}
      size="lg"
    >
      Book a charter
    </Button>
  );
};
