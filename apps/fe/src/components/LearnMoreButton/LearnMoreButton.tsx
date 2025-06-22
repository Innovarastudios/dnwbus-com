import Link from 'next/link';
import { Button } from '../Button';
import classes from './LearnMoreButton.module.css';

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
