import Link from 'next/link';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import { Flex, Group, Text } from '@mantine/core';
import classes from './ContactInfo.module.css';

export function ContactInfo() {
  return (
    <div className={classes.contactInfo}>
      <Flex direction="column" ta="center">
        <Group gap="xs" justify="center">
          <FiMapPin size={20} />
          <Text className={classes.contactMethod}>Address</Text>
        </Group>
        <Text className={classes.contactMethodData}>
          147 Overbrook Place
          <br />
          Toronto, ON M3H 4R1
        </Text>
      </Flex>
      <Flex direction="column" ta="center">
        <Group gap="xs" justify="center">
          <FiPhone size={20} />
          <Text className={classes.contactMethod}>Phone</Text>
        </Group>
        <Text
          component={Link}
          href="tel:+14166422006"
          className={classes.contactMethodData}
        >
          416-642-2006
        </Text>
      </Flex>
      <Flex direction="column" ta="center">
        <Group gap="xs" justify="center">
          <FiMail size={20} />
          <Text className={classes.contactMethod}>Email</Text>
        </Group>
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
