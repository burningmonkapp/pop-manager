// The recovered 0.4.1 build: its page goes to /041/, its assets to /assets (they load from there by absolute path).
import { cpSync, mkdirSync } from 'node:fs';
mkdirSync('dist/041', { recursive: true });
cpSync('legacy/0.4.1/index.html', 'dist/041/index.html');
cpSync('legacy/0.4.1/assets', 'dist/assets', { recursive: true, force: false, errorOnExist: false });
