import { Link, useParams } from 'react-router-dom';
import { Footer, Header } from '../components/Header';
import { PlayIcon, ThemeChip } from '../components/ui';
import { TranscriptPanel } from '../components/TranscriptPanel';
import { YouTubeEmbed } from '../components/YouTubeEmbed';
import { about, articlesForEpisode, episodeByNumber, formatDuration, relatedEpisodes, themeById, transcriptEps } from '../lib/data';

const SHOW_TRANSCRIPT = false;

export default function EpisodePage() {
  const { ep: epParam } = useParams();
  const ep = episodeByNumber(Number(epParam));


  if (!ep) {
    return (
      <>
        <Header />
        <section className="section"><div className="wrap">
          <h1 style={{ fontSize: 32 }}>找不到這一集</h1>
          <p className="muted">EP.{epParam} 還沒匯入資料。<Link to="/">回首頁</Link></p>
        </div></section>
      </>
    );
  }

  const related = relatedEpisodes(ep);
  const epArticles = articlesForEpisode(ep.ep);
  // Transcripts (and the audio player that lives with them) are hidden for now (2026-10-21);
  // flip SHOW_TRANSCRIPT to bring them back. The cleaned files stay in data/transcripts-web.
  const hasTranscript = SHOW_TRANSCRIPT && transcriptEps.includes(ep.ep);

  return (
    <>
      <Header />
      <section className="hero" style={{ paddingTop: 40, paddingBottom: 40 }}>
        <div className="wrap ep-hero">
          <p className="kicker" style={{ margin: 0, fontSize: 13, color: 'var(--teal-strong)' }}>EP.{ep.ep} · {ep.date} · {formatDuration(ep.durationSec)}</p>
          <h1 className="ep-title">{ep.title}</h1>
          <div className="chips" style={{ gap: 8 }}>{ep.themes.map((t) => <Link key={t} to={`/topics/${t}/`} className="chip-link" data-track="topic_click" data-topic={t}><ThemeChip id={t} /></Link>)}</div>
          {/* Who this conversation is with: 來賓 + name on one line, company below. */}
          <div className="ep-guest">
            <span className="ep-guest-line"><span className="ep-guest-label">來賓</span>{ep.guest}</span>
            {ep.org && <span className="ep-guest-org">{ep.org}</span>}
          </div>
          <div className="chips" style={{ gap: 10, marginTop: 8 }}>
              {/* Each button opens this episode on that platform; the show page only when we have no episode link. */}
              <a className="btn btn-light" href={ep.appleUrl ?? about.show.apple} target="_blank" rel="noreferrer"><PlayIcon />Apple Podcasts</a>
              {about.show.spotify && <a className="btn btn-light" href={about.show.spotify} target="_blank" rel="noreferrer"><PlayIcon />Spotify</a>}
              <a className="btn btn-light" href={ep.youtubeId ? `https://www.youtube.com/watch?v=${ep.youtubeId}` : about.show.youtube} target="_blank" rel="noreferrer"><PlayIcon />YouTube</a>
              <a className="btn btn-light" href={ep.soundonUrl ?? about.show.soundon} target="_blank" rel="noreferrer"><PlayIcon />SoundOn</a>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16, paddingBottom: 80 }}>
        <div className="wrap row" style={{ gap: 32, alignItems: 'flex-start' }}>
          <div className="grow" style={{ flex: '999 1 640px', display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Only what this episode actually has: no empty placeholders for missing data. */}
            {ep.youtubeId && <YouTubeEmbed id={ep.youtubeId} title={ep.title} ep={ep.ep} />}
            {epArticles.map((a) => (
              <Link key={a.slug} to={`/articles/${a.slug}/`} className="article-listen soft" data-track="episode_article_click" data-slug={a.slug}>
                <span className="kicker kicker-light">文章</span>
                <strong>{a.title}</strong>
                <span className="muted">{a.dek}</span>
              </Link>
            ))}
            {ep.takeaways.length > 0 && (
              <div className="card">
                <h2 style={{ fontSize: 20, marginBottom: 20 }}>這集在聊</h2>
                <ol className="ep-points">
                  {ep.takeaways.map((t) => <li key={t}>{t}</li>)}
                </ol>
                <p className="muted" style={{ margin: '16px 0 0', fontSize: 13 }}>重點取自節目說明。</p>
              </div>
            )}

            {hasTranscript && (
              <div className="card" id="transcript">
                <h2 style={{ fontSize: 20, marginBottom: 16 }}>逐字稿</h2>
                <TranscriptPanel ep={ep.ep} durationSec={ep.durationSec} />
              </div>
            )}
          </div>

          <aside aria-label="也可以聽" className="side" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ fontSize: 18 }}>聽完這集，接著聽</h2>
            {related.map(({ e, shared }) => (
              <Link key={e.ep} to={`/episode/${e.ep}/`} className="ep-card related-card" data-track="related_click" data-ep={e.ep}>
                <span className="related-why">
                  同樣聊{' '}
                  {shared.map((t, i) => (
                    <span key={t}>{i > 0 && ' · '}<span style={{ color: themeById[t].fg }}>{themeById[t].name}</span></span>
                  ))}
                </span>
                <span className="title">{e.title}</span>
                <span className="meta">EP.{e.ep} · {e.guest}</span>
              </Link>
            ))}
          </aside>
        </div>
      </section>
      <Footer />
    </>
  );
}
