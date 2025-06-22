import classes from './Hero.module.css';
import { Container, Overlay, Text } from '@mantine/core';

import { DnwTitle } from '@/components/DnwTitle';
export const Hero = () => {
  return (
    <div className={classes.hero}>
      <Overlay
        gradient="linear-gradient(180deg, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, .65) 40%)"
        opacity={1}
        zIndex={0}
      />
      <Container className={classes.container}>
        <DnwTitle className={classes.title}>
          Darchei Noam Ways<span className={classes.ltd}>&nbsp;Ltd.</span>
        </DnwTitle>
        <Text className={classes.description} size="xl" mt="sm">
          Your Partner In Safe,&nbsp;
          <br />
          Reliable School Bus Transportation
        </Text>
      </Container>
    </div>
  );
};
