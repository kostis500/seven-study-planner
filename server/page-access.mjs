export function protectedPage(page) {
  return async ({ req, res }) => {
    res.setHeader('Cache-Control', 'private, no-store');
    const { userOf, dashboards, isLocalRequest } = await import('./server.mjs');
    if (!isLocalRequest(req)) {
      res.statusCode = 403;
      return { props: { forbidden: true } };
    }

    const user = userOf(req);
    if (!user) return { redirect: { destination: '/login.html', statusCode: 302 } };
    if (page === 'admin') {
      if (!user.admin) res.statusCode = 403;
      return { props: { forbidden: !user.admin } };
    }

    const saved = dashboards.get(user.id);
    const destination = Number.isInteger(saved.state.profile?.step) ? 'setup' : 'dashboard';
    if (destination !== page) return { redirect: { destination: `/${destination}.html`, statusCode: 302 } };

    return {
      props: {
        admin: Boolean(user.admin),
        data: { account: user.id, email: user.email, demo: Boolean(user.demo), ...saved },
      },
    };
  };
}
