'use client';

import { useState } from 'react';
import { FaCheckCircle } from 'react-icons/fa';
import { GiSteeringWheel } from 'react-icons/gi';
import {
  Alert,
  Button,
  Container,
  Divider,
  Flex,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { ContactInfo } from '@/components/ContactInfo/ContactInfo';
import { DnwTitle } from '@/components/DnwTitle';
import { Footer } from '@/components/Footer/Footer';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import classes from './DriversPage.module.css';

interface DriverFormValues {
  name: string;
  email: string;
  phone: string;
  details: string;
}

export const DriversPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<DriverFormValues>({
    initialValues: {
      name: '',
      email: '',
      phone: '',
      details: '',
    },
    validate: {
      name: (value) => (!value ? 'Name is required' : null),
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
      details: (value) =>
        !value ? 'Please tell us about your experience' : null,
    },
  });

  const handleSubmit = async (values: DriverFormValues) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/drivers/application', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error('Failed to submit application');
      }

      setIsSubmitted(true);
      form.reset();
    } catch (error) {
      console.error('Error submitting driver application:', error);
      setSubmitError(
        'Failed to submit your application. Please try again or call us directly.',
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
          <GiSteeringWheel className={classes.icon} />
          <DnwTitle className={classes.pageTitle}>
            Drive with Darchei Noam Ways
          </DnwTitle>

          <Text className={classes.subtitle}>
            Join our team of professional drivers and help us safely transport
            students to and from school every day.
          </Text>

          <Text className={classes.bodyText}>
            Fill out the form below to apply, and a member of our team will get
            back to you as soon as possible.
          </Text>

          <Text className={classes.urgentText}>
            Prefer to speak with someone directly? Call{' '}
            <a href="tel:416-642-2006" className={classes.phoneLink}>
              416-642-2006
            </a>{' '}
            and ask for our operations team.
          </Text>
        </Container>
      </div>

      <div className={classes.formSection}>
        <Container className={classes.formInner}>
          {!isSubmitted ? (
            <>
              <form
                onSubmit={form.onSubmit(handleSubmit)}
                className={classes.form}
              >
                <TextInput
                  label="Name"
                  placeholder="Your full name"
                  required
                  size="md"
                  {...form.getInputProps('name')}
                  classNames={{
                    input: classes.input,
                    label: classes.label,
                  }}
                />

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
                  label="Contact Number"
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
                  label="Tell Us About Yourself"
                  placeholder="Please share relevant experience, licenses held (e.g. Class B), availability, and anything else you'd like us to know."
                  required
                  size="md"
                  minRows={6}
                  maxRows={10}
                  {...form.getInputProps('details')}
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
                  Submit Application
                </Button>
              </form>
            </>
          ) : (
            <div className={classes.successMessage}>
              <FaCheckCircle className={classes.successIcon} />
              <Title order={2} className={classes.successTitle}>
                Application Submitted!
              </Title>
              <Text className={classes.successText}>
                Thank you for your interest in joining the DNW team. We&apos;ve
                sent a confirmation to your email address and will be in touch
                soon.
              </Text>
              <Button
                onClick={() => {
                  setIsSubmitted(false);
                  setSubmitError(null);
                }}
                size="lg"
                radius="lg"
                variant="outline"
                className={classes.newApplicationButton}
              >
                Submit Another Application
              </Button>
            </div>
          )}

          <Text className={classes.tagline}>
            We&apos;re always looking for dedicated, safety-conscious drivers to
            join our growing team.
          </Text>

          <Divider className={classes.divider} />
          <ContactInfo />
        </Container>
      </div>
      <Footer />
    </Flex>
  );
};
