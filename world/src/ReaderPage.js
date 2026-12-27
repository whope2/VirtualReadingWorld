import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import './ReaderPage.css';
function safeExternalUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
    }
    catch {
        return null;
    }
}
function displayFormat(format) {
    if (format === 'ebook')
        return 'E-book';
    if (format === 'audiobook')
        return 'Audiobook';
    return 'Print';
}
function BookCover({ src, title }) {
    return src ? _jsx("img", { className: "reader-page-cover", src: src, alt: `Cover of ${title}` }) : null;
}
export default function ReaderPage({ username }) {
    const [profile, setProfile] = useState(null);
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
            if (!response.ok)
                throw new Error('Unable to load reader profile');
            return response.json();
        })
            .then((data) => {
            if (data)
                setProfile(data);
        })
            .catch((error) => {
            if (error instanceof DOMException && error.name === 'AbortError')
                return;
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
        return _jsx("main", { className: "reader-page-status", "aria-live": "polite", children: "Opening reader shelf..." });
    }
    if (notFound || loadError || !profile) {
        return (_jsxs("main", { className: "reader-page-status", children: [_jsx("p", { className: "reader-page-kicker", children: "Virtual Reading World" }), _jsx("h1", { children: loadError ? 'Shelf unavailable' : 'Your reader page is waiting.' }), _jsx("p", { children: loadError
                        ? 'This reader page could not be loaded right now. Please try again shortly.'
                        : `There is no reader page for ${username} yet. Join Virtual Reading World and make a shelf of your own.` }), _jsx("a", { className: "reader-page-join", href: "/", children: loadError ? 'Return to Virtual Reading World' : 'Join Virtual Reading World' })] }));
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
    return (_jsxs("main", { className: "reader-page", children: [_jsxs("nav", { className: "reader-page-nav", "aria-label": "Site navigation", children: [_jsx("a", { href: "/", className: "reader-page-wordmark", children: "Virtual Reading World" }), _jsxs("a", { href: "/", className: "reader-page-world-link", children: ["Visit the world ", _jsx("span", { "aria-hidden": "true", children: "\u2197" })] })] }), _jsxs("header", { className: "reader-page-profile", children: [_jsxs("div", { className: "reader-page-profile-inner", children: [_jsxs("div", { className: "reader-page-identity", children: [_jsx("div", { className: "reader-page-avatar", children: avatarSrc ? _jsx("img", { src: avatarSrc, alt: "" }) : _jsx("span", { children: profile.avatarIcon || '📚' }) }), _jsxs("div", { children: [_jsx("p", { className: "reader-page-kicker", children: "Reader's shelf" }), _jsx("h1", { children: profile.username }), _jsxs("p", { className: "reader-page-url", children: ["virtualreadingworld.com/", encodeURIComponent(profile.username.toLowerCase()), "/"] })] })] }), _jsxs("div", { className: "reader-page-about", children: [_jsx("h2", { children: "About" }), profile.aboutMeBio && _jsx("p", { children: profile.aboutMeBio }), aboutLink && _jsxs("a", { href: aboutLink, target: "_blank", rel: "noreferrer", children: ["More from ", profile.username, " ", _jsx("span", { "aria-hidden": "true", children: "\u2197" })] }), !profile.aboutMeBio && !aboutLink && _jsx("p", { className: "reader-page-muted", children: "A reader making room for the next good book." }), profile.favoriteAuthors.length > 0 && (_jsxs("p", { className: "reader-page-favorites", children: [_jsx("strong", { children: "Favorite authors" }), " ", profile.favoriteAuthors.join(' · ')] }))] })] }), profile.booksRead != null && profile.readingGoal != null && (_jsxs("div", { className: "reader-page-yearly", children: [_jsxs("div", { children: [profile.booksRead, " of ", profile.readingGoal, " books this year"] }), yearlyProgress !== null && (_jsxs("div", { className: "reader-page-yearly-progress", role: "progressbar", "aria-label": "Yearly reading goal progress", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": yearlyProgress, children: [_jsxs("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", children: [_jsx("circle", { className: "reader-page-yearly-track", cx: "50", cy: "50", r: "42", pathLength: "100" }), _jsx("circle", { className: "reader-page-yearly-fill", cx: "50", cy: "50", r: "42", pathLength: "100", style: { strokeDashoffset: `${100 - yearlyProgress}` } })] }), _jsxs("span", { className: "reader-page-yearly-progress-label", children: [yearlyProgress, "%"] })] }))] }))] }), _jsxs("section", { className: "reader-page-section", "aria-labelledby": "current-reads-title", children: [_jsxs("div", { className: "reader-page-section-heading", children: [_jsx("p", { className: "reader-page-kicker", children: "On the nightstand" }), _jsx("h2", { id: "current-reads-title", children: "Currently reading" })] }), currentBooks.length ? (_jsx("div", { className: "reader-page-book-grid", children: currentBooks.map((book, index) => {
                            const progress = book.totalProgress > 0
                                ? Math.min(100, Math.max(0, (book.currentProgress / book.totalProgress) * 100))
                                : 0;
                            const unit = book.progressMode === 'audio' ? 'min' : 'pages';
                            return (_jsxs("article", { className: "reader-page-book", children: [_jsx(BookCover, { src: book.imageData, title: book.title || 'Untitled' }), _jsxs("div", { className: "reader-page-book-info", children: [_jsx("span", { className: "reader-page-format", children: displayFormat(book.format) }), _jsx("h3", { children: book.title || 'Untitled' }), book.author && _jsx("p", { className: "reader-page-author", children: book.author }), book.totalProgress > 0 && (_jsxs("div", { className: "reader-page-progress", children: [_jsxs("div", { className: "reader-page-progress-label", children: [_jsxs("span", { children: [book.currentProgress, " / ", book.totalProgress, " ", unit] }), _jsxs("span", { children: [Math.round(progress), "%"] })] }), _jsx("div", { className: "reader-page-progress-track", role: "progressbar", "aria-label": `Reading progress for ${book.title}`, "aria-valuenow": Math.round(progress), "aria-valuemin": 0, "aria-valuemax": 100, children: _jsx("span", { style: { width: `${progress}%` } }) })] })), book.currentRating > 0 && _jsxs("p", { className: "reader-page-rating", children: ["Rated ", book.currentRating, " / 5"] })] })] }, `${book.title}-${index}`));
                        }) })) : _jsx("p", { className: "reader-page-empty", children: "Nothing on the nightstand just now." })] }), _jsxs("section", { className: "reader-page-section reader-page-tbr", "aria-labelledby": "tbr-title", children: [_jsxs("div", { className: "reader-page-section-heading", children: [_jsx("p", { className: "reader-page-kicker", children: "Up next" }), _jsxs("h2", { id: "tbr-title", children: ["To Be Read ", _jsx("span", { children: tbrBooks.length })] })] }), tbrBooks.length ? (_jsx("div", { className: "reader-page-tbr-grid", children: tbrBooks.map((book, index) => (_jsxs("article", { className: "reader-page-tbr-book", children: [_jsx(BookCover, { src: book.imageData, title: book.title }), _jsxs("div", { className: "reader-page-tbr-info", children: [_jsx("h3", { children: book.title }), book.author && _jsx("p", { className: "reader-page-author", children: book.author }), book.length && _jsxs("p", { className: "reader-page-tbr-length", children: [book.length, " pages"] }), book.reason && _jsx("p", { className: "reader-page-tbr-reason", children: book.reason })] })] }, `${book.title}-${index}`))) })) : _jsx("p", { className: "reader-page-empty", children: "No books on the TBR shelf yet." })] }), _jsxs("section", { className: "reader-page-section reader-page-recommendations", "aria-labelledby": "recommendations-title", children: [_jsxs("div", { className: "reader-page-section-heading", children: [_jsx("p", { className: "reader-page-kicker", children: "Passed along with care" }), _jsxs("h2", { id: "recommendations-title", children: ["Book recommendations ", _jsx("span", { children: recommendations.length })] })] }), recommendations.length ? (_jsx("div", { className: "reader-page-recommendation-grid", children: recommendations.map((book, index) => (_jsxs("article", { className: `reader-page-recommendation${book.imageData ? '' : ' reader-page-recommendation-no-cover'}`, children: [_jsx(BookCover, { src: book.imageData, title: book.title || 'Untitled' }), _jsxs("div", { className: "reader-page-recommendation-info", children: [_jsxs("span", { className: "reader-page-recommendation-index", children: [book.listIndex, "."] }), book.length && _jsxs("span", { className: "reader-page-format", children: [book.length, " pages"] }), _jsx("h3", { children: book.title || 'Untitled' }), book.author && _jsx("p", { className: "reader-page-author", children: book.author }), book.rating > 0 && _jsxs("p", { className: "reader-page-recommendation-rating", "aria-label": `Rating ${book.rating} out of 5`, children: ['★'.repeat(Math.floor(book.rating)), book.rating % 1 ? '½' : '', _jsxs("span", { children: [" ", book.rating, " / 5"] })] })] }), book.bookReview && _jsx("p", { className: "reader-page-review", children: book.bookReview })] }, `${book.title}-${index}`))) })) : _jsx("p", { className: "reader-page-empty", children: "No recommendations shared yet." })] }), _jsx("footer", { className: "reader-page-footer", children: _jsx("a", { href: "/", children: "A shelf in Virtual Reading World" }) })] }));
}
//# sourceMappingURL=ReaderPage.js.map