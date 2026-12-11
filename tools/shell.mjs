// Head, top bar and footer shared by the generated pages (newsletter, lifting). personal/index.html carries the same markup by hand.
export const V = '20261211';
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const THEME = `<script>try { var t = localStorage.getItem('theme'); } catch (e) {} document.documentElement.dataset.theme = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');</script>`;
export const TOOLS = `<div class="tools">
        <button class="icon-btn" type="button" data-jump-open aria-label="Menu and search" title="Menu and search (press /)"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="5.6"/><path d="m13.4 13.4 4 4"/></svg><span class="menu-word">Menu</span></button>
        <button class="icon-btn" type="button" id="theme" aria-label="Switch between light and dark" title="Light or dark"><svg class="i-moon" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z"/></svg><svg class="i-sun" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.6"/><path d="M10 1.8v2.1M10 16.1v2.1M1.8 10h2.1M16.1 10h2.1M4.2 4.2l1.5 1.5M14.3 14.3l1.5 1.5M4.2 15.8l1.5-1.5M14.3 5.7l1.5-1.5"/></svg></button>
      </div>`;

// home: path to the main page. assets: path to personal/. base: path to the folder holding newsletter/. lifting: path to the lifting page.
export const page = ({ title, description, url, home, assets, base, lifting, current, feeds = '', scripts = '', body, foot }) => `<!doctype html>
<html lang="en" data-base="${base}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="${assets}favicon.svg" type="image/svg+xml">${feeds}
  ${THEME}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="${assets}assets/site.css?v=${V}">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>

  <header class="topbar">
    <div class="wrap bar">
      <a class="brand" href="${home}">Cservid Zsombor</a>
      <nav class="nav" aria-label="Site">
        <a href="${home}#benchmark">GameFeel Bench</a>
        <a href="${home}#experience">Experience</a>
        <a href="${home}#projects">Projects</a>
        <a href="${base}newsletter/"${current === 'newsletter' ? ' aria-current="page"' : ''}>Newsletter</a>
        <a href="${lifting}"${current === 'lifting' ? ' aria-current="page"' : ''}>Lifting</a>
        <a href="${home}#contact">Contact</a>
      </nav>
      ${TOOLS}
    </div>
  </header>

  <main id="main" class="wrap">
${body}
  </main>

  <footer class="wrap foot">
    <p>© 2026 Cservid Zsombor</p>
    <p>${foot}</p>
  </footer>

  <script src="${assets}assets/site.js?v=${V}" defer></script>${scripts}
</body>
</html>
`;
