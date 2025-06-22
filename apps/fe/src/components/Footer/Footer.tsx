import { Container, Text } from '@mantine/core';
import classes from './Footer.module.css';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={classes.footer}>
      <Container className={classes.innerFooter}>
        <Text size="md">
          &copy; {currentYear} Darchei Noam Ways. All rights reserved.
        </Text>
      </Container>
    </footer>
  );
};
