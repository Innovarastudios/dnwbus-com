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

interface CharterInquiryConfirmationEmailProps {
  site_url: string;
  name: string;
  email: string;
  phone: string;
  details: string;
}

export const CharterInquiryConfirmationEmail = ({
  site_url,
  name,
  email,
  phone,
  details,
}: CharterInquiryConfirmationEmailProps) => (
  <Html>
    <Head />
    <Body style={main}>
      <Preview>Thank you for your charter inquiry - DNW</Preview>
      <Container style={container}>
        <Img
          src={`${site_url}/logo.png`}
          width="110"
          height="54"
          alt="Dnw"
          style={logo}
        />
        <Text style={heading}>Thank You for Your Charter Inquiry!</Text>

        <Text style={paragraph}>Dear {name},</Text>

        <Text style={paragraph}>
          We've received your charter request and a member of our team will
          review your inquiry and respond with a quote within 1 business day.
        </Text>

        <Text style={paragraph}>
          For urgent inquiries, please call us at{' '}
          <Link href="tel:416-642-2006" style={link}>
            416-642-2006
          </Link>{' '}
          for immediate assistance.
        </Text>

        <Section style={summarySection}>
          <Text style={sectionHeading}>Your Inquiry Details:</Text>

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
            <Text style={detailLabel}>Charter Details:</Text>
            <Text style={detailValueMultiline}>{details}</Text>
          </Section>
        </Section>

        <Text style={paragraph}>
          We look forward to serving your transportation needs!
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

CharterInquiryConfirmationEmail.PreviewProps = {
  site_url: 'http://localhost:3000',
  name: 'John Doe',
  email: 'john.doe@example.com',
  phone: '(416) 555-0123',
  details:
    'I need a charter bus for a school trip on March 15, 2024. We have 45 students and 5 teachers. The trip is from Toronto to Niagara Falls, departing at 9:00 AM and returning by 6:00 PM.',
} as CharterInquiryConfirmationEmailProps;

export default CharterInquiryConfirmationEmail;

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

const footerContact = {
  color: '#666666',
  fontSize: '11px',
  textAlign: 'center' as const,
  marginTop: '10px',
  lineHeight: '18px',
};

const link = {
  color: '#ecac19',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: '14px',
  textDecoration: 'underline',
};
