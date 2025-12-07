import { ReactNode, useEffect, useState } from 'react';
import { TbCircleCheck, TbInfoCircle } from 'react-icons/tb';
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
} from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import { TermsContent } from '../../terms-and-conditions/terms';

const SECTION_CONTENT: Record<
  string,
  { title: ReactNode; content: ReactNode; link: string }
> = {
  terms: {
    title: 'Terms and Conditions',
    content: <TermsContent />,
    link: '/terms-and-conditions',
  },
  policies: {
    title: 'Corporate and Carrier Policies',
    content: null,
    link: '/corporate-and-carrier-policies',
  },
  payment: {
    title: 'Payment Terms',
    content: (
      <Stack>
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
      </Stack>
    ),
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
  const [scrolled, setScrolled] = useState(false);
  const section = SECTION_CONTENT[activeSection];
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScrolled(false);
  }, [activeSection]);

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
          <Paper
            p="xl"
            shadow="xs"
            radius="md"
            withBorder
            style={{
              display: 'flex',
              flexDirection: 'column',
              minHeight: '500px',
            }}
          >
            <DnwTitle order={2} mb="md">
              {section.title}
            </DnwTitle>
            <div
              className="terms-conditions-scroll-container"
              style={{
                flex: 1,
                overflowY: 'auto',
                marginBottom: '1rem',
              }}
              onScroll={(e) => {
                const el = e.currentTarget;
                if (el.scrollTop + el.clientHeight >= el.scrollHeight - 10) {
                  setScrolled(true);
                }
              }}
            >
              {section.content}
            </div>
            <div>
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
                checked={
                  acknowledged[activeSection as keyof typeof acknowledged]
                }
                onChange={(e) =>
                  onAcknowledge(activeSection, e.currentTarget.checked)
                }
                disabled={activeSection === 'terms' && !scrolled}
                label={<span>I acknowledge and agree to {section.title}.</span>}
              />
            </div>
          </Paper>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
