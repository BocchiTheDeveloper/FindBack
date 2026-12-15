// Fade in when page loads (including browser Back/Forward cache)
window.addEventListener('pageshow', () => {
  document.body.classList.remove('page-leaving');
  requestAnimationFrame(() => {
    document.body.classList.add('page-ready');
  });
});

// Intercept internal .html links for a seamless exit animation
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href]');
  if (!link) return;

  const href = link.getAttribute('href');
  // Ignore hash links (#), external links, or new-tab links
  if (!href || href.startsWith('#') || href.startsWith('http') || link.target === '_blank') {
    return;
  }

  e.preventDefault();
  document.body.classList.remove('page-ready');
  document.body.classList.add('page-leaving');

  setTimeout(() => {
    window.location.href = href;
  }, 190); // Matches the 0.22s CSS transition
});