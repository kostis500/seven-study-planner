const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async rewrites() {
    return [
      { source: '/index.html', destination: '/' },
      ...[
        'accessibility',
        'admin',
        'cookies',
        'dashboard',
        'help',
        'login',
        'privacy',
        'setup',
        'signup',
        'terms',
      ].map((page) => ({ source: `/${page}.html`, destination: `/${page}` })),
      { source: '/dot-curricula.js', destination: '/api/curricula' },
    ];
  },
};

export default nextConfig;
