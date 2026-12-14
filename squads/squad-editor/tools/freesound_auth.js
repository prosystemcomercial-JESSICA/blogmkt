// Autenticação OAuth2 do Freesound — executa uma vez, salva token no .env
// Uso: node freesound_auth.js

const http   = require('http');
const path   = require('path');
const fs     = require('fs');
const { exec } = require('child_process');

function loadEnv() {
  const envPath = path.resolve(__dirname, '..', '.env');
  const env = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^([^#=\s][^=]*)=(.*)$/);
    if (m) env[m[1].trim()] = m[2].trim();
  }
  return env;
}

function saveToEnv(key, value) {
  const envPath = path.resolve(__dirname, '..', '.env');
  let content = fs.readFileSync(envPath, 'utf8');
  const regex = new RegExp(`^${key}=.*$`, 'm');
  if (regex.test(content)) {
    content = content.replace(regex, `${key}=${value}`);
  } else {
    content += `\n${key}=${value}`;
  }
  fs.writeFileSync(envPath, content);
}

async function main() {
  const env           = loadEnv();
  const CLIENT_ID     = env.FREESOUND_CLIENT_ID;
  const CLIENT_SECRET = env.FREESOUND_CLIENT_SECRET;

  if (!CLIENT_ID || !CLIENT_SECRET) {
    console.error('FREESOUND_CLIENT_ID e FREESOUND_CLIENT_SECRET precisam estar no .env');
    process.exit(1);
  }

  // Sobe servidor local para capturar o callback OAuth2
  const PORT = 8765;
  let resolveCode;
  const codePromise = new Promise(r => { resolveCode = r; });

  const server = http.createServer((req, res) => {
    const url  = new URL(req.url, `http://localhost:${PORT}`);
    const code = url.searchParams.get('code');
    if (code) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h2 style="font-family:sans-serif;color:green">✓ Autorização concluída! Pode fechar esta aba.</h2>');
      resolveCode(code);
    } else {
      res.writeHead(400);
      res.end('code não encontrado');
    }
  });

  server.listen(PORT, () => {
    const authUrl = `https://freesound.org/apiv2/oauth2/authorize/?client_id=${CLIENT_ID}&response_type=code&redirect_uri=http://localhost:${PORT}/callback`;
    console.log('\nAbrindo navegador para autorizar o Freesound...');
    console.log('Se não abrir automaticamente, acesse:\n' + authUrl + '\n');
    // Abre o browser no Windows
    exec(`start "" "${authUrl}"`);
  });

  console.log('Aguardando autorização no browser...');
  const code = await codePromise;
  server.close();

  console.log('Código recebido. Trocando por access token...');

  // Troca o code pelo access token
  const params = new URLSearchParams({
    client_id:     CLIENT_ID,
    client_secret: CLIENT_SECRET,
    grant_type:    'authorization_code',
    code,
    redirect_uri:  `http://localhost:${PORT}/callback`
  });

  const res = await fetch('https://freesound.org/apiv2/oauth2/access_token/', {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body:    params.toString()
  });

  if (!res.ok) {
    const txt = await res.text();
    console.error('Erro ao trocar token:', txt);
    process.exit(1);
  }

  const data = await res.json();
  saveToEnv('FREESOUND_ACCESS_TOKEN',  data.access_token);
  saveToEnv('FREESOUND_REFRESH_TOKEN', data.refresh_token);

  console.log('\n✓ Token salvo no .env!');
  console.log('  Access token:  ' + data.access_token.substring(0, 12) + '...');
  console.log('  Expira em:     ' + data.expires_in + 's (~' + Math.round(data.expires_in / 3600) + 'h)');
  console.log('\nAgora rode: node scooby_download.js');
}

main().catch(err => { console.error('Erro:', err.message); process.exit(1); });
