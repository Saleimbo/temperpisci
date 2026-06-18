// scripts/gen-icons.js
import sharp from 'sharp'
import fs from 'fs'

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="20" fill="#0f172a"/>
  <circle cx="50" cy="45" r="18" fill="none" stroke="#06b6d4" stroke-width="5"/>
  <line x1="50" y1="10" x2="50" y2="27" stroke="#06b6d4" stroke-width="5" stroke-linecap="round"/>
  <line x1="50" y1="63" x2="50" y2="90" stroke="#06b6d4" stroke-width="5" stroke-linecap="round"/>
  <circle cx="50" cy="55" r="6" fill="#ef4444"/>
</svg>`

fs.mkdirSync('public/icons', { recursive: true })
for (const size of [192, 512]) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(`public/icons/icon-${size}.png`)
  console.log(`Generated public/icons/icon-${size}.png`)
}
