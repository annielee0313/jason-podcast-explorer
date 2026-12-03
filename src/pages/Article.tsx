import { Link, useParams } from 'react-router-dom';
import { Footer, Header } from '../components/Header';
import { ArrowUpRightIcon } from '../components/ui';
import { articleBySlug, articles, episodeByNumber, formatClock, themeById, type Article, type ArticleQuote } from '../lib/data';

/**
 * 文章 (/articles/): one article per episode or topic, written for people who search and for
 * AI answer engines. Structure for both: a question as the title, the answer up front
 * (重點), question headings, verbatim quotes with timestamps, an FAQ, and sources.
 */

const Draft = () => <span className="chip soft article-draft">草稿 · 未上線</span>;

export function ArticleIndex() {
  return (
    <>
      <Header />
      <section className="section">
        <div className="wrap topic-head">
          <p className="kicker kicker-light">ARTICLES</p>
          <h1 className="ep-title">文章：從節目整理的重點</h1>
          <p className="topic-intro">每篇文章從一集或一個主題出發，整理來賓的做法與觀點，引言都附上節目時間，點進去就能聽原段落。</p>
        </div>
        <div className="wrap">
          <ul className="article-index">
            {articles.map((a) => (
              <li key={a.slug}>
                <Link to={`/articles/${a.slug}/`} className="article-card" data-track="article_click" data-slug={a.slug}>
                  <span className="meta mono">{a.date} · {a.eps.map((n) => `EP.${n}`).join('、')}{a.status === 'draft' && ' · 草稿'}</span>
                  <span className="article-card-title">{a.title}</span>
                  <span className="muted">{a.dek}</span>
                  <span className="dot-icon"><ArrowUpRightIcon /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Footer />
    </>
  );
}

function Quote({ q }: { q: ArticleQuote }) {
  return (
    <figure className="article-quote">
      <blockquote>{q.text}</blockquote>
      <figcaption>
        <strong>{q.who}</strong>{q.org && <span className="muted">{q.org}</span>}<Link to={`/episode/${q.ep}/`} data-track="article_quote_click" data-ep={q.ep}>EP.{q.ep} 約 {formatClock(q.t)}</Link>
      </figcaption>
    </figure>
  );
}

function ArticleBody({ a }: { a: Article }) {
  const main = episodeByNumber(a.eps[0]);
  return (
    <>
      <section className="section" style={{ paddingBottom: 32 }}>
        <div className="wrap article-head">
          <nav aria-label="麵包屑" className="crumbs"><Link to="/">首頁</Link> / <Link to="/articles/">文章</Link></nav>
          {a.status === 'draft' && <Draft />}
          <h1 className="ep-title">{a.title}</h1>
          <p className="article-dek">{a.dek}</p>
          <p className="meta mono article-byline">
            {a.author} · {a.date}
            {a.themes.map((t) => <Link key={t} to={`/topics/${t}/`} className="chip" style={{ background: themeById[t].bg, color: themeById[t].fg }}>{themeById[t].name}</Link>)}
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap article-grid">
          <article className="article">
            <div className="article-points">
              <h2>重點</h2>
              <ul>{a.keyPoints.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>

            {a.sections.map((s) => (
              <section key={s.h} className="article-section">
                <h2>{s.h}</h2>
                {s.body.map((p) => <p key={p}>{p}</p>)}
                {s.quote && <Quote q={s.quote} />}
                {s.quotes && <div className="article-quotes">{s.quotes.map((q) => <Quote key={`${q.ep}-${q.t}`} q={q} />)}</div>}
              </section>
            ))}

            {a.table && (
              <section className="article-section">
                <h2>{a.table.caption}</h2>
                <div className="article-table-wrap">
                  <table className="article-table">
                    <thead><tr>{a.table.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
                    <tbody>{a.table.rows.map((r) => (
                      <tr key={r[0]}>{r.map((c, i) => {
                        const ep = i === r.length - 1 ? Number(c.replace('EP.', '')) : NaN;
                        return i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{ep ? <Link to={`/episode/${ep}/`}>{c}</Link> : c}</td>;
                      })}</tr>
                    ))}</tbody>
                  </table>
                </div>
              </section>
            )}

            <section className="article-section">
              <h2>常見問題</h2>
              <dl className="article-faq">
                {a.faq.map((f) => (<div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>))}
              </dl>
            </section>

            <p className="article-note">
              本文為編輯根據節目內容整理的摘要，不是逐字稿。引言取自節目逐字稿（機器轉寫，標點為編輯所加），時間為音檔時間。
              {a.sources.length > 0 && <> 其他資料來源：{a.sources.map((s, i) => <span key={s.url}>{i > 0 && '、'}<a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></span>)}。</>}
            </p>
          </article>

          <aside className="article-aside">
            {a.kind === 'roundup' && (
              <div className="article-guest">
                <span className="kicker kicker-light">本文提到的集數</span>
                <ul className="article-eplist">
                  {a.eps.map(episodeByNumber).map((e) => e && (
                    <li key={e.ep}><Link to={`/episode/${e.ep}/`} data-track="article_episode_click" data-ep={e.ep}><span className="mono">EP.{e.ep}</span>{e.guest}</Link></li>
                  ))}
                </ul>
              </div>
            )}
            {a.kind !== 'roundup' && main && (
              <Link to={`/episode/${main.ep}/`} className="article-listen" data-track="article_episode_click" data-ep={main.ep}>
                <span className="kicker kicker-light">完整收聽</span>
                <strong>EP.{main.ep} {main.title}</strong>
                <span className="muted">{main.guest}{main.org ? ` · ${main.org}` : ''}</span>
                <span className="dot-icon"><ArrowUpRightIcon /></span>
              </Link>
            )}
            {a.guestBox && (
              <div className="article-guest">
                <span className="kicker kicker-light">來賓</span>
                <strong>{a.guestBox.name}</strong>
                <span className="muted">{a.guestBox.role}</span>
                <ul>{a.guestBox.lines.map((l) => <li key={l}>{l}</li>)}</ul>
              </div>
            )}
            {a.related.map((r) => {
              const e = episodeByNumber(r.ep);
              return e && (
                <Link key={r.ep} to={`/episode/${e.ep}/`} className="article-listen soft" data-track="article_related_click" data-ep={e.ep}>
                  <span className="kicker kicker-light">延伸收聽</span>
                  <strong>EP.{e.ep} {e.title}</strong>
                  <span className="muted">{r.why}</span>
                  <span className="dot-icon"><ArrowUpRightIcon /></span>
                </Link>
              );
            })}
            {a.updates.length > 0 && (
              <div className="article-guest">
                <span className="kicker kicker-light">來賓近況</span>
                <ul className="article-updates">
                  {a.updates.map((u) => (
                    <li key={u.url}><strong>{u.who}</strong>{u.text}<a href={u.url} target="_blank" rel="noreferrer">{u.source}</a></li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();
  const a = articleBySlug(slug ?? '');
  if (!a) return <ArticleIndex />;
  return (<><Header /><ArticleBody a={a} /><Footer /></>);
}
