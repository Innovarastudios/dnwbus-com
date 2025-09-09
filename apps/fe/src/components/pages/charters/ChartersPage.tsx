'use client';

import { useState } from 'react';
import { FaBus, FaCheckCircle } from 'react-icons/fa';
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
import classes from './ChartersPage.module.css';

interface CharterFormValues {
  name: string;
  email: string;
  phone: string;
  details: string;
}

export const ChartersPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<CharterFormValues>({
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
        !value ? 'Please provide details about your charter needs' : null,
    },
  });

  const handleSubmit = async (values: CharterFormValues) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/charters/inquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error('Failed to submit inquiry');
      }

      setIsSubmitted(true);
      form.reset();
    } catch (error) {
      console.error('Error submitting charter inquiry:', error);
      setSubmitError(
        'Failed to submit your inquiry. Please try again or call us directly.',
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
          <FaBus className={classes.busIcon} />
          <DnwTitle className={classes.chartersTitle}>
            Book a Charter with Darchei Noam Ways
          </DnwTitle>

          <Text className={classes.chartersSubtitle}>
            Looking for safe, reliable transportation for your next event or
            trip? DNW is here to help!
          </Text>

          <Text className={classes.chartersText}>
            Fill out the form below to request a charter, and a member of our
            team will get back to you within 1 business day.
          </Text>

          <Text className={classes.urgentText}>
            For urgent inquiries, please call{' '}
            <a href="tel:416-642-2006" className={classes.phoneLink}>
              416-642-2006
            </a>{' '}
            for immediate assistance.
          </Text>
        </Container>
      </div>

      <div className={classes.chartersSection}>
        <Container className={classes.chartersInner}>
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
                  label="Details"
                  placeholder="Please provide details about your charter needs (date, time, number of passengers, destination, etc.)"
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
                  Submit Inquiry
                </Button>
              </form>
            </>
          ) : (
            <div className={classes.successMessage}>
              <FaCheckCircle className={classes.successIcon} />
              <Title order={2} className={classes.successTitle}>
                Thank You for Your Inquiry!
              </Title>
              <Text className={classes.successText}>
                We&apos;ve received your charter request and sent a confirmation
                to your email address. A member of our team will review your
                inquiry and respond with a quote within 1 business day.
              </Text>
              <Button
                onClick={() => {
                  setIsSubmitted(false);
                  setSubmitError(null);
                }}
                size="lg"
                radius="lg"
                variant="outline"
                className={classes.newInquiryButton}
              >
                Submit Another Inquiry
              </Button>
            </div>
          )}

          <Text className={classes.tagline}>
            Let us take care of your transportation needs — safely, smoothly,
            and on time.
          </Text>

          <Divider className={classes.divider} />
          <ContactInfo />
        </Container>
      </div>
      <Footer />
    </Flex>
  );
};
