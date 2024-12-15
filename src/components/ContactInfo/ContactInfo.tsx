import Link from 'next/link';
import classes from './ContactInfo.module.scss';
import { Flex, Text } from '@mantine/core';

export function ContactInfo() {
  return (
    <div className={classes.contactInfo}>
      <Flex direction="column" ta="center">
        <Text className={classes.contactMethod}>Address</Text>
        <Text className={classes.contactMethodData}>
          Overbrook Place 147
          <br />
          Toronto, ON M3H 4R1
        </Text>
      </Flex>
      <Flex direction="column" ta="center">
        <Text className={classes.contactMethod}>Phone</Text>
        <Text
          component={Link}
          href="tel:4166422006"
          className={classes.contactMethodData}
        >
          416-642-2006
        </Text>
      </Flex>
      <Flex direction="column" ta="center">
        <Text className={classes.contactMethod}>Email</Text>
        <Text
          component={Link}
          href="mailto:office@dnwbus.com"
          className={classes.contactMethodData}
        >
          office@dnwbus.com
        </Text>
      </Flex>
    </div>
  );
}
