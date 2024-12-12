import classes from './LearnMoreButton.module.scss';
import { Button } from '@mantine/core';

export const LearnMoreButton = () => {
  return (
    <Button
      classNames={{
        root: classes.button,
      }}
      radius="lg"
      size="lg"
    >
      Learn More
    </Button>
  );
};
