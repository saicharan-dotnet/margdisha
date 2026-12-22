// Some government sites send their certificate without the intermediate certificate that links it to a trusted
// root. Browsers fetch the missing one from the address written inside the certificate ("CA Issuers", AIA);
// Node does not, so reading those sites fails with "unable to verify the first certificate".
// This prints the missing intermediates as PEM for NODE_EXTRA_CA_CERTS. Only intermediates (not self-signed
// roots) are printed, so every site must still chain to a root Node already trusts.
// Usage: node scripts/notices/aia.mjs host1 host2 > extra-ca.pem
import tls from 'node:tls';
import { X509Certificate } from 'node:crypto';

const pem = (der) => `-----BEGIN CERTIFICATE-----\n${der.toString('base64').match(/.{1,64}/g).join('\n')}\n-----END CERTIFICATE-----\n`;

function leaf(host) {
  return new Promise((resolve, reject) => {
    const s = tls.connect({ host, port: 443, servername: host, rejectUnauthorized: false, timeout: 20_000 }, () => {
      const c = s.getPeerCertificate(true);
      s.end();
      resolve(new X509Certificate(c.raw));
    });
    s.on('error', reject);
    s.on('timeout', () => { s.destroy(); reject(new Error('timeout')); });
  });
}

const issuerUrl = (cert) => /CA Issuers - URI:(\S+)/.exec(cert.infoAccess ?? '')?.[1];

async function download(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  const buf = Buffer.from(await r.arrayBuffer());
  const text = buf.toString('latin1');
  return new X509Certificate(text.includes('BEGIN CERTIFICATE') ? text : buf);
}

let out = '';
for (const host of process.argv.slice(2)) {
  try {
    // The runner's DNS sometimes fails once (EAI_AGAIN); try a few times before giving up on a host.
    let cert;
    for (let t = 1; ; t++) {
      try { cert = await leaf(host); break; } catch (e) { if (t >= 3) throw e; await new Promise((r) => setTimeout(r, 3000 * t)); }
    }
    for (let i = 0; i < 3; i++) {
      const url = issuerUrl(cert);
      if (!url) break;
      const next = await download(url);
      if (!cert.checkIssued(next) || next.subject === next.issuer) break; // a root: never add one ourselves
      out += pem(next.raw);
      console.error(`${host}: added intermediate "${next.subject.replace(/\n/g, ', ')}"`);
      cert = next;
    }
  } catch (e) {
    console.error(`${host}: ${e.message}`);
  }
}
process.stdout.write(out);
