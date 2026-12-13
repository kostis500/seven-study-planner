import Head from 'next/head';
import { useEffect } from 'react';
import { defaultViewport, pageConfig } from '../components/page-config';

const landingModules = new Set(['/assets/system.js', '/assets/motion/motion.js', '/assets/layout/layout.js']);

function useBrowserScripts(scripts, enabled) {
  useEffect(() => {
    document.dispatchEvent(new Event('seven:ready'));
    if (!enabled) return;

    for (const src of scripts) {
      if (document.querySelector(`script[data-seven-src="${src}"]`)) continue;
      const script = document.createElement('script');
      script.src = src;
      script.dataset.sevenSrc = src;
      script.async = false;
      if (landingModules.has(src)) script.type = 'module';
      document.head.appendChild(script);
    }
  }, [enabled, scripts]);
}

export default function SevenApp({ Component, pageProps, router }) {
  const page = pageConfig[router.pathname];
  useBrowserScripts(page?.browserScripts ?? [], !pageProps.forbidden);

  return (
    <>
      {page ? (
        <Head>
          <title>{pageProps.title ?? page.title}</title>
          {(pageProps.description ?? page.description) ? (
            <meta name="description" content={pageProps.description ?? page.description} />
          ) : null}
          <meta name="viewport" content={page.viewport ?? defaultViewport} />
        </Head>
      ) : null}
      <Component {...pageProps} />
    </>
  );
}
