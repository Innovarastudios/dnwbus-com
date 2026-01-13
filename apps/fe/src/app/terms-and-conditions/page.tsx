import { readFileSync } from 'fs';
import { join } from 'path';
import { TermsAndConditionsPage } from '@/components/pages/terms-and-conditions/TermsAndConditionsPage';

const termsMarkdown = readFileSync(
  join(process.cwd(), 'src/components/pages/terms-and-conditions/terms.md'),
  'utf-8',
);

export default function Page() {
  return <TermsAndConditionsPage termsMarkdown={termsMarkdown} />;
}
