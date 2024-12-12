import classes from './Footer.module.scss';
import { Container, Text } from '@mantine/core';

export const Footer = () => {
  return (
    <footer className={classes.footer}>
      <Container className={classes.innerFooter}>
        <Text size="sm">© 2024 Darchei Noam Ways. All rights reserved.</Text>
      </Container>
    </footer>
  );
};
