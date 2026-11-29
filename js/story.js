(function () {
  'use strict';
  const root = document.getElementById('archive');
  if (!root || !window.fetch) return;
  const site = document.documentElement.getAttribute('data-site');
  const safeText = (value, max) => typeof value === 'string' && value.length > 0 && value.length <= max;
  const validEntry = (entry) => entry && safeText(entry.title, 200) && safeText(entry.label, 100) &&
    typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
    Array.isArray(entry.paragraphs) && entry.paragraphs.length > 0 && entry.paragraphs.length <= 30 &&
    entry.paragraphs.every((text) => safeText(text, 8000));
  fetch('data/entries.json', { method: 'GET', credentials: 'omit', redirect: 'error' })
    .then((response) => {
      if (!response.ok) throw new Error('Archive unavailable');
      return response.json();
    })
    .then((journal) => {
      if (!journal || journal.site !== site || !Array.isArray(journal.entries)) return;
      // The latest launch entry is already in index.html. Future publishing must update both files together.
      const entries = journal.entries.slice(1, 101).filter(validEntry);
      if (entries.length === 0) return;
      const details = document.createElement('details');
      details.className = 'archive';
      const summary = document.createElement('summary');
      summary.textContent = 'Earlier entries (' + entries.length + ')';
      details.appendChild(summary);
      for (const entry of entries) {
        const article = document.createElement('article');
        article.className = 'entry';
        const heading = document.createElement('h3');
        heading.textContent = entry.title;
        article.appendChild(heading);
        const date = document.createElement('p');
        date.className = 'date';
        date.textContent = entry.label;
        article.appendChild(date);
        for (const text of entry.paragraphs) {
          const paragraph = document.createElement('p');
          paragraph.textContent = text;
          article.appendChild(paragraph);
        }
        details.appendChild(article);
      }
      root.appendChild(details);
      root.hidden = false;
    })
    .catch(() => { /* Static latest entry is available when the archive is not. */ });
})();
