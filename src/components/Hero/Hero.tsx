import classes from './Hero.module.scss';
import { Container, Overlay, Text, Title } from '@mantine/core';

export const Hero = () => {
  return (
    <div className={classes.hero}>
      <Overlay
        gradient="linear-gradient(180deg, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, .65) 40%)"
        opacity={1}
        zIndex={0}
      />
      <Container className={classes.container} size="md">
        <Title className={classes.title}>
          Darchei Noam Ways<span className={classes.ltd}>&nbsp;Ltd.</span>
        </Title>
        <Text className={classes.description} size="xl" mt="sm">
          Your Partner In Safe,
          <br />
          Reliable School Bus Transportation
        </Text>
      </Container>
    </div>
  );
};
