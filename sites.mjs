const list = document.getElementById('site-list');

function safeHttpUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
  } catch {
    return null;
  }
  return null;
}

function buildCard(repo) {
  const siteUrl = safeHttpUrl(repo.homepage)
    ?? `https://sethlnx.github.io/${encodeURIComponent(repo.name)}/`;
  const sourceUrl = safeHttpUrl(repo.html_url)
    ?? `https://github.com/sethlnx/${encodeURIComponent(repo.name)}`;

  const card = document.createElement('li');
  card.className = 'site-card';
  card.dataset.repo = repo.name;

  const heading = document.createElement('h2');
  const titleLink = document.createElement('a');
  titleLink.href = siteUrl;
  titleLink.textContent = repo.name;
  heading.append(titleLink);

  const urlLabel = document.createElement('p');
  urlLabel.className = 'site-url';
  const parsed = new URL(siteUrl);
  urlLabel.textContent = `${parsed.host}${parsed.pathname}`;

  const desc = document.createElement('p');
  desc.className = 'site-description';
  desc.textContent = repo.description?.trim() || 'Published on GitHub Pages.';

  const links = document.createElement('div');
  links.className = 'site-links';

  const openLink = document.createElement('a');
  openLink.href = siteUrl;
  openLink.textContent = 'Open site';

  const srcLink = document.createElement('a');
  srcLink.className = 'source-link';
  srcLink.href = sourceUrl;
  srcLink.textContent = 'Source';

  links.append(openLink, srcLink);
  card.append(heading, urlLabel, desc, links);
  return card;
}

if (list) {
  const known = new Set(
    [...list.querySelectorAll('[data-repo]')].map(el => el.dataset.repo.toLowerCase()),
  );
  try {
    const response = await fetch('https://api.github.com/users/sethlnx/repos?per_page=100&sort=pushed', {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) {
      const repos = await response.json();
      if (Array.isArray(repos)) {
        for (const repo of repos) {
          if (!repo?.name || repo.archived || !repo.has_pages) continue;
          const lower = repo.name.toLowerCase();
          if (lower === 'sethlnx.github.io' || known.has(lower)) continue;
          known.add(lower);
          list.append(buildCard(repo));
        }
      }
    }
  } catch {
    // Keep the static directory silently if offline or rate-limited.
  }
}
