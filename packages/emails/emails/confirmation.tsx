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

interface DnwConfirmationEmailProps {
  site_url: string;
}

export const DnwConfirmationEmail = ({
  site_url,
}: DnwConfirmationEmailProps) => (
  <Html>
    <Head />
    <Body style={main}>
      <Preview>
        Your 2025-2026 School Bus Registrration Form was received!
      </Preview>
      <Container style={container}>
        <Img
          src={`${site_url}/logo.png`}
          width="110"
          height="54"
          alt="Dnw"
          style={logo}
        />
        <Text style={paragraph}>
          Thank you for submitting your bussing registration for the 2025 - 2026
          school year.
        </Text>
        <Text style={paragraph}>
          We have received your form and are currently processing it.
        </Text>
        <Text style={paragraph}>
          <strong>Please note</strong>&nbsp; that this is <strong>not</strong> a
          confirmation of registration.
        </Text>
        <Text style={paragraph}>
          Our registration department will follow up with you shortly regarding
          the next steps.
        </Text>
        <Text style={paragraph}>
          Best,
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

DnwConfirmationEmail.PreviewProps = {
  site_url: 'http://localhost:3000',
} as DnwConfirmationEmailProps;

export default DnwConfirmationEmail;

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: '0 auto',
  padding: '20px 0 48px',
};

const logo = {
  margin: '0 auto',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '26px',
  color: '#4c4a4b',
};

const btnContainer = {
  textAlign: 'center' as const,
};

const button = {
  backgroundColor: '#ecac19',
  borderRadius: '3px',
  color: '#4c4a4b',
  fontSize: '16px',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  padding: '12px',
};

const hr = {
  borderColor: '#4c4a4b',
  margin: '20px 0',
};

const footer = {
  color: '#4c4a4b',
  fontSize: '12px',
};

const link = {
  color: '#ecac19',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: '14px',
  textDecoration: 'underline',
};
