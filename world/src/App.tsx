import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { chooseJoinPosition } from './joinPosition';
import './App.css';

type Profile = {
  username: string;
  currentBook: string;
  currentAuthor: string;
  currentPage: number;
  totalPageCount: number;
  progressMode: 'pages' | 'audio';
  currentBookIndex: number;
  books: ProfileBook[];
  recommendations?: ProfileBookRecommendation[];
  tbrBooks?: ProfileTbrBook[];
  aboutMeBio?: string;
  aboutMeLink?: string;
  booksRead?: number | null;
  readingGoal?: number | null;
  bulletinLastViewedAt?: number;
  bulletinLastViewedPostId?: number;
  favoriteAuthors: string[];
  status: string;
  positionX: number;
  positionY: number;
  avatarIcon: string;
  avatarImageData?: string;
  backgroundScene?: string;
  customSceneImageData?: string;
  isActive: boolean;
  loginTimeUtc?: number;
  isObserver?: boolean;
  dayStreak?: number;
  isGhost?: boolean;
  statusLikeCount?: number;
  recentStatuses?: string[];
};

type SceneReader = Profile;
type LoginMode = 'reader' | 'observer';

const AVATAR_SIZE = 48;
const DEFAULT_POSITION = { x: 50, y: 50 };
const DEFAULT_NORMALIZED_POSITION = { x: 0.5, y: 0.5 };
const POSITION_SCALE = 10000;
const BETWEEN_BOOKS_INDEX = 4;
const BOOK_SLOT_COUNT = 4;
const MAX_FORUM_IMAGE_DATA_URL_LENGTH = 1_500_000;
const MAX_CUSTOM_SCENE_IMAGE_DATA_URL_LENGTH = 1_500_000;
const BETWEEN_BOOKS_TITLE = 'Between books';
const BULLETIN_CHAT_CONTEXT_PREFIX = '[Bulletin reply] ';
const STATUS_CHAT_CONTEXT_PREFIX = '[Status reply] ';
const BOOK_SLOT_OPTIONS: Array<{ index: number; label: string }> = [
  { index: 0, label: 'Book 1' },
  { index: 1, label: 'Book 2' },
  { index: 2, label: 'Book 3' },
  { index: 3, label: 'Book 4' },
];
const AVATAR_OPTIONS = ['📚', '📗', '📒', '📕', '📙', '📓', '🧠', '🦉', '🐰', '🧶', '🗂️', '📜', '🪶', '☕', '🍵', '🐶', '🐱', '🕶️'];
const SCENE_OPTIONS: SceneOption[] = [
  {
    label: 'Ocean beach',
    shortLabel: 'Beach',
    value: 'ocean-beach',
    imagePath: 'ocean-beach.jpg',
    overlay: 'linear-gradient(135deg, rgba(10, 45, 74, 0.2), rgba(61, 152, 208, 0.2))',
  },
  {
    label: 'Sunrise',
    shortLabel: 'Sunrise',
    value: 'sunrise',
    imagePath: 'sunrise.jpeg',
    overlay: 'linear-gradient(135deg, rgba(120, 56, 14, 0.26), rgba(255, 170, 94, 0.22))',
  },
  {
    label: 'Night',
    shortLabel: 'Night',
    value: 'night',
    imagePath: 'night.jpg',
    overlay: 'linear-gradient(135deg, rgba(8, 16, 44, 0.4), rgba(34, 56, 96, 0.24))',
  },
  {
    label: 'Lush forest',
    shortLabel: 'Forest',
    value: 'lush-forest',
    imagePath: 'lush-forest.jpg',
    overlay: 'linear-gradient(135deg, rgba(17, 42, 34, 0.35), rgba(91, 139, 77, 0.3))',
    badge: '🔊',
  },
  {
    label: 'Mountain range',
    shortLabel: 'Mountain',
    value: 'mountain-range',
    imagePath: 'mountain-range.jpg',
    overlay: 'linear-gradient(135deg, rgba(20, 41, 69, 0.25), rgba(120, 132, 154, 0.2))',
  },
  {
    label: 'Holiday',
    shortLabel: 'Holiday',
    value: 'holiday',
    imagePath: 'holiday.jpeg',
    overlay: 'linear-gradient(135deg, rgba(12, 40, 42, 0.08), rgba(28, 62, 65, 0.08))',
  },
  {
    label: 'Lake',
    shortLabel: 'Lake',
    value: 'lake',
    imagePath: 'lake.jpeg',
    overlay: 'linear-gradient(135deg, rgba(12, 56, 74, 0.2), rgba(89, 151, 140, 0.22))',
  },
  {
    label: 'Library',
    shortLabel: 'Library',
    value: 'library',
    imagePath: 'library.jpg',
    overlay: 'linear-gradient(135deg, rgba(64, 42, 24, 0.26), rgba(132, 98, 62, 0.22))',
  },
  {
    label: 'Fireplace',
    shortLabel: 'Fireplace',
    value: 'fireplace',
    imagePath: 'fireplace.jpeg',
    overlay: 'linear-gradient(135deg, rgba(40, 16, 8, 0.16), rgba(116, 48, 16, 0.12))',
    badge: '🔊',
  },
  {
    label: 'Café',
    shortLabel: 'Café',
    value: 'cafe',
    imagePath: 'cafe.jpeg',
    overlay: 'linear-gradient(135deg, rgba(24, 30, 25, 0.08), rgba(24, 30, 25, 0.08))',
  },
  {
    label: 'Rain',
    shortLabel: 'Rain',
    value: 'rain',
    imagePath: 'rain.jpg',
    overlay: 'linear-gradient(135deg, rgba(12, 24, 42, 0.35), rgba(66, 88, 116, 0.25))',
    badge: '🔊',
  },
  {
    label: 'Custom',
    shortLabel: 'Custom',
    value: 'custom',
    imagePath: '',
    overlay: 'linear-gradient(135deg, rgba(20, 34, 45, 0.22), rgba(20, 34, 45, 0.16))',
  },
];
type ProgressMode = 'pages' | 'audio';
type BookFormat = 'physical' | 'ebook' | 'audiobook';

type ProfileBook = {
  title: string;
  author: string;
  imageData?: string;
  feeling?: string;
  feelingLikeCount?: number;
  currentProgress: number;
  totalProgress: number;
  currentRating: number;
  likeCount: number;
  format: BookFormat;
  progressMode: ProgressMode;
};

type ProfileBookRecommendation = {
  title: string;
  author: string;
  imageData: string;
  length: string;
  bookReview: string;
  rating: number;
  likeCount?: number;
  reviewLikeCount?: number;
};

type ProfileTbrBook = {
  title: string;
  author: string;
  imageData: string;
  length: string;
  reason: string;
  likeCount?: number;
  reasonLikeCount?: number;
};

type ProfileBookDraft = {
  title: string;
  author: string;
  imageData: string;
  feeling: string;
  currentProgress: string;
  totalProgress: string;
  currentRating: number;
  format: BookFormat;
};

type TooltipPlacement = {
  vertical: 'top' | 'bottom' | 'side';
  horizontal: 'left' | 'center' | 'right';
  maxHeight?: number;
  topOffset?: number;
};

type AnnouncementPayload = {
  message?: string;
};

type DailyTopReader = {
  username?: string;
  minutes?: number;
};

type DailyStatsPayload = {
  dayKey?: string;
  dailyVisits?: number;
  dailyUsers?: number;
  totalReadingMinutes?: number;
  activeReaders?: number;
  activeReaderLimit?: number;
  observers?: number;
  topReaders?: DailyTopReader[];
};

type BulletinPost = {
  dayKey: string;
  postId: number;
  author: string;
  avatarIcon: string;
  avatarImageData: string;
  text: string;
  imageData: string;
  likeCount: number;
  createdAt: number;
};

type ChatMessage = {
  dayKey: string;
  messageId: number;
  author: string;
  avatarIcon: string;
  avatarImageData: string;
  text: string;
  imageData: string;
  createdAt: number;
  toUsername: string;
  toAvatarIcon: string;
  toAvatarImageData: string;
  bookTitle: string;
  likeCount: number;
};

type ChatTarget = {
  username: string;
  avatarIcon: string;
  avatarImageData: string;
  bookTitle: string;
  contextLabel?: string;
};

type ChatReader = {
  username: string;
  avatarIcon: string;
  avatarImageData: string;
};

type ChatPing = {
  fromUsername: string;
  bookTitle: string;
  createdAt: number;
};

type MailboxMessage = {
  messageId: string;
  fromUsername: string;
  toUsername: string;
  text: string;
  createdAt: number;
  readAt: number | null;
};

type MailboxView = 'inbox' | 'sent';

type SceneOption = {
  label: string;
  shortLabel: string;
  value: string;
  imagePath: string;
  overlay: string;
  icon?: string;
  badge?: string;
};

const OUTDOOR_SCENES = new Set(['sunrise', 'night', 'ocean-beach', 'lush-forest', 'mountain-range', 'lake', 'rain']);

const BOOK_FORMAT_OPTIONS: Array<{ value: BookFormat; label: string; emoji: string }> = [
  { value: 'physical', label: 'Physical book', emoji: '📖' },
  { value: 'ebook', label: 'Ebook', emoji: '📱' },
  { value: 'audiobook', label: 'Audiobook', emoji: '🎧' },
];

function progressModeForFormat(format: BookFormat): ProgressMode {
  return format === 'audiobook' ? 'audio' : 'pages';
}

function formatBadgeEmoji(format: BookFormat): string {
  return BOOK_FORMAT_OPTIONS.find((option) => option.value === format)?.emoji ?? '📖';
}

function isReaderBetweenBooks(reader: Pick<Profile, 'currentBookIndex' | 'currentBook'>): boolean {
  return reader.currentBookIndex === BETWEEN_BOOKS_INDEX
    || reader.currentBook.trim().toLowerCase() === BETWEEN_BOOKS_TITLE.toLowerCase();
}

function getTooltipPlacement(
  position: { x: number; y: number },
  sceneWidth: number,
  sceneHeight: number,
  tooltipHeight = 0,
): TooltipPlacement {
  const horizontalEdgeThreshold = 80;
  const nearLeft = position.x < horizontalEdgeThreshold;
  const nearRight = sceneWidth - (position.x + AVATAR_SIZE) < horizontalEdgeThreshold;
  const spaceAbove = position.y;
  const spaceBelow = sceneHeight - (position.y + AVATAR_SIZE);
  const fitsAbove = spaceAbove >= tooltipHeight + 8;
  const fitsBelow = spaceBelow >= tooltipHeight + 8;

  if (!fitsAbove && !fitsBelow && tooltipHeight > 0) {
    const spaceLeft = position.x;
    const spaceRight = sceneWidth - (position.x + AVATAR_SIZE);
    const horizontal = spaceRight >= spaceLeft ? 'right' : 'left';
    const maxHeight = Math.max(0, sceneHeight - 16);
    const top = Math.max(8, Math.min(
      position.y + AVATAR_SIZE / 2 - maxHeight / 2,
      sceneHeight - maxHeight - 8,
    ));
    return {
      vertical: 'side',
      horizontal,
      maxHeight,
      topOffset: top - position.y,
    };
  }

  return {
    vertical: fitsAbove ? 'top' : fitsBelow ? 'bottom' : spaceBelow >= spaceAbove ? 'bottom' : 'top',
    horizontal: nearLeft ? 'left' : nearRight ? 'right' : 'center',
  };
}

function tooltipPlacementClass(placement: TooltipPlacement): string {
  return `tooltip-${placement.vertical} tooltip-${placement.horizontal}`;
}

function avatarWrapperLeft(positionX: number, sceneWidth: number): number {
  const left = positionX > sceneWidth - 220 ? positionX - 170 : positionX;
  return Math.min(Math.max(left, 0), Math.max(0, sceneWidth - 228));
}

function announcementVariantForScene(sceneValue: string): 'banner' | 'board' {
  return OUTDOOR_SCENES.has(sceneValue) ? 'banner' : 'board';
}

function formatLocalAnnouncementDate(): string {
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
}

function holidayMessageForDate(date = new Date()): string | null {
  const month = date.getMonth();
  const day = date.getDate();
  if (month === 11 && day === 24) return 'Happy Christmas Eve, Readers!';
  if (month === 11 && day === 25) return 'Merry Christmas, Readers!';
  if (month === 11 && day === 31) return 'Happy New Year\'s Eve, Readers!';
  if (month === 0 && day === 1) return 'Happy New Year, Readers!';
  if (month === 1 && day === 14) return 'Happy Valentine\'s Day, Readers!';
  if (month === 2 && day === 2) return 'Happy Read Across America Day, Readers!';
  if (month === 2 && day === 25) return 'Happy Tolkien Reading Day, Readers!';
  if (month === 3 && day === 2) return 'Happy International Children\'s Book Day, Readers!';
  if (month === 3 && day === 23) return 'Happy World Book and Copyright Day, Readers!';
  if (month === 6 && day === 4) return 'Happy Independence Day, Readers!';
  if (month === 7 && day === 9) return 'Happy National Book Lovers Day, Readers!';
  if (month === 8 && day === 6) return 'Happy National Read a Book Day, Readers!';
  if (month === 9 && day === 31) return 'Happy Halloween, Readers!';
  if (month === 10 && date.getDay() === 4 && Math.ceil(day / 7) === 4) return 'Happy Thanksgiving, Readers!';
  return null;
}

function welcomeMessageForDate(username: string, date = new Date()): string {
  return holidayMessageForDate(date) ?? `Welcome, ${username}!`;
}

function apiUrl(path: string) {
  if (typeof window === 'undefined') {
    return path;
  }

  // Keep API calls host-relative so they work across changing LAN IPs.
  return path;
}

type FullscreenDocument = Document & {
  webkitExitFullscreen?: () => Promise<void> | void;
  webkitFullscreenElement?: Element | null;
};

type FullscreenSceneElement = HTMLDivElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function clamp01(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

function clampPosition(value: number, max: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(Math.max(Math.round(value), 0), Math.max(0, max));
}

function clampScenePosition(position: { x: number; y: number }, sceneWidth: number, sceneHeight: number) {
  const maxX = Math.max(0, sceneWidth - AVATAR_SIZE);
  const maxY = Math.max(0, sceneHeight - AVATAR_SIZE);
  return {
    x: clampPosition(position.x, maxX),
    y: clampPosition(position.y, maxY),
  };
}

function toNormalizedPosition(position: { x: number; y: number }, sceneWidth: number, sceneHeight: number) {
  const maxX = Math.max(0, sceneWidth - AVATAR_SIZE);
  const maxY = Math.max(0, sceneHeight - AVATAR_SIZE);
  return {
    x: clamp01(position.x / (maxX || 1)),
    y: clamp01(position.y / (maxY || 1)),
  };
}

function toRenderedPosition(normalizedX: number, normalizedY: number, sceneWidth: number, sceneHeight: number) {
  const maxX = Math.max(0, sceneWidth - AVATAR_SIZE);
  const maxY = Math.max(0, sceneHeight - AVATAR_SIZE);
  return {
    x: clampPosition(Math.round(clamp01(normalizedX) * maxX), maxX),
    y: clampPosition(Math.round(clamp01(normalizedY) * maxY), maxY),
  };
}

function toStoredPosition(position: { x: number; y: number }, sceneWidth: number, sceneHeight: number) {
  return toNormalizedPosition(position, sceneWidth, sceneHeight);
}

function parseStoredPosition(value: unknown, sceneWidth: number, sceneHeight: number) {
  if (typeof value === 'object' && value !== null) {
    const candidate = value as { x?: unknown; y?: unknown };
    const x = typeof candidate.x === 'number' ? candidate.x : Number(candidate.x);
    const y = typeof candidate.y === 'number' ? candidate.y : Number(candidate.y);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      if (Math.abs(x) <= 1 && Math.abs(y) <= 1) {
        return { x: clamp01(x), y: clamp01(y) };
      }
      return toStoredPosition({ x, y }, sceneWidth, sceneHeight);
    }
  }
  return DEFAULT_NORMALIZED_POSITION;
}

function normalizeIncomingPosition(value: unknown) {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    return DEFAULT_NORMALIZED_POSITION.x;
  }
  if (parsed >= 0 && parsed <= 1) {
    return clamp01(parsed);
  }
  return clamp01(parsed / POSITION_SCALE);
}

function normalizeRating(value: unknown): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return 0;
  }
  const clamped = Math.min(5, Math.max(0, parsed));
  return Math.round(clamped * 2) / 2;
}

function normalizeLikeCount(value: unknown): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return Math.floor(parsed);
}

function normalizeBulletinPost(value: unknown): BulletinPost | null {
  if (!value || typeof value !== 'object') {
    return null;
  }
  const source = value as Record<string, unknown>;
  const postId = Number(source.postId);
  const createdAt = Number(source.createdAt);
  const dayKey = typeof source.dayKey === 'string' ? source.dayKey : '';
  const author = typeof source.author === 'string' ? source.author : '';
  const text = typeof source.text === 'string' ? source.text : '';
  const imageData = typeof source.imageData === 'string' ? source.imageData : '';
  if (!dayKey || !author || (!text && !imageData) || !Number.isFinite(postId) || postId < 1 || !Number.isFinite(createdAt) || createdAt <= 0) {
    return null;
  }
  return {
    dayKey,
    postId: Math.floor(postId),
    author,
    avatarIcon: typeof source.avatarIcon === 'string' && source.avatarIcon.trim() ? source.avatarIcon : '📚',
    avatarImageData: typeof source.avatarImageData === 'string' ? source.avatarImageData : '',
    text,
    imageData,
    likeCount: normalizeLikeCount(source.likeCount),
    createdAt: Math.floor(createdAt),
  };
}

function normalizeChatMessage(value: unknown): ChatMessage | null {
  if (!value || typeof value !== 'object') {
    return null;
  }
  const source = value as Record<string, unknown>;
  const messageId = Number(source.messageId);
  const createdAt = Number(source.createdAt);
  const dayKey = typeof source.dayKey === 'string' ? source.dayKey : '';
  const author = typeof source.author === 'string' ? source.author : '';
  const text = typeof source.text === 'string' ? source.text : '';
  const imageData = typeof source.imageData === 'string' ? source.imageData : '';
  const toUsername = typeof source.toUsername === 'string' ? source.toUsername : '';
  if (!dayKey || !author || (!text && !imageData) || !Number.isFinite(messageId) || messageId < 1 || !Number.isFinite(createdAt) || createdAt <= 0) {
    return null;
  }
  return {
    dayKey,
    messageId: Math.floor(messageId),
    author,
    avatarIcon: typeof source.avatarIcon === 'string' && source.avatarIcon.trim() ? source.avatarIcon : '📚',
    avatarImageData: typeof source.avatarImageData === 'string' ? source.avatarImageData : '',
    text,
    imageData,
    createdAt: Math.floor(createdAt),
    toUsername,
    toAvatarIcon: toUsername && typeof source.toAvatarIcon === 'string' && source.toAvatarIcon.trim() ? source.toAvatarIcon : '📚',
    toAvatarImageData: toUsername && typeof source.toAvatarImageData === 'string' ? source.toAvatarImageData : '',
    bookTitle: toUsername && typeof source.bookTitle === 'string' ? source.bookTitle : '',
    likeCount: normalizeLikeCount(source.likeCount),
  };
}

function formatRelativeTime(timestamp: number, nowUtc: number): string {
  const diffMs = Math.max(0, nowUtc - timestamp);
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) {
    return 'just now';
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatRatingLabel(value: number): string {
  if (value <= 0) {
    return 'Not rated';
  }
  const fixed = Number(value).toFixed(1).replace(/\.0$/, '');
  return `${fixed} / 5`;
}

function renderRatingStars(rating: number): JSX.Element {
  const safeRating = normalizeRating(rating);
  return (
    <div className="rating-stars tooltip-rating-stars" aria-label={`Current rating ${formatRatingLabel(safeRating)}`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => {
        const starValue = index + 1;
        const partialFill = safeRating > index && safeRating < starValue;
        const fillPercent = partialFill ? ((safeRating - index) * 100) : 0;
        const filled = safeRating >= starValue;

        return (
          <span
            key={`tooltip-rating-star-${starValue}`}
            className={`rating-star ${filled ? 'rating-star-filled' : partialFill ? 'rating-star-half' : 'rating-star-empty'}`}
            style={partialFill ? { ['--fill-percent' as string]: `${fillPercent}%` } : undefined}
          >
            ★
          </span>
        );
      })}
    </div>
  );
}

function resizeImageDataUrl(
  file: File,
  options: {
    targetWidth?: number;
    targetHeight?: number;
    outputType?: 'image/png' | 'image/jpeg';
    quality?: number;
    maxDataUrlLength?: number;
    backgroundColor?: string;
    horizontalAlign?: 'left' | 'center';
    padToBounds?: boolean;
  } = {},
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Image could not be read.'));
        return;
      }

      const image = new Image();
      image.onload = () => {
        const targetWidth = Math.max(1, Math.round(options.targetWidth ?? 180));
        const targetHeight = Math.max(1, Math.round(options.targetHeight ?? 180));
        const scale = Math.min(targetWidth / image.width, targetHeight / image.height);
        let width = Math.max(1, Math.round(image.width * scale));
        let height = Math.max(1, Math.round(image.height * scale));
        const canvas = document.createElement('canvas');
        const padded = options.padToBounds !== false;
        const outputType = options.outputType ?? (file.type === 'image/png' ? 'image/png' : 'image/jpeg');
        const quality = Number.isFinite(options.quality) ? Math.min(1, Math.max(0.1, Number(options.quality))) : 0.82;
        const maxDataUrlLength = options.maxDataUrlLength ?? Number.POSITIVE_INFINITY;
        let dataUrl = '';

        while (true) {
          canvas.width = padded ? targetWidth : width;
          canvas.height = padded ? targetHeight : height;
          const context = canvas.getContext('2d');
          if (!context) {
            reject(new Error('Image could not be resized.'));
            return;
          }

          context.clearRect(0, 0, canvas.width, canvas.height);
          if (options.backgroundColor && padded) {
            context.fillStyle = options.backgroundColor;
            context.fillRect(0, 0, canvas.width, canvas.height);
          }

          const offsetX = padded
            ? (options.horizontalAlign === 'left' ? 0 : Math.round((targetWidth - width) / 2))
            : 0;
          const offsetY = padded ? Math.round((targetHeight - height) / 2) : 0;
          context.drawImage(image, offsetX, offsetY, width, height);
          dataUrl = canvas.toDataURL(outputType, quality);
          if (dataUrl.length <= maxDataUrlLength) {
            resolve(dataUrl);
            return;
          }
          if (padded || Math.max(width, height) <= 128) {
            reject(new Error('Image is too detailed to fit the upload size limit. Try a smaller image.'));
            return;
          }

          width = Math.max(1, Math.round(width * 0.85));
          height = Math.max(1, Math.round(height * 0.85));
        }
      };
      image.onerror = () => reject(new Error('Image could not be processed.'));
      image.src = result;
    };
    reader.onerror = () => reject(new Error('Image could not be read.'));
    reader.readAsDataURL(file);
  });
}

function createObserverProfile(username: string): Profile {
  const books: ProfileBook[] = [
    { title: 'Observing', author: '—', currentProgress: 0, totalProgress: 0, currentRating: 0, likeCount: 0, format: 'physical', progressMode: 'pages' },
    { title: '', author: '', currentProgress: 0, totalProgress: 0, currentRating: 0, likeCount: 0, format: 'physical', progressMode: 'pages' },
    { title: '', author: '', currentProgress: 0, totalProgress: 0, currentRating: 0, likeCount: 0, format: 'physical', progressMode: 'pages' },
    { title: '', author: '', currentProgress: 0, totalProgress: 0, currentRating: 0, likeCount: 0, format: 'physical', progressMode: 'pages' },
  ];

  return {
    username,
    currentBook: 'Observing',
    currentAuthor: '—',
    currentPage: 0,
    totalPageCount: 0,
    progressMode: 'pages',
    currentBookIndex: 0,
    books,
    favoriteAuthors: [],
    status: 'observing',
    positionX: DEFAULT_NORMALIZED_POSITION.x,
    positionY: DEFAULT_NORMALIZED_POSITION.y,
    avatarIcon: '👀',
    backgroundScene: 'ocean-beach',
    isActive: true,
    isObserver: true,
  };
}

function createDefaultBook(index: number): ProfileBook {
  if (index === 0) {
    return {
      title: '',
      author: '',
      currentProgress: 1,
      totalProgress: 0,
      currentRating: 0,
      likeCount: 0,
      format: 'physical',
      progressMode: 'pages',
    };
  }

  return {
    title: '',
    author: '',
    currentProgress: 0,
    totalProgress: 0,
    currentRating: 0,
    likeCount: 0,
    format: 'physical',
    progressMode: 'pages',
  };
}

function normalizeBookFormat(value: unknown): BookFormat {
  if (value === 'ebook' || value === 'audiobook') {
    return value;
  }
  return 'physical';
}

function normalizeRecommendationLength(value: unknown): string {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) {
    return String(value);
  }
  if (typeof value !== 'string') {
    return '';
  }
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) {
    return trimmed;
  }
  const legacyPages = trimmed.match(/^(\d+)\s+pages?$/i);
  return legacyPages?.[1] ?? '';
}

function normalizeIncomingRecommendations(value: unknown): ProfileBookRecommendation[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.map((entry) => {
    const source = typeof entry === 'object' && entry !== null ? entry as Partial<ProfileBookRecommendation> : {};
    return {
      title: typeof source.title === 'string' ? source.title.slice(0, 200) : '',
      author: typeof source.author === 'string' ? source.author.slice(0, 120) : '',
      imageData: typeof source.imageData === 'string' ? source.imageData : '',
      length: normalizeRecommendationLength(source.length),
      bookReview: typeof source.bookReview === 'string' ? source.bookReview.slice(0, 1000) : '',
      rating: normalizeRating(source.rating ?? 0),
      likeCount: normalizeLikeCount(source.likeCount),
      reviewLikeCount: normalizeLikeCount(source.reviewLikeCount),
    };
  });
}

function normalizeIncomingTbrBooks(value: unknown): ProfileTbrBook[] {
  return Array.from({ length: BOOK_SLOT_COUNT }, (_unused, index) => {
    const source = Array.isArray(value) && typeof value[index] === 'object' && value[index] !== null
      ? value[index] as Partial<ProfileTbrBook>
      : {};
    return {
      title: typeof source.title === 'string' ? source.title.slice(0, 200) : '',
      author: typeof source.author === 'string' ? source.author.slice(0, 120) : '',
      imageData: typeof source.imageData === 'string' ? source.imageData : '',
      length: normalizeRecommendationLength(source.length),
      reason: typeof source.reason === 'string' ? source.reason.replace(/[\r\n]+/g, ' ').slice(0, 160) : '',
      likeCount: normalizeLikeCount(source.likeCount),
      reasonLikeCount: normalizeLikeCount(source.reasonLikeCount),
    };
  });
}

function clampBookIndex(value: unknown): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return 0;
  }
  return Math.min(BETWEEN_BOOKS_INDEX, Math.max(0, Math.floor(parsed)));
}

function normalizeIncomingBooks(profile: Partial<Profile>): { books: ProfileBook[]; currentBookIndex: number } {
  const fallbackBook: ProfileBook = {
    title: profile.currentBook || '',
    author: profile.currentAuthor || '',
    currentProgress: Math.max(0, Math.floor(Number(profile.currentPage ?? 0))),
    totalProgress: Math.max(0, Math.floor(Number(profile.totalPageCount ?? 0))),
    currentRating: 0,
    likeCount: 0,
    format: profile.progressMode === 'audio' ? 'audiobook' : 'physical',
    progressMode: profile.progressMode === 'audio' ? 'audio' : 'pages',
  };

  const sourceBooks = Array.isArray(profile.books) ? profile.books : [];
  const storedBookIndex = clampBookIndex(profile.currentBookIndex ?? 0);
  const legacyBetweenBooksSelection = storedBookIndex === BOOK_SLOT_COUNT - 1
    && (profile.currentBook?.trim().toLowerCase() === BETWEEN_BOOKS_TITLE.toLowerCase()
      || (typeof sourceBooks[BOOK_SLOT_COUNT - 1]?.title === 'string'
        && sourceBooks[BOOK_SLOT_COUNT - 1].title.trim().toLowerCase() === BETWEEN_BOOKS_TITLE.toLowerCase()));
  const books: ProfileBook[] = Array.from({ length: BOOK_SLOT_COUNT }, (_unused, index) => {
    const rawSource = sourceBooks[index];
    const fallback = index === 0 ? fallbackBook : createDefaultBook(index);
    const legacyBetweenBook = index === BOOK_SLOT_COUNT - 1
      && typeof rawSource?.title === 'string'
      && rawSource.title.trim().toLowerCase() === BETWEEN_BOOKS_TITLE.toLowerCase();
    const source = legacyBetweenBook ? undefined : rawSource;
    const format = normalizeBookFormat(source?.format ?? fallback.format);
    const progressMode = progressModeForFormat(format);
    const currentProgress = Number(source?.currentProgress ?? fallback.currentProgress ?? 0);
    const totalProgress = Number(source?.totalProgress ?? fallback.totalProgress ?? 0);
    const currentRating = normalizeRating(source?.currentRating ?? fallback.currentRating ?? 0);
    const likeCount = normalizeLikeCount(source?.likeCount ?? fallback.likeCount ?? 0);

    const normalizedBook: ProfileBook = {
      title: typeof source?.title === 'string' ? source.title : fallback.title,
      author: typeof source?.author === 'string' ? source.author : fallback.author,
      imageData: typeof source?.imageData === 'string' ? source.imageData : '',
      feeling: typeof source?.feeling === 'string' ? source.feeling.replace(/[\r\n]+/g, ' ').slice(0, 160) : '',
      feelingLikeCount: normalizeLikeCount(source?.feelingLikeCount ?? 0),
      currentProgress: Number.isFinite(currentProgress) && currentProgress >= 0 ? Math.floor(currentProgress) : 0,
      totalProgress: Number.isFinite(totalProgress) && totalProgress >= 0 ? Math.floor(totalProgress) : 0,
      currentRating,
      likeCount,
      format,
      progressMode,
    };

    return normalizedBook;
  });

  const currentBookIndex = legacyBetweenBooksSelection ? BETWEEN_BOOKS_INDEX : storedBookIndex;
  return { books, currentBookIndex };
}

function profileToBookDrafts(books: ProfileBook[]): ProfileBookDraft[] {
  return books.map((book) => ({
    title: book.title,
    author: book.author,
    imageData: book.imageData || '',
    feeling: book.feeling || '',
    format: book.format,
    currentRating: normalizeRating(book.currentRating ?? 0),
    currentProgress: formatProgressInput(book.currentProgress, progressModeForFormat(book.format)),
    totalProgress: formatProgressInput(book.totalProgress, progressModeForFormat(book.format)),
  }));
}

function parseDraftProgress(value: string, mode: ProgressMode): number | null {
  if (!value.trim()) {
    return 0;
  }
  return parseProgressValue(value, mode);
}

function formatReaderBadgeLabel(username: string, status: string | null | undefined) {
  const trimmedUsername = username?.trim() || 'Reader';
  const trimmedStatus = typeof status === 'string' ? status.trim() : '';
  return trimmedStatus ? `${trimmedUsername}: ${trimmedStatus}` : trimmedUsername;
}

function safeExternalUrl(value: string | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function parseAudioDurationToMinutes(value: string): number | null {
  const normalized = value.trim().toLowerCase().replace(/\s+/g, '');
  if (!normalized) return null;
  if (/^\d+$/.test(normalized)) return Number(normalized);
  if (!/^(\d+h)?(\d+m)?$/.test(normalized)) return null;

  const hourMatch = normalized.match(/(\d+)h/);
  const minuteMatch = normalized.match(/(\d+)m/);
  if (!hourMatch && !minuteMatch) return null;

  const hours = hourMatch ? Number(hourMatch[1]) : 0;
  const minutes = minuteMatch ? Number(minuteMatch[1]) : 0;
  return hours * 60 + minutes;
}

function formatMinutesToDuration(value: number): string {
  const safe = Math.max(0, Math.floor(Number(value) || 0));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  if (hours > 0 && minutes > 0) return `${hours}h${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes}m`;
}

function parseProgressValue(value: string, mode: ProgressMode): number | null {
  if (mode === 'audio') {
    return parseAudioDurationToMinutes(value);
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.floor(parsed);
}

function formatProgressInput(value: number, mode: ProgressMode): string {
  if (mode === 'audio') return formatMinutesToDuration(value);
  return String(Math.max(0, Math.floor(Number(value) || 0)));
}

function formatProgressDisplay(current: number, total: number, mode: ProgressMode): string {
  if (mode === 'audio') {
    return `${formatMinutesToDuration(current)} / ${formatMinutesToDuration(total)}`;
  }
  return `${Math.max(0, Math.floor(current ?? 0))} / ${Math.max(0, Math.floor(total ?? 0))}`;
}

function formatProgressPercent(current: number | null | undefined, total: number | null | undefined): string | null {
  if (current == null || total == null) {
    return null;
  }
  const safeCurrent = Number(current);
  const safeTotal = Number(total);
  if (!Number.isFinite(safeCurrent) || !Number.isFinite(safeTotal) || safeTotal <= 0 || safeCurrent < 0) {
    return null;
  }
  return `${Math.min(100, Math.round((safeCurrent / safeTotal) * 100))}%`;
}

function readingGoalProgress(booksRead: number | string | null | undefined, readingGoal: number | string | null | undefined): number | null {
  const goal = Number(readingGoal);
  const read = Number(booksRead ?? 0);
  if (!Number.isFinite(goal) || goal <= 0 || !Number.isFinite(read) || read < 0) {
    return null;
  }
  return Math.min(100, Math.round((read / goal) * 100));
}

function progressLabel(mode: ProgressMode): string {
  return mode === 'audio' ? 'Time' : 'Page';
}

function normalizeLoginTime(value: unknown): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }
  return parsed;
}

function removedSessionStorageKey(username: string): string {
  return `vwr-removed:${username.trim().toLocaleLowerCase('en-US')}`;
}

function formatReadingDuration(loginTimeUtc: number | undefined, nowUtc: number): string {
  const safeLoginTimeUtc = normalizeLoginTime(loginTimeUtc);
  if (!safeLoginTimeUtc) {
    return '0m';
  }

  const elapsedMinutes = Math.max(0, Math.floor((nowUtc - safeLoginTimeUtc) / 60000));
  if (elapsedMinutes < 60) {
    return `${elapsedMinutes}m`;
  }

  const hours = Math.floor(elapsedMinutes / 60);
  const minutes = elapsedMinutes % 60;
  return minutes > 0 ? `${hours}h${minutes}m` : `${hours}h`;
}

function buildBookLikeSessionKey(username: string, bookIndex: number, book: Partial<ProfileBook> | undefined): string {
  const title = typeof book?.title === 'string' ? book.title.trim() : '';
  const author = typeof book?.author === 'string' ? book.author.trim() : '';
  const currentProgress = Math.max(0, Math.floor(Number(book?.currentProgress ?? 0)));
  const totalProgress = Math.max(0, Math.floor(Number(book?.totalProgress ?? 0)));
  const progressMode = book?.progressMode === 'audio' ? 'audio' : 'pages';
  return `${username}::${bookIndex}::${title}::${author}::${progressMode}::${currentProgress}/${totalProgress}`;
}

function buildFeelingLikeSessionKey(username: string, bookIndex: number, book: ProfileBook | undefined): string {
  return JSON.stringify([username, bookIndex, book?.title.trim() || '', book?.feeling || '']);
}

function trimAudioBufferEdges(buffer: AudioBuffer, threshold = 0.008, edgePaddingSeconds = 0.02): AudioBuffer {
  if (buffer.numberOfChannels === 0 || buffer.length === 0) {
    return buffer;
  }

  const channelData = buffer.getChannelData(0);
  const channelLength = channelData.length;
  const edgePaddingFrames = Math.max(0, Math.floor(buffer.sampleRate * edgePaddingSeconds));

  let startIndex = 0;
  while (startIndex < channelLength && Math.abs(channelData[startIndex]) < threshold) {
    startIndex += 1;
  }

  let endIndex = channelLength - 1;
  while (endIndex > startIndex && Math.abs(channelData[endIndex]) < threshold) {
    endIndex -= 1;
  }

  if (startIndex === 0 && endIndex === channelLength - 1) {
    return buffer;
  }

  startIndex = Math.max(0, startIndex - edgePaddingFrames);
  endIndex = Math.min(channelLength - 1, endIndex + edgePaddingFrames);

  const trimmedLength = Math.max(1, endIndex - startIndex + 1);
  const trimmedBuffer = new AudioBuffer({
    length: trimmedLength,
    numberOfChannels: buffer.numberOfChannels,
    sampleRate: buffer.sampleRate,
  });

  for (let channelIndex = 0; channelIndex < buffer.numberOfChannels; channelIndex += 1) {
    const sourceChannel = buffer.getChannelData(channelIndex);
    trimmedBuffer.getChannelData(channelIndex).set(sourceChannel.subarray(startIndex, endIndex + 1));
  }

  return trimmedBuffer;
}

function App() {
  const [username, setUsername] = useState('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileForm, setProfileForm] = useState({
    books: profileToBookDrafts([createDefaultBook(0), createDefaultBook(1), createDefaultBook(2), createDefaultBook(3)]),
    editingBookIndex: 0,
    recommendations: [] as ProfileBookRecommendation[],
    editingRecommendationIndex: 0,
    tbrBooks: Array.from({ length: BOOK_SLOT_COUNT }, () => ({ title: '', author: '', imageData: '', length: '', reason: '' })),
    editingTbrBookIndex: 0,
    favoriteAuthors: '',
    backgroundScene: 'ocean-beach',
    aboutMeBio: '',
    aboutMeLink: '',
    booksRead: '',
    readingGoal: '',
    customSceneImageData: '',
  });
  const [recommendationSourceBookIndex, setRecommendationSourceBookIndex] = useState(0);
  const selectedRecommendationItemRef = useRef<HTMLLIElement | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [avatarPosition, setAvatarPosition] = useState(DEFAULT_POSITION);
  const [statusText, setStatusText] = useState('Reading');
  const [isRecentStatusListOpen, setIsRecentStatusListOpen] = useState(false);
  const [scenePreview, setScenePreview] = useState('ocean-beach');
  const [isScenePickerOpen, setIsScenePickerOpen] = useState(false);
  const customSceneUploadRef = useRef<HTMLInputElement>(null);
  const [tbrTransferTargetIndex, setTbrTransferTargetIndex] = useState(0);
  const [currentBookTbrTransferTargetIndex, setCurrentBookTbrTransferTargetIndex] = useState(0);
  const [avatarIconDraft, setAvatarIconDraft] = useState('📚');
  const [avatarImageData, setAvatarImageData] = useState('');
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [hoveredReaderUsername, setHoveredReaderUsername] = useState<string | null>(null);
  const [pinnedReaderUsername, setPinnedReaderUsername] = useState<string | null>(null);
  const [tooltipBookSelection, setTooltipBookSelection] = useState<{ username: string; bookIndex: number; currentBookIndex: number } | null>(null);
  const [aboutMePopupUsername, setAboutMePopupUsername] = useState<string | null>(null);
  const [recommendationPopupUsername, setRecommendationPopupUsername] = useState<string | null>(null);
  const [tbrPopupUsername, setTbrPopupUsername] = useState<string | null>(null);
  const [recommendationPopupIndex, setRecommendationPopupIndex] = useState(0);
  const [tbrPopupIndex, setTbrPopupIndex] = useState(0);
  const [announcementMessage, setAnnouncementMessage] = useState('');
  const [celebrationMessage, setCelebrationMessage] = useState('');
  const [otherReaders, setOtherReaders] = useState<SceneReader[]>([]);
  const [activeReaderLimit, setActiveReaderLimit] = useState(10);
  const [observerCount, setObserverCount] = useState(0);
  const [isStatsCollapsed, setIsStatsCollapsed] = useState(true);
  const [dailyVisits, setDailyVisits] = useState(0);
  const [dailyUsers, setDailyUsers] = useState(0);
  const [totalReadingMinutes, setTotalReadingMinutes] = useState(0);
  const [topDailyReaders, setTopDailyReaders] = useState<DailyTopReader[]>([]);
  const [isProfileCollapsed, setIsProfileCollapsed] = useState(false);
  const [isRecommendationsCollapsed, setIsRecommendationsCollapsed] = useState(false);
  const [loginMode, setLoginMode] = useState<LoginMode>('reader');
  const [browserNow, setBrowserNow] = useState(Date.now());
  const [likedBookSessionKeys, setLikedBookSessionKeys] = useState<Set<string>>(new Set());
  const [pendingLikeKey, setPendingLikeKey] = useState<string | null>(null);
  const [likedFeelingSessionKeys, setLikedFeelingSessionKeys] = useState<Set<string>>(new Set());
  const [pendingFeelingLikeKey, setPendingFeelingLikeKey] = useState<string | null>(null);
  const [likedBookListSessionKeys, setLikedBookListSessionKeys] = useState<Set<string>>(new Set());
  const [pendingBookListLikeKey, setPendingBookListLikeKey] = useState<string | null>(null);
  const [bulletinPosts, setBulletinPosts] = useState<BulletinPost[]>([]);
  const [unreadBulletinPostKeys, setUnreadBulletinPostKeys] = useState<Set<string>>(new Set());
  const [mailboxMessages, setMailboxMessages] = useState<MailboxMessage[]>([]);
  const [mailboxRecipient, setMailboxRecipient] = useState('');
  const [mailboxDraft, setMailboxDraft] = useState('');
  const [mailboxView, setMailboxView] = useState<MailboxView>('inbox');
  const [isMailboxCollapsed, setIsMailboxCollapsed] = useState(true);
  const [isSendingMailboxMessage, setIsSendingMailboxMessage] = useState(false);
  const [bulletinDraft, setBulletinDraft] = useState('');
  const [bulletinImageDraft, setBulletinImageDraft] = useState('');
  const [isPostingBulletin, setIsPostingBulletin] = useState(false);
  const [isBulletinCollapsed, setIsBulletinCollapsed] = useState(false);
  const [expandedBulletinImage, setExpandedBulletinImage] = useState<string | null>(null);
  const [pendingBulletinLikeKey, setPendingBulletinLikeKey] = useState<string | null>(null);
  const [pendingBulletinDeleteKey, setPendingBulletinDeleteKey] = useState<string | null>(null);
  const [likedBulletinSessionKeys, setLikedBulletinSessionKeys] = useState<Set<string>>(new Set());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [todayChatReaders, setTodayChatReaders] = useState<ChatReader[]>([]);
  const [chatDraft, setChatDraft] = useState('');
  const [chatTarget, setChatTarget] = useState<ChatTarget | null>(null);
  const [pendingChatDeleteId, setPendingChatDeleteId] = useState<number | null>(null);
  const [pendingChatLikeId, setPendingChatLikeId] = useState<number | null>(null);
  const [pendingStatusLikeKey, setPendingStatusLikeKey] = useState<string | null>(null);
  const [likedStatusSessionKeys, setLikedStatusSessionKeys] = useState<Set<string>>(new Set());
  const [myStatusLikeCount, setMyStatusLikeCount] = useState(0);
  const [mySceneBooks, setMySceneBooks] = useState<{ username: string; books: ProfileBook[] } | null>(null);
  const [likedChatSessionKeys, setLikedChatSessionKeys] = useState<Set<string>>(new Set());
  const [chatImageDraft, setChatImageDraft] = useState('');
  const [isPostingChat, setIsPostingChat] = useState(false);
  const [isChatCollapsed, setIsChatCollapsed] = useState(false);
  const [chatPings, setChatPings] = useState<ChatPing[]>([]);
  const bulletinBoardRef = useRef<HTMLElement>(null);
  const mailboxBoardRef = useRef<HTMLElement>(null);
  const mailboxTextareaRef = useRef<HTMLTextAreaElement>(null);
  const bulletinPostTrackingRef = useRef<{ username: string; postKeys: Set<string> } | null>(null);
  const chatBoardRef = useRef<HTMLElement>(null);
  const chatFeedRef = useRef<HTMLDivElement>(null);
  const chatTextareaRef = useRef<HTMLTextAreaElement>(null);
  const chatDayKeyRef = useRef('');
  const chatLastIdRef = useRef(0);
  const chatStickToBottomRef = useRef(true);
  const [isForestSoundEnabled, setIsForestSoundEnabled] = useState(false);
  const [isRainSoundEnabled, setIsRainSoundEnabled] = useState(false);
  const [isFireplaceSoundEnabled, setIsFireplaceSoundEnabled] = useState(false);
  const [isSceneImmersive, setIsSceneImmersive] = useState(false);
  const [isSceneNativeFullscreen, setIsSceneNativeFullscreen] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);
  const currentBookEditorRef = useRef<HTMLDivElement>(null);
  const sceneSizeRef = useRef<{ width: number; height: number } | null>(null);
  const sceneSaveTimerRef = useRef<number | null>(null);
  const scenePanStartRef = useRef<{ x: number; y: number } | null>(null);
  const scenePanHandledRef = useRef(false);
  const sceneLastTouchAtRef = useRef(0);
  const forestAudioContextRef = useRef<AudioContext | null>(null);
  const forestAudioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const forestAudioBufferRef = useRef<AudioBuffer | null>(null);
  const rainAudioRef = useRef<HTMLAudioElement | null>(null);
  const fireplaceAudioRef = useRef<HTMLAudioElement | null>(null);
  const profileRef = useRef<Profile | null>(null);
  const profileFormRef = useRef(profileForm);
  const statusTextRef = useRef(statusText);
  const avatarIconDraftRef = useRef(avatarIconDraft);
  const avatarImageDataRef = useRef(avatarImageData);
  const pollVersionRef = useRef(0);
  const celebrationTimersRef = useRef<number[]>([]);
  const celebrationVersionRef = useRef(0);
  const fireworksCleanupRef = useRef<(() => void) | null>(null);
  const suppressProfileStateRef = useRef(false);
  const sessionVersionRef = useRef(0);
  const likeStorageKey = profile?.username ? `vwr-liked-books:${profile.username}` : null;
  const feelingLikeStorageKey = profile?.username ? `vwr-liked-feelings:${profile.username}` : null;
  const bookListLikeStorageKey = profile?.username ? `vwr-liked-book-lists:${profile.username}` : null;
  const bulletinLikeStorageKey = profile?.username ? `vwr-liked-bulletin:${profile.username}` : null;
  const chatLikeStorageKey = profile?.username ? `vwr-liked-chat:${profile.username}` : null;
  const statusLikeStorageKey = profile?.username ? `vwr-liked-status:${profile.username}` : null;

  useEffect(() => {
    const storedName = localStorage.getItem('vwr-username');
    const storedMode = localStorage.getItem('vwr-login-mode') as LoginMode | null;
    const storedPosition = localStorage.getItem('vwr-avatar-position');

    if (storedMode) {
      setLoginMode(storedMode);
    }

    if (storedName) {
      const removedSessionKey = removedSessionStorageKey(storedName);
      if (typeof window !== 'undefined' && window.localStorage.getItem(removedSessionKey) === '1') {
        setUsername('');
        setProfile(null);
        setHoveredReaderUsername(null);
        localStorage.removeItem('vwr-username');
        localStorage.removeItem('vwr-login-mode');
        localStorage.removeItem('vwr-avatar-position');
        return;
      }

      setUsername(storedName);
      if (storedMode === 'observer') {
        void loadProfile(storedName).then((result) => {
          if (result.joined) {
            void registerDailyVisit(storedName);
            return;
          }

          if (result.reason === 'active-limit') {
            const observerProfile = createObserverProfile(storedName);
            setProfile(observerProfile);
            const { books, currentBookIndex } = normalizeIncomingBooks(observerProfile);
            setProfileForm({
              books: profileToBookDrafts(books),
              editingBookIndex: currentBookIndex,
              recommendations: [],
              editingRecommendationIndex: 0,
              tbrBooks: Array.from({ length: BOOK_SLOT_COUNT }, () => ({ title: '', author: '', imageData: '', length: '', reason: '' })),
              editingTbrBookIndex: 0,
              favoriteAuthors: observerProfile.favoriteAuthors.join(', '),
              backgroundScene: observerProfile.backgroundScene || 'ocean-beach',
                customSceneImageData: '',
              aboutMeBio: '',
              aboutMeLink: '',
              booksRead: '',
              readingGoal: '',
            });
            setStatusText(observerProfile.status || 'Reading');
            setAvatarPosition(toRenderedPosition(observerProfile.positionX, observerProfile.positionY, sceneRef.current?.clientWidth ?? 640, sceneRef.current?.clientHeight ?? 520));
            localStorage.setItem('vwr-login-mode', 'observer');
            void loadOtherReaders(storedName);
            void loadObserverCount();
            void registerDailyVisit(storedName);
          }
        });
      } else {
        void loadProfile(storedName).then((result) => {
          if (result.joined) {
            void registerDailyVisit(storedName);
          }
        });
      }
    }

    if (storedPosition) {
      try {
        const parsedPosition = parseStoredPosition(JSON.parse(storedPosition), sceneRef.current?.clientWidth ?? 640, sceneRef.current?.clientHeight ?? 520);
        const renderedPosition = toRenderedPosition(parsedPosition.x, parsedPosition.y, sceneRef.current?.clientWidth ?? 640, sceneRef.current?.clientHeight ?? 520);
        setAvatarPosition(renderedPosition);
      } catch {
        setAvatarPosition(DEFAULT_POSITION);
      }
    }

  }, []);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  useEffect(() => () => {
    celebrationVersionRef.current += 1;
    celebrationTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    fireworksCleanupRef.current?.();
  }, []);

  useEffect(() => () => {
    if (sceneSaveTimerRef.current !== null) {
      window.clearTimeout(sceneSaveTimerRef.current);
    }
  }, []);

  useEffect(() => {
    if (sceneSaveTimerRef.current !== null) {
      window.clearTimeout(sceneSaveTimerRef.current);
      sceneSaveTimerRef.current = null;
    }
  }, [profile?.username]);

  useEffect(() => {
    bulletinPostTrackingRef.current = null;
    setUnreadBulletinPostKeys(new Set());
  }, [profile?.username]);

  useEffect(() => {
    const board = bulletinBoardRef.current;
    if (!profile || profile.isObserver || isBulletinCollapsed || !board || unreadBulletinPostKeys.size === 0) {
      return;
    }

    const firstUnreadKey = Array.from(unreadBulletinPostKeys)[0];
    const firstUnreadPost = bulletinPosts.find((post) => `${post.dayKey}:${post.postId}` === firstUnreadKey);
    const unreadPost = Array.from(board.querySelectorAll<HTMLElement>('[data-board-post-key]'))
      .find((post) => post.dataset.boardPostKey === firstUnreadKey);
    if (!unreadPost || !firstUnreadPost) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.1) {
        setUnreadBulletinPostKeys((current) => {
          const next = new Set(current);
          next.delete(firstUnreadKey);
          return next;
        });
        void fetch(apiUrl('/api/bulletin/read'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: profile.username,
            createdAt: firstUnreadPost.createdAt,
            postId: firstUnreadPost.postId,
          }),
        }).catch(() => undefined);
      }
    }, { threshold: 0.1 });
    observer.observe(unreadPost);
    return () => observer.disconnect();
  }, [profile?.username, profile?.isObserver, isBulletinCollapsed, unreadBulletinPostKeys, bulletinPosts]);

  useEffect(() => {
    if (!profile) {
      setPinnedReaderUsername(null);
      setHoveredReaderUsername(null);
      setChatMessages([]);
      setTodayChatReaders([]);
      setChatPings([]);
      setMailboxMessages([]);
      setMailboxRecipient('');
      setMailboxDraft('');
      setChatDraft('');
      setChatTarget(null);
      setChatImageDraft('');
      chatDayKeyRef.current = '';
      chatLastIdRef.current = 0;
      chatStickToBottomRef.current = true;
    }
  }, [profile]);

  useEffect(() => {
    if (!profile?.username || profile.isObserver) {
      setTodayChatReaders([]);
      return;
    }

    let active = true;
    const loadReaders = () => {
      fetch(apiUrl(`/api/chat/readers?ts=${Date.now()}`), { cache: 'no-store' })
        .then((response) => {
          if (!response.ok) throw new Error('Unable to load readers');
          return response.json();
        })
        .then((data: unknown) => {
          if (!active || !Array.isArray(data)) return;
          setTodayChatReaders(data.filter((reader): reader is ChatReader =>
            typeof reader?.username === 'string'
            && typeof reader?.avatarIcon === 'string'
            && typeof reader?.avatarImageData === 'string'
          ));
        })
        .catch(() => undefined);
    };
    loadReaders();
    const interval = window.setInterval(loadReaders, 30000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [profile?.username, profile?.isObserver]);

  useEffect(() => {
    const feed = chatFeedRef.current;
    if (feed && chatStickToBottomRef.current) {
      feed.scrollTop = 0;
    }
  }, [chatMessages, isChatCollapsed]);

  useEffect(() => {
    profileFormRef.current = profileForm;
  }, [profileForm]);

  useEffect(() => {
    statusTextRef.current = statusText;
  }, [statusText]);

  useEffect(() => {
    avatarIconDraftRef.current = avatarIconDraft;
  }, [avatarIconDraft]);

  useEffect(() => {
    avatarImageDataRef.current = avatarImageData;
  }, [avatarImageData]);

  useEffect(() => {
    if (!profile?.username || profile.isObserver || !likeStorageKey) {
      setLikedBookSessionKeys(new Set());
      return;
    }

    const raw = window.sessionStorage.getItem(likeStorageKey);
    if (!raw) {
      setLikedBookSessionKeys(new Set());
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const next = new Set<string>();
        for (const entry of parsed) {
          if (typeof entry === 'string' && entry) {
            next.add(entry);
          }
        }
        setLikedBookSessionKeys(next);
        return;
      }
    } catch {
      // ignore malformed session storage payload
    }

    setLikedBookSessionKeys(new Set());
  }, [profile?.username, profile?.isObserver, likeStorageKey]);

  useEffect(() => {
    if (!profile?.username || profile.isObserver || !likeStorageKey) {
      return;
    }
    window.sessionStorage.setItem(likeStorageKey, JSON.stringify(Array.from(likedBookSessionKeys)));
  }, [likedBookSessionKeys, profile?.username, profile?.isObserver, likeStorageKey]);

  useEffect(() => {
    if (!feelingLikeStorageKey || profile?.isObserver) {
      setLikedFeelingSessionKeys(new Set());
      return;
    }
    try {
      const parsed = JSON.parse(window.sessionStorage.getItem(feelingLikeStorageKey) || '[]');
      setLikedFeelingSessionKeys(new Set(Array.isArray(parsed) ? parsed.filter((entry): entry is string => typeof entry === 'string') : []));
    } catch {
      setLikedFeelingSessionKeys(new Set());
    }
  }, [feelingLikeStorageKey, profile?.isObserver]);

  useEffect(() => {
    if (feelingLikeStorageKey && !profile?.isObserver) {
      window.sessionStorage.setItem(feelingLikeStorageKey, JSON.stringify(Array.from(likedFeelingSessionKeys)));
    }
  }, [feelingLikeStorageKey, likedFeelingSessionKeys, profile?.isObserver]);

  useEffect(() => {
    if (!bookListLikeStorageKey || profile?.isObserver) {
      setLikedBookListSessionKeys(new Set());
      return;
    }
    try {
      const parsed = JSON.parse(window.sessionStorage.getItem(bookListLikeStorageKey) || '[]');
      setLikedBookListSessionKeys(new Set(Array.isArray(parsed) ? parsed.filter((entry): entry is string => typeof entry === 'string') : []));
    } catch {
      setLikedBookListSessionKeys(new Set());
    }
  }, [bookListLikeStorageKey, profile?.isObserver]);

  useEffect(() => {
    if (bookListLikeStorageKey && !profile?.isObserver) {
      window.sessionStorage.setItem(bookListLikeStorageKey, JSON.stringify(Array.from(likedBookListSessionKeys)));
    }
  }, [bookListLikeStorageKey, likedBookListSessionKeys, profile?.isObserver]);

  useEffect(() => {
    if (!profile?.username || !bulletinLikeStorageKey) {
      setLikedBulletinSessionKeys(new Set());
      return;
    }

    const raw = window.sessionStorage.getItem(bulletinLikeStorageKey);
    if (!raw) {
      setLikedBulletinSessionKeys(new Set());
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const next = new Set<string>();
        for (const entry of parsed) {
          if (typeof entry === 'string' && entry) {
            next.add(entry);
          }
        }
        setLikedBulletinSessionKeys(next);
        return;
      }
    } catch {
      // ignore malformed payload
    }

    setLikedBulletinSessionKeys(new Set());
  }, [profile?.username, bulletinLikeStorageKey]);

  useEffect(() => {
    if (!profile?.username || !bulletinLikeStorageKey) {
      return;
    }
    window.sessionStorage.setItem(bulletinLikeStorageKey, JSON.stringify(Array.from(likedBulletinSessionKeys)));
  }, [likedBulletinSessionKeys, profile?.username, bulletinLikeStorageKey]);

  useEffect(() => {
    if (!profile?.username || !chatLikeStorageKey) {
      setLikedChatSessionKeys(new Set());
      return;
    }

    try {
      const parsed = JSON.parse(window.sessionStorage.getItem(chatLikeStorageKey) || '[]');
      if (Array.isArray(parsed)) {
        setLikedChatSessionKeys(new Set(parsed.filter((entry): entry is string => typeof entry === 'string' && Boolean(entry))));
        return;
      }
    } catch {
      // ignore malformed payload
    }

    setLikedChatSessionKeys(new Set());
  }, [profile?.username, chatLikeStorageKey]);

  useEffect(() => {
    if (!profile?.username || !chatLikeStorageKey) {
      return;
    }
    window.sessionStorage.setItem(chatLikeStorageKey, JSON.stringify(Array.from(likedChatSessionKeys)));
  }, [likedChatSessionKeys, profile?.username, chatLikeStorageKey]);

  useEffect(() => {
    if (!profile?.username || !statusLikeStorageKey) {
      setLikedStatusSessionKeys(new Set());
      return;
    }

    try {
      const parsed = JSON.parse(window.sessionStorage.getItem(statusLikeStorageKey) || '[]');
      if (Array.isArray(parsed)) {
        setLikedStatusSessionKeys(new Set(parsed.filter((entry): entry is string => typeof entry === 'string' && Boolean(entry))));
        return;
      }
    } catch {
      // ignore malformed payload
    }

    setLikedStatusSessionKeys(new Set());
  }, [profile?.username, statusLikeStorageKey]);

  useEffect(() => {
    if (!profile?.username || !statusLikeStorageKey) {
      return;
    }
    window.sessionStorage.setItem(statusLikeStorageKey, JSON.stringify(Array.from(likedStatusSessionKeys)));
  }, [likedStatusSessionKeys, profile?.username, statusLikeStorageKey]);

  useEffect(() => {
    if (profile) {
      const { books, currentBookIndex } = normalizeIncomingBooks(profile);
      setProfileForm((current) => ({
        ...current,
        books: profileToBookDrafts(books),
        editingBookIndex: currentBookIndex,
        recommendations: normalizeIncomingRecommendations(profile.recommendations),
        tbrBooks: normalizeIncomingTbrBooks(profile.tbrBooks),
        favoriteAuthors: profile.favoriteAuthors.join(', '),
        backgroundScene: current.backgroundScene || profile.backgroundScene || 'ocean-beach',
        customSceneImageData: profile.customSceneImageData || '',
      }));
      setStatusText(profile.status || 'Reading');
      setScenePreview(profile.backgroundScene || 'ocean-beach');
      setAvatarIconDraft((current) => current === '📚' ? (profile.avatarIcon || '📚') : current);
      setAvatarImageData(profile.avatarImageData || '');
      const nextPosition = toRenderedPosition(profile.positionX, profile.positionY, sceneRef.current?.clientWidth ?? 640, sceneRef.current?.clientHeight ?? 520);
      setAvatarPosition(nextPosition);
    }
  }, [profile]);

  useLayoutEffect(() => {
    if (profile?.username) {
      sceneRef.current?.scrollIntoView({ block: 'start' });
    }
  }, [profile?.username]);

  useEffect(() => {
    if (!profile) return;
    setProfileForm((current) => ({
      ...current,
      aboutMeBio: profile.aboutMeBio || '',
      aboutMeLink: profile.aboutMeLink || '',
      booksRead: profile.booksRead == null ? '' : String(profile.booksRead),
      readingGoal: profile.readingGoal == null ? '' : String(profile.readingGoal),
    }));
  }, [profile?.username]);

  useLayoutEffect(() => {
    selectedRecommendationItemRef.current?.scrollIntoView({ block: 'nearest' });
  }, [profileForm.editingRecommendationIndex]);

  useEffect(() => {
    if (!profile || profile.isObserver) {
      return;
    }

    const removedSessionKey = removedSessionStorageKey(profile.username);
    if (typeof window !== 'undefined' && window.localStorage.getItem(removedSessionKey) === '1') {
      setProfile(null);
      setHoveredReaderUsername(null);
      setUsername('');
      localStorage.removeItem('vwr-username');
      localStorage.removeItem('vwr-login-mode');
      localStorage.removeItem('vwr-avatar-position');
      return;
    }
  }, [profile?.username, profile?.isObserver]);

  useEffect(() => {
    void loadActiveReaderLimit();
    void loadObserverCount();
    void loadDailyStats();

    const tick = () => setBrowserNow(Date.now());
    tick();
    const interval = window.setInterval(tick, 30000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (profile) {
      refreshSceneData(profile.username);
      const interval = window.setInterval(() => {
        refreshSceneData(profile.username);
      }, 5000);
      return () => window.clearInterval(interval);
    }
  }, [profile?.username]);

  useEffect(() => {
    if (!profile) {
      return;
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshSceneData(profile.username);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
    };
  }, [profile?.username]);

  useEffect(() => {
    let isActive = true;

    const loadAnnouncement = () => {
      fetch(apiUrl(`/api/announcement?ts=${Date.now()}`), { cache: 'no-store' })
        .then((res) => res.json())
        .then((data: AnnouncementPayload) => {
          if (!isActive) {
            return;
          }
          const nextMessage = typeof data?.message === 'string' ? data.message.trim() : '';
          setAnnouncementMessage(nextMessage);
        })
        .catch(() => {
          if (isActive) {
            setAnnouncementMessage('');
          }
        });
    };

    loadAnnouncement();
    const interval = window.setInterval(loadAnnouncement, 30000);

    return () => {
      isActive = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!profile?.isObserver || !profile.username) {
      return;
    }

    void registerObserver(profile.username);
    const interval = window.setInterval(() => {
      void registerObserver(profile.username);
    }, 10000);
    return () => window.clearInterval(interval);
  }, [profile?.username, profile?.isObserver]);

  useEffect(() => {
    const sceneWidth = sceneRef.current?.clientWidth ?? 640;
    const sceneHeight = sceneRef.current?.clientHeight ?? 520;
    const normalizedPosition = toStoredPosition(avatarPosition, sceneWidth, sceneHeight);
    localStorage.setItem('vwr-avatar-position', JSON.stringify(normalizedPosition));
  }, [avatarPosition]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) {
      return;
    }

    const updatePositionForSceneSize = (nextWidth: number, nextHeight: number) => {
      const safeNextWidth = Math.max(1, Math.round(nextWidth));
      const safeNextHeight = Math.max(1, Math.round(nextHeight));
      const previousSize = sceneSizeRef.current;

      if (!previousSize) {
        sceneSizeRef.current = { width: safeNextWidth, height: safeNextHeight };
        return;
      }

      if (previousSize.width === safeNextWidth && previousSize.height === safeNextHeight) {
        return;
      }

      setAvatarPosition((currentPosition) => {
        const normalized = toStoredPosition(currentPosition, previousSize.width, previousSize.height);
        const remappedPosition = toRenderedPosition(normalized.x, normalized.y, safeNextWidth, safeNextHeight);
        return remappedPosition;
      });

      sceneSizeRef.current = { width: safeNextWidth, height: safeNextHeight };
    };

    const initialWidth = scene.clientWidth || 640;
    const initialHeight = scene.clientHeight || 520;
    sceneSizeRef.current = { width: initialWidth, height: initialHeight };

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        updatePositionForSceneSize(entry.contentRect.width, entry.contentRect.height);
      });

      observer.observe(scene);
      return () => {
        observer.disconnect();
      };
    }

    const handleWindowResize = () => {
      updatePositionForSceneSize(scene.clientWidth || 640, scene.clientHeight || 520);
    };

    window.addEventListener('resize', handleWindowResize);
    return () => {
      window.removeEventListener('resize', handleWindowResize);
    };
  }, [profile?.username]);

  useEffect(() => {
    if (profile || error) {
      setLoading(false);
    }
  }, [profile, error]);

  useEffect(() => {
    if (profile) {
      return;
    }

    setIsSceneImmersive(false);
    setIsSceneNativeFullscreen(false);
  }, [profile]);

  useEffect(() => {
    const fullscreenDocument = document as FullscreenDocument;

    const syncFullscreenState = () => {
      const sceneElement = sceneRef.current;
      const isNativeFullscreen = !!sceneElement
        && (document.fullscreenElement === sceneElement || fullscreenDocument.webkitFullscreenElement === sceneElement);

      setIsSceneNativeFullscreen(isNativeFullscreen);
      if (!isNativeFullscreen) {
        setIsSceneImmersive(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isSceneImmersive && !isSceneNativeFullscreen) {
        setIsSceneImmersive(false);
      }
    };

    document.addEventListener('fullscreenchange', syncFullscreenState);
    document.addEventListener('webkitfullscreenchange' as keyof DocumentEventMap, syncFullscreenState as EventListener);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreenState);
      document.removeEventListener('webkitfullscreenchange' as keyof DocumentEventMap, syncFullscreenState as EventListener);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSceneImmersive, isSceneNativeFullscreen]);

  useEffect(() => {
    const isSceneExpanded = isSceneImmersive || isSceneNativeFullscreen;
    document.body.classList.toggle('scene-immersive-body', isSceneExpanded);

    return () => {
      document.body.classList.remove('scene-immersive-body');
    };
  }, [isSceneImmersive, isSceneNativeFullscreen]);

  useEffect(() => {
    if (!expandedBulletinImage) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExpandedBulletinImage(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [expandedBulletinImage]);

  useEffect(() => {
    if (!profile) return;
    if (profile.isObserver) {
      const unregister = () => {
        void unregisterObserver(profile.username);
      };
      window.addEventListener('beforeunload', unregister);
      return () => {
        window.removeEventListener('beforeunload', unregister);
        unregister();
      };
    }

    return undefined;
  }, [profile?.username, profile?.isObserver]);

  useEffect(() => {
    if (!profile || profile.isObserver) {
      return undefined;
    }

    const deactivateOnUnload = () => {
      const endpoint = apiUrl(`/api/profile/${encodeURIComponent(profile.username)}/deactivate`);

      try {
        if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
          const payload = new Blob(['{}'], { type: 'application/json' });
          navigator.sendBeacon(endpoint, payload);
          return;
        }

        void fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: '{}',
          keepalive: true,
        });
      } catch {
        // Ignore unload-time network failures; inactivity fallback still applies server-side.
      }
    };

    window.addEventListener('beforeunload', deactivateOnUnload);
    return () => {
      window.removeEventListener('beforeunload', deactivateOnUnload);
    };
  }, [profile?.username, profile?.isObserver]);

  const syncLoginTimestampIfNeeded = async (nextProfile: Profile | null) => {
    if (!nextProfile || nextProfile.isObserver) {
      return;
    }

    if (normalizeLoginTime(nextProfile.loginTimeUtc) > 0) {
      return;
    }

    const loginTimeUtc = Date.now();
    try {
      const response = await fetch(apiUrl(`/api/profile/${encodeURIComponent(nextProfile.username)}?ts=${Date.now()}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loginTimeUtc,
          isActive: true,
        }),
      });
      const data = await response.json().catch(() => null);
      if (response.ok && data?.loginTimeUtc !== undefined) {
        setProfile((current) => (current ? { ...current, loginTimeUtc: Number(data.loginTimeUtc) } : current));
      }
    } catch {
      // ignore login timestamp sync failures for now; the app still shows the active reader.
    }
  };

  const loadProfile = (name: string, avoidOverlap = false): Promise<{ joined: boolean; reason?: 'active-limit' | 'error'; error?: string }> => {
    const sessionVersion = ++sessionVersionRef.current;
    setLoading(true);
    setError('');

    return fetch(apiUrl(`/api/profile/${encodeURIComponent(name)}?ts=${Date.now()}`), { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(data?.error || 'Unable to reach backend.');
        }
        return data;
      })
      .then(async (data) => {
        if (sessionVersion !== sessionVersionRef.current) {
          return { joined: false };
        }

        if (data?.error) {
          setError(data.error);
          return { joined: false, reason: 'error' as const, error: data.error };
        }

        if (data?.isActive === false) {
          const errorMessage = 'This reader has been removed or is no longer active.';
          setError(errorMessage);
          setProfile(null);
          setHoveredReaderUsername(null);
          setUsername('');
          localStorage.removeItem('vwr-username');
          localStorage.removeItem('vwr-login-mode');
          localStorage.removeItem('vwr-avatar-position');
          return { joined: false, reason: 'error' as const, error: errorMessage };
        }

        if (avoidOverlap) {
          try {
            const response = await fetch(apiUrl(`/api/profiles?ts=${Date.now()}`), { cache: 'no-store' });
            const readers: unknown = response.ok ? await response.json() : null;
            if (sessionVersion !== sessionVersionRef.current) return { joined: false };
            if (Array.isArray(readers)) {
              const sceneWidth = sceneRef.current?.clientWidth ?? Math.min(1200, Math.max(0, window.innerWidth - 48));
              const sceneHeight = sceneRef.current?.clientHeight ?? Math.max(520, sceneWidth * 10 / 16);
              const preferred = toRenderedPosition(normalizeIncomingPosition(data.positionX), normalizeIncomingPosition(data.positionY), sceneWidth, sceneHeight);
              const occupied = readers.filter((reader) => reader?.username && reader.username.toLowerCase() !== String(data.username || name).toLowerCase()).map((reader) =>
                ({ position: toRenderedPosition(normalizeIncomingPosition(reader.positionX), normalizeIncomingPosition(reader.positionY), sceneWidth, sceneHeight), labelLength: formatReaderBadgeLabel(reader.username, reader.status).length }));
              const next = chooseJoinPosition(preferred, occupied, sceneWidth, sceneHeight, AVATAR_SIZE, formatReaderBadgeLabel(name, data.status).length);
              if (next.x !== preferred.x || next.y !== preferred.y) {
                const position = toStoredPosition(next, sceneWidth, sceneHeight);
                const update = await fetch(apiUrl(`/api/profile/${encodeURIComponent(name)}?ts=${Date.now()}`), {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ positionX: position.x, positionY: position.y }),
                });
                if (update.ok) {
                  data.positionX = position.x;
                  data.positionY = position.y;
                }
              }
            }
          } catch {}
          if (sessionVersion !== sessionVersionRef.current) return { joined: false };
        }

        setError('');
        localStorage.setItem('vwr-login-mode', 'reader');
        const normalizedIncoming = normalizeIncomingBooks(data as Partial<Profile>);
        const selectedBook = normalizedIncoming.books[normalizedIncoming.currentBookIndex] ?? normalizedIncoming.books[0];
        const normalizedProfile = {
          ...data,
          books: normalizedIncoming.books,
          currentBookIndex: normalizedIncoming.currentBookIndex,
          currentBook: selectedBook?.title ?? data.currentBook,
          currentAuthor: selectedBook?.author ?? data.currentAuthor,
          currentPage: selectedBook?.currentProgress ?? data.currentPage,
          totalPageCount: selectedBook?.totalProgress ?? data.totalPageCount,
          progressMode: selectedBook?.progressMode ?? data.progressMode,
          isObserver: false,
        };
        setProfile((current) => (current ? { ...current, ...normalizedProfile, avatarIcon: data.avatarIcon || current.avatarIcon, avatarImageData: data.avatarImageData || current.avatarImageData || '' } : { ...normalizedProfile, avatarImageData: data.avatarImageData || '' }));
        setAvatarImageData(data.avatarImageData || '');
        if (normalizeLoginTime(data.loginTimeUtc) === 0) {
          void syncLoginTimestampIfNeeded(normalizedProfile);
        }
        if (data.positionX !== undefined && data.positionY !== undefined) {
          const normalizedX = normalizeIncomingPosition(data.positionX);
          const normalizedY = normalizeIncomingPosition(data.positionY);
          setAvatarPosition(toRenderedPosition(normalizedX, normalizedY, sceneRef.current?.clientWidth ?? 640, sceneRef.current?.clientHeight ?? 520));
        }
        const celebrationDate = new Date();
        const holidayMessage = holidayMessageForDate(celebrationDate);
        const isHolidayCelebration = Boolean(holidayMessage);
        startCelebration(holidayMessage ?? welcomeMessageForDate(name, celebrationDate), {
          isLong: isHolidayCelebration,
          fireworks: isHolidayCelebration,
          extraConfetti: !isHolidayCelebration,
        });
        return { joined: true };
      })
      .catch((error) => {
        if (sessionVersion === sessionVersionRef.current) {
          const errorMessage = error instanceof Error ? error.message : 'Unable to reach backend.';
          setError(errorMessage);
        }
        return {
          joined: false,
          reason: error instanceof Error && error.message.includes('Active reader limit') ? 'active-limit' as const : 'error' as const,
          error: error instanceof Error ? error.message : 'Unable to reach backend.',
        };
      })
      .finally(() => {
        if (sessionVersion === sessionVersionRef.current) {
          setLoading(false);
        }
      });
  };

  const loadActiveReaderLimit = () => {
    fetch(apiUrl(`/api/active-reader-limit?ts=${Date.now()}`), { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.limit === 'number' && Number.isFinite(data.limit) && data.limit > 0) {
          setActiveReaderLimit(data.limit);
        }
      })
      .catch(() => undefined);
  };

  const loadObserverCount = () => {
    fetch(apiUrl(`/api/observers?ts=${Date.now()}`), { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.count === 'number' && Number.isFinite(data.count) && data.count >= 0) {
          setObserverCount(data.count);
        }
      })
      .catch(() => undefined);
  };

  const loadDailyStats = () => {
    fetch(apiUrl(`/api/stats/daily?ts=${Date.now()}`), { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: DailyStatsPayload) => {
        if (typeof data?.dailyVisits === 'number' && Number.isFinite(data.dailyVisits) && data.dailyVisits >= 0) {
          setDailyVisits(Math.floor(data.dailyVisits));
        }
        if (typeof data?.dailyUsers === 'number' && Number.isFinite(data.dailyUsers) && data.dailyUsers >= 0) {
          setDailyUsers(Math.floor(data.dailyUsers));
        }
        if (typeof data?.totalReadingMinutes === 'number' && Number.isFinite(data.totalReadingMinutes) && data.totalReadingMinutes >= 0) {
          setTotalReadingMinutes(Math.floor(data.totalReadingMinutes));
        }
        if (typeof data?.activeReaderLimit === 'number' && Number.isFinite(data.activeReaderLimit) && data.activeReaderLimit > 0) {
          setActiveReaderLimit(Math.floor(data.activeReaderLimit));
        }
        if (typeof data?.observers === 'number' && Number.isFinite(data.observers) && data.observers >= 0) {
          setObserverCount(Math.floor(data.observers));
        }
        if (Array.isArray(data?.topReaders)) {
          setTopDailyReaders(data.topReaders.slice(0, 3));
        }
      })
      .catch(() => undefined);
  };

  const registerDailyVisit = async (name: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return;
    }

    try {
      const response = await fetch(apiUrl(`/api/stats/visit?ts=${Date.now()}`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: trimmedName }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        return;
      }

      if (typeof data?.dailyVisits === 'number' && Number.isFinite(data.dailyVisits) && data.dailyVisits >= 0) {
        setDailyVisits(Math.floor(data.dailyVisits));
      }
      if (typeof data?.dailyUsers === 'number' && Number.isFinite(data.dailyUsers) && data.dailyUsers >= 0) {
        setDailyUsers(Math.floor(data.dailyUsers));
      }
      if (typeof data?.totalReadingMinutes === 'number' && Number.isFinite(data.totalReadingMinutes) && data.totalReadingMinutes >= 0) {
        setTotalReadingMinutes(Math.floor(data.totalReadingMinutes));
      }
    } catch {
      // ignore analytics failures so login flow is unaffected
    }
  };

  const loadBulletinPosts = () => {
    fetch(apiUrl('/api/bulletin/posts'))
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) {
          return;
        }
        const normalized = data
          .map((entry) => normalizeBulletinPost(entry))
          .filter((entry): entry is BulletinPost => Boolean(entry));
        const reader = profileRef.current;
        if (reader && !reader.isObserver) {
          const currentKeys = new Set(normalized.map((post) => `${post.dayKey}:${post.postId}`));
          const tracking = bulletinPostTrackingRef.current;
          if (!tracking || tracking.username !== reader.username) {
            bulletinPostTrackingRef.current = { username: reader.username, postKeys: currentKeys };
            const lastViewedAt = reader.bulletinLastViewedAt ?? 0;
            const lastViewedPostId = reader.bulletinLastViewedPostId ?? 0;
            const unreadKeys = normalized
              .filter((post) => post.author !== reader.username
                && (post.createdAt > lastViewedAt || (post.createdAt === lastViewedAt && post.postId > lastViewedPostId)))
              .map((post) => `${post.dayKey}:${post.postId}`);
            if (unreadKeys.length > 0) {
              setUnreadBulletinPostKeys(new Set(unreadKeys));
            }
          } else {
            const newPostKeys = normalized
              .filter((post) => post.author !== reader.username && !tracking.postKeys.has(`${post.dayKey}:${post.postId}`))
              .map((post) => `${post.dayKey}:${post.postId}`);
            const knownPostKeys = new Set([...tracking.postKeys, ...currentKeys]);
            bulletinPostTrackingRef.current = { username: reader.username, postKeys: knownPostKeys };
            if (newPostKeys.length > 0) {
              setUnreadBulletinPostKeys((current) => new Set([...current, ...newPostKeys]));
            }
            setUnreadBulletinPostKeys((current) => new Set([...current].filter((key) => currentKeys.has(key))));
          }
        }
        setBulletinPosts(normalized);
      })
      .catch(() => undefined);
  };

  const loadChatMessages = () => {
    const requestDay = chatDayKeyRef.current;
    const requestAfter = chatLastIdRef.current;

    fetch(apiUrl(`/api/chat/messages?day=${encodeURIComponent(requestDay)}&after=${requestAfter}&ts=${Date.now()}`), { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!data || typeof data.dayKey !== 'string' || !Array.isArray(data.messages)) {
          return;
        }
        const incoming = (data.messages as unknown[])
          .map((entry) => normalizeChatMessage(entry))
          .filter((entry): entry is ChatMessage => Boolean(entry));

        if (data.dayKey !== chatDayKeyRef.current) {
          chatDayKeyRef.current = data.dayKey;
          chatLastIdRef.current = incoming.reduce((max, entry) => Math.max(max, entry.messageId), 0);
          setChatMessages(incoming);
          return;
        }

        if (incoming.length > 0) {
          chatLastIdRef.current = incoming.reduce((max, entry) => Math.max(max, entry.messageId), chatLastIdRef.current);
        }
        const liveIds = Array.isArray(data.messageIds) ? new Set<number>((data.messageIds as unknown[]).map((id) => Number(id))) : null;
        const likeCounts = data.likeCounts && typeof data.likeCounts === 'object' ? data.likeCounts as Record<string, unknown> : null;
        setChatMessages((current) => {
          const known = new Set(current.map((entry) => entry.messageId));
          const fresh = incoming.filter((entry) => !known.has(entry.messageId));
          const kept = liveIds ? current.filter((entry) => liveIds.has(entry.messageId)) : current;
          let countsChanged = false;
          const synced = likeCounts
            ? kept.map((entry) => {
              const latest = likeCounts[String(entry.messageId)];
              if (latest === undefined) {
                return entry;
              }
              const nextCount = normalizeLikeCount(latest);
              if (nextCount === entry.likeCount) {
                return entry;
              }
              countsChanged = true;
              return { ...entry, likeCount: nextCount };
            })
            : kept;
          if (fresh.length === 0 && kept.length === current.length && !countsChanged) {
            return current;
          }
          return [...synced, ...fresh].sort((a, b) => a.messageId - b.messageId);
        });
      })
      .catch(() => undefined);
  };

  const loadChatPings = (name: string) => {
    fetch(apiUrl(`/api/chat/pings/${encodeURIComponent(name)}?ts=${Date.now()}`), { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!data || !Array.isArray(data.pings)) {
          return;
        }
        const next: ChatPing[] = (data.pings as Array<Record<string, unknown>>)
          .filter((entry) => typeof entry?.fromUsername === 'string' && entry.fromUsername)
          .map((entry) => ({
            fromUsername: String(entry.fromUsername),
            bookTitle: typeof entry.bookTitle === 'string' ? entry.bookTitle : '',
            createdAt: Number(entry.createdAt) || 0,
          }));
        setChatPings((current) => (
          current.length === next.length && current.every((ping, index) => ping.fromUsername === next[index].fromUsername && ping.createdAt === next[index].createdAt)
            ? current
            : next
        ));
      })
      .catch(() => undefined);
  };

  const loadMailboxMessages = (name: string) => {
    fetch(apiUrl(`/api/mail/messages/${encodeURIComponent(name)}?ts=${Date.now()}`), { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load mailbox');
        return response.json();
      })
      .then((data: unknown) => {
        if (!data || !Array.isArray((data as { messages?: unknown[] }).messages)) return;
        const nextMessages = (data as { messages: Array<Record<string, unknown>> }).messages
          .filter((message) => typeof message?.messageId === 'string'
            && typeof message?.fromUsername === 'string'
            && typeof message?.toUsername === 'string'
            && typeof message?.text === 'string')
          .map((message): MailboxMessage => ({
            messageId: String(message.messageId),
            fromUsername: String(message.fromUsername),
            toUsername: String(message.toUsername),
            text: String(message.text),
            createdAt: Number(message.createdAt) || 0,
            readAt: message.readAt === null || message.readAt === undefined ? null : Number(message.readAt) || 0,
          }));
        if (profileRef.current?.username.toLowerCase() !== name.toLowerCase()) return;
        setMailboxMessages((current) => {
          const currentMessages = new Map(current.map((message) => [message.messageId, message]));
          return nextMessages.map((message) => {
            const existing = currentMessages.get(message.messageId);
            return existing?.readAt !== null && existing?.readAt !== undefined
              ? { ...message, readAt: existing.readAt }
              : message;
          });
        });
      })
      .catch(() => undefined);
  };

  useEffect(() => {
    if (!profile?.username || profile.isObserver) {
      setMailboxMessages([]);
      return;
    }

    const username = profile.username;
    const load = () => loadMailboxMessages(username);
    load();
    const interval = window.setInterval(load, 30000);
    return () => window.clearInterval(interval);
  }, [profile?.username, profile?.isObserver]);

  const refreshSceneData = (usernameOverride?: string) => {
    void loadActiveReaderLimit();
    void loadObserverCount();
    void loadDailyStats();
    void loadBulletinPosts();

    const currentReader = profileRef.current;
    if (currentReader && !currentReader.isObserver) {
      void loadChatMessages();
      void loadChatPings(usernameOverride ?? currentReader.username);
    }

    const attempts = [0, 150, 400, 1000];
    attempts.forEach((delay, index) => {
      window.setTimeout(() => {
        void loadOtherReaders(usernameOverride ?? profileRef.current?.username ?? profile?.username);
      }, delay + index * 100);
    });
  };

  const registerObserver = async (name: string) => {
    try {
      const response = await fetch(apiUrl(`/api/observers?ts=${Date.now()}`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: name }),
      });
      const data = await response.json().catch(() => null);
      if (data?.count !== undefined) {
        setObserverCount(data.count);
      }
    } catch {
      // ignore observer registration errors for now
    }
  };

  const unregisterObserver = async (name: string) => {
    try {
      const response = await fetch(apiUrl(`/api/observers/${encodeURIComponent(name)}?ts=${Date.now()}`), {
        method: 'DELETE',
      });
      const data = await response.json().catch(() => null);
      if (data?.count !== undefined) {
        setObserverCount(data.count);
      }
    } catch {
      // ignore observer cleanup errors for now
    }
  };

  const loadOtherReaders = (activeUsernameOverride?: string) => {
    const activeUsername = activeUsernameOverride ?? profileRef.current?.username ?? profile?.username;
    const requestVersion = ++pollVersionRef.current;
    const sceneWidth = sceneRef.current?.clientWidth ?? 640;
    const sceneHeight = sceneRef.current?.clientHeight ?? 520;

    fetch(apiUrl('/api/profiles'))
      .then((res) => res.json())
      .then((data) => {
        if (requestVersion !== pollVersionRef.current) {
          return;
        }

        if (Array.isArray(data)) {
          // Own count is kept out of `profile` so a like never resets the editing form.
          const mine = data.find((item) => item.username?.toLowerCase() === activeUsername?.toLowerCase());
          if (mine) {
            setMyStatusLikeCount(normalizeLikeCount(mine.statusLikeCount));
            setMySceneBooks({ username: mine.username, books: normalizeIncomingBooks(mine).books });
          }
          const normalized = data
            .filter((item) => item.username?.toLowerCase() !== activeUsername?.toLowerCase())
            .map((item) => ({
              ...item,
              positionX: normalizeIncomingPosition(item.positionX),
              positionY: normalizeIncomingPosition(item.positionY),
            }));
          setOtherReaders(normalized.filter((reader) => reader.username));
        }
      })
      .catch(() => undefined);
  };

  const persistAvatarPosition = async (nextPosition: { x: number; y: number }) => {
    const currentProfile = profileRef.current ?? profile;
    if (!currentProfile || currentProfile.isObserver) {
      return null;
    }

    const sceneWidth = sceneRef.current?.clientWidth ?? 640;
    const sceneHeight = sceneRef.current?.clientHeight ?? 520;
    const normalizedPosition = toStoredPosition(nextPosition, sceneWidth, sceneHeight);

    try {
      const response = await fetch(apiUrl(`/api/profile/${encodeURIComponent(currentProfile.username)}?ts=${Date.now()}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          positionX: normalizedPosition.x,
          positionY: normalizedPosition.y,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to update location.');
        return null;
      }

      if (data?.positionX !== undefined && data?.positionY !== undefined) {
        setProfile((current) => (current ? { ...current, positionX: normalizeIncomingPosition(data.positionX), positionY: normalizeIncomingPosition(data.positionY) } : current));
      }
      loadOtherReaders();
      return data;
    } catch {
      setError('Unable to update location.');
      return null;
    }
  };

  const persistProfile = async (
    overrides: Partial<Profile> = {},
    mode: 'all' | 'status' | 'books' | 'aboutMe' | 'avatar' | 'recommendations' | 'tbr' | 'scene' = 'all',
  ) => {
    const currentProfile = profileRef.current ?? profile;
    const currentProfileForm = profileFormRef.current;
    if (!currentProfile) return null;

    if (mode === 'all' && sceneSaveTimerRef.current !== null) {
      window.clearTimeout(sceneSaveTimerRef.current);
      sceneSaveTimerRef.current = null;
    }

    if (currentProfile.isObserver) {
      return null;
    }

    const removedSessionKey = removedSessionStorageKey(currentProfile.username);
    if (typeof window !== 'undefined' && window.localStorage.getItem(removedSessionKey) === '1') {
      setProfile(null);
      setHoveredReaderUsername(null);
      setUsername('');
      localStorage.removeItem('vwr-username');
      localStorage.removeItem('vwr-login-mode');
      localStorage.removeItem('vwr-avatar-position');
      return null;
    }

    const sessionVersion = sessionVersionRef.current;
    const shouldSendBooks = mode === 'all' || mode === 'books';
    const shouldSendRecommendations = mode === 'all' || mode === 'recommendations';
    const shouldSendTbr = mode === 'all' || mode === 'tbr';
    const shouldSendStatus = mode === 'all' || mode === 'status';
    const shouldSendFullProfile = mode === 'all';
    const shouldSendScene = mode === 'scene';
    const shouldSendAboutMe = mode === 'all' || mode === 'aboutMe';
    const shouldSendAvatar = mode === 'avatar';

    const normalizedBooks: ProfileBook[] = [];
    let safeCurrentBookIndex = clampBookIndex(currentProfileForm.editingBookIndex);
    let selectedBook = currentProfile.books?.[safeCurrentBookIndex] ?? currentProfile.books?.[0];

    if (shouldSendBooks) {
      for (let index = 0; index < currentProfileForm.books.length; index += 1) {
        const draft = currentProfileForm.books[index];
        const draftMode = progressModeForFormat(draft.format);
        const currentProgress = parseDraftProgress(draft.currentProgress, draftMode);
        const totalProgress = parseDraftProgress(draft.totalProgress, draftMode);

        if (currentProgress === null || totalProgress === null) {
          const slotLabel = BOOK_SLOT_OPTIONS.find((slot) => slot.index === index)?.label || `Book ${index + 1}`;
          setError(draftMode === 'audio'
            ? `${slotLabel} progress must be minutes or h/m format (e.g. 5h5m).`
            : `${slotLabel} progress must be a valid non-negative page count.`);
          return null;
        }

        normalizedBooks.push({
          title: draft.title,
          author: draft.author,
          imageData: draft.imageData,
          feeling: draft.feeling.replace(/[\r\n]+/g, ' ').slice(0, 160),
          currentRating: normalizeRating(draft.currentRating ?? 0),
          likeCount: normalizeLikeCount(currentProfile.books?.[index]?.likeCount ?? 0),
          format: draft.format,
          progressMode: draftMode,
          currentProgress,
          totalProgress,
        });
      }

      safeCurrentBookIndex = clampBookIndex(currentProfileForm.editingBookIndex);
      selectedBook = safeCurrentBookIndex === BETWEEN_BOOKS_INDEX
        ? { ...createDefaultBook(0), title: BETWEEN_BOOKS_TITLE }
        : normalizedBooks[safeCurrentBookIndex] ?? normalizedBooks[0];
    }

    const favoriteAuthors = currentProfileForm.favoriteAuthors
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
    const nextStatus = statusTextRef.current.trim() || 'Reading';
    const latestAvatarImageData = avatarImageDataRef.current;
    const draftAvatarImageData = typeof latestAvatarImageData === 'string' ? latestAvatarImageData : currentProfile.avatarImageData || '';
    const nextAvatarIcon = overrides.avatarIcon ?? avatarIconDraftRef.current ?? currentProfile.avatarIcon ?? '📚';
    const nextAvatarImageData = draftAvatarImageData;
    const sceneWidth = sceneRef.current?.clientWidth ?? 640;
    const sceneHeight = sceneRef.current?.clientHeight ?? 520;
    const normalizedAvatarPosition = toStoredPosition(avatarPosition, sceneWidth, sceneHeight);
    const payload: Record<string, unknown> = {};

    if (shouldSendBooks) {
      payload.books = normalizedBooks;
      payload.currentBookIndex = safeCurrentBookIndex;
      payload.currentBook = selectedBook?.title ?? currentProfile.currentBook;
      payload.currentAuthor = selectedBook?.author ?? currentProfile.currentAuthor;
      payload.currentPage = selectedBook?.currentProgress ?? currentProfile.currentPage;
      payload.totalPageCount = selectedBook?.totalProgress ?? currentProfile.totalPageCount;
      payload.progressMode = selectedBook?.progressMode ?? currentProfile.progressMode;
      if (safeCurrentBookIndex === BETWEEN_BOOKS_INDEX) {
        payload.currentBook = BETWEEN_BOOKS_TITLE;
        payload.currentAuthor = '';
        payload.currentPage = 0;
        payload.totalPageCount = 0;
        payload.progressMode = 'pages';
      }
    }

    const recommendationsToSave = normalizeIncomingRecommendations(currentProfileForm.recommendations)
      .filter((recommendation) => recommendation.title.trim());
    const tbrBooksToSave = normalizeIncomingTbrBooks(currentProfileForm.tbrBooks);
    if (shouldSendRecommendations) {
      payload.recommendations = recommendationsToSave;
    }
    if (shouldSendTbr) {
      payload.tbrBooks = tbrBooksToSave;
    }

    if (shouldSendStatus) {
      payload.status = nextStatus;
    }

    if (shouldSendFullProfile || shouldSendScene) {
      payload.backgroundScene = overrides.backgroundScene ?? currentProfileForm.backgroundScene ?? currentProfile.backgroundScene ?? 'ocean-beach';
      payload.customSceneImageData = overrides.customSceneImageData ?? currentProfileForm.customSceneImageData ?? currentProfile.customSceneImageData ?? '';
    }

    if (shouldSendFullProfile) {
      payload.favoriteAuthors = favoriteAuthors;
      payload.avatarIcon = nextAvatarIcon;
      payload.avatarImageData = nextAvatarImageData;
      payload.positionX = overrides.positionX !== undefined ? overrides.positionX : normalizedAvatarPosition.x;
      payload.positionY = overrides.positionY !== undefined ? overrides.positionY : normalizedAvatarPosition.y;
    }

    if (shouldSendAvatar) {
      payload.avatarIcon = nextAvatarIcon;
      payload.avatarImageData = nextAvatarImageData;
    }

    if (shouldSendAboutMe) {
      payload.aboutMeBio = (overrides.aboutMeBio ?? currentProfileForm.aboutMeBio).trim().slice(0, 280);
      payload.aboutMeLink = (overrides.aboutMeLink ?? currentProfileForm.aboutMeLink).trim().slice(0, 500);
      payload.booksRead = overrides.booksRead !== undefined ? overrides.booksRead : currentProfileForm.booksRead === '' ? null : Number(currentProfileForm.booksRead);
      payload.readingGoal = overrides.readingGoal !== undefined ? overrides.readingGoal : currentProfileForm.readingGoal === '' ? null : Number(currentProfileForm.readingGoal);
    }

    if (overrides.positionX !== undefined) {
      payload.positionX = overrides.positionX;
    }

    if (overrides.positionY !== undefined) {
      payload.positionY = overrides.positionY;
    }

    if (overrides.isActive !== undefined) {
      payload.isActive = overrides.isActive;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(apiUrl(`/api/profile/${encodeURIComponent(currentProfile.username)}?ts=${Date.now()}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to update profile.');
        if (overrides.isActive === true || currentProfile.isActive === false) {
          setProfile(null);
          setHoveredReaderUsername(null);
          setUsername('');
          localStorage.removeItem('vwr-username');
        }
        return null;
      }

      if (data?.isActive === false) {
        setProfile(null);
        setHoveredReaderUsername(null);
        setUsername('');
        localStorage.removeItem('vwr-username');
        localStorage.removeItem('vwr-login-mode');
        localStorage.removeItem('vwr-avatar-position');
        return null;
      }

      if (suppressProfileStateRef.current || sessionVersion !== sessionVersionRef.current) {
        suppressProfileStateRef.current = false;
        return data;
      }

      const savedScene = data?.backgroundScene || currentProfileForm.backgroundScene || currentProfile.backgroundScene || 'ocean-beach';
      const normalizedIncoming = normalizeIncomingBooks(data as Partial<Profile>);
      const recommendationFallback = shouldSendRecommendations ? recommendationsToSave : currentProfile.recommendations;
      const normalizedRecommendations = normalizeIncomingRecommendations(data?.recommendations ?? recommendationFallback);
      const tbrFallback = shouldSendTbr ? tbrBooksToSave : currentProfile.tbrBooks;
      const normalizedTbrBooks = normalizeIncomingTbrBooks(data?.tbrBooks ?? tbrFallback);
      const savedBook = normalizedIncoming.books[normalizedIncoming.currentBookIndex] ?? normalizedIncoming.books[0];
      const persistedAvatarImageData = typeof data?.avatarImageData === 'string'
        ? data.avatarImageData
        : (draftAvatarImageData ?? currentProfile.avatarImageData ?? '');
      const persistedCustomSceneImageData = typeof data?.customSceneImageData === 'string'
        ? data.customSceneImageData
        : (overrides.customSceneImageData ?? currentProfile.customSceneImageData ?? '');
      setProfile((current) => {
        const merged = {
          ...(current ?? {}),
          ...data,
          books: normalizedIncoming.books,
          recommendations: normalizedRecommendations,
          tbrBooks: normalizedTbrBooks,
          currentBookIndex: normalizedIncoming.currentBookIndex,
          currentBook: savedBook?.title ?? data?.currentBook,
          currentAuthor: savedBook?.author ?? data?.currentAuthor,
          currentPage: savedBook?.currentProgress ?? data?.currentPage,
          totalPageCount: savedBook?.totalProgress ?? data?.totalPageCount,
          progressMode: savedBook?.progressMode ?? data?.progressMode,
          backgroundScene: savedScene,
          customSceneImageData: persistedCustomSceneImageData,
          avatarImageData: persistedAvatarImageData,
        };
        return {
          ...merged,
          avatarIcon: data.avatarIcon || nextAvatarIcon || current?.avatarIcon || merged.avatarIcon,
        } as Profile;
      });
      if (shouldSendFullProfile) {
        setAvatarIconDraft(data?.avatarIcon || nextAvatarIcon || currentProfile.avatarIcon || '📚');
        setAvatarImageData(persistedAvatarImageData);
        setProfileForm((current) => ({
          ...current,
          books: profileToBookDrafts(normalizedIncoming.books),
          editingBookIndex: normalizedIncoming.currentBookIndex,
          recommendations: normalizedRecommendations,
          tbrBooks: normalizedTbrBooks,
          backgroundScene: savedScene,
          aboutMeBio: data?.aboutMeBio || '',
          aboutMeLink: data?.aboutMeLink || '',
          booksRead: data?.booksRead == null ? '' : String(data.booksRead),
          readingGoal: data?.readingGoal == null ? '' : String(data.readingGoal),
        }));
        setScenePreview(savedScene);
      } else if (shouldSendScene) {
        setProfileForm((current) => ({
          ...current,
          backgroundScene: savedScene,
          customSceneImageData: persistedCustomSceneImageData,
        }));
        setScenePreview(savedScene);
      } else if (shouldSendRecommendations) {
        setProfileForm((current) => ({
          ...current,
          recommendations: normalizedRecommendations,
          editingRecommendationIndex: Math.min(current.editingRecommendationIndex, Math.max(0, normalizedRecommendations.length - 1)),
        }));
      } else if (shouldSendTbr) {
        setProfileForm((current) => ({
          ...current,
          tbrBooks: normalizedTbrBooks,
        }));
      } else if (shouldSendAvatar) {
        setAvatarIconDraft(data?.avatarIcon || nextAvatarIcon || currentProfile.avatarIcon || '📚');
        setAvatarImageData(persistedAvatarImageData);
      } else if (shouldSendAboutMe) {
        setProfileForm((current) => ({
          ...current,
          aboutMeBio: data?.aboutMeBio || '',
          aboutMeLink: data?.aboutMeLink || '',
          booksRead: data?.booksRead == null ? '' : String(data.booksRead),
          readingGoal: data?.readingGoal == null ? '' : String(data.readingGoal),
        }));
      } else if (shouldSendBooks) {
        setProfileForm((current) => ({
          ...current,
          books: profileToBookDrafts(normalizedIncoming.books),
          editingBookIndex: normalizedIncoming.currentBookIndex,
        }));
      }
      loadOtherReaders();
      return data;
    } catch {
      setError('Unable to reach backend.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;

    await persistProfile();
  };

  const saveStatusAndMood = async () => {
    if (!profile || profile.isObserver) {
      return;
    }
    await persistProfile({}, 'status');
  };

  const saveAvatar = async () => {
    if (!profile || profile.isObserver) return;
    await persistProfile({
      avatarIcon: avatarIconDraft,
      avatarImageData,
    }, 'avatar');
  };

  const saveAboutMe = async () => {
    if (!profile || profile.isObserver) {
      return;
    }
    if (profileForm.aboutMeLink.trim() && !safeExternalUrl(profileForm.aboutMeLink)) {
      setError('Link must be a valid http or https URL.');
      return;
    }
    await persistProfile({
      aboutMeBio: profileForm.aboutMeBio,
      aboutMeLink: profileForm.aboutMeLink,
      booksRead: profileForm.booksRead === '' ? null : Number(profileForm.booksRead),
      readingGoal: profileForm.readingGoal === '' ? null : Number(profileForm.readingGoal),
    }, 'aboutMe');
  };

  const saveBookInformation = async () => {
    if (!profile || profile.isObserver) {
      return;
    }
    await persistProfile({}, 'books');
  };

  const saveRecommendations = async () => {
    if (!profile || profile.isObserver) {
      return;
    }
    await persistProfile({}, 'recommendations');
  };

  const saveTbrBooks = async () => {
    if (!profile || profile.isObserver) return;
    await persistProfile({}, 'tbr');
  };

  const saveSelectedScene = async (sceneValue: string) => {
    if (!profile || profile.isObserver) return;
    await persistProfile({ backgroundScene: sceneValue }, 'scene');
  };

  const addRecommendation = (copyCurrentBook: boolean, sourceBookIndex = safeEditingBookIndex) => {
    const currentBook = profileForm.books[sourceBookIndex];
    const currentBookMode = currentBook ? progressModeForFormat(currentBook.format) : 'pages';
    const nextRecommendation: ProfileBookRecommendation = copyCurrentBook && currentBook
      ? {
        title: currentBook.title.slice(0, 200),
        author: currentBook.author.slice(0, 120),
        imageData: currentBook.imageData,
        length: currentBookMode === 'pages'
          ? normalizeRecommendationLength(parseDraftProgress(currentBook.totalProgress, currentBookMode))
          : '',
        bookReview: currentBook.feeling.slice(0, 1000),
        rating: normalizeRating(currentBook.currentRating),
      }
      : { title: '', author: '', imageData: '', length: '', bookReview: '', rating: 0 };
    setProfileForm((current) => ({
      ...current,
      recommendations: [nextRecommendation, ...current.recommendations],
      editingRecommendationIndex: 0,
    }));
  };

  const moveRecommendation = (direction: -1 | 1) => {
    setProfileForm((current) => {
      const sourceIndex = Math.max(0, Math.min(current.editingRecommendationIndex, current.recommendations.length - 1));
      const targetIndex = sourceIndex + direction;
      if (targetIndex < 0 || targetIndex >= current.recommendations.length) {
        return current;
      }
      const recommendations = [...current.recommendations];
      [recommendations[sourceIndex], recommendations[targetIndex]] = [recommendations[targetIndex], recommendations[sourceIndex]];
      return { ...current, recommendations, editingRecommendationIndex: targetIndex };
    });
  };

  const deleteRecommendation = () => {
    setProfileForm((current) => {
      const recommendations = current.recommendations.filter((_book, index) => index !== safeRecommendationIndex);
      return {
        ...current,
        recommendations,
        editingRecommendationIndex: Math.min(safeRecommendationIndex, Math.max(0, recommendations.length - 1)),
      };
    });
  };

  const handleLeave = async () => {
    if (!profile) return;

    const leavingProfile = profile;
    if (leavingProfile.isObserver) {
      sessionVersionRef.current += 1;
      pollVersionRef.current += 1;
      suppressProfileStateRef.current = true;
      profileRef.current = null;
      setOtherReaders((current) => current.filter((reader) => reader.username !== leavingProfile.username));
      setProfile(null);
      setHoveredReaderUsername(null);
      setUsername('');
      setError('');
      localStorage.removeItem('vwr-username');
      localStorage.removeItem('vwr-login-mode');
      localStorage.removeItem('vwr-avatar-position');
      void unregisterObserver(leavingProfile.username);
      return;
    }
    const normalizedBooks: ProfileBook[] = profileForm.books.map((draft, index) => {
      const mode = progressModeForFormat(draft.format);
      return {
        title: draft.title,
        author: draft.author,
        imageData: draft.imageData,
        feeling: draft.feeling.replace(/[\r\n]+/g, ' ').slice(0, 160),
        currentRating: normalizeRating(draft.currentRating ?? 0),
        likeCount: normalizeLikeCount(profile.books?.[index]?.likeCount ?? 0),
        format: draft.format,
        progressMode: mode,
        currentProgress: parseDraftProgress(draft.currentProgress, mode) ?? 0,
        totalProgress: parseDraftProgress(draft.totalProgress, mode) ?? 0,
      };
    });
    const safeCurrentBookIndex = safeEditingBookIndex;
    const selectedBook = safeCurrentBookIndex === BETWEEN_BOOKS_INDEX
      ? { ...createDefaultBook(0), title: BETWEEN_BOOKS_TITLE }
      : normalizedBooks[safeCurrentBookIndex] ?? normalizedBooks[0];
    const favoriteAuthors = profileForm.favoriteAuthors
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
    const nextStatus = statusText.trim() || 'Reading';

    sessionVersionRef.current += 1;
    pollVersionRef.current += 1;
    suppressProfileStateRef.current = true;
    setError('');
    setLoading(true);
    try {
      const saveResponse = await fetch(apiUrl(`/api/profile/${encodeURIComponent(leavingProfile.username)}?ts=${Date.now()}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          books: normalizedBooks,
          currentBookIndex: safeCurrentBookIndex,
          currentBook: safeCurrentBookIndex === BETWEEN_BOOKS_INDEX ? BETWEEN_BOOKS_TITLE : selectedBook?.title ?? leavingProfile.currentBook,
          currentAuthor: safeCurrentBookIndex === BETWEEN_BOOKS_INDEX ? '' : selectedBook?.author ?? leavingProfile.currentAuthor,
          currentPage: safeCurrentBookIndex === BETWEEN_BOOKS_INDEX ? 0 : selectedBook?.currentProgress ?? leavingProfile.currentPage,
          totalPageCount: safeCurrentBookIndex === BETWEEN_BOOKS_INDEX ? 0 : selectedBook?.totalProgress ?? leavingProfile.totalPageCount,
          progressMode: safeCurrentBookIndex === BETWEEN_BOOKS_INDEX ? 'pages' : selectedBook?.progressMode ?? leavingProfile.progressMode,
          favoriteAuthors,
          status: nextStatus,
          aboutMeBio: profileForm.aboutMeBio.trim().slice(0, 280),
          aboutMeLink: profileForm.aboutMeLink.trim().slice(0, 500),
          booksRead: profileForm.booksRead === '' ? null : Number(profileForm.booksRead),
          readingGoal: profileForm.readingGoal === '' ? null : Number(profileForm.readingGoal),
          backgroundScene: profileForm.backgroundScene || leavingProfile.backgroundScene || 'ocean-beach',
          avatarIcon: leavingProfile.avatarIcon,
        }),
      });
      if (!saveResponse.ok) {
        throw new Error('Unable to save your profile before leaving. Please try again.');
      }

      const deactivateResponse = await fetch(apiUrl(`/api/profile/${encodeURIComponent(leavingProfile.username)}/deactivate?ts=${Date.now()}`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: '{}',
      });
      if (!deactivateResponse.ok) {
        throw new Error('Unable to finish leaving the world. Please try again.');
      }

      suppressProfileStateRef.current = false;
      profileRef.current = null;
      setOtherReaders((current) => current.filter((reader) => reader.username !== leavingProfile.username));
      setProfile(null);
      setHoveredReaderUsername(null);
      setUsername('');
      localStorage.removeItem('vwr-username');
      localStorage.removeItem('vwr-login-mode');
      localStorage.removeItem('vwr-avatar-position');
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(removedSessionStorageKey(leavingProfile.username), '1');
      }
    } catch (error) {
      suppressProfileStateRef.current = false;
      setError(error instanceof Error ? error.message : 'Unable to leave the world. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      setError('Please enter a reader display name.');
      return;
    }

    setLoading(true);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(removedSessionStorageKey(trimmed));
    }
    localStorage.setItem('vwr-username', trimmed);
    localStorage.setItem('vwr-login-mode', 'reader');
    setError('');

    try {
      const loginResult = await loadProfile(trimmed, true);
      if (loginResult.joined) {
        void registerDailyVisit(trimmed);
      }
      if (!loginResult.joined && loginResult.reason === 'active-limit') {
        const observerProfile = createObserverProfile(trimmed);
        setProfile(observerProfile);
        const { books, currentBookIndex } = normalizeIncomingBooks(observerProfile);
        setProfileForm({
          books: profileToBookDrafts(books),
          editingBookIndex: currentBookIndex,
          recommendations: [],
          editingRecommendationIndex: 0,
          tbrBooks: Array.from({ length: BOOK_SLOT_COUNT }, () => ({ title: '', author: '', imageData: '', length: '', reason: '' })),
          editingTbrBookIndex: 0,
          favoriteAuthors: observerProfile.favoriteAuthors.join(', '),
          backgroundScene: observerProfile.backgroundScene || 'ocean-beach',
          customSceneImageData: '',
          aboutMeBio: '',
          aboutMeLink: '',
          booksRead: '',
          readingGoal: '',
        });
        setStatusText(observerProfile.status || 'Reading');
        setAvatarPosition(toRenderedPosition(observerProfile.positionX, observerProfile.positionY, sceneRef.current?.clientWidth ?? 640, sceneRef.current?.clientHeight ?? 520));
        localStorage.setItem('vwr-login-mode', 'observer');
        setError('The active reader limit has been reached. You are joining as an observer.');
        void registerObserver(trimmed);
        void registerDailyVisit(trimmed);
        refreshSceneData(trimmed);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarMouseEnter = (_username: string) => undefined;

  const handleAvatarMouseLeave = (_username: string) => undefined;

  const handleAvatarClick = (event: React.MouseEvent<HTMLDivElement>, username: string) => {
    event.preventDefault();
    event.stopPropagation();
    setPinnedReaderUsername((currentPinned) => {
      const nextPinned = currentPinned === username ? null : username;
      setHoveredReaderUsername(nextPinned);
      return nextPinned;
    });
  };

  const activeTooltipUsername = pinnedReaderUsername ?? hoveredReaderUsername;
  useEffect(() => {
    setTooltipBookSelection(null);
    setAboutMePopupUsername(null);
    setRecommendationPopupUsername(null);
    setTbrPopupUsername(null);
  }, [activeTooltipUsername]);
  const [tooltipHeight, setTooltipHeight] = useState(0);
  useLayoutEffect(() => {
    const tooltip = sceneRef.current?.querySelector<HTMLElement>('.avatar-tooltip');
    const nextHeight = tooltip ? Math.ceil(tooltip.offsetHeight) : 0;
    setTooltipHeight((current) => current === nextHeight ? current : nextHeight);
  });
  const isSceneExpanded = isSceneImmersive || isSceneNativeFullscreen;

  const safeEditingBookIndex = clampBookIndex(profileForm.editingBookIndex);
  const safeEditingTbrBookIndex = Math.max(0, Math.min(profileForm.editingTbrBookIndex, BOOK_SLOT_COUNT - 1));
  const editingTbrBook = profileForm.tbrBooks[safeEditingTbrBookIndex] ?? { title: '', author: '', imageData: '', length: '', reason: '' };
  const transferTbrToCurrentBook = () => {
    if (!editingTbrBook.title.trim()) return;
    const totalPages = normalizeRecommendationLength(editingTbrBook.length);
    setProfileForm((current) => ({
      ...current,
      editingBookIndex: tbrTransferTargetIndex,
      books: current.books.map((book, index) => index === tbrTransferTargetIndex
        ? {
          ...book,
          title: editingTbrBook.title,
          author: editingTbrBook.author,
          imageData: editingTbrBook.imageData,
          currentProgress: '0',
          totalProgress: totalPages,
          currentRating: 0,
          format: 'physical',
          feeling: '',
        }
        : book),
    }));
    window.requestAnimationFrame(() => {
      currentBookEditorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.requestAnimationFrame(() => document.getElementById('currentBook')?.focus({ preventScroll: true }));
    });
  };
  const transferCurrentBookToTbr = () => {
    const sourceBook = profileForm.books[safeEditingBookIndex];
    if (!sourceBook?.title.trim()) return;
    const totalPages = sourceBook.format === 'audiobook'
      ? ''
      : normalizeRecommendationLength(sourceBook.totalProgress);
    const length = Number(totalPages) > 0 ? totalPages : '';
    setProfileForm((current) => ({
      ...current,
      editingTbrBookIndex: currentBookTbrTransferTargetIndex,
      tbrBooks: current.tbrBooks.map((book, index) => index === currentBookTbrTransferTargetIndex
        ? {
          ...book,
          title: sourceBook.title,
          author: sourceBook.author,
          imageData: sourceBook.imageData,
          length,
        }
        : book),
    }));
    window.requestAnimationFrame(() => {
      document.getElementById('tbrBookTitle')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.requestAnimationFrame(() => document.getElementById('tbrBookTitle')?.focus({ preventScroll: true }));
    });
  };
  const recommendationSourceBookOptions = BOOK_SLOT_OPTIONS.filter((slot) => Boolean(profileForm.books[slot.index]?.title.trim()));
  const activeRecommendationSourceBookIndex = recommendationSourceBookOptions.some((slot) => slot.index === recommendationSourceBookIndex)
    ? recommendationSourceBookIndex
    : recommendationSourceBookOptions[0]?.index ?? 0;
  const safeRecommendationIndex = Math.max(0, Math.min(profileForm.editingRecommendationIndex, profileForm.recommendations.length - 1));
  const editingRecommendation = profileForm.recommendations[safeRecommendationIndex] ?? {
    title: '', author: '', imageData: '', bookReview: '', rating: 0, format: 'physical' as BookFormat,
  };
  const activeReaderCount = profile?.isObserver ? otherReaders.length : otherReaders.length + 1;

  // Recipients for the chat dropdown: people who wrote to you, readers here now, then anyone else in today's chat.
  const chatMe = profile?.username ?? '';
  const mailboxUnreadCount = mailboxMessages.filter((message) => (
    message.toUsername.toLowerCase() === chatMe.toLowerCase() && message.readAt === null
  )).length;
  const mailboxRecipientMap = new Map<string, ChatReader>();
  for (const reader of [...todayChatReaders, ...otherReaders]) {
    if (reader.username && reader.username.toLowerCase() !== chatMe.toLowerCase()) {
      mailboxRecipientMap.set(reader.username.toLowerCase(), {
        username: reader.username,
        avatarIcon: reader.avatarIcon || '📚',
        avatarImageData: reader.avatarImageData || '',
      });
    }
  }
  for (const message of mailboxMessages) {
    const otherUsername = message.fromUsername.toLowerCase() === chatMe.toLowerCase()
      ? message.toUsername
      : message.fromUsername;
    if (otherUsername && otherUsername.toLowerCase() !== chatMe.toLowerCase()) {
      const key = otherUsername.toLowerCase();
      if (!mailboxRecipientMap.has(key)) {
        mailboxRecipientMap.set(key, { username: otherUsername, avatarIcon: '📚', avatarImageData: '' });
      }
    }
  }
  const mailboxRecipientOptions = Array.from(mailboxRecipientMap.values()).sort((first, second) => first.username.localeCompare(second.username));
  const mailboxVisibleMessages = mailboxMessages.filter((message) => (
    mailboxView === 'inbox'
      ? message.toUsername.toLowerCase() === chatMe.toLowerCase()
      : message.fromUsername.toLowerCase() === chatMe.toLowerCase()
  )).slice().reverse();
  const chatAuthorAvatars = new Map<string, { avatarIcon: string; avatarImageData: string }>();
  const chatWroteToMe = new Set<string>();
  for (const entry of chatMessages) {
    if (entry.author === chatMe) {
      continue;
    }
    chatAuthorAvatars.set(entry.author, { avatarIcon: entry.avatarIcon, avatarImageData: entry.avatarImageData });
    if (entry.toUsername === chatMe) {
      chatWroteToMe.add(entry.author);
    }
  }
  const chatPresentNames = new Set(otherReaders.filter((reader) => reader.username !== chatMe && !reader.isGhost).map((reader) => reader.username));
  const chatGhostNames = new Set(otherReaders.filter((reader) => reader.username !== chatMe && reader.isGhost).map((reader) => reader.username));
  const chatRecipientGroups = (() => {
    const taken = new Set<string>();
    const take = (names: string[]) => names
      .sort((a, b) => a.localeCompare(b))
      .filter((name) => {
        if (!name || name === chatMe || taken.has(name)) {
          return false;
        }
        taken.add(name);
        return true;
      });
    const wroteToYou = take(Array.from(chatWroteToMe));
    const active = take(Array.from(chatPresentNames));
    const ghosts = take(Array.from(chatGhostNames));
    const visitedToday = take(todayChatReaders.map((reader) => reader.username));
    const others = take([...Array.from(chatAuthorAvatars.keys()), ...(chatTarget ? [chatTarget.username] : [])]);
    return { wroteToYou, active, ghosts, visitedToday, others };
  })();
  const handleChatRecipientChange = (username: string) => {
    if (!username) {
      setChatTarget(null);
      return;
    }
    const present = otherReaders.find((reader) => reader.username === username);
    const visited = todayChatReaders.find((reader) => reader.username === username);
    const author = chatAuthorAvatars.get(username);
    const avatarIcon = present?.avatarIcon || visited?.avatarIcon || author?.avatarIcon || '📚';
    const avatarImageData = present?.avatarImageData || visited?.avatarImageData || author?.avatarImageData || '';
    setChatTarget((current) => ({
      username,
      avatarIcon,
      avatarImageData,
      bookTitle: current?.username === username ? current.bookTitle : '',
      contextLabel: current?.username === username ? current.contextLabel : undefined,
    }));
  };
  const isEditingBetweenBooks = safeEditingBookIndex === BETWEEN_BOOKS_INDEX;
  const editingBook = profileForm.books[safeEditingBookIndex] ?? profileForm.books[0] ?? {
    title: '',
    author: '',
    imageData: '',
    format: 'physical' as BookFormat,
    currentRating: 0,
    currentProgress: '0',
    totalProgress: '0',
  };
  const editingBookMode = progressModeForFormat(editingBook?.format ?? 'physical');
  const editingProgressPercent = formatProgressPercent(
    parseDraftProgress(editingBook.currentProgress, editingBookMode),
    parseDraftProgress(editingBook.totalProgress, editingBookMode),
  );
  const editingTotal = parseDraftProgress(editingBook.totalProgress, editingBookMode);
  function startCelebration(
    message = '',
    options: { isLong?: boolean; fireworks?: boolean; extraConfetti?: boolean } = {},
  ) {
    const isLongCelebration = options.isLong ?? false;
    const showFireworks = options.fireworks ?? true;
    const extraConfetti = options.extraConfetti ?? false;
    const celebrationDuration = isLongCelebration ? 5000 : 1600;
    celebrationTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    celebrationTimersRef.current = [];
    fireworksCleanupRef.current?.();
    fireworksCleanupRef.current = null;
    const version = ++celebrationVersionRef.current;
    setCelebrationMessage(message);
    if (message) {
      celebrationTimersRef.current.push(window.setTimeout(() => {
        if (version === celebrationVersionRef.current) setCelebrationMessage('');
      }, celebrationDuration));
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (showFireworks) {
      void import('fireworks-js').then(({ Fireworks }) => {
        if (version !== celebrationVersionRef.current) return;
        const layer = document.createElement('div');
        layer.className = 'celebration-fireworks';
        layer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(layer);
        try {
          const fireworks = new Fireworks(layer, {
            intensity: 30,
            traceLength: 4,
            traceSpeed: 10,
            explosion: 6,
            particles: 60,
            brightness: { min: 55, max: 85 },
            sound: { enabled: false },
          });
          const cleanup = () => {
            fireworks.stop(true);
            layer.remove();
            if (fireworksCleanupRef.current === cleanup) fireworksCleanupRef.current = null;
          };
          fireworksCleanupRef.current = cleanup;
          fireworks.start();
          celebrationTimersRef.current.push(window.setTimeout(cleanup, celebrationDuration));
        } catch {
          layer.remove();
        }
      }).catch(() => undefined);
    }
    void import('canvas-confetti').then(({ default: confetti }) => {
      if (version !== celebrationVersionRef.current) return;
      const colors = ['#f4b740', '#e86a5a', '#64bfa9', '#77a9db', '#fff4cd'];
      const burstDelays = isLongCelebration ? [0, 350, 800, 1250, 1700, 2200, 2750, 3300] : extraConfetti ? [0, 350, 700] : [0, 350];
      burstDelays.forEach((delay, index) => {
        const timer = window.setTimeout(() => {
          void confetti({
            particleCount: isLongCelebration ? 70 : extraConfetti ? 40 : 36,
            spread: 360,
            startVelocity: 32,
            gravity: 0.8,
            ticks: isLongCelebration ? 110 : 75,
            origin: { x: [0.2, 0.8, 0.5, 0.28, 0.72, 0.4, 0.65, 0.5][index], y: [0.32, 0.25, 0.18, 0.42][index % 4] },
            colors,
            disableForReducedMotion: true,
            zIndex: 10000,
          });
        }, delay);
        celebrationTimersRef.current.push(timer);
      });
      for (let delay = 0; isLongCelebration && delay <= 3600; delay += 180) {
        const timer = window.setTimeout(() => {
          void confetti({
            particleCount: 10,
            angle: 270,
            spread: 90,
            startVelocity: 12,
            gravity: 0.65,
            drift: 0,
            ticks: 150,
            origin: { x: Math.random(), y: -0.05 },
            colors,
            disableForReducedMotion: true,
            zIndex: 10000,
          });
        }, delay);
        celebrationTimersRef.current.push(timer);
      }
    }).catch(() => undefined);
  }
  const finishBook = () => {
    const total = editingTotal;
    if (total === null || total <= 0) return;
    setProfileForm((current) => ({
      ...current,
      books: current.books.map((book, index) => index === safeEditingBookIndex
        ? { ...book, currentProgress: formatProgressInput(total, editingBookMode) }
        : book),
    }));
    startCelebration('', { isLong: true });
  };
  const currentBookSlotLabels = BOOK_SLOT_OPTIONS.map((slot) => {
    if (slot.index === BETWEEN_BOOKS_INDEX) {
      return BETWEEN_BOOKS_TITLE;
    }
    const book = profileForm.books[slot.index];
    const title = book?.title?.trim();
    return title ? `${slot.label}: ${title}` : slot.label;
  });

  const selectedScene = profileForm.backgroundScene || scenePreview;
  const selectedSceneOption = SCENE_OPTIONS.find((option) => option.value === selectedScene) ?? SCENE_OPTIONS[0];
  const customSceneImageData = profile?.customSceneImageData || profileForm.customSceneImageData || '';
  const selectScene = (sceneValue: string) => {
    if (sceneValue === 'custom' && (!customSceneImageData || selectedSceneOption.value === 'custom')) {
      customSceneUploadRef.current?.click();
      return;
    }
    setProfileForm((current) => ({ ...current, backgroundScene: sceneValue }));
    setScenePreview(sceneValue);
    setIsScenePickerOpen(false);
    if (!profile || profile.isObserver || sceneValue === (profile.backgroundScene || 'ocean-beach')) {
      if (sceneSaveTimerRef.current !== null) {
        window.clearTimeout(sceneSaveTimerRef.current);
        sceneSaveTimerRef.current = null;
      }
      return;
    }
    if (sceneSaveTimerRef.current !== null) {
      window.clearTimeout(sceneSaveTimerRef.current);
    }
    sceneSaveTimerRef.current = window.setTimeout(() => {
      sceneSaveTimerRef.current = null;
      void saveSelectedScene(sceneValue);
    }, 350);
  };
  const navigateScene = (direction: number) => {
    const currentIndex = SCENE_OPTIONS.findIndex((option) => option.value === selectedSceneOption.value);
    let nextIndex = currentIndex;
    for (let step = 0; step < SCENE_OPTIONS.length; step += 1) {
      nextIndex = (nextIndex + direction + SCENE_OPTIONS.length) % SCENE_OPTIONS.length;
      const nextOption = SCENE_OPTIONS[nextIndex];
      if (nextOption.value !== 'custom' || customSceneImageData) {
        selectScene(nextOption.value);
        return;
      }
    }
  };
  const deleteCustomScenePhoto = async () => {
    if (!profile || profile.isObserver || !customSceneImageData) return;
    if (sceneSaveTimerRef.current !== null) {
      window.clearTimeout(sceneSaveTimerRef.current);
      sceneSaveTimerRef.current = null;
    }
    const nextScene = selectedSceneOption.value === 'custom' ? 'ocean-beach' : selectedScene;
    await persistProfile({ backgroundScene: nextScene, customSceneImageData: '' }, 'scene');
  };
  const handleSceneTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    sceneLastTouchAtRef.current = Date.now();
    if (!profile || profile.isObserver || event.touches.length !== 1) {
      scenePanStartRef.current = null;
      return;
    }
    const target = event.target as HTMLElement;
    if (target.closest('button, a, input, textarea, select, .avatar-wrapper')) {
      scenePanStartRef.current = null;
      return;
    }
    const touch = event.touches[0];
    scenePanStartRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const handleSceneTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    const start = scenePanStartRef.current;
    scenePanStartRef.current = null;
    if (!start || !profile || profile.isObserver || loading || event.changedTouches.length !== 1) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < 60 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
    scenePanHandledRef.current = true;
    window.setTimeout(() => {
      scenePanHandledRef.current = false;
    }, 500);
    navigateScene(deltaX < 0 ? 1 : -1);
  };
  const handleSceneMouseDown = (event: React.MouseEvent<HTMLElement>) => {
    if (event.button !== 0 || Date.now() - sceneLastTouchAtRef.current < 800 || !profile || profile.isObserver) {
      scenePanStartRef.current = null;
      return;
    }
    const target = event.target as HTMLElement;
    if (target.closest('button, a, input, textarea, select, .avatar-wrapper')) {
      scenePanStartRef.current = null;
      return;
    }
    scenePanStartRef.current = { x: event.clientX, y: event.clientY };
  };
  const handleSceneMouseUp = (event: React.MouseEvent<HTMLElement>) => {
    const start = scenePanStartRef.current;
    scenePanStartRef.current = null;
    if (!start || !profile || profile.isObserver || loading) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 60 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
    scenePanHandledRef.current = true;
    window.setTimeout(() => {
      scenePanHandledRef.current = false;
    }, 500);
    navigateScene(deltaX < 0 ? 1 : -1);
  };
  const isForestScene = selectedSceneOption.value === 'lush-forest';
  const isRainScene = selectedSceneOption.value === 'rain';
  const isFireplaceScene = selectedSceneOption.value === 'fireplace';
  const announcementVariant = announcementVariantForScene(selectedSceneOption.value);
  const announcementDateLabel = formatLocalAnnouncementDate();
  const scenePanelBackgroundImage = selectedSceneOption.value === 'custom'
    ? customSceneImageData
    : `${import.meta.env.BASE_URL}${selectedSceneOption.imagePath}`;
  const scenePanelOverlay = selectedSceneOption.overlay;
  const sceneWidth = sceneRef.current?.clientWidth ?? 640;
  const sceneHeight = sceneRef.current?.clientHeight ?? 520;
  const currentTooltipPlacement = getTooltipPlacement(avatarPosition, sceneWidth, sceneHeight, tooltipHeight);
  const profileReadingProgress = readingGoalProgress(profileForm.booksRead, profileForm.readingGoal);
  const currentRatingValue = normalizeRating(editingBook.currentRating ?? 0);
  const ratingSliderStyle = {
    ['--rating-fill' as string]: `${(currentRatingValue / 5) * 100}%`,
  } as React.CSSProperties;
  const recommendationRatingValue = normalizeRating(editingRecommendation.rating);
  const recommendationRatingSliderStyle = {
    ['--rating-fill' as string]: `${(recommendationRatingValue / 5) * 100}%`,
  } as React.CSSProperties;

  const renderAvatarContent = (reader: { avatarIcon?: string; avatarImageData?: string; isObserver?: boolean }, fallbackIcon: string = '📚') => {
    const hasCustomImage = typeof reader.avatarImageData === 'string' && reader.avatarImageData.trim().length > 0;
    if (hasCustomImage) {
      return <img className="avatar-image" src={reader.avatarImageData} alt="" />;
    }
    return <span role="img" aria-label="reader">{reader.avatarIcon || fallbackIcon}</span>;
  };

  const renderStatusLike = (reader: SceneReader, isSelf: boolean) => {
    const count = isSelf ? myStatusLikeCount : normalizeLikeCount(reader.statusLikeCount);
    const sessionKey = `${reader.username}::${reader.status}`;
    const liked = likedStatusSessionKeys.has(sessionKey);
    const disabled = !profile || profile.isObserver || pendingStatusLikeKey === sessionKey;

    return (
      <span className="status-like">
        <button
          type="button"
          className={`status-like-button ${liked ? 'status-like-button-done' : ''}`}
          onClick={(event) => toggleStatusLike(event, reader)}
          disabled={disabled}
          aria-label={liked ? 'Unlike this status' : 'Like this status'}
          title={liked ? 'Unlike this status' : 'Like this status'}
        >
          {liked ? '♥' : '♡'}
        </button>
        {count > 0 && <span className="status-like-count" aria-live="polite">{count}</span>}
        {!isSelf && profile && !profile.isObserver && reader.status?.trim() && (
          <button
            type="button"
            className="status-chat-button"
            onClick={(event) => startChatAboutStatus(event, reader)}
            aria-label={`Chat with ${reader.username} about their status`}
            title="Chat about this status"
          >
            💬
          </button>
        )}
      </span>
    );
  };

  const renderReadingTimeBadge = (reader: { username: string; loginTimeUtc?: number; isObserver?: boolean }) => {
    if (reader.isObserver || !reader.loginTimeUtc || reader.loginTimeUtc <= 0) {
      return null;
    }
    return <span className="reader-time-badge">{formatReadingDuration(reader.loginTimeUtc, browserNow)}</span>;
  };

  const mergeIncomingReaderProfile = (currentReader: SceneReader, incoming: Partial<Profile>): SceneReader => {
    const normalizedIncoming = normalizeIncomingBooks(incoming);
    const safeBookIndex = clampBookIndex(normalizedIncoming.currentBookIndex);
    const selectedBook = normalizedIncoming.books[safeBookIndex] ?? normalizedIncoming.books[0];
    return {
      ...currentReader,
      ...incoming,
      books: normalizedIncoming.books,
      currentBookIndex: safeBookIndex,
      currentBook: selectedBook?.title ?? currentReader.currentBook,
      currentAuthor: selectedBook?.author ?? currentReader.currentAuthor,
      currentPage: selectedBook?.currentProgress ?? currentReader.currentPage,
      totalPageCount: selectedBook?.totalProgress ?? currentReader.totalPageCount,
      progressMode: selectedBook?.progressMode ?? currentReader.progressMode,
      positionX: incoming.positionX !== undefined ? normalizeIncomingPosition(incoming.positionX) : currentReader.positionX,
      positionY: incoming.positionY !== undefined ? normalizeIncomingPosition(incoming.positionY) : currentReader.positionY,
    };
  };

  const toggleBulletinPostLike = async (event: React.MouseEvent<HTMLButtonElement>, post: BulletinPost) => {
    event.preventDefault();
    event.stopPropagation();

    const sessionKey = `${post.dayKey}:${post.postId}`;
    const alreadyLiked = likedBulletinSessionKeys.has(sessionKey);
    if (pendingBulletinLikeKey === sessionKey) {
      return;
    }

    setPendingBulletinLikeKey(sessionKey);
    try {
      const response = await fetch(apiUrl(`/api/bulletin/posts/${post.postId}/like?ts=${Date.now()}`), {
        method: alreadyLiked ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to update bulletin like right now.');
        return;
      }

      const normalized = normalizeBulletinPost(data);
      if (!normalized) {
        return;
      }

      setBulletinPosts((current) => current.map((entry) => (
        entry.dayKey === normalized.dayKey && entry.postId === normalized.postId ? normalized : entry
      )));

      setLikedBulletinSessionKeys((current) => {
        const next = new Set(current);
        if (alreadyLiked) {
          next.delete(sessionKey);
        } else {
          next.add(sessionKey);
        }
        return next;
      });
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setPendingBulletinLikeKey((current) => (current === sessionKey ? null : current));
    }
  };

  const submitBulletinPost = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) {
      return;
    }

    const text = bulletinDraft.trim();
    if (!text && !bulletinImageDraft) {
      return;
    }

    setIsPostingBulletin(true);
    try {
      const response = await fetch(apiUrl(`/api/bulletin/posts?ts=${Date.now()}`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          author: profile.username,
          avatarIcon: profile.avatarIcon,
          avatarImageData: profile.avatarImageData || '',
          text,
          imageData: bulletinImageDraft,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to post bulletin entry.');
        return;
      }

      const normalized = normalizeBulletinPost(data);
      if (!normalized) {
        setError('Unable to post bulletin entry.');
        return;
      }

      setBulletinDraft('');
      setBulletinImageDraft('');
      setBulletinPosts((current) => [normalized, ...current.filter((entry) => !(entry.dayKey === normalized.dayKey && entry.postId === normalized.postId))]);
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setIsPostingBulletin(false);
    }
  };

  const deleteOwnBulletinPost = async (event: React.MouseEvent<HTMLButtonElement>, post: BulletinPost) => {
    event.preventDefault();
    event.stopPropagation();

    if (!profile?.username) {
      return;
    }

    const sessionKey = `${post.dayKey}:${post.postId}`;
    if (pendingBulletinDeleteKey === sessionKey) {
      return;
    }

    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    setPendingBulletinDeleteKey(sessionKey);
    try {
      const response = await fetch(apiUrl(`/api/bulletin/posts/${post.postId}?ts=${Date.now()}`), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ author: profile.username }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to delete this bulletin post right now.');
        return;
      }

      setBulletinPosts((current) => current.filter((entry) => !(entry.dayKey === post.dayKey && entry.postId === post.postId)));
      setLikedBulletinSessionKeys((current) => {
        const next = new Set(current);
        next.delete(sessionKey);
        return next;
      });
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setPendingBulletinDeleteKey((current) => (current === sessionKey ? null : current));
    }
  };

  const handleBulletinImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const dataUrl = await resizeImageDataUrl(file, {
        targetWidth: 960,
        targetHeight: 960,
        quality: 0.92,
        maxDataUrlLength: MAX_FORUM_IMAGE_DATA_URL_LENGTH,
        padToBounds: false,
      });
      setBulletinImageDraft(dataUrl);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to upload image.');
    } finally {
      event.target.value = '';
    }
  };

  const acknowledgeChatPings = () => {
    if (!profile || profile.isObserver || chatPings.length === 0) {
      return;
    }
    setChatPings([]);
    void fetch(apiUrl(`/api/chat/pings/${encodeURIComponent(profile.username)}?ts=${Date.now()}`), { method: 'DELETE' }).catch(() => undefined);
  };

  const openBulletinFromScene = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsBulletinCollapsed(false);
    window.requestAnimationFrame(() => {
      const board = bulletinBoardRef.current;
      const firstUnreadKey = Array.from(unreadBulletinPostKeys)[0];
      const unreadPost = board && Array.from(board.querySelectorAll<HTMLElement>('[data-board-post-key]'))
        .find((post) => post.dataset.boardPostKey === firstUnreadKey);
      (unreadPost ?? board)?.scrollIntoView({ behavior: 'smooth', block: unreadPost ? 'center' : 'start' });
    });
  };

  const openMailboxFromScene = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (profile && !profile.isObserver) {
      const unreadMessages = mailboxMessages.filter((message) => (
        message.toUsername.toLowerCase() === profile.username.toLowerCase() && message.readAt === null
      ));
      if (unreadMessages.length > 0) {
        const readAt = Date.now();
        const unreadIds = new Set(unreadMessages.map((message) => message.messageId));
        setMailboxMessages((current) => current.map((message) => (
          unreadIds.has(message.messageId) ? { ...message, readAt } : message
        )));
        void Promise.all(unreadMessages.map(async (message) => {
          try {
            const response = await fetch(apiUrl(`/api/mail/messages/${encodeURIComponent(message.messageId)}/read?ts=${Date.now()}`), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username: profile.username }),
            });
            return { messageId: message.messageId, succeeded: response.ok };
          } catch {
            return { messageId: message.messageId, succeeded: false };
          }
        })).then((results) => {
          const failedIds = new Set(results.filter((result) => !result.succeeded).map((result) => result.messageId));
          if (failedIds.size > 0) {
            setMailboxMessages((current) => current.map((message) => (
              failedIds.has(message.messageId) ? { ...message, readAt: null } : message
            )));
            setError('Unable to mark some mailbox messages as read.');
          }
        });
      }
    }
    setMailboxView('inbox');
    setIsMailboxCollapsed(false);
    window.requestAnimationFrame(() => {
      mailboxBoardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const focusChatComposer = () => {
    window.setTimeout(() => {
      chatBoardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const textarea = chatTextareaRef.current;
      if (textarea) {
        textarea.focus();
        const end = textarea.value.length;
        textarea.setSelectionRange(end, end);
      }
    }, 80);
  };

  const startChatAbout = (event: React.MouseEvent<HTMLButtonElement>, reader: SceneReader, bookTitle: string) => {
    event.preventDefault();
    event.stopPropagation();

    if (!profile || profile.isObserver || reader.username === profile.username) {
      return;
    }

    const title = bookTitle.trim();

    setIsChatCollapsed(false);
    setChatTarget({
      username: reader.username,
      avatarIcon: reader.avatarIcon || '📚',
      avatarImageData: reader.avatarImageData || '',
      bookTitle: title,
    });
    setPinnedReaderUsername(null);
    setHoveredReaderUsername(null);
    if (isSceneImmersive || isSceneNativeFullscreen) {
      void exitSceneFullscreen();
    }

    focusChatComposer();
  };

  const startChatAboutBulletinPost = (event: React.MouseEvent<HTMLButtonElement>, post: BulletinPost) => {
    event.preventDefault();
    event.stopPropagation();
    if (!profile || profile.isObserver || post.author === profile.username) {
      return;
    }

    const messageExcerpt = post.text.trim().replace(/\s+/g, ' ');
    const excerpt = messageExcerpt.length > 64
      ? `${messageExcerpt.slice(0, 61).trimEnd()}...`
      : `${messageExcerpt}...`;
    const quotedMessage = messageExcerpt ? `“${excerpt}”` : 'an image post';

    setIsChatCollapsed(false);
    setChatTarget({
      username: post.author,
      avatarIcon: post.avatarIcon || '📚',
      avatarImageData: post.avatarImageData || '',
      bookTitle: `${BULLETIN_CHAT_CONTEXT_PREFIX}${quotedMessage}`,
      contextLabel: `about Bulletin message ${quotedMessage}`,
    });
    setChatDraft('');
    focusChatComposer();
  };

  const startChatAboutStatus = (event: React.MouseEvent<HTMLButtonElement>, reader: SceneReader) => {
    event.preventDefault();
    event.stopPropagation();
    const status = reader.status?.trim();
    if (!profile || profile.isObserver || reader.username === profile.username || !status) {
      return;
    }

    const context = `${STATUS_CHAT_CONTEXT_PREFIX}${status}`.slice(0, 160);
    setIsChatCollapsed(false);
    setChatTarget({
      username: reader.username,
      avatarIcon: reader.avatarIcon || '📚',
      avatarImageData: reader.avatarImageData || '',
      bookTitle: context,
      contextLabel: `about Status “${context.slice(STATUS_CHAT_CONTEXT_PREFIX.length)}”`,
    });
    setPinnedReaderUsername(null);
    setHoveredReaderUsername(null);
    if (isSceneImmersive || isSceneNativeFullscreen) {
      void exitSceneFullscreen();
    }
    focusChatComposer();
  };

  const submitChatMessage = async (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!profile || profile.isObserver || isPostingChat) {
      return;
    }

    const text = chatDraft.trim();
    if (!text && !chatImageDraft) {
      return;
    }

    setIsPostingChat(true);
    try {
      const response = await fetch(apiUrl(`/api/chat/messages?ts=${Date.now()}`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: profile.username,
          avatarIcon: profile.avatarIcon,
          avatarImageData: profile.avatarImageData || '',
          text,
          imageData: chatImageDraft,
          ...(chatTarget ? {
            toUsername: chatTarget.username,
            toAvatarIcon: chatTarget.avatarIcon,
            toAvatarImageData: chatTarget.avatarImageData,
            bookTitle: chatTarget.bookTitle,
          } : {}),
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to send message.');
        return;
      }

      const normalized = normalizeChatMessage(data);
      if (!normalized) {
        setError('Unable to send message.');
        return;
      }

      setChatDraft('');
      // The recipient stays selected for back-and-forth chat; its context applies to the first message only.
      setChatTarget((current) => (current ? { ...current, bookTitle: '', contextLabel: undefined } : current));
      setChatImageDraft('');
      chatStickToBottomRef.current = true;
      // The poll cursor is left alone so messages from others with lower ids are not skipped.
      setChatMessages((current) => (
        current.some((entry) => entry.messageId === normalized.messageId && entry.dayKey === normalized.dayKey)
          ? current
          : [...current, normalized].sort((a, b) => a.messageId - b.messageId)
      ));
      acknowledgeChatPings();
      if (chatTarget) {
        void fetch(apiUrl(`/api/chat/pings?ts=${Date.now()}`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: profile.username, to: chatTarget.username, bookTitle: chatTarget.bookTitle }),
        }).catch(() => undefined);
      }
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setIsPostingChat(false);
    }
  };

  const submitMailboxMessage = async (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!profile || profile.isObserver || isSendingMailboxMessage) return;
    const text = mailboxDraft.trim();
    if (!mailboxRecipient || !text) return;

    setIsSendingMailboxMessage(true);
    try {
      const response = await fetch(apiUrl(`/api/mail/messages?ts=${Date.now()}`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromUsername: profile.username, toUsername: mailboxRecipient, text }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to send private message.');
        return;
      }

      setMailboxDraft('');
      setMailboxView('sent');
      loadMailboxMessages(profile.username);
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setIsSendingMailboxMessage(false);
    }
  };

  const markMailboxMessageAsRead = async (message: MailboxMessage) => {
    if (!profile || profile.isObserver || message.readAt !== null) return;
    try {
      const response = await fetch(apiUrl(`/api/mail/messages/${encodeURIComponent(message.messageId)}/read?ts=${Date.now()}`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: profile.username }),
      });
      if (!response.ok) {
        setError('Unable to mark this message as read.');
        return;
      }
      const readAt = Date.now();
      setMailboxMessages((current) => current.map((entry) => (
        entry.messageId === message.messageId ? { ...entry, readAt } : entry
      )));
    } catch {
      setError('Unable to reach backend.');
    }
  };

  const replyToMailboxMessage = (message: MailboxMessage) => {
    if (message.readAt === null) {
      void markMailboxMessageAsRead(message);
    }
    setMailboxRecipient(message.fromUsername);
    window.requestAnimationFrame(() => {
      mailboxTextareaRef.current?.focus();
      mailboxTextareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  const toggleStatusLike = async (event: React.MouseEvent<HTMLButtonElement>, reader: SceneReader) => {
    event.preventDefault();
    event.stopPropagation();

    if (!profile || profile.isObserver) {
      return;
    }

    const statusAtClick = reader.status;
    const sessionKey = `${reader.username}::${statusAtClick}`;
    const alreadyLiked = likedStatusSessionKeys.has(sessionKey);
    if (pendingStatusLikeKey === sessionKey) {
      return;
    }

    setPendingStatusLikeKey(sessionKey);
    try {
      const response = await fetch(apiUrl(`/api/profile/${encodeURIComponent(reader.username)}/status-like?ts=${Date.now()}`), {
        method: alreadyLiked ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusAtClick }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to like this status right now.');
        return;
      }

      const nextCount = normalizeLikeCount(data?.statusLikeCount);
      if (reader.username === profile.username) {
        setMyStatusLikeCount(nextCount);
      } else {
        setOtherReaders((current) => current.map((entry) => (
          entry.username === reader.username ? { ...entry, statusLikeCount: nextCount } : entry
        )));
      }

      // A stale click (the reader changed status meanwhile) is not remembered as a like.
      if (data?.applied) {
        setLikedStatusSessionKeys((current) => {
          const next = new Set(current);
          if (alreadyLiked) {
            next.delete(sessionKey);
          } else {
            next.add(sessionKey);
          }
          return next;
        });
      }
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setPendingStatusLikeKey((current) => (current === sessionKey ? null : current));
    }
  };

  const toggleChatMessageLike = async (event: React.MouseEvent<HTMLButtonElement>, message: ChatMessage) => {
    event.preventDefault();
    event.stopPropagation();

    const sessionKey = `${message.dayKey}:${message.messageId}`;
    const alreadyLiked = likedChatSessionKeys.has(sessionKey);
    if (pendingChatLikeId === message.messageId) {
      return;
    }

    setPendingChatLikeId(message.messageId);
    try {
      const response = await fetch(apiUrl(`/api/chat/messages/${message.messageId}/like?ts=${Date.now()}`), {
        method: alreadyLiked ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to update chat like right now.');
        return;
      }

      const normalized = normalizeChatMessage(data);
      if (!normalized) {
        return;
      }

      setChatMessages((current) => current.map((entry) => (
        entry.dayKey === normalized.dayKey && entry.messageId === normalized.messageId
          ? { ...entry, likeCount: normalized.likeCount }
          : entry
      )));
      setLikedChatSessionKeys((current) => {
        const next = new Set(current);
        if (alreadyLiked) {
          next.delete(sessionKey);
        } else {
          next.add(sessionKey);
        }
        return next;
      });
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setPendingChatLikeId((current) => (current === message.messageId ? null : current));
    }
  };

  const deleteOwnChatMessage = async (event: React.MouseEvent<HTMLButtonElement>, message: ChatMessage) => {
    event.preventDefault();
    event.stopPropagation();

    if (!profile || profile.isObserver || pendingChatDeleteId === message.messageId) {
      return;
    }

    if (!window.confirm('Delete this message? This cannot be undone.')) {
      return;
    }

    setPendingChatDeleteId(message.messageId);
    try {
      const response = await fetch(apiUrl(`/api/chat/messages/${message.messageId}?ts=${Date.now()}`), {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author: profile.username }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to delete this message right now.');
        return;
      }
      setChatMessages((current) => current.filter((entry) => entry.messageId !== message.messageId));
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setPendingChatDeleteId((current) => (current === message.messageId ? null : current));
    }
  };

  const handleChatImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const dataUrl = await resizeImageDataUrl(file, {
        targetWidth: 960,
        targetHeight: 960,
        quality: 0.92,
        maxDataUrlLength: MAX_FORUM_IMAGE_DATA_URL_LENGTH,
        padToBounds: false,
      });
      setChatImageDraft(dataUrl);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to upload image.');
    } finally {
      event.target.value = '';
    }
  };

  const toggleBookLikeFromTooltip = async (
    event: React.MouseEvent<HTMLButtonElement>,
    targetUsername: string,
    bookIndex: number,
    book: Partial<ProfileBook> | undefined,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (!profile || profile.isObserver) {
      return;
    }

    const sessionKey = buildBookLikeSessionKey(targetUsername, bookIndex, book);
    const isAlreadyLiked = likedBookSessionKeys.has(sessionKey);
    if (pendingLikeKey === sessionKey) {
      return;
    }

    setPendingLikeKey(sessionKey);
    try {
      const response = await fetch(apiUrl(`/api/profile/${encodeURIComponent(targetUsername)}/books/${bookIndex}/like?ts=${Date.now()}`), {
        method: isAlreadyLiked ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to like this book right now.');
        return;
      }

      setLikedBookSessionKeys((current) => {
        const next = new Set(current);
        if (isAlreadyLiked) {
          next.delete(sessionKey);
        } else {
          next.add(sessionKey);
        }
        return next;
      });

      const incomingProfile = data?.profile as Partial<Profile> | undefined;
      if (!incomingProfile) {
        return;
      }

      if (targetUsername === profile.username) {
        setMySceneBooks({ username: targetUsername, books: normalizeIncomingBooks(incomingProfile).books });
        setProfile((current) => {
          if (!current) {
            return current;
          }
          return mergeIncomingReaderProfile(current, incomingProfile);
        });
      } else {
        setOtherReaders((current) => current.map((reader) => (
          reader.username === targetUsername ? mergeIncomingReaderProfile(reader, incomingProfile) : reader
        )));
      }
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setPendingLikeKey((current) => (current === sessionKey ? null : current));
    }
  };

  const toggleFeelingLike = async (event: React.MouseEvent<HTMLButtonElement>, reader: SceneReader, bookIndex: number, book: ProfileBook) => {
    event.preventDefault();
    event.stopPropagation();
    if (!profile || profile.isObserver || !book.feeling?.trim()) return;

    const sessionKey = buildFeelingLikeSessionKey(reader.username, bookIndex, book);
    if (pendingFeelingLikeKey) return;
    const alreadyLiked = likedFeelingSessionKeys.has(sessionKey);
    setPendingFeelingLikeKey(sessionKey);
    try {
      const response = await fetch(apiUrl(`/api/profile/${encodeURIComponent(reader.username)}/books/${bookIndex}/feeling-like?ts=${Date.now()}`), {
        method: alreadyLiked ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: book.title, feeling: book.feeling }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to like this feeling right now.');
        return;
      }
      setLikedFeelingSessionKeys((current) => {
        const next = new Set(current);
        if (alreadyLiked) next.delete(sessionKey);
        else next.add(sessionKey);
        return next;
      });
      const incomingProfile = data?.profile as Partial<Profile> | undefined;
      if (incomingProfile) {
        if (reader.username === profile.username) {
          setMySceneBooks({ username: reader.username, books: normalizeIncomingBooks(incomingProfile).books });
          setProfile((current) => current ? mergeIncomingReaderProfile(current, incomingProfile) : current);
        } else {
          setOtherReaders((current) => current.map((entry) => entry.username === reader.username ? mergeIncomingReaderProfile(entry, incomingProfile) : entry));
        }
      }
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setPendingFeelingLikeKey(null);
    }
  };

  const toggleBookListLike = async (
    event: React.MouseEvent<HTMLButtonElement>,
    reader: SceneReader,
    listType: 'tbr' | 'recommendations',
    index: number,
    title: string,
    likeType: 'book' | 'remark',
    remark?: string,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    if (!profile || profile.isObserver) return;

    const sessionKey = JSON.stringify([reader.username, listType, index, likeType, title, likeType === 'remark' ? remark : '']);
    if (pendingBookListLikeKey === sessionKey) return;
    const alreadyLiked = likedBookListSessionKeys.has(sessionKey);
    setPendingBookListLikeKey(sessionKey);
    try {
      const response = await fetch(apiUrl(`/api/profile/${encodeURIComponent(reader.username)}/book-lists/${listType}/${index}/${likeType}?ts=${Date.now()}`), {
        method: alreadyLiked ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, ...(likeType === 'remark' ? { remark } : {}) }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Unable to update this like right now.');
        return;
      }
      setLikedBookListSessionKeys((current) => {
        const next = new Set(current);
        if (alreadyLiked) next.delete(sessionKey);
        else next.add(sessionKey);
        return next;
      });
      const incomingProfile = data?.profile as Partial<Profile> | undefined;
      if (incomingProfile) {
        if (reader.username === profile.username) {
          setProfile((current) => current ? mergeIncomingReaderProfile(current, incomingProfile) : current);
        } else {
          setOtherReaders((current) => current.map((entry) => entry.username === reader.username
            ? mergeIncomingReaderProfile(entry, incomingProfile)
            : entry));
        }
      }
    } catch {
      setError('Unable to reach backend.');
    } finally {
      setPendingBookListLikeKey((current) => current === sessionKey ? null : current);
    }
  };

  const renderReaderTooltip = (
    reader: SceneReader,
    tooltipPlacement: TooltipPlacement,
    readerPosition: { x: number; y: number },
  ) => {
    const currentBookIndex = clampBookIndex(reader.currentBookIndex);
    const availableBookIndices = (reader.books || [])
      .slice(0, BOOK_SLOT_COUNT)
      .map((book, index) => book?.title?.trim() ? index : -1)
      .filter((index) => index >= 0);
    const selectedBookIndex = tooltipBookSelection?.username === reader.username
      && tooltipBookSelection.currentBookIndex === currentBookIndex
      && availableBookIndices.includes(tooltipBookSelection.bookIndex)
      ? tooltipBookSelection.bookIndex
      : availableBookIndices.includes(currentBookIndex) ? currentBookIndex : availableBookIndices[0];
    const safeBookIndex = selectedBookIndex ?? currentBookIndex;
    const currentBookDetails = reader.books?.[safeBookIndex];
    const hasDisplayedBook = selectedBookIndex !== undefined;
    const changeBook = (direction: number) => {
      const position = availableBookIndices.indexOf(safeBookIndex);
      const nextPosition = (position + direction + availableBookIndices.length) % availableBookIndices.length;
      setTooltipBookSelection({ username: reader.username, bookIndex: availableBookIndices[nextPosition], currentBookIndex });
    };
    const polledBook = reader.username === profile?.username && mySceneBooks?.username === reader.username
      ? mySceneBooks.books[safeBookIndex]
      : undefined;
    const matchingPolledBook = polledBook?.title.trim() === currentBookDetails?.title.trim() ? polledBook : undefined;
    const feelingLikeKey = buildFeelingLikeSessionKey(reader.username, safeBookIndex, currentBookDetails);
    const feelingAlreadyLiked = likedFeelingSessionKeys.has(feelingLikeKey);
    const aboutMeLink = safeExternalUrl(reader.aboutMeLink);
    const hasReadingStatus = reader.booksRead != null || reader.readingGoal != null;
    const readingProgress = readingGoalProgress(reader.booksRead, reader.readingGoal);
    const storedRecommendations = normalizeIncomingRecommendations(reader.recommendations);
    const recommendations = storedRecommendations
      .map((recommendation, index) => ({ ...recommendation, listIndex: index + 1 }))
      .filter((recommendation) => recommendation.title.trim());
    const tbrBooks = normalizeIncomingTbrBooks(reader.tbrBooks)
      .map((book, index) => ({ ...book, listIndex: index + 1 }))
      .filter((book) => book.title.trim());
    const safeTbrPopupIndex = tbrBooks.length ? ((tbrPopupIndex % tbrBooks.length) + tbrBooks.length) % tbrBooks.length : 0;
    const tbrBookForPopup = tbrBooks[safeTbrPopupIndex];
    const hasRecommendations = recommendations.length > 0;
    const hasTbrBooks = tbrBooks.length > 0;
    const safeRecommendationPopupIndex = Math.max(0, Math.min(recommendationPopupIndex, recommendations.length - 1));
    const recommendationForPopup = recommendations[safeRecommendationPopupIndex];
    const hasAboutMe = Boolean(reader.aboutMeBio?.trim() || aboutMeLink || hasReadingStatus || hasRecommendations || hasTbrBooks);
    const isAboutMeOpen = aboutMePopupUsername === reader.username;
    const isBookListOpen = recommendationPopupUsername === reader.username || tbrPopupUsername === reader.username;
    const overlayCardWidth = Math.min(256, Math.max(0, sceneWidth - 16));
    const overlayCardHeight = Math.min(420, Math.max(0, sceneHeight - 16));
    const avatarWrapperSceneLeft = avatarWrapperLeft(readerPosition.x, sceneWidth);
    const avatarWrapperWidth = Math.min(220, Math.max(0, sceneWidth - 12));
    const avatarSceneLeft = avatarWrapperSceneLeft
      + (readerPosition.x > sceneWidth - 220 ? avatarWrapperWidth - AVATAR_SIZE : 0);
    const overlayCardLeft = Math.max(8, Math.min(
      avatarSceneLeft + AVATAR_SIZE / 2 - overlayCardWidth / 2,
      sceneWidth - overlayCardWidth - 8,
    )) - avatarWrapperSceneLeft;
    const overlayCardTop = Math.max(8, Math.min(
      readerPosition.y + AVATAR_SIZE / 2 - overlayCardHeight / 2,
      sceneHeight - overlayCardHeight - 8,
    )) - readerPosition.y;
    const betweenBooksActive = !hasDisplayedBook || safeBookIndex === BETWEEN_BOOKS_INDEX
      || (typeof currentBookDetails?.title === 'string' && currentBookDetails.title.trim().toLowerCase() === BETWEEN_BOOKS_TITLE.toLowerCase());
    const likeCount = normalizeLikeCount(matchingPolledBook?.likeCount ?? currentBookDetails?.likeCount ?? 0);
    const likeSessionKey = buildBookLikeSessionKey(reader.username, safeBookIndex, currentBookDetails);
    const alreadyLiked = likedBookSessionKeys.has(likeSessionKey);
    const isPending = pendingLikeKey === likeSessionKey;
    const likeDisabled = !profile || profile.isObserver || isPending || betweenBooksActive;

    const renderBookCard = (card: {
      title: string;
      author: string;
      format?: BookFormat;
      imageData?: string;
      length?: string;
      progress?: string;
      remarkLabel?: string;
      remarkDisplayLabel?: string;
      remark?: string;
      rating?: number;
      bookLikeCount: number;
      bookLiked: boolean;
      bookLikeDisabled: boolean;
      onBookLike: (event: React.MouseEvent<HTMLButtonElement>) => void;
      remarkLikeCount?: number;
      remarkLiked?: boolean;
      remarkLikeDisabled?: boolean;
      onRemarkLike?: (event: React.MouseEvent<HTMLButtonElement>) => void;
      navigation?: { position: number; total: number; previous: () => void; next: () => void };
      onChat?: (event: React.MouseEvent<HTMLButtonElement>) => void;
    }) => (
      <article className="tooltip-book-card">
        <div className="tooltip-book-card-header">
          {card.navigation && (
            <div className="tooltip-book-navigation" aria-label="Book navigation">
              <button type="button" className="tooltip-book-nav-button" aria-label="Previous book" title="Previous book" onClick={card.navigation.previous} disabled={card.navigation.total < 2}>‹</button>
              <span aria-live="polite">{card.navigation.position} / {card.navigation.total}</span>
              <button type="button" className="tooltip-book-nav-button" aria-label="Next book" title="Next book" onClick={card.navigation.next} disabled={card.navigation.total < 2}>›</button>
            </div>
          )}
          {card.format && (
            <span
              className="tooltip-book-format-icon"
              role="img"
              aria-label={`Format: ${BOOK_FORMAT_OPTIONS.find((option) => option.value === card.format)?.label ?? 'Physical book'}`}
              title={BOOK_FORMAT_OPTIONS.find((option) => option.value === card.format)?.label ?? 'Physical book'}
            >
              {formatBadgeEmoji(card.format)}
            </span>
          )}
          <div className="tooltip-book-card-like">
            <button
              type="button"
              className={`tooltip-like-button ${card.bookLiked ? 'tooltip-like-button-done' : ''}`}
              onClick={card.onBookLike}
              disabled={card.bookLikeDisabled}
              aria-label={card.bookLiked ? 'Unlike this book' : 'Like this book'}
              aria-pressed={card.bookLiked}
              title={card.bookLiked ? 'Unlike this book' : 'Like this book'}
            >
              {card.bookLiked ? '♥' : '♡'}
            </button>
            <span className="tooltip-like-count" aria-live="polite">{card.bookLikeCount}</span>
            {card.onChat && (
              <button type="button" className="tooltip-chat-button tooltip-book-chat-button" onClick={card.onChat} aria-label={`Chat about ${card.title}`} title={`Chat about ${card.title}`}>
                💬
              </button>
            )}
          </div>
        </div>
        <div className="tooltip-book-content">
          {card.imageData && <img className="tooltip-book-cover" src={card.imageData} alt={`Cover of ${card.title}`} />}
          <div className={`tooltip-book-details${!card.imageData ? ' tooltip-book-details-no-cover' : ''}`}>
            <div className={`tooltip-book-title${!card.imageData ? ' tooltip-row' : ''}`}>
              {card.imageData ? card.title : <><span className="tooltip-label">Title</span><span>{card.title}</span></>}
            </div>
            {card.author && (
              <div className={`tooltip-book-author${!card.imageData ? ' tooltip-row' : ''}`}>
                {card.imageData ? card.author : <><span className="tooltip-label">Author</span><span>{card.author}</span></>}
              </div>
            )}
          </div>
        </div>
        {(card.length || card.progress) && (
          <div className="tooltip-book-metadata">
            {card.length && <span><strong>Length</strong> {card.length}</span>}
            {card.progress && <span><strong>Progress</strong> {card.progress}</span>}
          </div>
        )}
        {card.rating !== undefined && card.rating > 0 && <div className="tooltip-rating-only">{renderRatingStars(card.rating)}</div>}
        {card.remark?.trim() && (
          <div className="tooltip-book-remark">
            <div className="tooltip-book-remark-content">
              <div className="tooltip-book-remark-header">
                <span className="tooltip-book-remark-label">{card.remarkDisplayLabel ?? card.remarkLabel}</span>
                {card.onRemarkLike && (
                  <div className="tooltip-feeling-like">
                    <button
                      type="button"
                      className={`tooltip-like-button ${card.remarkLiked ? 'tooltip-like-button-done' : ''}`}
                      onClick={card.onRemarkLike}
                      disabled={card.remarkLikeDisabled}
                      aria-label={card.remarkLiked ? `Unlike this ${card.remarkLabel?.toLowerCase()}` : `Like this ${card.remarkLabel?.toLowerCase()}`}
                      aria-pressed={card.remarkLiked}
                    >
                      {card.remarkLiked ? '♥' : '♡'}
                    </button>
                    <span className="tooltip-like-count" aria-live="polite">{card.remarkLikeCount ?? 0}</span>
                  </div>
                )}
              </div>
              <div className={`tooltip-book-remark-text ${card.remarkLabel === 'Feeling' || card.remarkLabel === 'Reason' || card.remarkLabel === 'Review' ? 'tooltip-book-remark-italic' : ''}`}>{card.remark}</div>
            </div>
          </div>
        )}
      </article>
    );

    const renderBookListCard = () => {
      if (recommendationPopupUsername === reader.username && recommendationForPopup) {
        const index = recommendationForPopup.listIndex - 1;
        const bookLikeKey = JSON.stringify([reader.username, 'recommendations', index, 'book', recommendationForPopup.title, '']);
        const reviewLikeKey = JSON.stringify([reader.username, 'recommendations', index, 'remark', recommendationForPopup.title, recommendationForPopup.bookReview]);
        return (
          <div className="reader-recommendations-viewer" role="region" aria-label={`${reader.username}'s book recommendations`}>
            {renderBookCard({
              title: recommendationForPopup.title || 'Untitled book',
              author: recommendationForPopup.author,
              imageData: recommendationForPopup.imageData,
              length: recommendationForPopup.length ? `${recommendationForPopup.length} pages` : undefined,
              remarkLabel: 'Review',
              remark: recommendationForPopup.bookReview,
              rating: recommendationForPopup.rating,
              bookLikeCount: normalizeLikeCount(recommendationForPopup.likeCount),
              bookLiked: likedBookListSessionKeys.has(bookLikeKey),
              bookLikeDisabled: !profile || profile.isObserver || pendingBookListLikeKey === bookLikeKey,
              onBookLike: (event) => toggleBookListLike(event, reader, 'recommendations', index, recommendationForPopup.title, 'book'),
              remarkLikeCount: normalizeLikeCount(recommendationForPopup.reviewLikeCount),
              remarkLiked: likedBookListSessionKeys.has(reviewLikeKey),
              remarkLikeDisabled: !profile || profile.isObserver || pendingBookListLikeKey === reviewLikeKey,
              onRemarkLike: recommendationForPopup.bookReview.trim()
                ? (event) => toggleBookListLike(event, reader, 'recommendations', index, recommendationForPopup.title, 'remark', recommendationForPopup.bookReview)
                : undefined,
              navigation: {
                position: safeRecommendationPopupIndex + 1,
                total: recommendations.length,
                previous: () => setRecommendationPopupIndex((value) => (value - 1 + recommendations.length) % recommendations.length),
                next: () => setRecommendationPopupIndex((value) => (value + 1) % recommendations.length),
              },
              onChat: profile && !profile.isObserver && reader.username !== profile.username
                ? (event) => startChatAbout(event, reader, recommendationForPopup.title)
                : undefined,
            })}
          </div>
        );
      }

      if (tbrPopupUsername === reader.username && tbrBookForPopup) {
        const index = tbrBookForPopup.listIndex - 1;
        const bookLikeKey = JSON.stringify([reader.username, 'tbr', index, 'book', tbrBookForPopup.title, '']);
        const reasonLikeKey = JSON.stringify([reader.username, 'tbr', index, 'remark', tbrBookForPopup.title, tbrBookForPopup.reason]);
        return (
          <div className="reader-tbr-viewer" role="region" aria-label={`${reader.username}'s to-be-read books`}>
            {renderBookCard({
              title: tbrBookForPopup.title,
              author: tbrBookForPopup.author,
              imageData: tbrBookForPopup.imageData,
              length: tbrBookForPopup.length ? `${tbrBookForPopup.length} pages` : undefined,
              remarkLabel: 'Reason',
              remarkDisplayLabel: 'Why on my TBR',
              remark: tbrBookForPopup.reason,
              bookLikeCount: normalizeLikeCount(tbrBookForPopup.likeCount),
              bookLiked: likedBookListSessionKeys.has(bookLikeKey),
              bookLikeDisabled: !profile || profile.isObserver || pendingBookListLikeKey === bookLikeKey,
              onBookLike: (event) => toggleBookListLike(event, reader, 'tbr', index, tbrBookForPopup.title, 'book'),
              remarkLikeCount: normalizeLikeCount(tbrBookForPopup.reasonLikeCount),
              remarkLiked: likedBookListSessionKeys.has(reasonLikeKey),
              remarkLikeDisabled: !profile || profile.isObserver || pendingBookListLikeKey === reasonLikeKey,
              onRemarkLike: tbrBookForPopup.reason.trim()
                ? (event) => toggleBookListLike(event, reader, 'tbr', index, tbrBookForPopup.title, 'remark', tbrBookForPopup.reason)
                : undefined,
              navigation: {
                position: safeTbrPopupIndex + 1,
                total: tbrBooks.length,
                previous: () => setTbrPopupIndex((value) => (value - 1 + tbrBooks.length) % tbrBooks.length),
                next: () => setTbrPopupIndex((value) => (value + 1) % tbrBooks.length),
              },
              onChat: profile && !profile.isObserver && reader.username !== profile.username
                ? (event) => startChatAbout(event, reader, tbrBookForPopup.title)
                : undefined,
            })}
          </div>
        );
      }

      return null;
    };

    return (
      <div
        className={`avatar-tooltip ${tooltipPlacementClass(tooltipPlacement)} avatar-tooltip-card-overlay`}
        style={{
          '--card-overlay-left': `${overlayCardLeft}px`,
          '--card-overlay-top': `${overlayCardTop}px`,
          '--card-overlay-width': `${overlayCardWidth}px`,
          '--card-overlay-height': `${overlayCardHeight}px`,
        } as React.CSSProperties}
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
      >
        {!isAboutMeOpen && !isBookListOpen && (
          <>
            {!betweenBooksActive && currentBookDetails && renderBookCard({
              title: currentBookDetails.title,
              author: currentBookDetails.author,
              format: currentBookDetails.format,
              imageData: currentBookDetails.imageData,
              length: currentBookDetails.totalProgress > 0
                ? `${formatProgressInput(currentBookDetails.totalProgress, currentBookDetails.progressMode)}${currentBookDetails.progressMode === 'audio' ? '' : ' pages'}`
                : undefined,
              progress: currentBookDetails.totalProgress > 0 || currentBookDetails.currentProgress > 0
                ? `${formatProgressDisplay(currentBookDetails.currentProgress, currentBookDetails.totalProgress, currentBookDetails.progressMode)}${formatProgressPercent(currentBookDetails.currentProgress, currentBookDetails.totalProgress) ? ` (${formatProgressPercent(currentBookDetails.currentProgress, currentBookDetails.totalProgress)})` : ''}`
                : undefined,
              remarkLabel: 'Feeling',
              remarkDisplayLabel: "How I'm feeling so far",
              remark: currentBookDetails.feeling,
              rating: currentBookDetails.currentRating,
              bookLikeCount: likeCount,
              bookLiked: alreadyLiked,
              bookLikeDisabled: likeDisabled,
              onBookLike: (event) => toggleBookLikeFromTooltip(event, reader.username, safeBookIndex, currentBookDetails),
              remarkLikeCount: normalizeLikeCount(matchingPolledBook?.feeling === currentBookDetails.feeling ? matchingPolledBook?.feelingLikeCount : currentBookDetails.feelingLikeCount),
              remarkLiked: feelingAlreadyLiked,
              remarkLikeDisabled: !profile || profile.isObserver || pendingFeelingLikeKey !== null,
              onRemarkLike: currentBookDetails.feeling?.trim()
                ? (event) => toggleFeelingLike(event, reader, safeBookIndex, currentBookDetails)
                : undefined,
              navigation: {
                position: availableBookIndices.indexOf(safeBookIndex) + 1,
                total: availableBookIndices.length,
                previous: () => changeBook(-1),
                next: () => changeBook(1),
              },
              onChat: profile && !profile.isObserver && reader.username !== profile.username
                ? (event) => startChatAbout(event, reader, currentBookDetails.title)
                : undefined,
            })}
          </>
        )}
        {!isAboutMeOpen && (hasRecommendations || hasTbrBooks) && (
          <div className="reader-popup-books">
            {isBookListOpen && renderBookListCard()}
          </div>
        )}
        {profile && (
          <div className="tooltip-actions">
            {hasAboutMe && isAboutMeOpen && (
              <div className="about-me-popup" role="dialog" aria-label={`${reader.username}'s About me`}>
                <div className="about-me-popup-header">
                  <strong>About {reader.username}</strong>
                  <button
                    type="button"
                    className="about-me-popup-close"
                    aria-label="Close About me"
                    onClick={() => {
                      setAboutMePopupUsername(null);
                      setRecommendationPopupUsername(null);
                      setTbrPopupUsername(null);
                    }}
                  >
                    ×
                  </button>
                </div>
                {reader.aboutMeBio?.trim() && <p>{reader.aboutMeBio}</p>}
                {aboutMeLink && <a href={aboutMeLink} target="_blank" rel="noopener noreferrer">{aboutMeLink}</a>}
                {hasReadingStatus && <p className="about-me-reading-status">{reader.booksRead ?? '-'} / {reader.readingGoal ?? '-'} books read</p>}
                {readingProgress !== null && (
                  <div className="reading-goal-progress reading-goal-progress-tooltip" role="progressbar" aria-label="Reading goal progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={readingProgress}>
                    <span className="reading-goal-progress-fill" style={{ width: `${readingProgress}%` }} />
                    <span className="reading-goal-progress-label">{readingProgress}%</span>
                  </div>
                )}
              </div>
            )}
            <div className="tooltip-book-action-row" aria-label="Reader actions">
              <button
                type="button"
                className={`tooltip-book-action-button${availableBookIndices.length > 0 && !isAboutMeOpen && !isBookListOpen ? ' tooltip-book-action-active' : ''}`}
                aria-pressed={availableBookIndices.length > 0 && !isAboutMeOpen && !isBookListOpen}
                disabled={availableBookIndices.length === 0}
                onClick={() => {
                  setAboutMePopupUsername(null);
                  setRecommendationPopupUsername(null);
                  setTbrPopupUsername(null);
                }}
              >
                CR ({availableBookIndices.length})
              </button>
              <button
                type="button"
                className={`tooltip-book-action-button${tbrPopupUsername === reader.username ? ' tooltip-book-action-active' : ''}`}
                aria-pressed={tbrPopupUsername === reader.username}
                disabled={!hasTbrBooks}
                onClick={() => {
                  const opening = tbrPopupUsername !== reader.username;
                  setTbrPopupUsername(opening ? reader.username : null);
                  setRecommendationPopupUsername(null);
                  setAboutMePopupUsername(null);
                }}
              >
                TBR ({tbrBooks.length})
              </button>
              <button
                type="button"
                className={`tooltip-book-action-button${recommendationPopupUsername === reader.username ? ' tooltip-book-action-active' : ''}`}
                aria-pressed={recommendationPopupUsername === reader.username}
                disabled={!hasRecommendations}
                onClick={() => {
                  const opening = recommendationPopupUsername !== reader.username;
                  setRecommendationPopupUsername(opening ? reader.username : null);
                  setTbrPopupUsername(null);
                  setAboutMePopupUsername(null);
                }}
              >
                Recs ({recommendations.length})
              </button>
              <button
                type="button"
                className={`tooltip-book-action-button${isAboutMeOpen ? ' tooltip-book-action-active' : ''}`}
                aria-pressed={isAboutMeOpen}
                disabled={!hasAboutMe}
                onClick={() => {
                  setAboutMePopupUsername(isAboutMeOpen ? null : reader.username);
                  setRecommendationPopupUsername(null);
                  setTbrPopupUsername(null);
                }}
              >
                About me
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const dataUrl = await resizeImageDataUrl(file);
      setAvatarImageData(dataUrl);
      setAvatarIconDraft('📚');
      setAvatarMenuOpen(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to upload image.');
    } finally {
      event.target.value = '';
    }
  };

  const handleCustomSceneUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file for your custom scene.');
      return;
    }

    try {
      const imageData = await resizeImageDataUrl(file, {
        targetWidth: 1600,
        targetHeight: 900,
        outputType: 'image/jpeg',
        quality: 0.82,
        padToBounds: false,
        maxDataUrlLength: MAX_CUSTOM_SCENE_IMAGE_DATA_URL_LENGTH,
      });
      const saved = await persistProfile({
        backgroundScene: 'custom',
        customSceneImageData: imageData,
      }, 'scene');
      if (saved) {
        setIsScenePickerOpen(false);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to upload custom scene image.');
    }
  };

  const handleBookCoverUpload = async (event: React.ChangeEvent<HTMLInputElement>, bookIndex: number) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file for the book cover.');
      return;
    }

    const sessionVersion = sessionVersionRef.current;
    try {
      const imageData = await resizeImageDataUrl(file, {
        targetWidth: 360,
        targetHeight: 480,
        outputType: 'image/jpeg',
        quality: 0.85,
        padToBounds: false,
      });
      if (sessionVersion !== sessionVersionRef.current) return;
      setProfileForm((current) => ({
        ...current,
        books: current.books.map((book, index) => index === bookIndex ? { ...book, imageData } : book),
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to upload book cover.');
    }
  };

  const handleTbrCoverUpload = async (event: React.ChangeEvent<HTMLInputElement>, bookIndex: number) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file for the TBR book cover.');
      return;
    }

    const sessionVersion = sessionVersionRef.current;
    try {
      const imageData = await resizeImageDataUrl(file, {
        targetWidth: 360,
        targetHeight: 480,
        outputType: 'image/jpeg',
        quality: 0.85,
        padToBounds: false,
      });
      if (sessionVersion !== sessionVersionRef.current) return;
      setProfileForm((current) => ({
        ...current,
        tbrBooks: current.tbrBooks.map((book, index) => index === bookIndex ? { ...book, imageData } : book),
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to upload TBR book cover.');
    }
  };

  const handleRecommendationCoverUpload = async (event: React.ChangeEvent<HTMLInputElement>, recommendationIndex: number) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file for the recommendation cover.');
      return;
    }

    const sessionVersion = sessionVersionRef.current;
    try {
      const imageData = await resizeImageDataUrl(file, {
        targetWidth: 360,
        targetHeight: 480,
        outputType: 'image/jpeg',
        quality: 0.85,
        padToBounds: false,
      });
      if (sessionVersion !== sessionVersionRef.current) return;
      setProfileForm((current) => ({
        ...current,
        recommendations: current.recommendations.map((book, index) => index === recommendationIndex ? { ...book, imageData } : book),
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to upload recommendation cover.');
    }
  };

  const avatarPreviewValue = avatarImageData ? (
    <img className="avatar-menu-preview-image" src={avatarImageData} alt="Selected avatar" />
  ) : (
    <span className="avatar-menu-preview-emoji" role="img" aria-label="selected avatar emoji">{avatarIconDraft || '📚'}</span>
  );

  const handleSceneClick = async (event: React.MouseEvent<HTMLDivElement>) => {
    if (scenePanHandledRef.current) {
      scenePanHandledRef.current = false;
      return;
    }
    const scene = sceneRef.current;
    if (!scene || !profile || profile.isObserver) return;

    const clickedAvatar = (event.target as HTMLElement | null)?.closest('.avatar-wrapper');
    if (clickedAvatar) {
      return;
    }

    if (activeTooltipUsername) {
      setPinnedReaderUsername(null);
      setHoveredReaderUsername(null);
      return;
    }

    const rect = scene.getBoundingClientRect();
    const x = event.clientX - rect.left - AVATAR_SIZE / 2;
    const y = event.clientY - rect.top - AVATAR_SIZE / 2;
    const nextPosition = clampScenePosition({ x, y }, rect.width, rect.height);
    setAvatarPosition(nextPosition);
    void persistAvatarPosition(nextPosition);
  };

  const exitSceneFullscreen = async () => {
    setIsSceneImmersive(false);
    const fullscreenDocument = document as FullscreenDocument;

    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        return;
      }
      if (fullscreenDocument.webkitFullscreenElement && fullscreenDocument.webkitExitFullscreen) {
        await fullscreenDocument.webkitExitFullscreen();
      }
    } catch {
      // Keep the fallback immersive mode reversible even if the browser fullscreen API fails.
    }
  };

  const toggleSceneFullscreen = async () => {
    const sceneElement = sceneRef.current as FullscreenSceneElement | null;
    if (!sceneElement) {
      return;
    }

    if (isSceneExpanded) {
      await exitSceneFullscreen();
      return;
    }

    setIsSceneImmersive(true);

    try {
      if (sceneElement.requestFullscreen) {
        await sceneElement.requestFullscreen();
        return;
      }
      if (sceneElement.webkitRequestFullscreen) {
        await sceneElement.webkitRequestFullscreen();
      }
    } catch {
      // The fixed-position immersive fallback still works when the Fullscreen API is unavailable.
    }
  };

  const loadForestBuffer = async (context: AudioContext): Promise<AudioBuffer> => {
    if (forestAudioBufferRef.current) {
      return forestAudioBufferRef.current;
    }

    const response = await fetch(`${import.meta.env.BASE_URL}bird.wav`);
    if (!response.ok) {
      throw new Error('Unable to load forest sound.');
    }

    const arrayBuffer = await response.arrayBuffer();
    const decodedBuffer = await context.decodeAudioData(arrayBuffer.slice(0));
    const trimmedBuffer = trimAudioBufferEdges(decodedBuffer);
    forestAudioBufferRef.current = trimmedBuffer;
    return trimmedBuffer;
  };

  const stopForestSound = () => {
    const source = forestAudioSourceRef.current;
    const context = forestAudioContextRef.current;

    forestAudioSourceRef.current = null;
    forestAudioContextRef.current = null;

    if (source) {
      try {
        source.stop();
      } catch {
        // ignore already-ended sources
      }
      source.disconnect();
    }

    if (context && context.state !== 'closed') {
      void context.close().catch(() => undefined);
    }
  };

  const toggleForestSound = async () => {
    if (!isForestScene) {
      return;
    }

    if (isForestSoundEnabled) {
      stopForestSound();
      setIsForestSoundEnabled(false);
      return;
    }

    try {
      const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) {
        setError('Your browser does not support the forest sound effect.');
        return;
      }

      const context = new AudioContextCtor();
      if (context.state === 'suspended') {
        await context.resume();
      }

      const buffer = await loadForestBuffer(context);
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = 0;
      source.loopEnd = buffer.duration;

      const gain = context.createGain();
      gain.gain.value = 0.45;

      source.connect(gain);
      gain.connect(context.destination);
      source.start();

      forestAudioContextRef.current = context;
      forestAudioSourceRef.current = source;
      setIsForestSoundEnabled(true);
    } catch {
      stopForestSound();
      setError('Unable to start forest sound right now.');
    }
  };

  const stopRainSound = () => {
    const audio = rainAudioRef.current;
    rainAudioRef.current = null;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  };

  const toggleRainSound = () => {
    if (!isRainScene) {
      return;
    }

    if (isRainSoundEnabled) {
      stopRainSound();
      setIsRainSoundEnabled(false);
      return;
    }

    const audio = new Audio(`${import.meta.env.BASE_URL}rain.wav`);
    audio.loop = true;
    audio.volume = 0.55;
    rainAudioRef.current = audio;
    const playback = audio.play();
    setIsRainSoundEnabled(true);
    void playback.catch(() => {
      if (rainAudioRef.current !== audio) return;
      stopRainSound();
      setIsRainSoundEnabled(false);
      setError('Unable to start rain sound right now.');
    });
  };

  const stopFireplaceSound = () => {
    const audio = fireplaceAudioRef.current;
    fireplaceAudioRef.current = null;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  };

  const toggleFireplaceSound = () => {
    if (!isFireplaceScene) {
      return;
    }

    if (isFireplaceSoundEnabled) {
      stopFireplaceSound();
      setIsFireplaceSoundEnabled(false);
      return;
    }

    const audio = new Audio(`${import.meta.env.BASE_URL}fire.mp3`);
    audio.loop = true;
    audio.volume = 0.55;
    fireplaceAudioRef.current = audio;
    const playback = audio.play();
    setIsFireplaceSoundEnabled(true);
    void playback.catch(() => {
      if (fireplaceAudioRef.current !== audio) return;
      stopFireplaceSound();
      setIsFireplaceSoundEnabled(false);
      setError('Unable to start fireplace sound right now.');
    });
  };

  useEffect(() => {
    if (!isForestScene && isForestSoundEnabled) {
      stopForestSound();
      setIsForestSoundEnabled(false);
    }
  }, [isForestScene, isForestSoundEnabled]);

  useEffect(() => {
    if (!isRainScene && isRainSoundEnabled) {
      stopRainSound();
      setIsRainSoundEnabled(false);
    }
  }, [isRainScene, isRainSoundEnabled]);

  useEffect(() => {
    if (!isFireplaceScene && isFireplaceSoundEnabled) {
      stopFireplaceSound();
      setIsFireplaceSoundEnabled(false);
    }
  }, [isFireplaceScene, isFireplaceSoundEnabled]);

  useEffect(() => () => {
    stopForestSound();
    stopRainSound();
    stopFireplaceSound();
  }, []);

  return (
    <div className="app-shell">
      {celebrationMessage && <div className="celebration-message" role="status">{celebrationMessage}</div>}
      <header>
        <h1>Virtual Reading World</h1>
        <p className="app-tagline">Choose your spot, update your status, and read.</p>
        <p className="app-byline">Built for readers, by a reader · Max</p>
      </header>

      {!profile ? (
        <>
          <main className="card">
            <form onSubmit={handleSubmit}>
              <label htmlFor="username">Enter a reader display name</label>
              <input
                id="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="reader123"
                autoFocus
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Loading…' : 'Continue'}
              </button>
            </form>
            {error && <div className="error">{error}</div>}
          </main>
          <div className="login-links" aria-label="External links">
            <a
              href="https://www.threads.com/@tothemax2050"
              target="_blank"
              rel="noreferrer"
              aria-label="Open Threads page"
              title="My @Tothemax2050 Threads Page"
            >
              <img className="login-link-threads-icon" src={`${import.meta.env.BASE_URL}Threads.webp`} alt="" />
            </a>
            <a
              href="https://virtualreadingworld.com/max"
              target="_blank"
              rel="noreferrer"
              aria-label="Open home page"
              title="My Reading Is A Lifestyle Homepage"
              className="login-link-image-link"
            >
              <img className="login-link-home-image" src={`${import.meta.env.BASE_URL}homepage.webp`} alt="" />
            </a>
          </div>
        </>
      ) : (
        <div className={`scene-shell ${isSceneExpanded ? 'scene-shell-immersive' : ''}`}>
          <section
            className={`scene-panel ${isSceneExpanded ? 'scene-panel-immersive' : ''}`}
            ref={sceneRef}
            onClick={handleSceneClick}
            onMouseDown={handleSceneMouseDown}
            onMouseUp={handleSceneMouseUp}
            onMouseLeave={() => { scenePanStartRef.current = null; }}
            onTouchStart={handleSceneTouchStart}
            onTouchEnd={handleSceneTouchEnd}
            onTouchCancel={() => { scenePanStartRef.current = null; }}
          >
            <img
              className={`scene-image ${selectedSceneOption.value === 'sunrise' || selectedSceneOption.value === 'night' ? 'scene-image-left-focus' : selectedSceneOption.value === 'holiday' ? 'scene-image-holiday-focus' : ''}`}
              src={scenePanelBackgroundImage}
              alt=""
            />
            <div className="scene-overlay" style={{ background: scenePanelOverlay }} />
            <div className="scene-panel-navigation" onClick={(event) => event.stopPropagation()}>
              <input
                ref={customSceneUploadRef}
                className="bulletin-image-upload-input"
                type="file"
                accept="image/*"
                onChange={handleCustomSceneUpload}
                aria-label="Upload custom reading scene photo"
              />
              {!profile.isObserver && (
                <button type="button" className="scene-navigation-arrow" aria-label="Previous scene" title="Previous scene" onClick={() => navigateScene(-1)} disabled={loading}>‹</button>
              )}
              <button
                type="button"
                id="scene-picker-toggle"
                className="scene-navigation-current"
                aria-expanded={!profile.isObserver && isScenePickerOpen}
                aria-controls="scene-picker-options"
                disabled={loading}
                onClick={() => {
                  if (!profile.isObserver) setIsScenePickerOpen((open) => !open);
                }}
              >
                <span className="scene-navigation-eyebrow">Reading scene</span>
                <span className="scene-navigation-name">{selectedSceneOption.label}</span>
              </button>
              {!profile.isObserver && (
                <button type="button" className="scene-navigation-arrow" aria-label="Next scene" title="Next scene" onClick={() => navigateScene(1)} disabled={loading}>›</button>
              )}
              {!profile.isObserver && isScenePickerOpen && (
                <div id="scene-picker-options" className="scene-picker-options" role="group" aria-label="Choose a reading scene">
                  {SCENE_OPTIONS.map((option) => (
                    <div className="scene-picker-option-wrapper" key={option.value}>
                      <button
                        type="button"
                        className={`scene-picker-option ${option.value === 'custom' ? 'scene-picker-option-custom' : ''} ${selectedSceneOption.value === option.value ? 'scene-picker-option-active' : ''}`}
                        style={{
                          backgroundImage: option.value === 'custom'
                            ? customSceneImageData
                              ? `linear-gradient(0deg, rgba(10, 22, 32, 0.62), rgba(10, 22, 32, 0.04)), url("${customSceneImageData}")`
                              : 'linear-gradient(135deg, #274653, #668c83)'
                            : `linear-gradient(0deg, rgba(10, 22, 32, 0.62), rgba(10, 22, 32, 0.04)), url("${import.meta.env.BASE_URL}${option.imagePath}")`,
                        }}
                        aria-pressed={selectedSceneOption.value === option.value}
                        disabled={loading}
                        onClick={() => selectScene(option.value)}
                      >
                        <span>{option.shortLabel}</span>
                        {option.value === 'custom' && <span>{customSceneImageData ? 'Update photo' : 'Add photo'}</span>}
                        {option.badge && <span aria-hidden="true">{option.badge}</span>}
                      </button>
                      {option.value === 'custom' && customSceneImageData && (
                        <button
                          type="button"
                          className="scene-picker-delete-photo"
                          aria-label="Delete custom scene photo"
                          title="Delete custom scene photo"
                          disabled={loading}
                          onClick={() => void deleteCustomScenePhoto()}
                        >
                          <span aria-hidden="true">🗑️</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              className="scene-fullscreen-toggle"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                void toggleSceneFullscreen();
              }}
              aria-label={isSceneExpanded ? 'Restore page layout' : 'Expand reading scene'}
              title={isSceneExpanded ? 'Restore page layout' : 'Expand reading scene'}
            >
              <span className="scene-fullscreen-toggle-icon" aria-hidden="true">{isSceneExpanded ? '✕' : '⤢'}</span>
            </button>
            {(isForestScene || isRainScene || isFireplaceScene) && (
              <button
                type="button"
                className={`scene-sound-toggle ${(isForestScene && isForestSoundEnabled) || (isRainScene && isRainSoundEnabled) || (isFireplaceScene && isFireplaceSoundEnabled) ? 'scene-sound-toggle-on' : ''}`}
                aria-label={isForestScene
                  ? (isForestSoundEnabled ? 'Disable forest sound' : 'Enable forest sound')
                  : isRainScene
                    ? (isRainSoundEnabled ? 'Disable rain sound' : 'Enable rain sound')
                    : (isFireplaceSoundEnabled ? 'Disable fireplace sound' : 'Enable fireplace sound')}
                title={isForestScene
                  ? (isForestSoundEnabled ? 'Disable forest sound' : 'Enable forest sound')
                  : isRainScene
                    ? (isRainSoundEnabled ? 'Disable rain sound' : 'Enable rain sound')
                    : (isFireplaceSoundEnabled ? 'Disable fireplace sound' : 'Enable fireplace sound')}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  if (isForestScene) {
                    void toggleForestSound();
                    return;
                  }
                  if (isRainScene) {
                    void toggleRainSound();
                    return;
                  }
                  void toggleFireplaceSound();
                }}
              >
                <span className="scene-sound-toggle-icon" aria-hidden="true">
                  {(isForestScene && isForestSoundEnabled) || (isRainScene && isRainSoundEnabled) || (isFireplaceScene && isFireplaceSoundEnabled) ? '🔊' : '🔈'}
                </span>
              </button>
            )}
            {announcementMessage && (
              <div className={`announcement-overlay announcement-overlay-${announcementVariant}`}>
                <div className="announcement-title">Announcements [{announcementDateLabel}]</div>
                <div className="announcement-message">{announcementMessage}</div>
              </div>
            )}
            {unreadBulletinPostKeys.size > 0 && (
              <button
                type="button"
                className="bulletin-notification"
                onClick={openBulletinFromScene}
                aria-label="View new Daily Bulletin posts"
              >
                <span aria-hidden="true">🔔</span>
                <span>Daily Bulletin</span>
              </button>
            )}
            {!profile.isObserver && (
              <div
                className={`avatar-wrapper current-reader ${avatarPosition.x > sceneWidth - 220 ? 'avatar-name-left' : ''}`}
                style={{
                  left: `${avatarWrapperLeft(avatarPosition.x, sceneWidth)}px`,
                  top: `${avatarPosition.y}px`,
                }}
                onMouseEnter={() => handleAvatarMouseEnter(profile.username)}
                onMouseLeave={() => handleAvatarMouseLeave(profile.username)}
                onClick={(event) => handleAvatarClick(event, profile.username)}
              >
                <div className="avatar-anchor">
                  <div className="avatar-mail-anchor">
                    <div className={`avatar ${profile.isGhost ? 'avatar-ghost' : ''}`}>
                    {renderAvatarContent(profile, profile.isObserver ? '👀' : '📚')}
                    {renderReadingTimeBadge(profile)}
                    {isReaderBetweenBooks(profile) ? (
                      <span className="book-format-badge" role="img" aria-label="Between books" title="Between books">⏸</span>
                    ) : !profile.isGhost && (
                      <span className="book-format-badge" role="img" aria-label="format">
                        {formatBadgeEmoji(profile.books?.[profile.currentBookIndex]?.format ?? 'physical')}
                      </span>
                    )}
                    {chatPings.length > 0 && (
                      <button
                        type="button"
                        className="chat-bell-badge"
                        title={`Chat request from ${chatPings.map((ping) => ping.fromUsername).join(', ')}`}
                        aria-label={`Open live chat: request from ${chatPings.map((ping) => ping.fromUsername).join(', ')}`}
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          acknowledgeChatPings();
                          setIsChatCollapsed(false);
                          focusChatComposer();
                        }}
                      >
                        <span aria-hidden="true">🔔</span>
                        {chatPings.length > 1 && <span className="chat-bell-count">{chatPings.length}</span>}
                      </button>
                    )}
                    {mailboxUnreadCount > 0 && (
                      <button
                        type="button"
                        className="mail-envelope-badge"
                        title={`${mailboxUnreadCount} unread private ${mailboxUnreadCount === 1 ? 'message' : 'messages'}`}
                        aria-label={`Open mailbox: ${mailboxUnreadCount} unread ${mailboxUnreadCount === 1 ? 'message' : 'messages'}`}
                        onClick={openMailboxFromScene}
                      >
                        <span aria-hidden="true">📩</span>
                      </button>
                    )}
                    </div>
                    {mailboxUnreadCount > 0 && (
                      <span className="mail-envelope-callout" aria-hidden="true">You&apos;ve got mail!</span>
                    )}
                  </div>
                  <div className={`avatar-name ${profile.isGhost ? 'avatar-name-ghost' : ''}`}>{formatReaderBadgeLabel(profile.username, profile.status)}{renderStatusLike(profile, true)}</div>
                </div>
                {activeTooltipUsername === profile.username && !isReaderBetweenBooks(profile) && (
                  renderReaderTooltip(profile, currentTooltipPlacement, avatarPosition)
                )}
              </div>
            )}
            {otherReaders.map((reader) => {
              const renderedPosition = toRenderedPosition(reader.positionX, reader.positionY, sceneRef.current?.clientWidth ?? 640, sceneRef.current?.clientHeight ?? 520);
              const tooltipPlacement = getTooltipPlacement(renderedPosition, sceneWidth, sceneHeight, tooltipHeight);
              const isNearRightEdge = renderedPosition.x > sceneWidth - 220;
              return (
                <div
                  key={reader.username}
                  className={`avatar-wrapper remote-avatar ${isNearRightEdge ? 'avatar-name-left' : ''}`}
                  style={{
                    left: `${avatarWrapperLeft(renderedPosition.x, sceneWidth)}px`,
                    top: `${renderedPosition.y}px`,
                  }}
                  onMouseEnter={() => handleAvatarMouseEnter(reader.username)}
                  onMouseLeave={() => handleAvatarMouseLeave(reader.username)}
                  onClick={(event) => handleAvatarClick(event, reader.username)}
                >
                  <div className="avatar-anchor">
                    <div className={`avatar remote-avatar-badge ${activeTooltipUsername === reader.username ? 'avatar-hovered' : ''} ${reader.isGhost ? 'avatar-ghost' : ''}`}>
                      {renderAvatarContent(reader, '📖')}
                      {renderReadingTimeBadge(reader)}
                      {isReaderBetweenBooks(reader) ? (
                        <span className="book-format-badge" role="img" aria-label="Between books" title="Between books">⏸</span>
                      ) : !reader.isGhost && (
                        <span className="book-format-badge" role="img" aria-label="format">
                          {formatBadgeEmoji(reader.books?.[reader.currentBookIndex]?.format ?? 'physical')}
                        </span>
                      )}
                    </div>
                    <div className={`avatar-name remote-avatar-name ${reader.isGhost ? 'avatar-name-ghost' : ''}`}>{formatReaderBadgeLabel(reader.username, reader.status)}{renderStatusLike(reader, false)}</div>
                  </div>
                  {activeTooltipUsername === reader.username && !isReaderBetweenBooks(reader) && (
                    renderReaderTooltip(reader, tooltipPlacement, renderedPosition)
                  )}
                </div>
              );
            })}
          </section>

          <aside className={`profile-card ${isProfileCollapsed ? 'profile-card-collapsed' : ''}`}>
            <div className="profile-card-header">
              <div className="profile-card-header-main">
                <h2>{`${profile.username}'s profile`}</h2>
              </div>
              <div className="profile-card-controls">
                <button
                  type="button"
                  className="profile-collapse-button"
                  onClick={() => {
                    setAvatarMenuOpen(false);
                    setIsProfileCollapsed((current) => !current);
                  }}
                  aria-expanded={!isProfileCollapsed}
                  aria-controls="profile-editor-body"
                  aria-label={isProfileCollapsed ? 'Expand profile editor' : 'Minimize profile editor'}
                  title={isProfileCollapsed ? 'Expand profile editor' : 'Minimize profile editor'}
                >
                  {isProfileCollapsed ? '▢' : '—'}
                </button>
              </div>
            </div>
            {!isProfileCollapsed && !profile.isObserver && (
              <div className="profile-section-card profile-avatar-section-card">
                <div className="profile-field avatar-field compact-avatar-field">
                  <label>Avatar</label>
                  <div className="avatar-picker-wrap">
                    <button
                      type="button"
                      className="avatar-picker-button"
                      onClick={() => setAvatarMenuOpen((current) => !current)}
                      aria-expanded={avatarMenuOpen}
                      aria-label="Choose avatar icon or upload image"
                    >
                      {avatarPreviewValue}
                    </button>
                    {avatarMenuOpen && (
                      <div className="avatar-picker-menu" role="menu" aria-label="Avatar choices">
                        <div className="avatar-picker-grid">
                          {AVATAR_OPTIONS.map((icon) => (
                            <button
                              key={icon}
                              type="button"
                              className="avatar-picker-option"
                              onClick={() => {
                                setAvatarIconDraft(icon);
                                setAvatarImageData('');
                                setAvatarMenuOpen(false);
                              }}
                            >
                              {icon}
                            </button>
                          ))}
                        </div>
                        <label className="avatar-picker-upload">
                          <input type="file" accept="image/*" onChange={handleAvatarUpload} />
                          Upload custom image
                        </label>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="profile-partial-save-button avatar-update-button"
                    onClick={() => void saveAvatar()}
                    disabled={loading}
                  >
                    {loading ? 'Updating…' : 'Update'}
                  </button>
                </div>
              </div>
            )}
            {!isProfileCollapsed && profile.isObserver ? (
              <div className="profile-field">
                <label>Observer mode</label>
                <p>You are viewing the beach without a stored profile.</p>
              </div>
            ) : null}
            {!isProfileCollapsed && !profile.isObserver ? (
              <form id="profile-editor-body" onSubmit={saveProfile}>
                {error && <div className="error" role="alert">{error}</div>}
                <div className="profile-section-card profile-status-section-card">
                  <div className="profile-field">
                    <label htmlFor="statusText">Reading status or mood</label>
                    <div
                      className="recent-status-control"
                      onBlur={(event) => {
                        const relatedTarget = event.relatedTarget;
                        const focusMovedToUpdate = relatedTarget instanceof Element
                          && Boolean(relatedTarget.closest('.status-update-button'));
                        if (!event.currentTarget.contains(relatedTarget as Node | null) && !focusMovedToUpdate) {
                          setIsRecentStatusListOpen(false);
                        }
                      }}
                    >
                      <textarea
                        id="statusText"
                        className="status-text-input"
                        value={statusText}
                        rows={2}
                        onFocus={() => setIsRecentStatusListOpen(true)}
                        onKeyDown={(event) => {
                          if (event.key === 'Escape') {
                            setIsRecentStatusListOpen(false);
                          }
                        }}
                        onChange={(event) => {
                          const nextStatus = event.target.value.replace(/[\r\n]+/g, ' ').slice(0, 96);
                          statusTextRef.current = nextStatus;
                          setStatusText(nextStatus);
                        }}
                        placeholder="in a coffee break"
                        maxLength={96}
                        autoComplete="off"
                        aria-haspopup={profile.recentStatuses?.length ? 'listbox' : undefined}
                        aria-expanded={profile.recentStatuses?.length ? isRecentStatusListOpen : undefined}
                        aria-controls={profile.recentStatuses?.length ? 'recent-status-options' : undefined}
                      />
                      <div className="status-hint-row">
                        <p className="progress-hint">A short witty one-liner is ideal.</p>
                        <span className="bulletin-char-count profile-field-char-count status-char-count">{statusText.length}/96</span>
                      </div>
                      {isRecentStatusListOpen && profile.recentStatuses && profile.recentStatuses.length > 0 && (
                        <div id="recent-status-options" className="recent-status-menu" role="listbox" aria-label="Recent statuses">
                          {profile.recentStatuses.map((recentStatus, index) => (
                            <button
                              key={`${recentStatus}-${index}`}
                              type="button"
                              className="recent-status-option"
                              role="option"
                              aria-selected={statusText === recentStatus}
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => {
                                statusTextRef.current = recentStatus;
                                setStatusText(recentStatus);
                                setIsRecentStatusListOpen(false);
                              }}
                            >
                              {recentStatus}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="profile-section-action-row">
                      <button
                        type="button"
                        className="secondary profile-partial-save-button status-update-button"
                        onClick={() => {
                          setIsRecentStatusListOpen(false);
                          void saveStatusAndMood();
                        }}
                        disabled={loading}
                      >
                        {loading ? 'Updating…' : 'Update'}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="profile-section-card profile-about-me-section-card">
                  <div className="profile-field">
                    <label htmlFor="aboutMeBio">About me - short bio</label>
                    <textarea
                      id="aboutMeBio"
                      value={profileForm.aboutMeBio}
                      maxLength={280}
                      rows={3}
                      placeholder="A little about you as a reader"
                      onChange={(event) => {
                        const value = event.target.value.slice(0, 280);
                        setProfileForm((current) => ({ ...current, aboutMeBio: value }));
                      }}
                    />
                    <span className="bulletin-char-count profile-field-char-count">{profileForm.aboutMeBio.length}/280</span>
                  </div>
                  <div className="profile-field">
                    <label htmlFor="aboutMeLink">Link</label>
                    <input
                      id="aboutMeLink"
                      type="url"
                      value={profileForm.aboutMeLink}
                      maxLength={500}
                      placeholder="https://example.com"
                      onChange={(event) => {
                        const value = event.target.value.slice(0, 500);
                        setProfileForm((current) => ({ ...current, aboutMeLink: value }));
                      }}
                    />
                  </div>
                  <div className="profile-reading-goal-row">
                    <div className="profile-field">
                      <label htmlFor="booksRead">Books Read</label>
                      <input id="booksRead" type="number" min="0" max="999999999999999" step="1" inputMode="numeric" value={profileForm.booksRead} onChange={(event) => {
                        const value = event.target.value.replace(/[^0-9]/g, '').slice(0, 15);
                        setProfileForm((current) => ({ ...current, booksRead: value }));
                      }} />
                    </div>
                    <span className="profile-reading-goal-separator" aria-hidden="true">/</span>
                    <div className="profile-field">
                      <label htmlFor="readingGoal">{new Date(browserNow).getFullYear()} Reading Goal</label>
                      <input id="readingGoal" type="number" min="0" max="999999999999999" step="1" inputMode="numeric" value={profileForm.readingGoal} onChange={(event) => {
                        const value = event.target.value.replace(/[^0-9]/g, '').slice(0, 15);
                        setProfileForm((current) => ({ ...current, readingGoal: value }));
                      }} />
                    </div>
                  </div>
                  {profileReadingProgress !== null && (
                    <div className="reading-goal-progress reading-goal-progress-editor" role="progressbar" aria-label="Reading goal progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={profileReadingProgress}>
                      <span className="reading-goal-progress-fill" style={{ width: `${profileReadingProgress}%` }} />
                      <span className="reading-goal-progress-label">{profileReadingProgress}% of goal</span>
                    </div>
                  )}
                  <div className="profile-section-action-row">
                    <button
                      type="button"
                      className="secondary profile-partial-save-button"
                      onClick={() => void saveAboutMe()}
                      disabled={loading}
                    >
                      {loading ? 'Updating…' : 'Update'}
                    </button>
                  </div>
                </div>
                <div className="profile-field profile-field-divider">
                  <div className="simple-divider" aria-hidden="true" />
                  <label>Current Reads (CR)</label>
                  <div className="book-slot-tabs" role="tablist" aria-label="Book slots">
                    {BOOK_SLOT_OPTIONS.map((slot) => (
                      <button
                        key={`book-slot-${slot.index}`}
                        type="button"
                        role="tab"
                        aria-selected={safeEditingBookIndex === slot.index}
                        className={`book-slot-tab ${safeEditingBookIndex === slot.index ? 'book-slot-tab-active' : ''}`}
                        onClick={() => {
                          setProfileForm((current) => ({
                            ...current,
                            editingBookIndex: slot.index,
                          }));
                        }}
                      >
                        {slot.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className={`book-slot-tab between-books-tab ${isEditingBetweenBooks ? 'book-slot-tab-active' : ''}`}
                      aria-label="Between books"
                      aria-pressed={isEditingBetweenBooks}
                      title="Between books"
                      onClick={() => {
                        setProfileForm((current) => ({
                          ...current,
                          editingBookIndex: BETWEEN_BOOKS_INDEX,
                        }));
                      }}
                    >
                      <span aria-hidden="true">⏸</span>
                    </button>
                  </div>
                </div>
                <div className="profile-section-card" ref={currentBookEditorRef}>
                  <p className="progress-hint">The selected editing slot is the current book shown in scene after save.</p>
                  <div className="book-editor-box">
                    <div className="book-editor-title">{isEditingBetweenBooks ? BETWEEN_BOOKS_TITLE : currentBookSlotLabels[safeEditingBookIndex] || `Book ${safeEditingBookIndex + 1}`}</div>
                    {isEditingBetweenBooks ? (
                      <p className="progress-hint">You are between books right now. Save or update to show this in the scene tooltip.</p>
                    ) : (
                      <>
                        <div className="profile-field">
                          <label htmlFor="bookFormat">Book format</label>
                          <select
                            id="bookFormat"
                            className="progress-mode-select"
                            value={editingBook.format}
                            onChange={(event) => {
                              const nextFormat = normalizeBookFormat(event.target.value);
                              setProfileForm((current) => {
                                const nextBooks = [...current.books];
                                const activeDraft = nextBooks[safeEditingBookIndex];
                                const previousMode = progressModeForFormat(activeDraft.format);
                                const nextMode = progressModeForFormat(nextFormat);
                                const currentValue = parseDraftProgress(activeDraft.currentProgress, previousMode);
                                const totalValue = parseDraftProgress(activeDraft.totalProgress, previousMode);

                                nextBooks[safeEditingBookIndex] = {
                                  ...activeDraft,
                                  format: nextFormat,
                                  currentProgress: formatProgressInput(currentValue ?? 0, nextMode),
                                  totalProgress: formatProgressInput(totalValue ?? 0, nextMode),
                                };

                                return {
                                  ...current,
                                  books: nextBooks,
                                };
                              });
                            }}
                          >
                            {BOOK_FORMAT_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.emoji} {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="profile-field">
                          <label htmlFor="currentBook">Book title</label>
                          <input
                            id="currentBook"
                            value={editingBook.title}
                            onChange={(event) => {
                              const nextValue = event.target.value;
                              setProfileForm((current) => {
                                const nextBooks = [...current.books];
                                nextBooks[safeEditingBookIndex] = {
                                  ...nextBooks[safeEditingBookIndex],
                                  title: nextValue,
                                };
                                return {
                                  ...current,
                                  books: nextBooks,
                                };
                              });
                            }}
                          />
                        </div>
                        <div className="profile-field">
                          <label htmlFor="currentAuthor">Author</label>
                          <input
                            id="currentAuthor"
                            value={editingBook.author}
                            onChange={(event) => {
                              const nextValue = event.target.value;
                              setProfileForm((current) => {
                                const nextBooks = [...current.books];
                                nextBooks[safeEditingBookIndex] = {
                                  ...nextBooks[safeEditingBookIndex],
                                  author: nextValue,
                                };
                                return {
                                  ...current,
                                  books: nextBooks,
                                };
                              });
                            }}
                          />
                        </div>
                        <div className="profile-field book-cover-field">
                          <div className="book-cover-editor">
                            <div className="book-cover-heading-row">
                              <label htmlFor="bookCoverUpload">Book cover</label>
                              <label className="bulletin-image-upload-button book-cover-upload-button" htmlFor="bookCoverUpload">
                                {editingBook.imageData ? 'Update image' : 'Add image'}
                              </label>
                              <input
                                id="bookCoverUpload"
                                className="bulletin-image-upload-input"
                                type="file"
                                accept="image/*"
                                onChange={(event) => void handleBookCoverUpload(event, safeEditingBookIndex)}
                              />
                            </div>
                            {editingBook.imageData && (
                              <div className="book-cover-preview-row">
                                <img className="book-cover-preview" src={editingBook.imageData} alt={`Cover of ${editingBook.title || 'selected book'}`} />
                                <button
                                  type="button"
                                  className="bulletin-delete-button book-cover-remove-button"
                                  aria-label="Remove book cover image"
                                  title="Remove book cover image"
                                  onClick={() => setProfileForm((current) => ({
                                    ...current,
                                    books: current.books.map((book, index) => index === safeEditingBookIndex ? { ...book, imageData: '' } : book),
                                  }))}
                                >
                                  <span aria-hidden="true">🗑️</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="profile-field progress-field">
                          <label htmlFor="progressCurrent">Reading progress</label>
                          <div className="progress-controls">
                            <div className="progress-input-row">
                              <input
                                id="progressCurrent"
                                inputMode={editingBookMode === 'audio' ? 'text' : 'numeric'}
                                value={editingBook.currentProgress}
                                onChange={(event) => {
                                  const nextValue = event.target.value;
                                  setProfileForm((current) => {
                                    const nextBooks = [...current.books];
                                    nextBooks[safeEditingBookIndex] = {
                                      ...nextBooks[safeEditingBookIndex],
                                      currentProgress: nextValue,
                                    };
                                    return {
                                      ...current,
                                      books: nextBooks,
                                    };
                                  });
                                }}
                                placeholder={editingBookMode === 'audio' ? '5h5m' : '100'}
                              />
                              <span className="progress-separator">/</span>
                              <input
                                id="progressTotal"
                                inputMode={editingBookMode === 'audio' ? 'text' : 'numeric'}
                                value={editingBook.totalProgress}
                                onChange={(event) => {
                                  const nextValue = event.target.value;
                                  setProfileForm((current) => {
                                    const nextBooks = [...current.books];
                                    nextBooks[safeEditingBookIndex] = {
                                      ...nextBooks[safeEditingBookIndex],
                                      totalProgress: nextValue,
                                    };
                                    return {
                                      ...current,
                                      books: nextBooks,
                                    };
                                  });
                                }}
                                placeholder={editingBookMode === 'audio' ? '10h30m' : '400'}
                              />
                              <span className="progress-percent progress-percent-readonly" title="Completion (read only)" aria-label={`Completion ${editingProgressPercent ?? 'unknown'}`}>
                                {editingProgressPercent ?? '—'}
                              </span>
                              <button type="button" className="finish-book-button" onClick={finishBook} disabled={loading || editingTotal === null || editingTotal <= 0} title={editingTotal === null || editingTotal <= 0 ? 'Enter a total greater than zero first' : 'Mark this book as finished'}>✓ Finished</button>
                            </div>
                          </div>
                          <p className="progress-hint">
                            {editingBookMode === 'audio'
                              ? 'Enter minutes or h/m format (e.g. 5h5m / 10h30m).'
                              : 'Enter page counts (e.g. 100 / 400).'}
                          </p>
                        </div>
                        <div className="profile-field book-feeling-field">
                          <label htmlFor="bookFeeling">How I'm feeling about the book so far</label>
                          <input
                            id="bookFeeling"
                            type="text"
                            maxLength={160}
                            value={editingBook.feeling}
                            placeholder="A quick thought about the book so far"
                            onChange={(event) => {
                              const nextValue = event.target.value.replace(/[\r\n]+/g, ' ').slice(0, 160);
                              setProfileForm((current) => {
                                const nextBooks = [...current.books];
                                nextBooks[safeEditingBookIndex] = {
                                  ...nextBooks[safeEditingBookIndex],
                                  feeling: nextValue,
                                };
                                return {
                                  ...current,
                                  books: nextBooks,
                                };
                              });
                            }}
                          />
                        </div>
                        <div className="profile-field rating-field">
                          <label htmlFor="bookRating">Current rating</label>
                          <div className="rating-control">
                            <input
                              id="bookRating"
                              className="rating-slider"
                              type="range"
                              min={0}
                              max={5}
                              step={0.5}
                              value={currentRatingValue}
                              style={ratingSliderStyle}
                              onChange={(event) => {
                                const nextValue = Number(event.target.value);
                                setProfileForm((current) => {
                                  const nextBooks = [...current.books];
                                  nextBooks[safeEditingBookIndex] = {
                                    ...nextBooks[safeEditingBookIndex],
                                    currentRating: normalizeRating(nextValue),
                                  };
                                  return {
                                    ...current,
                                    books: nextBooks,
                                  };
                                });
                              }}
                              aria-label="Current book rating"
                            />
                            <div className="rating-display-row">
                              <div className="rating-stars" aria-hidden="true">
                                {Array.from({ length: 5 }, (_, index) => {
                                  const starValue = index + 1;
                                  const rating = normalizeRating(editingBook.currentRating ?? 0);
                                  const partialFill = rating > index && rating < starValue;
                                  const fillPercent = partialFill ? ((rating - index) * 100) : 0;
                                  const filled = rating >= starValue;

                                  return (
                                    <span
                                      key={`rating-star-${starValue}`}
                                      className={`rating-star ${filled ? 'rating-star-filled' : partialFill ? 'rating-star-half' : 'rating-star-empty'}`}
                                      style={partialFill ? { ['--fill-percent' as string]: `${fillPercent}%` } : undefined}
                                    >
                                      ★
                                    </span>
                                  );
                                })}
                              </div>
                              <div className="rating-readout">{formatRatingLabel(normalizeRating(editingBook.currentRating ?? 0))}</div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <div className={`profile-section-action-row ${!isEditingBetweenBooks ? 'tbr-section-action-row' : ''}`}>
                    {!isEditingBetweenBooks && (
                      <div className="tbr-transfer-top-row">
                        <div className="tbr-transfer-controls">
                          <label htmlFor="currentBookTbrTransferTarget">To</label>
                          <select
                            id="currentBookTbrTransferTarget"
                            className="tbr-transfer-slot-select"
                            value={currentBookTbrTransferTargetIndex}
                            onChange={(event) => setCurrentBookTbrTransferTargetIndex(Number(event.target.value))}
                            aria-describedby="currentBookTbrTransferCaption"
                          >
                            {BOOK_SLOT_OPTIONS.map((slot) => (
                              <option key={`current-book-tbr-target-${slot.index}`} value={slot.index}>TBR {slot.index + 1}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="secondary profile-partial-save-button tbr-transfer-button"
                            onClick={transferCurrentBookToTbr}
                            disabled={loading || !editingBook.title.trim()}
                            title={editingBook.title.trim() ? 'Transfer this current book to the selected TBR slot' : 'Add a title to this current book before transferring'}
                          >
                            Transfer
                          </button>
                        </div>
                        <button
                          type="button"
                          className="secondary profile-partial-save-button"
                          onClick={() => {
                            void saveBookInformation();
                          }}
                          disabled={loading}
                        >
                          {loading ? 'Updating…' : 'Update'}
                        </button>
                      </div>
                    )}
                    {!isEditingBetweenBooks && <span id="currentBookTbrTransferCaption" className="tbr-transfer-caption">Transfer to one of your four TBR slots</span>}
                    {isEditingBetweenBooks && (
                      <button
                        type="button"
                        className="secondary profile-partial-save-button"
                        onClick={() => {
                          void saveBookInformation();
                        }}
                        disabled={loading}
                      >
                        {loading ? 'Updating…' : 'Update'}
                      </button>
                    )}
                  </div>
                </div>
                <div className="profile-field profile-field-divider">
                  <div className="simple-divider" aria-hidden="true" />
                  <label>To Be Read (TBR)</label>
                  <div className="book-slot-tabs tbr-slot-tabs" role="tablist" aria-label="TBR book slots">
                    {Array.from({ length: BOOK_SLOT_COUNT }, (_unused, index) => (
                      <button
                        key={`tbr-slot-${index}`}
                        type="button"
                        role="tab"
                        aria-selected={safeEditingTbrBookIndex === index}
                        className={`book-slot-tab ${safeEditingTbrBookIndex === index ? 'book-slot-tab-active' : ''}`}
                        onClick={() => setProfileForm((current) => ({ ...current, editingTbrBookIndex: index }))}
                      >
                        Book {index + 1}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="profile-section-card">
                  <p className="progress-hint">Keep up to four books you plan to read next.</p>
                  <div className="book-editor-box">
                    <div className="book-editor-title">TBR Book {safeEditingTbrBookIndex + 1}</div>
                    <div className="profile-field">
                      <label htmlFor="tbrBookTitle">Book title</label>
                      <input
                        id="tbrBookTitle"
                        maxLength={200}
                        value={editingTbrBook.title}
                        onChange={(event) => {
                          const title = event.target.value;
                          setProfileForm((current) => ({
                            ...current,
                            tbrBooks: current.tbrBooks.map((book, index) => index === safeEditingTbrBookIndex ? { ...book, title } : book),
                          }));
                        }}
                      />
                    </div>
                    <div className="profile-field">
                      <label htmlFor="tbrBookAuthor">Author</label>
                      <input
                        id="tbrBookAuthor"
                        maxLength={120}
                        value={editingTbrBook.author}
                        onChange={(event) => {
                          const author = event.target.value;
                          setProfileForm((current) => ({
                            ...current,
                            tbrBooks: current.tbrBooks.map((book, index) => index === safeEditingTbrBookIndex ? { ...book, author } : book),
                          }));
                        }}
                      />
                    </div>
                    <div className="profile-field book-cover-field">
                      <div className="book-cover-editor">
                        <div className="book-cover-heading-row">
                          <label htmlFor="tbrBookCoverUpload">Book cover</label>
                          <label className="bulletin-image-upload-button book-cover-upload-button" htmlFor="tbrBookCoverUpload">
                            {editingTbrBook.imageData ? 'Update image' : 'Add image'}
                          </label>
                          <input
                            id="tbrBookCoverUpload"
                            className="bulletin-image-upload-input"
                            type="file"
                            accept="image/*"
                            onChange={(event) => void handleTbrCoverUpload(event, safeEditingTbrBookIndex)}
                          />
                        </div>
                        {editingTbrBook.imageData && (
                          <div className="book-cover-preview-row">
                            <img className="book-cover-preview" src={editingTbrBook.imageData} alt={`Cover of ${editingTbrBook.title || 'TBR book'}`} />
                            <button
                              type="button"
                              className="bulletin-delete-button book-cover-remove-button"
                              aria-label="Remove TBR book cover image"
                              title="Remove TBR book cover image"
                              onClick={() => setProfileForm((current) => ({
                                ...current,
                                tbrBooks: current.tbrBooks.map((book, index) => index === safeEditingTbrBookIndex ? { ...book, imageData: '' } : book),
                              }))}
                            >
                              <span aria-hidden="true">🗑️</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="profile-field">
                      <label htmlFor="tbrBookLength">Length (pages)</label>
                      <input
                        id="tbrBookLength"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={12}
                        value={editingTbrBook.length}
                        onChange={(event) => {
                          const length = event.target.value;
                          if (!/^\d*$/.test(length)) return;
                          setProfileForm((current) => ({
                            ...current,
                            tbrBooks: current.tbrBooks.map((book, index) => index === safeEditingTbrBookIndex ? { ...book, length } : book),
                          }));
                        }}
                      />
                    </div>
                    <div className="profile-field book-feeling-field">
                      <label htmlFor="tbrBookReason">Reason on my TBR</label>
                      <input
                        id="tbrBookReason"
                        type="text"
                        maxLength={160}
                        value={editingTbrBook.reason}
                        placeholder="Why I want to read this book"
                        onChange={(event) => {
                          const reason = event.target.value.replace(/[\r\n]+/g, ' ').slice(0, 160);
                          setProfileForm((current) => ({
                            ...current,
                            tbrBooks: current.tbrBooks.map((book, index) => index === safeEditingTbrBookIndex ? { ...book, reason } : book),
                          }));
                        }}
                      />
                    </div>
                  </div>
                  <div className="profile-section-action-row tbr-section-action-row">
                    <div className="tbr-transfer-top-row">
                      <div className="tbr-transfer-controls">
                        <label htmlFor="tbrTransferTarget">To</label>
                        <select
                          id="tbrTransferTarget"
                          className="tbr-transfer-slot-select"
                          value={tbrTransferTargetIndex}
                          onChange={(event) => setTbrTransferTargetIndex(Number(event.target.value))}
                          aria-describedby="tbrTransferCaption"
                        >
                          {BOOK_SLOT_OPTIONS.map((slot) => (
                            <option key={`tbr-transfer-target-${slot.index}`} value={slot.index}>{slot.label}</option>
                          ))}
                        </select>
                      <button
                        type="button"
                        className="secondary profile-partial-save-button tbr-transfer-button"
                        onClick={transferTbrToCurrentBook}
                        disabled={loading || !editingTbrBook.title.trim()}
                        title={editingTbrBook.title.trim() ? 'Transfer this TBR book to the selected current read slot' : 'Add a title to this TBR book before transferring'}
                      >
                        Transfer
                      </button>
                      </div>
                      <button type="button" className="secondary profile-partial-save-button" onClick={() => void saveTbrBooks()} disabled={loading}>
                        {loading ? 'Updating…' : 'Update TBR'}
                      </button>
                    </div>
                    <span id="tbrTransferCaption" className="tbr-transfer-caption">One of your four current book slots</span>
                  </div>
                </div>
                <button type="submit" className="profile-save-button" disabled={loading}>
                  {loading ? 'Saving…' : 'Update profile'}
                </button>
              </form>
            ) : null}
            {!isProfileCollapsed && profile.isObserver && (
              <div>
                When space opens up in the active reader list, you can leave and rejoin as an active reader.
              </div>
            )}
          </aside>

          {!profile.isObserver && (
            <section className={`bulletin-board recommendations-board ${isRecommendationsCollapsed ? 'bulletin-board-collapsed' : ''}`} aria-label="Book Recommendations (Recs)">
              <div className="bulletin-board-header">
                <div className="bulletin-board-header-main">
                  <h3>Book Recommendations (Recs)</h3>
                  <p>Books you have finished and would recommend.</p>
                </div>
                <div className="recommendation-header-actions">
                  <button
                    type="button"
                    className="profile-collapse-button"
                    onClick={() => setIsRecommendationsCollapsed((current) => !current)}
                    aria-expanded={!isRecommendationsCollapsed}
                    aria-controls="recommendations-board-body"
                    aria-label={isRecommendationsCollapsed ? 'Expand book recommendations' : 'Minimize book recommendations'}
                    title={isRecommendationsCollapsed ? 'Expand book recommendations' : 'Minimize book recommendations'}
                  >
                    {isRecommendationsCollapsed ? '▢' : '—'}
                  </button>
                </div>
              </div>
              {!isRecommendationsCollapsed && (
                <div id="recommendations-board-body" className="bulletin-board-body recommendation-board-body">
                  <div className="recommendation-copy-row">
                    <span className="recommendation-copy-label">Copy from current books</span>
                    <select
                      className="recommendation-source-select"
                      aria-label="Choose a current book to copy"
                      value={activeRecommendationSourceBookIndex}
                      onChange={(event) => setRecommendationSourceBookIndex(Number(event.target.value))}
                    >
                      {recommendationSourceBookOptions.map((slot) => {
                        const title = profileForm.books[slot.index]?.title.trim();
                        return <option key={`recommendation-source-${slot.index}`} value={slot.index}>{title}</option>;
                      })}
                    </select>
                    <button
                      type="button"
                      className="recommendation-copy-icon-button"
                      onClick={() => addRecommendation(true, activeRecommendationSourceBookIndex)}
                      disabled={recommendationSourceBookOptions.length === 0}
                      aria-label="Copy selected current book to recommendations"
                      title="Copy selected current book to recommendations"
                    >
                      <span aria-hidden="true">⧉</span>
                    </button>
                  </div>
                  <div className="recommendation-toolbar">
                    {profileForm.recommendations.length > 0 && (
                      <div className="recommendation-order-heading">Recommended book list ({profileForm.recommendations.length})</div>
                    )}
                    <div className="recommendation-editor-actions">
                      {profileForm.recommendations.length > 0 && (
                        <div className="recommendation-order-actions" aria-label="Change recommendation order">
                          <button
                            type="button"
                            className="profile-collapse-button recommendation-nav-button"
                            aria-label="Move recommendation up"
                            title="Move recommendation up"
                            disabled={safeRecommendationIndex === 0}
                            onClick={() => moveRecommendation(-1)}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="profile-collapse-button recommendation-nav-button"
                            aria-label="Move recommendation down"
                            title="Move recommendation down"
                            disabled={safeRecommendationIndex === profileForm.recommendations.length - 1}
                            onClick={() => moveRecommendation(1)}
                          >
                            ↓
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        className="profile-collapse-button recommendation-add-button"
                        aria-label="Add recommendation"
                        title="Add recommendation"
                        onClick={() => addRecommendation(false)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="bulletin-delete-button recommendation-delete-button"
                        onClick={deleteRecommendation}
                        disabled={profileForm.recommendations.length === 0}
                        aria-label="Delete recommendation"
                        title="Delete recommendation"
                      >
                        <span aria-hidden="true">🗑️</span>
                      </button>
                    </div>
                  </div>
                  {profileForm.recommendations.length > 0 && (
                    <div className="recommendation-order">
                      <ol className="recommendation-order-list" aria-label="Recommendation order">
                        {profileForm.recommendations.map((book, index) => (
                          <li
                            ref={index === safeRecommendationIndex ? selectedRecommendationItemRef : undefined}
                            className={index === safeRecommendationIndex ? 'recommendation-order-selected' : undefined}
                            key={`recommendation-order-${index}`}
                          >
                            <button
                              type="button"
                              className="recommendation-order-item"
                              aria-pressed={index === safeRecommendationIndex}
                              onClick={() => setProfileForm((current) => ({ ...current, editingRecommendationIndex: index }))}
                            >
                              {book.title.trim() || 'Untitled recommendation'}
                            </button>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                  {profileForm.recommendations.length === 0 ? (
                    <p className="recommendation-empty">No recommendations yet.</p>
                  ) : (
                    <div className="book-editor-box recommendation-editor-box">
                      <div className="book-editor-title">Edit recommendation</div>
                      <div className="profile-field">
                        <label htmlFor="recommendationTitle">Book title</label>
                        <input id="recommendationTitle" maxLength={200} value={editingRecommendation.title} onChange={(event) => {
                          const title = event.target.value;
                          setProfileForm((current) => ({ ...current, recommendations: current.recommendations.map((book, index) => index === safeRecommendationIndex ? { ...book, title } : book) }));
                        }} />
                      </div>
                      <div className="profile-field">
                        <label htmlFor="recommendationAuthor">Author</label>
                        <input id="recommendationAuthor" maxLength={120} value={editingRecommendation.author} onChange={(event) => {
                          const author = event.target.value;
                          setProfileForm((current) => ({ ...current, recommendations: current.recommendations.map((book, index) => index === safeRecommendationIndex ? { ...book, author } : book) }));
                        }} />
                      </div>
                      <div className="profile-field book-cover-field">
                        <div className="book-cover-editor">
                          <div className="book-cover-heading-row">
                            <label htmlFor={`recommendationCoverUpload-${safeRecommendationIndex}`}>Book cover</label>
                            <label className="bulletin-image-upload-button book-cover-upload-button" htmlFor={`recommendationCoverUpload-${safeRecommendationIndex}`}>
                              {editingRecommendation.imageData ? 'Update image' : 'Add image'}
                            </label>
                            <input
                              id={`recommendationCoverUpload-${safeRecommendationIndex}`}
                              className="bulletin-image-upload-input"
                              type="file"
                              accept="image/*"
                              onChange={(event) => void handleRecommendationCoverUpload(event, safeRecommendationIndex)}
                            />
                          </div>
                          {editingRecommendation.imageData && (
                            <div className="book-cover-preview-row">
                              <img className="book-cover-preview" src={editingRecommendation.imageData} alt={`Cover of ${editingRecommendation.title || 'recommended book'}`} />
                              <button type="button" className="bulletin-delete-button book-cover-remove-button" aria-label="Remove recommendation cover" title="Remove recommendation cover" onClick={() => setProfileForm((current) => ({
                                ...current,
                                recommendations: current.recommendations.map((book, index) => index === safeRecommendationIndex ? { ...book, imageData: '' } : book),
                              }))}><span aria-hidden="true">🗑️</span></button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="profile-field">
                        <label htmlFor="recommendationLength">Length (pages)</label>
                        <input id="recommendationLength" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={12} value={editingRecommendation.length} onChange={(event) => {
                          const length = event.target.value;
                          if (!/^\d*$/.test(length)) return;
                          setProfileForm((current) => ({ ...current, recommendations: current.recommendations.map((book, index) => index === safeRecommendationIndex ? { ...book, length } : book) }));
                        }} />
                      </div>
                      <div className="profile-field">
                        <label htmlFor="recommendationReview">Book review</label>
                        <textarea id="recommendationReview" rows={5} maxLength={1000} value={editingRecommendation.bookReview} onChange={(event) => {
                          const bookReview = event.target.value.slice(0, 1000);
                          setProfileForm((current) => ({ ...current, recommendations: current.recommendations.map((book, index) => index === safeRecommendationIndex ? { ...book, bookReview } : book) }));
                        }} />
                        <span className="bulletin-char-count profile-field-char-count">{editingRecommendation.bookReview.length}/1000</span>
                      </div>
                      <div className="profile-field rating-field">
                        <label htmlFor="recommendationRating">Rating</label>
                        <div className="rating-control">
                          <input id="recommendationRating" className="rating-slider" type="range" min={0} max={5} step={0.5} value={recommendationRatingValue} style={recommendationRatingSliderStyle} onChange={(event) => {
                            const rating = normalizeRating(Number(event.target.value));
                            setProfileForm((current) => ({ ...current, recommendations: current.recommendations.map((book, index) => index === safeRecommendationIndex ? { ...book, rating } : book) }));
                          }} aria-label="Recommendation rating" />
                          <div className="rating-display-row">
                            <div className="rating-stars" aria-hidden="true">{renderRatingStars(editingRecommendation.rating)}</div>
                            <div className="rating-readout">{formatRatingLabel(editingRecommendation.rating)}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="profile-section-action-row">
                    <button type="button" className="secondary profile-partial-save-button" onClick={() => void saveRecommendations()} disabled={loading}>
                      {loading ? 'Updating…' : 'Update recommendations'}
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {!profile.isObserver && (
            <section ref={chatBoardRef} className={`bulletin-board chat-board ${isChatCollapsed ? 'bulletin-board-collapsed' : ''}`} aria-label="Live book chat">
              <div className="bulletin-board-header">
                <div className="bulletin-board-header-main">
                  <h3>Live Book Chat</h3>
                  <p>Talk about books in real time. Cleared every two days.</p>
                </div>
                <button
                  type="button"
                  className="profile-collapse-button"
                  onClick={() => {
                    if (isChatCollapsed) {
                      acknowledgeChatPings();
                    }
                    setIsChatCollapsed((current) => !current);
                  }}
                  aria-expanded={!isChatCollapsed}
                  aria-controls="chat-board-body"
                  aria-label={isChatCollapsed ? 'Expand live chat' : 'Minimize live chat'}
                  title={isChatCollapsed ? 'Expand live chat' : 'Minimize live chat'}
                >
                  {isChatCollapsed ? '▢' : '—'}
                </button>
              </div>

              {!isChatCollapsed && (
                <div id="chat-board-body" className="bulletin-board-body">
                  <div
                    ref={chatFeedRef}
                    className="bulletin-feed chat-feed"
                    role="log"
                    aria-live="polite"
                    onScroll={(event) => {
                      chatStickToBottomRef.current = event.currentTarget.scrollTop < 40;
                    }}
                  >
                    {chatMessages.length === 0 ? (
                      <p className="bulletin-empty">No messages yet today. Say hello, or click Chat on a reader&apos;s book in the scene.</p>
                    ) : (
                      [...chatMessages].reverse().map((message) => (
                        <article
                          key={`${message.dayKey}-${message.messageId}`}
                          className={`bulletin-post chat-message ${message.author === profile.username ? 'chat-message-own' : ''} ${message.toUsername === profile.username ? 'chat-message-to-me' : ''}`}
                          role="article"
                          aria-label={message.toUsername ? `Message from ${message.author} to ${message.toUsername}` : `Message from ${message.author}`}
                        >
                          <div className="bulletin-post-meta">
                            <div className="bulletin-author-wrap">
                              <span className="bulletin-avatar" aria-hidden="true">
                                {message.avatarImageData ? (
                                  <img className="bulletin-avatar-image" src={message.avatarImageData} alt="" />
                                ) : (
                                  <span className="bulletin-avatar-emoji">{message.avatarIcon || '📚'}</span>
                                )}
                              </span>
                              <span className="bulletin-author-name">{message.author}</span>
                              {message.toUsername && (
                                <>
                                  <span className="chat-arrow" aria-hidden="true">→</span>
                                  <span className="bulletin-avatar" aria-hidden="true">
                                    {message.toAvatarImageData ? (
                                      <img className="bulletin-avatar-image" src={message.toAvatarImageData} alt="" />
                                    ) : (
                                      <span className="bulletin-avatar-emoji">{message.toAvatarIcon || '📚'}</span>
                                    )}
                                  </span>
                                  <span className="bulletin-author-name">{message.toUsername}</span>
                                </>
                              )}
                              <span className="bulletin-post-id">#{message.messageId}</span>
                            </div>
                            <span className="bulletin-post-time">{formatRelativeTime(message.createdAt, browserNow)}</span>
                          </div>
                          {message.toUsername && message.bookTitle && (
                            <p className="chat-message-book">
                              {message.bookTitle.startsWith(BULLETIN_CHAT_CONTEXT_PREFIX)
                                ? `about Bulletin message ${message.bookTitle.slice(BULLETIN_CHAT_CONTEXT_PREFIX.length)}`
                                : message.bookTitle.startsWith(STATUS_CHAT_CONTEXT_PREFIX)
                                  ? `about Status “${message.bookTitle.slice(STATUS_CHAT_CONTEXT_PREFIX.length)}”`
                                : <>about Book &ldquo;{message.bookTitle}&rdquo;</>}
                            </p>
                          )}
                          <div className={`bulletin-post-content ${message.imageData ? 'bulletin-post-content-has-image' : ''}`}>
                            {message.text && <p className="bulletin-post-text">{message.text}</p>}
                            {message.imageData && (
                              <button
                                type="button"
                                className="bulletin-post-image-button"
                                onClick={() => setExpandedBulletinImage(message.imageData)}
                                aria-label={`Open image from ${message.author}`}
                              >
                                <img className="bulletin-post-image" src={message.imageData} alt={`Chat image by ${message.author}`} />
                              </button>
                            )}
                          </div>
                          <div className="bulletin-like-row">
                            {message.author === profile.username && (
                              <button
                                type="button"
                                className="bulletin-delete-button"
                                onClick={(event) => deleteOwnChatMessage(event, message)}
                                disabled={pendingChatDeleteId === message.messageId}
                                aria-label="Delete this message"
                                title="Delete this message"
                              >
                                {pendingChatDeleteId === message.messageId ? '…' : '🗑️'}
                              </button>
                            )}
                            <button
                              type="button"
                              className={`bulletin-like-button ${likedChatSessionKeys.has(`${message.dayKey}:${message.messageId}`) ? 'bulletin-like-button-done' : ''}`}
                              onClick={(event) => toggleChatMessageLike(event, message)}
                              disabled={pendingChatLikeId === message.messageId || pendingChatDeleteId === message.messageId}
                              aria-label={likedChatSessionKeys.has(`${message.dayKey}:${message.messageId}`) ? 'Unlike this message' : 'Like this message'}
                            >
                              {likedChatSessionKeys.has(`${message.dayKey}:${message.messageId}`) ? '♥' : '♡'}
                            </button>
                            <span className="bulletin-like-count" aria-live="polite">{message.likeCount}</span>
                          </div>
                        </article>
                      ))
                    )}
                  </div>

                  <form className="bulletin-composer" onSubmit={submitChatMessage}>
                    <div className="chat-target">
                      <label className="chat-target-label" htmlFor="chatRecipient">To</label>
                      {chatTarget && (
                        <span className="bulletin-avatar" aria-hidden="true">
                          {chatTarget.avatarImageData ? (
                            <img className="bulletin-avatar-image" src={chatTarget.avatarImageData} alt="" />
                          ) : (
                            <span className="bulletin-avatar-emoji">{chatTarget.avatarIcon || '📚'}</span>
                          )}
                        </span>
                      )}
                      <select
                        id="chatRecipient"
                        className="chat-target-select"
                        value={chatTarget?.username ?? ''}
                        onChange={(event) => handleChatRecipientChange(event.target.value)}
                      >
                        <option value="">Everyone</option>
                        {chatRecipientGroups.wroteToYou.length > 0 && (
                          <optgroup label="Wrote to you">
                            {chatRecipientGroups.wroteToYou.map((name) => (
                              <option key={`wrote-${name}`} value={name}>{chatPresentNames.has(name) ? name : `${name} (not here now)`}</option>
                            ))}
                          </optgroup>
                        )}
                        {chatRecipientGroups.active.length > 0 && (
                          <optgroup label="Active readers">
                            {chatRecipientGroups.active.map((name) => (
                              <option key={`active-${name}`} value={name}>{name}</option>
                            ))}
                          </optgroup>
                        )}
                        {chatRecipientGroups.ghosts.length > 0 && (
                          <optgroup label="Away readers">
                            {chatRecipientGroups.ghosts.map((name) => (
                              <option key={`ghost-${name}`} value={name}>{name}</option>
                            ))}
                          </optgroup>
                        )}
                        {chatRecipientGroups.visitedToday.length > 0 && (
                          <optgroup label="Visited today">
                            {chatRecipientGroups.visitedToday.map((name) => (
                              <option key={`visited-${name}`} value={name}>{name}</option>
                            ))}
                          </optgroup>
                        )}
                        {chatRecipientGroups.others.length > 0 && (
                          <optgroup label="Others in today's chat">
                            {chatRecipientGroups.others.map((name) => (
                              <option key={`other-${name}`} value={name}>{name}</option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                      {(chatTarget?.contextLabel || chatTarget?.bookTitle) && (
                        <span className="chat-target-book">
                          {chatTarget.contextLabel || `about Book “${chatTarget.bookTitle}”`}
                        </span>
                      )}
                    </div>
                    <label htmlFor="chatText">Message</label>
                    <textarea
                      id="chatText"
                      ref={chatTextareaRef}
                      value={chatDraft}
                      onChange={(event) => setChatDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                          event.preventDefault();
                          void submitChatMessage();
                        }
                      }}
                      maxLength={800}
                      rows={3}
                      placeholder="Chat with a fellow reader... (Enter to send, Shift+Enter for a new line)"
                    />
                    <div className="bulletin-image-upload-row">
                      <label className="bulletin-image-upload-button" htmlFor="chatImageUpload">Add image</label>
                      <input
                        id="chatImageUpload"
                        className="bulletin-image-upload-input"
                        type="file"
                        accept="image/*"
                        onChange={handleChatImageUpload}
                      />
                      {chatImageDraft && (
                        <button
                          type="button"
                          className="bulletin-image-remove-button"
                          onClick={() => setChatImageDraft('')}
                        >
                          Remove image
                        </button>
                      )}
                    </div>
                    {chatImageDraft && (
                      <button
                        type="button"
                        className="bulletin-image-preview-card"
                        onClick={() => setExpandedBulletinImage(chatImageDraft)}
                        aria-label="Open selected chat image"
                      >
                        <img className="bulletin-image-preview" src={chatImageDraft} alt="Selected chat upload" />
                      </button>
                    )}
                    <div className="bulletin-composer-actions">
                      <span className="bulletin-char-count">{chatDraft.trim().length}/800</span>
                      <button type="submit" disabled={isPostingChat || (!chatDraft.trim() && !chatImageDraft)}>
                        {isPostingChat ? 'Posting…' : 'Post'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </section>
          )}

          <section ref={bulletinBoardRef} className={`bulletin-board ${isBulletinCollapsed ? 'bulletin-board-collapsed' : ''}`} aria-label="Daily bulletin board">
            <div className="bulletin-board-header">
              <div className="bulletin-board-header-main">
                <h3>Daily Bulletin Board</h3>
                <p>Posts stay for two days. Newest posts appear first.</p>
              </div>
              <button
                type="button"
                className="profile-collapse-button"
                onClick={() => setIsBulletinCollapsed((current) => !current)}
                aria-expanded={!isBulletinCollapsed}
                aria-controls="bulletin-board-body"
                aria-label={isBulletinCollapsed ? 'Expand bulletin board' : 'Minimize bulletin board'}
                title={isBulletinCollapsed ? 'Expand bulletin board' : 'Minimize bulletin board'}
              >
                {isBulletinCollapsed ? '▢' : '—'}
              </button>
            </div>

            {!isBulletinCollapsed && (
              <div id="bulletin-board-body" className="bulletin-board-body">
                <div className="bulletin-feed" role="feed" aria-live="polite">
                  {bulletinPosts.length === 0 ? (
                    <p className="bulletin-empty">No posts yet today. Be the first to share.</p>
                  ) : (
                    bulletinPosts.map((post) => {
                      const likeKey = `${post.dayKey}:${post.postId}`;
                      const liked = likedBulletinSessionKeys.has(likeKey);
                      const likePending = pendingBulletinLikeKey === likeKey;
                      const deletePending = pendingBulletinDeleteKey === likeKey;
                      const canDelete = profile?.username === post.author;
                      return (
                        <article key={`${post.dayKey}-${post.postId}`} data-board-post-key={`${post.dayKey}:${post.postId}`} className="bulletin-post" role="article" aria-label={`Post ${post.postId}`}>
                          <div className="bulletin-post-meta">
                            <div className="bulletin-author-wrap">
                              <span className="bulletin-avatar" aria-hidden="true">
                                {post.avatarImageData ? (
                                  <img className="bulletin-avatar-image" src={post.avatarImageData} alt="" />
                                ) : (
                                  <span className="bulletin-avatar-emoji">{post.avatarIcon || '📚'}</span>
                                )}
                              </span>
                              <span className="bulletin-author-name">{post.author}</span>
                              <span className="bulletin-post-id">#{post.postId}</span>
                            </div>
                            <span className="bulletin-post-time">{formatRelativeTime(post.createdAt, browserNow)}</span>
                          </div>
                          <div className={`bulletin-post-content ${post.imageData ? 'bulletin-post-content-has-image' : ''}`}>
                            {post.text && <p className="bulletin-post-text">{post.text}</p>}
                            {post.imageData && (
                              <button
                                type="button"
                                className="bulletin-post-image-button"
                                onClick={() => setExpandedBulletinImage(post.imageData)}
                                aria-label={`Open image from post ${post.postId}`}
                              >
                                <img className="bulletin-post-image" src={post.imageData} alt={`Bulletin post by ${post.author}`} />
                              </button>
                            )}
                          </div>
                          <div className="bulletin-like-row">
                            {!profile.isObserver && post.author !== profile.username && (
                              <button
                                type="button"
                                className="bulletin-chat-button"
                                onClick={(event) => startChatAboutBulletinPost(event, post)}
                                aria-label={`Reply to ${post.author}'s Bulletin post`}
                                title={`Reply to ${post.author}'s post`}
                              >
                                Reply
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                className="bulletin-delete-button"
                                onClick={(event) => deleteOwnBulletinPost(event, post)}
                                disabled={deletePending}
                                aria-label="Delete this post"
                                title="Delete this post"
                              >
                                {deletePending ? '…' : '🗑️'}
                              </button>
                            )}
                            <button
                              type="button"
                              className={`bulletin-like-button ${liked ? 'bulletin-like-button-done' : ''}`}
                              onClick={(event) => toggleBulletinPostLike(event, post)}
                              disabled={likePending || deletePending}
                              aria-label={liked ? 'Unlike this post' : 'Like this post'}
                            >
                              {liked ? '♥' : '♡'}
                            </button>
                            <span className="bulletin-like-count" aria-live="polite">{post.likeCount}</span>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>

                <form className="bulletin-composer" onSubmit={submitBulletinPost}>
                  <label htmlFor="bulletinText">Post to today&apos;s board</label>
                  <textarea
                    id="bulletinText"
                    value={bulletinDraft}
                    onChange={(event) => setBulletinDraft(event.target.value)}
                    maxLength={800}
                    rows={3}
                    placeholder="Share a reading update, quote, quick note, or pair it with one image..."
                  />
                  <div className="bulletin-image-upload-row">
                    <label className="bulletin-image-upload-button" htmlFor="bulletinImageUpload">Add image</label>
                    <input
                      id="bulletinImageUpload"
                      className="bulletin-image-upload-input"
                      type="file"
                      accept="image/*"
                      onChange={handleBulletinImageUpload}
                    />
                    {bulletinImageDraft && (
                      <button
                        type="button"
                        className="bulletin-image-remove-button"
                        onClick={() => setBulletinImageDraft('')}
                      >
                        Remove image
                      </button>
                    )}
                  </div>
                  {bulletinImageDraft && (
                    <button
                      type="button"
                      className="bulletin-image-preview-card"
                      onClick={() => setExpandedBulletinImage(bulletinImageDraft)}
                      aria-label="Open selected bulletin image"
                    >
                      <img className="bulletin-image-preview" src={bulletinImageDraft} alt="Selected bulletin upload" />
                    </button>
                  )}
                  <div className="bulletin-composer-actions">
                    <span className="bulletin-char-count">{bulletinDraft.trim().length}/800</span>
                    <button type="submit" disabled={isPostingBulletin || (!bulletinDraft.trim() && !bulletinImageDraft)}>
                      {isPostingBulletin ? 'Posting…' : 'Post'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </section>

          {profile && !profile.isObserver && (
            <section
              ref={mailboxBoardRef}
              className={`bulletin-board mailbox-board ${isMailboxCollapsed ? 'bulletin-board-collapsed' : ''}`}
              aria-label="Private mailbox"
            >
              <div className="bulletin-board-header">
                <div className="bulletin-board-header-main">
                  <h3>Private Mailbox</h3>
                  <p>Separate from public Chat and Forum; reader names are not verified. Messages are kept for two days.</p>
                </div>
                <button
                  type="button"
                  className="profile-collapse-button"
                  onClick={() => setIsMailboxCollapsed((current) => !current)}
                  aria-expanded={!isMailboxCollapsed}
                  aria-controls="mailbox-board-body"
                  aria-label={isMailboxCollapsed ? 'Open mailbox' : 'Close mailbox'}
                  title={isMailboxCollapsed ? 'Open mailbox' : 'Close mailbox'}
                >
                  {isMailboxCollapsed ? '▢' : '—'}
                </button>
              </div>

              {!isMailboxCollapsed && (
                <div id="mailbox-board-body" className="mailbox-board-body">
                  <div className="mailbox-tabs" role="tablist" aria-label="Mailbox folders">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mailboxView === 'inbox'}
                      className={mailboxView === 'inbox' ? 'mailbox-tab mailbox-tab-active' : 'mailbox-tab'}
                      onClick={() => setMailboxView('inbox')}
                    >
                      Inbox{mailboxUnreadCount > 0 ? ` (${mailboxUnreadCount})` : ''}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mailboxView === 'sent'}
                      className={mailboxView === 'sent' ? 'mailbox-tab mailbox-tab-active' : 'mailbox-tab'}
                      onClick={() => setMailboxView('sent')}
                    >
                      Sent
                    </button>
                  </div>

                  <div className="mailbox-feed" role="feed" aria-live="polite">
                    {mailboxVisibleMessages.length === 0 ? (
                      <p className="mailbox-empty">{mailboxView === 'inbox' ? 'No messages in your inbox.' : 'No sent messages yet.'}</p>
                    ) : mailboxVisibleMessages.map((message) => {
                      const isIncoming = message.toUsername.toLowerCase() === profile.username.toLowerCase();
                      const isUnread = isIncoming && message.readAt === null;
                      return (
                        <article key={message.messageId} className={`mailbox-message ${isUnread ? 'mailbox-message-unread' : ''}`}>
                          <div className="mailbox-message-header">
                            <strong>{isIncoming ? `From ${message.fromUsername}` : `To ${message.toUsername}`}</strong>
                            <time dateTime={new Date(message.createdAt).toISOString()}>{formatRelativeTime(message.createdAt, browserNow)}</time>
                          </div>
                          <p className="mailbox-message-text">{message.text}</p>
                          {isIncoming && (
                            <div className="mailbox-message-actions">
                              {isUnread && <span className="mailbox-unread-label">New</span>}
                              <button type="button" onClick={() => replyToMailboxMessage(message)}>Reply</button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>

                  <form className="mailbox-composer" onSubmit={submitMailboxMessage}>
                    <label htmlFor="mailboxRecipient">To</label>
                    <select
                      id="mailboxRecipient"
                      value={mailboxRecipient}
                      onChange={(event) => setMailboxRecipient(event.target.value)}
                    >
                      <option value="">Choose a reader</option>
                      {mailboxRecipientOptions.map((reader) => (
                        <option key={reader.username} value={reader.username}>{reader.username}</option>
                      ))}
                    </select>
                    <label htmlFor="mailboxMessageText">Message</label>
                    <textarea
                      id="mailboxMessageText"
                      ref={mailboxTextareaRef}
                      value={mailboxDraft}
                      onChange={(event) => setMailboxDraft(event.target.value)}
                      maxLength={2000}
                      rows={3}
                      placeholder="Write a private note..."
                    />
                    <div className="mailbox-composer-actions">
                      <span>{mailboxDraft.trim().length}/2000</span>
                      <button type="submit" disabled={isSendingMailboxMessage || !mailboxRecipient || !mailboxDraft.trim()}>
                        {isSendingMailboxMessage ? 'Sending…' : 'Send message'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </section>
          )}

          {expandedBulletinImage && (
            <div className="bulletin-image-modal" role="dialog" aria-modal="true" aria-label="Bulletin image viewer" onClick={() => setExpandedBulletinImage(null)}>
              <div className="bulletin-image-modal-dialog" onClick={(event) => event.stopPropagation()}>
                <button
                  type="button"
                  className="bulletin-image-modal-close"
                  onClick={() => setExpandedBulletinImage(null)}
                  aria-label="Close bulletin image"
                >
                  ✕
                </button>
                <img className="bulletin-image-modal-image" src={expandedBulletinImage} alt="Expanded bulletin post" />
              </div>
            </div>
          )}

          <section className={`stats-card ${isStatsCollapsed ? 'stats-card-collapsed' : ''}`} aria-label="Daily statistics">
            <div className="stats-card-header">
              <h3>Statistics</h3>
              <button
                type="button"
                className="profile-collapse-button"
                onClick={() => setIsStatsCollapsed((current) => !current)}
                aria-expanded={!isStatsCollapsed}
                aria-controls="statistics-panel-body"
                aria-label={isStatsCollapsed ? 'Expand statistics' : 'Minimize statistics'}
                title={isStatsCollapsed ? 'Expand statistics' : 'Minimize statistics'}
              >
                {isStatsCollapsed ? '▢' : '—'}
              </button>
            </div>
            {!isStatsCollapsed && (
              <div id="statistics-panel-body" className="stats-grid">
                <div className="stats-item">
                  <span className="stats-label">Daily visits</span>
                  <span className="stats-value">{dailyVisits}</span>
                </div>
                <div className="stats-item">
                  <span className="stats-label">Daily users</span>
                  <span className="stats-value">{dailyUsers}</span>
                </div>
                <div className="stats-item">
                  <span className="stats-label">Reading time (all)</span>
                  <span className="stats-value">{formatMinutesToDuration(totalReadingMinutes)}</span>
                </div>
                <div className="stats-item">
                  <span className="stats-label">Active users</span>
                  <span className="stats-value">{activeReaderCount} / {activeReaderLimit}</span>
                </div>
                <div className="stats-item">
                  <span className="stats-label">Observers</span>
                  <span className="stats-value">{observerCount}</span>
                </div>
              </div>
            )}
            {!isStatsCollapsed && !profile.isObserver && (
              <div className="stats-day-streak">
                <span className="stats-label">Day streak</span>
                <span className="stats-day-streak-value">
                  <span aria-hidden="true">🔥</span>
                  {Math.max(0, Math.floor(Number(profile.dayStreak) || 0))}
                </span>
              </div>
            )}
            {!isStatsCollapsed && (
              <div className="stats-top-readers">
                <span className="stats-label">Daily top readers</span>
                <ul className="stats-top-readers-list">
                  {['🥇', '🥈', '🥉'].map((medal, index) => {
                    const reader = topDailyReaders[index];
                    return (
                      <li key={medal} className="stats-top-readers-row">
                        <span className="stats-top-readers-medal" aria-hidden="true">{medal}</span>
                        <span className="stats-top-readers-name">{reader?.username ?? ''}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          <div className="app-leave-row">
            <button
              type="button"
              className="secondary app-leave-button"
              disabled={loading}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                void handleLeave();
              }}
            >
              {loading ? 'Leaving…' : 'Leave the world, keep the story.'}
            </button>
          </div>

          <div className="login-links app-links" aria-label="External links">
            <a
              href="https://www.threads.com/@tothemax2050"
              target="_blank"
              rel="noreferrer"
              aria-label="Open Threads page"
              title="My @Tothemax2050 Threads Page"
            >
              <img className="login-link-threads-icon" src={`${import.meta.env.BASE_URL}Threads.webp`} alt="" />
            </a>
            <a
              href="https://virtualreadingworld.com/max"
              target="_blank"
              rel="noreferrer"
              aria-label="Open home page"
              title="My Reading Is A Lifestyle Homepage"
              className="login-link-image-link"
            >
              <img className="login-link-home-image" src={`${import.meta.env.BASE_URL}homepage.webp`} alt="" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
