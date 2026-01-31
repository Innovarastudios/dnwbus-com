'use client';

import { useState } from 'react';
import {
  FaBus,
  FaCheckCircle,
  FaCommentDots,
  FaEnvelope,
  FaIdCard,
  FaWhatsapp,
} from 'react-icons/fa';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import Link from 'next/link';
import {
  Alert,
  Button,
  Container,
  Flex,
  Grid,
  Group,
  SimpleGrid,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { DnwTitle } from '@/components/DnwTitle';
import { Footer } from '@/components/Footer/Footer';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import classes from './ContactPage.module.css';

interface ContactFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
}

const PHONE_EXTENSIONS = [
  { department: 'Reception', ext: '200' },
  { department: 'Dispatch', ext: '201' },
  { department: 'Accounts Receivable/Payables', ext: '202' },
  { department: 'Customer Service', ext: '203' },
  { department: 'Charters', ext: '252' },
  { department: 'Afterhours Dispatch', ext: '256' },
];

export const ContactPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<ContactFormValues>({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      message: '',
    },
    validate: {
      firstName: (value) => (!value ? 'First name is required' : null),
      lastName: (value) => (!value ? 'Last name is required' : null),
      email: (value) => {
        if (!value) return 'Email is required';
        if (!/^\S+@\S+\.\S+$/.test(value)) return 'Invalid email address';
        return null;
      },
      phone: (value) => {
        if (!value) return 'Phone number is required';
        const phoneRegex = /^[\d\s\-\(\)\+]+$/;
        if (!phoneRegex.test(value)) return 'Invalid phone number';
        if (value.replace(/\D/g, '').length < 10)
          return 'Phone number must be at least 10 digits';
        return null;
      },
      message: (value) => (!value ? 'Please enter a message' : null),
    },
  });

  const handleSubmit = async (values: ContactFormValues) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error('Failed to submit message');
      }

      setIsSubmitted(true);
      form.reset();
    } catch (error) {
      console.error('Error submitting contact form:', error);
      setSubmitError(
        'Failed to submit your message. Please try again or call us directly.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Flex direction="column" justify="flex-start">
      <SiteHeader />
      <div className={classes.introSection}>
        <Container className={classes.introInner}>
          <Group gap="sm" justify="center" align="center">
            <FaEnvelope className={classes.icon} />
            <DnwTitle className={classes.title}>Contact Us</DnwTitle>
          </Group>
          <Group gap="md" justify="center" mt="lg">
            <Button
              component={Link}
              href="/drivers"
              size="md"
              radius="sm"
              leftSection={<FaIdCard />}
              className={classes.introButton}
            >
              Driver Application
            </Button>
            <Button
              component={Link}
              href="/charters"
              size="md"
              radius="sm"
              leftSection={<FaBus />}
              className={classes.introButton}
            >
              Charter Request
            </Button>
            <Button
              size="md"
              radius="sm"
              leftSection={<FaCommentDots />}
              className={classes.introButton}
              onClick={() =>
                document
                  .getElementById('contact-form')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              General Inquiry
            </Button>
          </Group>
        </Container>
      </div>

      <div className={classes.contentSection}>
        <Container className={classes.contentInner}>
          <Grid gutter={{ base: 'xl', md: 48 }}>
            <Grid.Col span={{ base: 12, md: 6 }} id="contact-form">
              <Title order={2} className={classes.sectionTitle}>
                Send Us a Message
              </Title>
              {!isSubmitted ? (
                <form
                  onSubmit={form.onSubmit(handleSubmit)}
                  className={classes.form}
                >
                  <SimpleGrid cols={{ base: 1, sm: 2 }}>
                    <TextInput
                      label="First Name"
                      placeholder="Your first name"
                      required
                      size="md"
                      {...form.getInputProps('firstName')}
                      classNames={{
                        input: classes.input,
                        label: classes.label,
                      }}
                    />

                    <TextInput
                      label="Last Name"
                      placeholder="Your last name"
                      required
                      size="md"
                      {...form.getInputProps('lastName')}
                      classNames={{
                        input: classes.input,
                        label: classes.label,
                      }}
                    />
                  </SimpleGrid>

                  <TextInput
                    label="Email"
                    placeholder="your.email@example.com"
                    required
                    size="md"
                    type="email"
                    {...form.getInputProps('email')}
                    classNames={{
                      input: classes.input,
                      label: classes.label,
                    }}
                  />

                  <TextInput
                    label="Phone Number"
                    placeholder="(416) 555-0123"
                    required
                    size="md"
                    type="tel"
                    {...form.getInputProps('phone')}
                    classNames={{
                      input: classes.input,
                      label: classes.label,
                    }}
                  />

                  <Textarea
                    label="Message"
                    placeholder="How can we help you?"
                    required
                    size="md"
                    minRows={6}
                    maxRows={10}
                    {...form.getInputProps('message')}
                    classNames={{
                      input: classes.textareaInput,
                      label: classes.label,
                    }}
                  />

                  {submitError && (
                    <Alert color="red" className={classes.alert}>
                      {submitError}
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    size="lg"
                    radius="lg"
                    className={classes.submitButton}
                  >
                    Send Message
                  </Button>
                </form>
              ) : (
                <div className={classes.successMessage}>
                  <FaCheckCircle className={classes.successIcon} />
                  <Title order={2} className={classes.successTitle}>
                    Message Sent!
                  </Title>
                  <Text className={classes.successText}>
                    Thank you for reaching out. We&apos;ve received your message
                    and will get back to you as soon as possible.
                  </Text>
                  <Button
                    onClick={() => {
                      setIsSubmitted(false);
                      setSubmitError(null);
                    }}
                    size="lg"
                    radius="lg"
                    variant="outline"
                    className={classes.newMessageButton}
                  >
                    Send Another Message
                  </Button>
                </div>
              )}
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6 }}>
              <Title order={2} className={classes.sectionTitle}>
                Get in Touch
              </Title>

              <div className={classes.contactDetails}>
                <Flex direction="column" gap="lg">
                  <div>
                    <Group gap="xs" mb={4}>
                      <FiPhone size={20} />
                      <Text className={classes.contactLabel}>Phone</Text>
                    </Group>
                    <Text
                      component="a"
                      href="tel:+14166422006"
                      className={classes.contactValue}
                    >
                      416-642-2006
                    </Text>
                    <Group gap="xs" mt="xs">
                      <FaWhatsapp size={18} className={classes.whatsappIcon} />
                      <Text
                        component="a"
                        href="https://wa.me/14166422006"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={classes.whatsappText}
                      >
                        WhatsApp us on this number
                      </Text>
                    </Group>
                  </div>

                  <div>
                    <Group gap="xs" mb={4}>
                      <FiMail size={20} />
                      <Text className={classes.contactLabel}>Email</Text>
                    </Group>
                    <Text
                      component="a"
                      href="mailto:office@dnwbus.com"
                      className={classes.contactValue}
                    >
                      office@dnwbus.com
                    </Text>
                  </div>

                  <div>
                    <Group gap="xs" mb={4}>
                      <FiMapPin size={20} />
                      <Text className={classes.contactLabel}>Address</Text>
                    </Group>
                    <Text className={classes.contactValue}>
                      147 Overbrook Place
                      <br />
                      Toronto, ON M3H 4R1
                    </Text>
                  </div>
                </Flex>

                <div className={classes.mapContainer}>
                  <iframe
                    title="DNW Office Location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2883.1!2d-79.4389!3d43.7565!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b2d8c3e8b5c1d%3A0x0!2s147+Overbrook+Pl%2C+Toronto%2C+ON+M3H+4R1!5e0!3m2!1sen!2sca!4v1700000000000"
                    width="100%"
                    height="250"
                    style={{ border: 0, borderRadius: '0.75rem' }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>

                <div className={classes.extensionsSection}>
                  <Text className={classes.extensionsTitle}>
                    Phone Extensions
                  </Text>
                  <div className={classes.extensionsList}>
                    {PHONE_EXTENSIONS.map(({ department, ext }) => (
                      <div key={ext} className={classes.extensionRow}>
                        <Text className={classes.extensionDepartment}>
                          {department}
                        </Text>
                        <Text className={classes.extensionNumber}>
                          ext {ext}
                        </Text>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Grid.Col>
          </Grid>
        </Container>
      </div>
      <Footer />
    </Flex>
  );
};
