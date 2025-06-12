import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { TbCircleCheck, TbInfoCircle, TbPhoneCall } from 'react-icons/tb';
import {
  Alert,
  Button,
  Checkbox,
  Grid,
  Group,
  List,
  Paper,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';

const SECTION_CONTENT: Record<
  string,
  { title: ReactNode; points: ReactNode[]; link: string }
> = {
  terms: {
    title: 'Terms and Conditions',
    points: [
      <Text key="contact">
        Registration is not valid if the family has any outstanding balance. If
        this is the case for your family, please contact our office at{' '}
        <Button
          component={Link}
          href="tel:4166422006"
          variant="transparent"
          leftSection={<TbPhoneCall />}
        >
          416-642-2006
        </Button>
        .
      </Text>,
      <Text key="first-come">Busing is first come, first served.</Text>,
      <Text key="minimum-req">
        Routes are subject to minimum registration requirements.
      </Text>,
      <Text key="waitlist">
        Once a bus is full, families will be waitlisted.
      </Text>,
    ],
    link: '/terms-and-conditions',
  },
  policies: {
    title: 'Corporate and Carrier Policies',
    points: [],
    link: '/corporate-and-carrier-policies',
  },
  payment: {
    title: 'Payment Terms',
    points: [
      <Stack key="deposit">
        <Text>
          A deposit of <strong>$100 per child</strong> is required to finalize
          registration
        </Text>
        <Group wrap="nowrap" my="md">
          <Stack>
            <Text fw={700}>Before July 15</Text>
            <Text>Deposit will be applied to the balance</Text>
          </Stack>
          <Stack>
            <Text fw={700}>After July 15</Text>
            <Text>
              Late registration fee of <strong>$150 per family</strong> applies
            </Text>
          </Stack>
        </Group>
      </Stack>,
      <Stack key="payment-methods">
        <Text>
          Payments are accepted <strong>only over 10 months</strong> via:
        </Text>
        <List>
          <List.Item>eTransfer</List.Item>
          <List.Item>
            Post-dated checks dated to the 1st of each month
          </List.Item>
          <List.Item>
            Credit card (Visa / MasterCard / Amex) — there a 2.4% surcharge
            using credit cards
          </List.Item>
        </List>
      </Stack>,
    ],
    link: '/payment-terms',
  },
};

export function TermsConsent({
  acknowledged,
  onAcknowledge,
}: {
  acknowledged: {
    terms: boolean;
    policies: boolean;
    payment: boolean;
  };
  onAcknowledge: (key: string, val: boolean) => void;
}) {
  const [activeSection, setActiveSection] = useState('terms');
  const section = SECTION_CONTENT[activeSection];

  const isAllAcknowledged = Object.values(acknowledged).every(Boolean);

  return (
    <Stack>
      <Alert
        variant="filled"
        color={isAllAcknowledged ? 'teal' : 'blue'}
        title="You're almost done"
        icon={<TbInfoCircle />}
      >
        Congratulations! You&apos;re almost done with your registration. Before
        you can submit your registration, please review the following terms and
        policies.
      </Alert>
      <Grid gutter="xl">
        <Grid.Col span={{ base: 12, md: 3 }}>
          <Stack>
            {Object.keys(SECTION_CONTENT).map((s) => {
              const section = SECTION_CONTENT[s];
              const isActive = activeSection === s;
              const isAcknowledged =
                acknowledged[s as keyof typeof acknowledged];

              return (
                <Group key={s} wrap="nowrap">
                  <ThemeIcon
                    color={isAcknowledged ? 'teal' : 'gray'}
                    size={24}
                    radius="xl"
                  >
                    <TbCircleCheck size={16} />
                  </ThemeIcon>
                  <Text
                    onClick={() => setActiveSection(s)}
                    style={{
                      fontWeight: isActive ? 700 : 400,
                      color: isActive ? '#111' : '#aaa',
                      cursor: 'pointer',
                      marginBottom: 8,
                      fontSize: 18,
                    }}
                  >
                    {section.title}
                  </Text>
                </Group>
              );
            })}
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 9 }}>
          <Paper p="xl" shadow="xs" radius="md" withBorder>
            <Title order={2} mb="md">
              {section.title}
            </Title>
            <List mb="md">
              {section.points.map((point, i) => (
                <List.Item key={i}>{point}</List.Item>
              ))}
            </List>
            <Button
              component="a"
              href={section.link}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              mb="lg"
            >
              View Detailed {section.title}
            </Button>
            <Checkbox
              checked={acknowledged[activeSection as keyof typeof acknowledged]}
              onChange={(e) =>
                onAcknowledge(activeSection, e.currentTarget.checked)
              }
              label={<span>I acknowledge and agree to {section.title}.</span>}
            />
          </Paper>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
