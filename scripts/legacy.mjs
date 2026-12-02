// Copy the recovered 0.4.1 build into the site root after the Vite build.
import { cpSync } from 'node:fs';
cpSync('legacy/0.4.1/index.html', 'dist/index.html');
cpSync('legacy/0.4.1/assets', 'dist/assets', { recursive: true });
cpSync('public/death-cult.png', 'dist/death-cult.png');
