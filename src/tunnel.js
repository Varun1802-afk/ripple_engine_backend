const localtunnel = require('localtunnel');

let tunnelInstance = null;

// Unique fixed subdomain so the URL remains persistent
const SUBDOMAIN = 'ripple-engine-storage-v1';

async function startTunnel() {
  try {
    tunnelInstance = await localtunnel({ port: 5000, subdomain: SUBDOMAIN });
    console.log('\n==================================================');
    console.log(`Localtunnel Public URL: ${tunnelInstance.url}`);
    console.log('==================================================\n');

    tunnelInstance.on('close', () => {
      console.log('[Tunnel] Localtunnel closed. Reconnecting in 3 seconds...');
      setTimeout(startTunnel, 3000);
    });

    tunnelInstance.on('error', (err) => {
      console.error('[Tunnel Error]:', err.message);
    });
  } catch (err) {
    console.error('[Tunnel Launch Error]:', err.message);
    console.log('[Tunnel] Retrying in 5 seconds...');
    setTimeout(startTunnel, 5000);
  }
}

// Start tunnel
startTunnel();

// Keep process alive indefinitely
setInterval(() => {}, 60000);
