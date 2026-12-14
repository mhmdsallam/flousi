import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// In-memory queue for incoming notifications/SMS from Android devices
interface WebhookMessage {
  id: string;
  sender?: string;
  text: string;
  app?: string;
  timestamp: string;
}

const webhookQueue: WebhookMessage[] = [];

function webhookPlugin(): Plugin {
  return {
    name: 'flousi-webhook-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Handle CORS
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
          res.statusCode = 200;
          res.end();
          return;
        }

        // Endpoint: POST /api/webhook/notification (from MacroDroid / Tasker / Android APK)
        if (req.url === '/api/webhook/notification' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              let parsed: any = {};
              const trimmed = body.trim();
              if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
                try {
                  parsed = JSON.parse(trimmed);
                } catch {
                  parsed = { text: trimmed };
                }
              } else {
                parsed = { text: trimmed };
              }

              const text = parsed.text || parsed.message || parsed.content || trimmed;
              if (!text) {
                res.statusCode = 400;
                res.end(JSON.stringify({ success: false, error: 'Empty text' }));
                return;
              }

              const msg: WebhookMessage = {
                id: 'msg_' + Date.now() + '_' + Math.random().toString().slice(2, 6),
                sender: parsed.sender || parsed.title || 'Notification',
                text: text,
                app: parsed.app || parsed.package || '',
                timestamp: new Date().toISOString(),
              };

              webhookQueue.push(msg);
              console.log(`\n📥 [Flousi Webhook] Received SMS/Notification:`, msg.text);

              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true, message: 'Received successfully', id: msg.id }));
            } catch (err: any) {
              res.statusCode = 200;
              res.end(JSON.stringify({ success: false, error: String(err) }));
            }
          });
          return;
        }

        // Endpoint: GET /api/webhook/poll (frontend checks for new messages)
        if (req.url === '/api/webhook/poll' && req.method === 'GET') {
          const items = [...webhookQueue];
          webhookQueue.length = 0; // drain queue
          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 200;
          res.end(JSON.stringify({ success: true, messages: items }));
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    webhookPlugin(),
  ],
  server: {
    host: true,
    port: 3000,
    allowedHosts: true,
  },
});
