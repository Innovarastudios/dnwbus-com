import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

interface ContactNotificationEmailProps {
  site_url: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
  submitted_at: string;
}

export const ContactNotificationEmail = ({
  site_url,
  name,
  firstName,
  lastName,
  email,
  phone,
  message,
  submitted_at,
}: ContactNotificationEmailProps) => (
  <Html>
    <Head />
    <Body style={main}>
      <Preview>New Contact Form Message from {name}</Preview>
      <Container style={container}>
        <Img
          src={`${site_url}/logo.png`}
          width="110"
          height="54"
          alt="Dnw"
          style={logo}
        />

        <Section style={alertBanner}>
          <Text style={alertText}>NEW CONTACT FORM MESSAGE</Text>
        </Section>

        <Text style={heading}>Contact Form Submission</Text>

        <Text style={paragraph}>
          A new message has been submitted through the website contact form.
        </Text>

        <Section style={customerSection}>
          <Text style={sectionHeading}>Contact Information</Text>

          <Section style={detailRow}>
            <Text style={detailLabel}>First Name:</Text>
            <Text style={detailValue}>{firstName}</Text>
          </Section>

          <Section style={detailRow}>
            <Text style={detailLabel}>Last Name:</Text>
            <Text style={detailValue}>{lastName}</Text>
          </Section>

          <Section style={detailRow}>
            <Text style={detailLabel}>Email:</Text>
            <Text style={detailValue}>
              <Link href={`mailto:${email}`} style={link}>
                {email}
              </Link>
            </Text>
          </Section>

          <Section style={detailRow}>
            <Text style={detailLabel}>Phone:</Text>
            <Text style={detailValue}>
              <Link href={`tel:${phone.replace(/\D/g, '')}`} style={link}>
                {phone}
              </Link>
            </Text>
          </Section>

          <Section style={detailRow}>
            <Text style={detailLabel}>Submitted:</Text>
            <Text style={detailValue}>{submitted_at}</Text>
          </Section>
        </Section>

        <Section style={messageSection}>
          <Text style={sectionHeading}>Message</Text>
          <Text style={messageText}>{message}</Text>
        </Section>

        <Section style={actionSection}>
          <Text style={actionHeading}>Quick Actions:</Text>
          <Section style={buttonContainer}>
            <Button
              style={emailButton}
              href={`mailto:${email}?subject=Re: Your Message to Darchei Noam Ways`}
            >
              Reply via Email
            </Button>
            <Button
              style={phoneButton}
              href={`tel:${phone.replace(/\D/g, '')}`}
            >
              Call Contact
            </Button>
          </Section>
        </Section>

        <Hr style={hr} />

        <Text style={footer}>
          This is an automated notification from the DNW website contact form.
          <br />
          For technical issues, contact your system administrator.
        </Text>
      </Container>
    </Body>
  </Html>
);

ContactNotificationEmail.PreviewProps = {
  site_url: 'http://localhost:3000',
  name: 'John Doe',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '(416) 555-0123',
  message:
    'I would like to learn more about your school bus routes in the North York area. Can someone please contact me?',
  submitted_at: new Date().toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  }),
} as ContactNotificationEmailProps;

export default ContactNotificationEmail;

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: '0 auto',
  padding: '20px 0 48px',
  maxWidth: '600px',
};

const logo = {
  margin: '0 auto',
  display: 'block',
};

const alertBanner = {
  backgroundColor: '#ecac19',
  borderRadius: '4px',
  padding: '10px',
  marginTop: '20px',
  marginBottom: '20px',
  textAlign: 'center' as const,
};

const alertText = {
  color: '#4c4a4b',
  fontSize: '14px',
  fontWeight: '700',
  margin: '0',
  letterSpacing: '0.5px',
};

const heading = {
  fontSize: '24px',
  lineHeight: '32px',
  fontWeight: '700',
  color: '#4c4a4b',
  textAlign: 'center' as const,
  marginBottom: '20px',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '26px',
  color: '#4c4a4b',
  textAlign: 'center' as const,
  marginBottom: '30px',
};

const customerSection = {
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
  padding: '20px',
  marginBottom: '20px',
};

const messageSection = {
  backgroundColor: '#fff8e1',
  borderRadius: '8px',
  padding: '20px',
  marginBottom: '20px',
  border: '1px solid #fdefce',
};

const sectionHeading = {
  fontSize: '18px',
  lineHeight: '24px',
  fontWeight: '600',
  color: '#4c4a4b',
  marginBottom: '15px',
  marginTop: '0',
};

const detailRow = {
  marginBottom: '10px',
  display: 'flex',
  alignItems: 'flex-start',
};

const detailLabel = {
  fontSize: '14px',
  lineHeight: '20px',
  fontWeight: '600',
  color: '#666666',
  minWidth: '80px',
  marginRight: '10px',
};

const detailValue = {
  fontSize: '15px',
  lineHeight: '20px',
  color: '#4c4a4b',
  flex: '1',
};

const messageText = {
  fontSize: '15px',
  lineHeight: '24px',
  color: '#4c4a4b',
  whiteSpace: 'pre-wrap' as const,
  margin: '0',
};

const actionSection = {
  backgroundColor: '#f0f7ff',
  borderRadius: '8px',
  padding: '20px',
  marginBottom: '20px',
  border: '1px solid #d0e5ff',
};

const actionHeading = {
  fontSize: '16px',
  lineHeight: '24px',
  fontWeight: '600',
  color: '#4c4a4b',
  marginBottom: '15px',
  marginTop: '0',
};

const buttonContainer = {
  display: 'flex',
  gap: '10px',
  justifyContent: 'center',
};

const emailButton = {
  backgroundColor: '#c62730',
  borderRadius: '4px',
  color: '#ffffff',
  fontSize: '14px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  padding: '10px 20px',
  display: 'inline-block',
};

const phoneButton = {
  backgroundColor: '#28a745',
  borderRadius: '4px',
  color: '#ffffff',
  fontSize: '14px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  padding: '10px 20px',
  display: 'inline-block',
};

const hr = {
  borderColor: '#cccccc',
  margin: '20px 0',
};

const footer = {
  color: '#666666',
  fontSize: '12px',
  textAlign: 'center' as const,
  lineHeight: '18px',
};

const link = {
  color: '#0066cc',
  textDecoration: 'underline',
};
