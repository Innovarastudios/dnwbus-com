import { readFile } from 'fs/promises';
import { join } from 'path';

export async function getTermsAndConditionsContent(): Promise<string> {
  try {
    const filePath = join(
      process.cwd(),
      'public',
      'content',
      'terms-and-conditions.md',
    );
    const content = await readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    console.error('Failed to load terms and conditions from server:', error);
    return '# Terms and Conditions\n\nUnable to load terms and conditions. Please contact support.';
  }
}
