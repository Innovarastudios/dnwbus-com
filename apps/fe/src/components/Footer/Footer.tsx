import classes from './Footer.module.scss';
import { Container, Text } from '@mantine/core';

export const Footer = () => {
  return (
    <footer className={classes.footer}>
      <Container className={classes.innerFooter}>
        <Text size="md">&copy; 2024 Darchei Noam Ways.</Text>
      </Container>
    </footer>
  );
};
