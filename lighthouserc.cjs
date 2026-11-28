// Lighthouse CI : audite les pages principales et échoue si un score passe sous 95.
const pages = ['index.html', 'about.html', 'skills.html', 'projects.html', 'contact.html', 'projects/homelab.html', 'projects/lmu-dash.html'];

module.exports = {
  ci: {
    collect: {
      staticDistDir: '.',
      url: pages.map((p) => `http://localhost/${p}`),
      numberOfRuns: 3,
      settings: { chromeFlags: '--no-sandbox' },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.95, aggregationMethod: 'median-run' }],
        'categories:accessibility': ['error', { minScore: 0.95, aggregationMethod: 'median-run' }],
        'categories:best-practices': ['error', { minScore: 0.95, aggregationMethod: 'median-run' }],
        'categories:seo': ['error', { minScore: 0.95, aggregationMethod: 'median-run' }],
      },
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci/reports' },
  },
};
