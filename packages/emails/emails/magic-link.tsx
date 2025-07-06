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

interface DnwMagicLinkEmailProps {
  site_url: string;
  email_action_type: string;
  token_hash: string;
}

export const DnwMagicLinkEmail = ({
  site_url,
  email_action_type,
  token_hash,
}: DnwMagicLinkEmailProps) => (
  <Html>
    <Head />
    <Body style={main}>
      <Preview>Sign in to your DNW account</Preview>
      <Container style={container}>
        <Img
          src={`${site_url}/logo.png`}
          width="110"
          height="54"
          alt="Dnw"
          style={logo}
        />
        <Text style={paragraph}>
          Click the button below to sign in to your DNW account. This link will
          expire in 1 hour.
        </Text>
        <Section style={btnContainer}>
          <Button
            style={button}
            href={`${site_url}/auth/callback?token_hash=${token_hash}&type=${email_action_type}`}
          >
            Sign in to DNW
          </Button>
        </Section>
        <Text style={paragraph}>
          Or copy and paste this link into your browser:
        </Text>
        <Text style={linkText}>
          {`${site_url}/auth/callback?token_hash=${token_hash}&type=${email_action_type}`}
        </Text>
        <Text style={paragraph}>
          If you did not request this login link, please ignore this email.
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

DnwMagicLinkEmail.PreviewProps = {
  site_url: 'http://localhost:3000',
  email_action_type: 'magiclink',
  token_hash: 'sample-token-hash',
} as DnwMagicLinkEmailProps;

export default DnwMagicLinkEmail;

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

const linkText = {
  fontSize: '14px',
  lineHeight: '24px',
  color: '#666666',
  wordBreak: 'break-all' as const,
  backgroundColor: '#f4f4f4',
  padding: '12px',
  borderRadius: '4px',
  fontFamily: 'monospace',
};
