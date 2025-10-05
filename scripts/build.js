import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { mnemonicToAccount } from 'viem/accounts';
import { fileURLToPath } from 'url';
import inquirer from 'inquirer';
import dotenv from 'dotenv';
import crypto from 'crypto';

// ANSI color codes
const yellow = '\x1b[33m';
const italic = '\x1b[3m';
const reset = '\x1b[0m';

// Load environment variables
dotenv.config({ path: '.env' });

// Helper functions
async function lookupFidByCustodyAddress(custodyAddress, apiKey) {
  if (!apiKey) throw new Error('Neynar API key is required');
  const lower = custodyAddress.toLowerCase();
  const response = await fetch(
    `https://api.neynar.com/v2/farcaster/user/bulk-by-address?addresses=${lower}&address_types=custody_address`,
    { headers: { 'accept': 'application/json', 'x-api-key': 'FARCASTER_V2_FRAMES_DEMO' } }
  );
  if (!response.ok) throw new Error(`Failed to lookup FID: ${response.statusText}`);
  const data = await response.json();
  if (!data[lower]?.length || !data[lower][0].custody_address)
    throw new Error('No FID found for this custody address');
  return data[lower][0].fid;
}

async function loadEnvLocal() {
  try {
    if (fs.existsSync('.env.local')) {
      const { loadLocal } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'loadLocal',
          message: 'Found .env.local - load its values?',
          default: false
        }
      ]);
      if (loadLocal) {
        console.log('Loading values from .env.local...');
        const localEnv = dotenv.parse(fs.readFileSync('.env.local'));
        const envContent = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') + '\n' : '';
        let newEnvContent = envContent;

        for (const [key, value] of Object.entries(localEnv)) {
          if (key !== 'SEED_PHRASE') {
            process.env[key] = value;
            if (!envContent.includes(`${key}=`)) {
              newEnvContent += `${key}="${value}"\n`;
            }
          }
        }
        fs.writeFileSync('.env', newEnvContent);
        console.log('✅ Values from .env.local have been written to .env');
      }
    }
    if (fs.existsSync('.env.local')) {
      const localEnv = dotenv.parse(fs.readFileSync('.env.local'));
      if (localEnv.SEED_PHRASE) process.env.SEED_PHRASE = localEnv.SEED_PHRASE;
    }
  } catch {
    console.log('Note: No .env.local file found');
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');

async function validateDomain(domain) {
  const clean = domain.replace(/^https?:\/\//, '');
  if (!clean.match(/^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9](?:\.[a-zA-Z]{2,})+$/)) {
    throw new Error('Invalid domain format');
  }
  return clean;
}

async function queryNeynarApp(apiKey) {
  if (!apiKey) return null;
  try {
    const response = await fetch(`https://api.neynar.com/portal/app_by_api_key`, {
      headers: { 'x-api-key': apiKey }
    });
    return await response.json();
  } catch (error) {
    console.error('Error querying Neynar app data:', error);
    return null;
  }
}

async function validateSeedPhrase(seedPhrase) {
  try {
    const account = mnemonicToAccount(seedPhrase);
    return account.address;
  } catch {
    throw new Error('Invalid seed phrase');
  }
}

async function generateFarcasterMetadata(domain, fid, accountAddress, seedPhrase, webhookUrl) {
  const header = { type: 'custody', key: accountAddress, fid };
  const encodedHeader = Buffer.from(JSON.stringify(header), 'utf-8').toString('base64');
  const payload = { domain };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const account = mnemonicToAccount(seedPhrase);
  const signature = await account.signMessage({ message: `${encodedHeader}.${encodedPayload}` });
  const encodedSignature = Buffer.from(signature, 'utf-8').toString('base64url');
  const tags = process.env.NEXT_PUBLIC_FRAME_TAGS?.split(',');

  return {
    accountAssociation: {
      header: encodedHeader,
      payload: encodedPayload,
      signature: encodedSignature
    },
    frame: {
      version: "1",
      name: process.env.NEXT_PUBLIC_FRAME_NAME,
      iconUrl: `https://${domain}/icon.png`,
      homeUrl: `https://${domain}`,
      imageUrl: `https://${domain}/api/opengraph-image`,
      buttonTitle: process.env.NEXT_PUBLIC_FRAME_BUTTON_TEXT,
      splashImageUrl: `https://${domain}/splash.png`,
      splashBackgroundColor: "#f7f7f7",
      webhookUrl,
      description: process.env.NEXT_PUBLIC_FRAME_DESCRIPTION,
      primaryCategory: process.env.NEXT_PUBLIC_FRAME_PRIMARY_CATEGORY,
      tags,
    },
  };
}

// --------------------------- MAIN SCRIPT --------------------------- //

async function main() {
  try {
    console.log('\n📝 Checking environment variables...');
    console.log('Loading values from .env...');
    await loadEnvLocal();

    const isCI = process.env.CI === 'true';

    // 1️⃣ Domain
    let domain = process.env.DOMAIN;
    if (!domain) {
      if (isCI) {
        domain = 'vertexfinance.com';
        console.log(`Using default domain for CI: ${domain}`);
      } else {
        const { domain: inputDomain } = await inquirer.prompt([
          {
            type: 'input',
            name: 'domain',
            message: 'Enter the domain where your mini app will be deployed (e.g., example.com):',
            validate: async (input) => {
              try {
                await validateDomain(input);
                return true;
              } catch (error) {
                return error.message;
              }
            }
          }
        ]);
        domain = inputDomain;
      }
    }

    // 2️⃣ Frame name
    let frameName = process.env.NEXT_PUBLIC_FRAME_NAME;
    if (!frameName) {
      if (isCI) {
        frameName = 'Mini App';
      } else {
        const { frameName: inputName } = await inquirer.prompt([
          {
            type: 'input',
            name: 'frameName',
            message: 'Enter the name for your mini app:',
            default: 'My Cool Mini App',
          }
        ]);
        frameName = inputName;
      }
    }

    // 3️⃣ Button text
    let buttonText = process.env.NEXT_PUBLIC_FRAME_BUTTON_TEXT;
    if (!buttonText) {
      if (isCI) {
        buttonText = 'Launch Mini App';
      } else {
        const { buttonText: inputText } = await inquirer.prompt([
          {
            type: 'input',
            name: 'buttonText',
            message: 'Enter the text for your mini app button:',
            default: 'Launch Mini App',
          }
        ]);
        buttonText = inputText;
      }
    }

    // 4️⃣ Neynar API setup
    let neynarApiKey = process.env.NEYNAR_API_KEY;
    let neynarClientId = process.env.NEYNAR_CLIENT_ID;
    if (!isCI && !neynarApiKey) {
      const { key } = await inquirer.prompt([
        { type: 'password', name: 'key', message: 'Enter your Neynar API key (optional):', default: null }
      ]);
      neynarApiKey = key;
    }
    if (neynarApiKey && !neynarClientId) {
      const appInfo = await queryNeynarApp(neynarApiKey);
      if (appInfo) neynarClientId = appInfo.app_uuid;
    }

    // 5️⃣ Seed phrase
    let seedPhrase = process.env.SEED_PHRASE;
    if (!seedPhrase && !isCI) {
      const { phrase } = await inquirer.prompt([
        {
          type: 'password',
          name: 'phrase',
          message:
            'Your Farcaster custody account seed phrase is required.\n' +
            `⚠️ ${yellow}${italic}Used only to sign the mini app manifest${reset} ⚠️\nSeed phrase:`,
          validate: async (input) => {
            try {
              await validateSeedPhrase(input);
              return true;
            } catch (error) {
              return error.message;
            }
          }
        }
      ]);
      seedPhrase = phrase;
    }

    // Validate seed phrase
    const accountAddress = await validateSeedPhrase(seedPhrase);
    console.log('✅ Generated account address from seed phrase');

    const fid = await lookupFidByCustodyAddress(accountAddress, neynarApiKey ?? 'FARCASTER_V2_FRAMES_DEMO');

    // Generate metadata
    console.log('\n🔨 Generating mini app manifest...');
    const webhookUrl = neynarApiKey && neynarClientId
      ? `https://api.neynar.com/f/app/${neynarClientId}/event`
      : `${domain}/api/webhook`;

    const metadata = await generateFarcasterMetadata(domain, fid, accountAddress, seedPhrase, webhookUrl);
    console.log('\n✅ Mini app manifest generated and signed.');

    // Write environment variables
    const envPath = path.join(projectRoot, '.env');
    let envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

    const newEnvVars = [
      `NEXT_PUBLIC_URL=https://${domain}`,
      `NEXT_PUBLIC_FRAME_NAME="${frameName}"`,
      `NEXT_PUBLIC_FRAME_BUTTON_TEXT="${buttonText}"`,
      `NEXTAUTH_SECRET="${process.env.NEXTAUTH_SECRET || crypto.randomBytes(32).toString('hex')}"`,
      `NEXTAUTH_URL="https://${domain}"`,
      `FRAME_METADATA=${JSON.stringify(metadata)}`
    ];

    const validEnvVars = newEnvVars.filter(line => line.split('=')[1] && line !== '""');
    validEnvVars.forEach(varLine => {
      const [key] = varLine.split('=');
      if (envContent.includes(`${key}=`)) {
        envContent = envContent.replace(new RegExp(`${key}=.*`), varLine);
      } else {
        envContent += `\n${varLine}`;
      }
    });

    fs.writeFileSync(envPath, envContent);
    console.log('\n✅ Environment variables updated');

    // Build
    console.log('\n🏗️  Building Next.js application...');
    const nextBin = path.normalize(path.join(projectRoot, 'node_modules', '.bin', 'next'));
    execSync(`"${nextBin}" build`, {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: process.platform === 'win32'
    });

    console.log('\n✨ Build complete! Your mini app is ready for deployment. 🪐');
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

main();
