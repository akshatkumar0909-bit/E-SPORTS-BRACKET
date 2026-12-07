// art.js - our own generated pictures (game cards and team logos). No publisher artwork is used.
function hueOf(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
function svgURI(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg).replace(/'/g, '%27'); }

const GAME_GROUPS = [
  { title: 'MOBAs', genre: 'moba', games: [['League of Legends', 215], ['Dota 2', 5], ['Mobile Legends: Bang Bang', 265], ['Arena of Valor', 35]] },
  { title: 'Tactical & Hero Shooters', genre: 'shooter', games: [['Counter-Strike 2', 28], ['Valorant', 350], ['Overwatch 2', 25], ['Rainbow Six Siege', 200]] },
  { title: 'Battle Royale', genre: 'br', games: [['PUBG Mobile', 45], ['BGMI', 20], ['Fortnite', 270], ['Apex Legends', 0]] },
  { title: 'Sports, Racing & Fighting', genre: 'sports', games: [['Rocket League', 210], ['EA Sports FC', 140], ['Street Fighter 6', 320], ['Smash Bros. Ultimate', 175]] }
];
const GLYPH = {
  moba: '<polygon points="300,40 360,75 360,145 300,180 240,145 240,75" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><polygon points="300,70 335,90 335,130 300,150 265,130 265,90" fill="#fff" fill-opacity=".16"/>',
  shooter: '<circle cx="300" cy="110" r="62" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><circle cx="300" cy="110" r="6" fill="#fff"/><path d="M300 30v40M300 150v40M220 110h40M340 110h40" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>',
  br: '<circle cx="300" cy="110" r="78" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-dasharray="8 8"/><circle cx="300" cy="110" r="46" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><circle cx="318" cy="96" r="7" fill="#fff"/>',
  sports: '<circle cx="300" cy="110" r="62" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path d="M300 48l24 36-24 26-24-26zM238 110h124" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>'
};
function gameArt(name, genre, hue) {
  const fs = Math.max(14, Math.min(26, 380 / (name.length * 0.62)));
  return svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},80%,38%)"/><stop offset="1" stop-color="hsl(${(hue + 60) % 360},85%,16%)"/></linearGradient></defs><rect width="400" height="240" fill="url(#g)"/><path d="M0 205L400 125V240H0z" fill="#000" fill-opacity=".28"/>${GLYPH[genre]}<text x="20" y="214" font-family="Arial,sans-serif" font-weight="900" font-size="${fs}" fill="#fff">${name.replace(/&/g, '&amp;')}</text><text x="20" y="34" font-family="monospace" font-size="12" fill="#fff" fill-opacity=".85" letter-spacing="3">${genre.toUpperCase()}</text></svg>`);
}
function teamLogo(name) {
  const h = hueOf(name), ini = String(name).split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase().replace(/[<>&"]/g, '');
  return svgURI(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},85%,55%)"/><stop offset="1" stop-color="hsl(${(h + 50) % 360},80%,28%)"/></linearGradient></defs><path d="M32 3l25 8v19c0 15-10 26-25 31C17 56 7 45 7 30V11z" fill="url(#a)" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><text x="32" y="40" text-anchor="middle" font-family="Arial" font-weight="900" font-size="22" fill="#fff">${ini}</text></svg>`);
}
