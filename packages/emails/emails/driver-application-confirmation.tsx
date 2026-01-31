import {
  Body,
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

interface DriverApplicationConfirmationEmailProps {
  site_url: string;
  name: string;
  email: string;
  phone: string;
  details: string;
}

export const DriverApplicationConfirmationEmail = ({
  site_url,
  name,
  email,
  phone,
  details,
}: DriverApplicationConfirmationEmailProps) => (
  <Html>
    <Head />
    <Body style={main}>
      <Preview>Thank you for your driver application - DNW</Preview>
      <Container style={container}>
        <Img
          src={`${site_url}/logo.png`}
          width="110"
          height="54"
          alt="Dnw"
          style={logo}
        />
        <Text style={heading}>Thank You for Your Application!</Text>

        <Text style={paragraph}>Dear {name},</Text>

        <Text style={paragraph}>
          We've received your driver application and a member of our team will
          review it and get back to you as soon as possible.
        </Text>

        <Text style={paragraph}>
          If you have any questions in the meantime, please call us at{' '}
          <Link href="tel:416-642-2006" style={link}>
            416-642-2006
          </Link>
          .
        </Text>

        <Section style={summarySection}>
          <Text style={sectionHeading}>Your Application Details:</Text>

          <Section style={detailRow}>
            <Text style={detailLabel}>Name:</Text>
            <Text style={detailValue}>{name}</Text>
          </Section>

          <Section style={detailRow}>
            <Text style={detailLabel}>Email:</Text>
            <Text style={detailValue}>{email}</Text>
          </Section>

          <Section style={detailRow}>
            <Text style={detailLabel}>Phone:</Text>
            <Text style={detailValue}>{phone}</Text>
          </Section>

          <Section style={detailRow}>
            <Text style={detailLabel}>Additional Information:</Text>
            <Text style={detailValueMultiline}>{details}</Text>
          </Section>
        </Section>

        <Text style={paragraph}>
          We appreciate your interest in joining the DNW team!
        </Text>

        <Text style={paragraph}>
          Best regards,
          <br />
          <br />
          The DNW Team
        </Text>

        <Hr style={hr} />
        <Text style={footer}>
          <Link
            href={site_url}
            target="_blank"
            style={{
              ...link,
              color: '#ecac19',
              fontWeight: 800,
              textDecoration: 'none',
            }}
          >
            Darchei Noam Ways
          </Link>
          &nbsp; Your Partner In Safe, Reliable School Bus Transportation.
        </Text>
      </Container>
    </Body>
  </Html>
);

DriverApplicationConfirmationEmail.PreviewProps = {
  site_url: 'http://localhost:3000',
  name: 'John Doe',
  email: 'john.doe@example.com',
  phone: '(416) 555-0123',
  details:
    'I have 5 years of experience driving school buses and hold a valid Class B license. I am available to start immediately.',
} as DriverApplicationConfirmationEmailProps;

export default DriverApplicationConfirmationEmail;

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

const heading = {
  fontSize: '24px',
  lineHeight: '32px',
  fontWeight: '700',
  color: '#4c4a4b',
  textAlign: 'center' as const,
  marginTop: '30px',
  marginBottom: '30px',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '26px',
  color: '#4c4a4b',
};

const summarySection = {
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
  padding: '20px',
  marginTop: '30px',
  marginBottom: '30px',
};

const sectionHeading = {
  fontSize: '18px',
  lineHeight: '24px',
  fontWeight: '600',
  color: '#4c4a4b',
  marginBottom: '15px',
};

const detailRow = {
  marginBottom: '12px',
};

const detailLabel = {
  fontSize: '14px',
  lineHeight: '20px',
  fontWeight: '600',
  color: '#666666',
  marginBottom: '4px',
};

const detailValue = {
  fontSize: '15px',
  lineHeight: '22px',
  color: '#4c4a4b',
  marginTop: '0',
};

const detailValueMultiline = {
  fontSize: '15px',
  lineHeight: '22px',
  color: '#4c4a4b',
  marginTop: '0',
  whiteSpace: 'pre-wrap' as const,
};

const hr = {
  borderColor: '#cccccc',
  margin: '20px 0',
};

const footer = {
  color: '#4c4a4b',
  fontSize: '12px',
  textAlign: 'center' as const,
};

const link = {
  color: '#ecac19',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: '14px',
  textDecoration: 'underline',
};
