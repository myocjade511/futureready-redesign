export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { name, email } = req.body || {};
  if (!email) return res.status(400).json({ success: false, error: 'Email required' });

  // Config
  const AGENTMAIL_KEY = 'am_us_pod_6f05b873d33c7df1510aa84725fa71c5ed0a9a1403294fa2502a7c0ec0974451';
  const INBOX = 'expensiveline824@agentmail.to';

  const https = require('https');

  const greeting = name ? `Hi ${name},` : 'Hi there,';

  const msg = `${greeting}\n\nThanks for reaching out to FutureReady.\n\nHere's what happens next:\n\n1. We'll schedule a 30-minute strategy diagnosis call — no sales pitch, just a focused conversation.\n2. Before the call, we'll review your company's market context so the time is productive.\n3. You'll leave with clarity on the one decision costing you the most right now.\n\nWe build our engagements around three simple steps:\n\n• Step 1 — What's Actually Changing: We identify the market, customer, and competitive signals that matter.\n• Step 2 — What Matters Now: We translate those signals into 3–5 critical decisions.\n• Step 3 — How to Act Without Drift: We align execution and define triggers to adapt as conditions change.\n\nMost clients see a clear path forward after a single session.\n\nReply to this email to schedule your diagnosis, or call us directly.\n\n—The FutureReady Team\n\nP.S. If you're wondering whether now is the right time — the best time is before the wrong decisions compound.`;

  return new Promise((resolve) => {
    const body = JSON.stringify({ to: [email], subject: 'Your FutureReady Strategy Diagnosis', text: msg });
    const opts = {
      hostname: 'api.agentmail.to',
      path: `/inboxes/${encodeURIComponent(INBOX)}/messages/send`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${AGENTMAIL_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    };
    const req = https.request(opts, (resp) => {
      let data = '';
      resp.on('data', c => data += c);
      resp.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.id) {
            res.json({ success: true });
          } else {
            res.status(500).json({ success: false, error: parsed.error || 'Send failed' });
          }
        } catch {
          res.status(500).json({ success: false, error: 'Parse error' });
        }
        resolve();
      });
    });
    req.on('error', (err) => {
      res.status(500).json({ success: false, error: err.message });
      resolve();
    });
    req.write(body);
    req.end();
  });
}
