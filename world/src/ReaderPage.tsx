import { useEffect, useState } from 'react';
import './ReaderPage.css';

type PublicBook = {
  title: string;
  author: string;
  imageData?: string;
  currentProgress: number;
  totalProgress: number;
  currentRating: number;
  format: 'physical' | 'ebook' | 'audiobook';
  progressMode: 'pages' | 'audio';
};

type PublicRecommendation = {
  title: string;
  author: string;
  imageData?: string;
  length: string;
  bookReview: string;
  rating: number;
};

type PublicTbrBook = {
  title: string;
  author: string;
  imageData?: string;
  length: string;
  reason: string;
};

type PublicProfile = {
  username: string;
  avatarIcon: string;
  avatarImageData: string;
  aboutMeBio: string;
  aboutMeLink: string;
  booksRead?: number | null;
  readingGoal?: number | null;
  favoriteAuthors: string[];
  books: PublicBook[];
  recommendations: PublicRecommendation[];
  tbrBooks: PublicTbrBook[];
};

function safeExternalUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

function displayFormat(format: string): string {
  if (format === 'ebook') return 'E-book';
  if (format === 'audiobook') return 'Audiobook';
  return 'Print';
}

function BookCover({ src, title }: { src?: string; title: string }) {
  return src ? <img className="reader-page-cover" src={src} alt={`Cover of ${title}`} /> : null;
}

export default function ReaderPage({ username }: { username: string }) {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/public-profile/${encodeURIComponent(username)}`, { signal: controller.signal })
      .then(async (response) => {
        if (response.status === 404) {
          setNotFound(true);
          return null;
        }
        if (!response.ok) throw new Error('Unable to load reader profile');
        return response.json() as Promise<PublicProfile>;
      })
      .then((data) => {
        if (data) setProfile(data);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setLoadError(true);
      });
    return () => controller.abort();
  }, [username]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${username} | Virtual Reading World`;
    return () => { document.title = previousTitle; };
  }, [username]);

  if (!profile && !notFound && !loadError) {
    return <main className="reader-page-status" aria-live="polite">Opening reader shelf...</main>;
  }
  if (notFound || loadError || !profile) {
    return (
      <main className="reader-page-status">
        <p className="reader-page-kicker">Virtual Reading World</p>
        <h1>{loadError ? 'Shelf unavailable' : 'Your reader page is waiting.'}</h1>
        <p>{loadError
          ? 'This reader page could not be loaded right now. Please try again shortly.'
          : `There is no reader page for ${username} yet. Join Virtual Reading World and make a shelf of your own.`}</p>
        <a className="reader-page-join" href="/">{loadError ? 'Return to Virtual Reading World' : 'Join Virtual Reading World'}</a>
      </main>
    );
  }

  const currentBooks = profile.books.filter((book) => book.title.trim() || book.author.trim());
  const recommendations = profile.recommendations
    .map((book, index) => ({ ...book, listIndex: index + 1 }))
    .filter((book) => book.title.trim());
  const tbrBooks = (profile.tbrBooks ?? []).filter((book) => book.title.trim());
  const aboutLink = safeExternalUrl(profile.aboutMeLink);
  const avatarSrc = profile.avatarImageData.startsWith('data:image/') ? profile.avatarImageData : '';
  const yearlyGoal = Number(profile.readingGoal);
  const yearlyBooksRead = Number(profile.booksRead ?? 0);
  const yearlyProgress = Number.isFinite(yearlyGoal) && yearlyGoal > 0 && Number.isFinite(yearlyBooksRead) && yearlyBooksRead >= 0
    ? Math.min(100, Math.round((yearlyBooksRead / yearlyGoal) * 100))
    : null;

  return (
    <main className="reader-page">
      <nav className="reader-page-nav" aria-label="Site navigation">
        <a href="/" className="reader-page-wordmark">Virtual Reading World</a>
        <a href="/" className="reader-page-world-link">Visit the world <span aria-hidden="true">↗</span></a>
      </nav>

      <header className="reader-page-profile">
        <div className="reader-page-profile-inner">
          <div className="reader-page-identity">
            <div className="reader-page-avatar">
              {avatarSrc ? <img src={avatarSrc} alt="" /> : <span>{profile.avatarIcon || '📚'}</span>}
            </div>
            <div>
              <p className="reader-page-kicker">Reader's shelf</p>
              <h1>{profile.username}</h1>
              <p className="reader-page-url">virtualreadingworld.com/{encodeURIComponent(profile.username.toLowerCase())}/</p>
            </div>
          </div>
          <div className="reader-page-about">
            <h2>About</h2>
            {profile.aboutMeBio && <p>{profile.aboutMeBio}</p>}
            {aboutLink && <a href={aboutLink} target="_blank" rel="noreferrer">More from {profile.username} <span aria-hidden="true">↗</span></a>}
            {!profile.aboutMeBio && !aboutLink && <p className="reader-page-muted">A reader making room for the next good book.</p>}
            {profile.favoriteAuthors.length > 0 && (
              <p className="reader-page-favorites"><strong>Favorite authors</strong> {profile.favoriteAuthors.join(' · ')}</p>
            )}
          </div>
        </div>
        {profile.booksRead != null && profile.readingGoal != null && (
          <div className="reader-page-yearly">
            <div>{profile.booksRead} of {profile.readingGoal} books this year</div>
            {yearlyProgress !== null && (
              <div className="reader-page-yearly-progress" role="progressbar" aria-label="Yearly reading goal progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={yearlyProgress}>
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle className="reader-page-yearly-track" cx="50" cy="50" r="42" pathLength="100" />
                  <circle className="reader-page-yearly-fill" cx="50" cy="50" r="42" pathLength="100" style={{ strokeDashoffset: `${100 - yearlyProgress}` }} />
                </svg>
                <span className="reader-page-yearly-progress-label">{yearlyProgress}%</span>
              </div>
            )}
          </div>
        )}
      </header>

      <section className="reader-page-section" aria-labelledby="current-reads-title">
        <div className="reader-page-section-heading">
          <p className="reader-page-kicker">On the nightstand</p>
          <h2 id="current-reads-title">Currently reading</h2>
        </div>
        {currentBooks.length ? (
          <div className="reader-page-book-grid">
            {currentBooks.map((book, index) => {
              const progress = book.totalProgress > 0
                ? Math.min(100, Math.max(0, (book.currentProgress / book.totalProgress) * 100))
                : 0;
              const unit = book.progressMode === 'audio' ? 'min' : 'pages';
              return (
                <article className="reader-page-book" key={`${book.title}-${index}`}>
                  <BookCover src={book.imageData} title={book.title || 'Untitled'} />
                  <div className="reader-page-book-info">
                    <span className="reader-page-format">{displayFormat(book.format)}</span>
                    <h3>{book.title || 'Untitled'}</h3>
                    {book.author && <p className="reader-page-author">{book.author}</p>}
                    {book.totalProgress > 0 && (
                      <div className="reader-page-progress">
                        <div className="reader-page-progress-label">
                          <span>{book.currentProgress} / {book.totalProgress} {unit}</span>
                          <span>{Math.round(progress)}%</span>
                        </div>
                        <div className="reader-page-progress-track" role="progressbar" aria-label={`Reading progress for ${book.title}`} aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
                          <span style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                    )}
                    {book.currentRating > 0 && <p className="reader-page-rating">Rated {book.currentRating} / 5</p>}
                  </div>
                </article>
              );
            })}
          </div>
        ) : <p className="reader-page-empty">Nothing on the nightstand just now.</p>}
      </section>

      <section className="reader-page-section reader-page-tbr" aria-labelledby="tbr-title">
        <div className="reader-page-section-heading">
          <p className="reader-page-kicker">Up next</p>
          <h2 id="tbr-title">To Be Read <span>{tbrBooks.length}</span></h2>
        </div>
        {tbrBooks.length ? (
          <div className="reader-page-tbr-grid">
            {tbrBooks.map((book, index) => (
              <article className="reader-page-tbr-book" key={`${book.title}-${index}`}>
                <BookCover src={book.imageData} title={book.title} />
                <div className="reader-page-tbr-info">
                  <h3>{book.title}</h3>
                  {book.author && <p className="reader-page-author">{book.author}</p>}
                  {book.length && <p className="reader-page-tbr-length">{book.length} pages</p>}
                  {book.reason && <p className="reader-page-tbr-reason">{book.reason}</p>}
                </div>
              </article>
            ))}
          </div>
        ) : <p className="reader-page-empty">No books on the TBR shelf yet.</p>}
      </section>

      <section className="reader-page-section reader-page-recommendations" aria-labelledby="recommendations-title">
        <div className="reader-page-section-heading">
          <p className="reader-page-kicker">Passed along with care</p>
          <h2 id="recommendations-title">Book recommendations <span>{recommendations.length}</span></h2>
        </div>
        {recommendations.length ? (
          <div className="reader-page-recommendation-grid">
            {recommendations.map((book, index) => (
              <article className={`reader-page-recommendation${book.imageData ? '' : ' reader-page-recommendation-no-cover'}`} key={`${book.title}-${index}`}>
                <BookCover src={book.imageData} title={book.title || 'Untitled'} />
                <div className="reader-page-recommendation-info">
                  <span className="reader-page-recommendation-index">{book.listIndex}.</span>
                  {book.length && <span className="reader-page-format">{book.length} pages</span>}
                  <h3>{book.title || 'Untitled'}</h3>
                  {book.author && <p className="reader-page-author">{book.author}</p>}
                  {book.rating > 0 && <p className="reader-page-recommendation-rating" aria-label={`Rating ${book.rating} out of 5`}>{'★'.repeat(Math.floor(book.rating))}{book.rating % 1 ? '½' : ''}<span> {book.rating} / 5</span></p>}
                </div>
                {book.bookReview && <p className="reader-page-review">{book.bookReview}</p>}
              </article>
            ))}
          </div>
        ) : <p className="reader-page-empty">No recommendations shared yet.</p>}
      </section>

      <footer className="reader-page-footer"><a href="/">A shelf in Virtual Reading World</a></footer>
    </main>
  );
}