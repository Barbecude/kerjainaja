import fs from 'fs';
import { execSync } from 'child_process';

const envFile = fs.readFileSync('.env.local', 'utf8');
const lines = envFile.split('\n');

for (const line of lines) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;

  const eqIdx = trimmed.indexOf('=');
  if (eqIdx === -1) continue;

  const key = trimmed.slice(0, eqIdx);
  const value = trimmed.slice(eqIdx + 1);

  console.log(`Setting ${key}...`);
  try {
    // Vercel env rm first to avoid "already exists" prompt, ignore error if it doesn't exist
    try {
      execSync(`npx vercel env rm ${key} production preview development --yes`);
    } catch (e) {
      // ignore
    }
    
    // vercel env add requires piping the value
    execSync(`npx vercel env add ${key} production preview development`, {
      input: value,
      stdio: ['pipe', 'ignore', 'ignore']
    });
    console.log(`Successfully set ${key}`);
  } catch (error) {
    console.error(`Failed to set ${key}`);
  }
}
