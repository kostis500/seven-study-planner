import { Head, Html, Main, NextScript } from 'next/document';
import DocumentHead, { bodyClasses, tonalPages } from '../components/document-head';

export default function Document({ __NEXT_DATA__ }) {
  const page = __NEXT_DATA__.page;

  return (
    <Html
      lang="en"
      data-type="software"
      data-radius="soft"
      data-ground="sage"
      data-buttons={tonalPages.has(page) ? 'tonal' : undefined}
      data-motion={page === '/' ? '' : undefined}
    >
      <Head>
        <DocumentHead page={page} />
      </Head>
      <body className={bodyClasses[page]}>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
