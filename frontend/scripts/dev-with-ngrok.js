#!/usr/bin/env node
import spawn from 'cross-spawn';
import { exec } from 'child_process';
import ngrok from 'ngrok';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const execAsync = promisify(exec);

async function startDevWithNgrok() {
  const port = 5173; // Vite's default port

  try {
    // Set up ngrok authtoken if provided
    const authtoken = process.env.NGROK_AUTHTOKEN;
    if (authtoken) {
      await ngrok.authtoken(authtoken);
    }

    console.log('🚀 Starting Vite dev server...');
    
    // Start Vite dev server
    const vite = spawn('npm', ['run', 'dev:local'], {
      stdio: 'inherit',
      shell: true,
      cwd: path.join(__dirname, '..')
    });

    // Give Vite a moment to start before connecting ngrok
    await new Promise(resolve => setTimeout(resolve, 3000));

    console.log('\n🌐 Connecting ngrok tunnel...');
    
    // Start ngrok tunnel using the package API
    const url = await ngrok.connect({
      proto: 'http',
      addr: port
    });
    console.log('\n╔════════════════════════════════════════╗');
    console.log('║        🎉 DEMO URL READY 🎉          ║');
    console.log('╚════════════════════════════════════════╝');
    console.log(`\n📱 Share this URL: ${url}`);
    console.log(`\n📍 Local access: http://localhost:${port}\n`);

    // Handle process termination
    process.on('SIGINT', async () => {
      console.log('\n\n🛑 Shutting down...');
      vite.kill();
      await ngrok.disconnect();
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('ENOENT') || error.message.includes('not found')) {
      console.error('\n⚠️  ngrok not found in PATH');
      console.error('\nTo fix this, either:');
      console.error('1. Add ngrok to your PATH environment variable');
      console.error('2. Set NGROK_PATH environment variable: set NGROK_PATH=C:\\path\\to\\ngrok.exe');
    }
    process.exit(1);
  }
}

startDevWithNgrok();
