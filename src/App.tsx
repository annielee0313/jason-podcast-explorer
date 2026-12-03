import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import EpisodePage from './pages/Episode';
import TopicPage, { TopicIndex } from './pages/Topic';
import ArticlePage, { ArticleIndex } from './pages/Article';
import Explorer from './pages/Explorer';
import Studio from './pages/Studio';
import { applyHead, headFor } from './lib/seo';
import { initAnalytics, trackPageView } from './lib/analytics';
import { ConsentBar } from './components/ConsentBar';
import { PageTransition } from './components/PageTransition';
import { ChatWidget } from './components/ChatWidget';

/** Routes shared by the browser entry (main.tsx) and the prerenderer (entry-server.tsx). */
export default function App() {
  const { pathname } = useLocation();
  // Prerendered pages already ship the right <head>; this keeps it in step on client-side navigation.
  useEffect(() => {
    const head = headFor(pathname);
    applyHead(head);
    initAnalytics(); // no-op after the first call, in dev and on localhost
    trackPageView(pathname, head.title);
  }, [pathname]);

  return (
    <>
    <ConsentBar />
    <ChatWidget />
    <PageTransition>{(shown) => (
    <Routes location={shown}>
      <Route path="/" element={<Landing />} />
      <Route path="/episode/:ep" element={<EpisodePage />} />
      <Route path="/topics" element={<TopicIndex />} />
      <Route path="/topics/:id" element={<TopicPage />} />
      <Route path="/articles" element={<ArticleIndex />} />
      <Route path="/articles/:slug" element={<ArticlePage />} />
      {/* Internal tools are hidden on the public site for now: dev server only (npm run dev). */}
      {import.meta.env.DEV && <Route path="/explorer" element={<Explorer />} />}
      {import.meta.env.DEV && <Route path="/studio" element={<Studio />} />}
      <Route path="*" element={<Landing />} />
    </Routes>
    )}</PageTransition>
    </>
  );
}
