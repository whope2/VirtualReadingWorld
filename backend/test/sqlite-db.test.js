const assert = require('assert');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3');

const testDbFile = path.join(__dirname, '..', 'tmp-test.sqlite');
for (const candidate of [testDbFile, `${testDbFile}-wal`, `${testDbFile}-shm`]) {
  try {
    fs.rmSync(candidate, { force: true });
  } catch {
    // ignore cleanup failures for files that do not exist
  }
}

process.env.DATABASE_FILE = testDbFile;

(async () => {
  const db = require('../dist/db.js');
  await db.ensureSchema();
  const profile = await db.createProfile('tester');
  assert.strictEqual(profile.username, 'tester');

  const mailboxMessage = await db.createMailboxMessage({
    fromUsername: 'tester',
    toUsername: 'reader-two',
    text: 'A private note about today’s book.',
  });
  assert.strictEqual(mailboxMessage.readAt, null);
  assert.strictEqual((await db.listMailboxMessages('tester')).length, 1);
  assert.strictEqual((await db.listMailboxMessages('reader-two'))[0].messageId, mailboxMessage.messageId);
  assert.strictEqual((await db.listMailboxMessages('observer-only')).length, 0);
  assert.strictEqual(await db.markMailboxMessageRead(mailboxMessage.messageId, 'tester'), false);
  assert.strictEqual(await db.markMailboxMessageRead(mailboxMessage.messageId, 'reader-two'), true);
  assert.ok((await db.listMailboxMessages('reader-two'))[0].readAt > 0);

  const rawMailboxDatabase = new sqlite3.Database(testDbFile);
  await new Promise((resolve, reject) => {
    rawMailboxDatabase.run(
      'UPDATE mailbox_messages SET created_at = ? WHERE message_id = ?',
      [Date.now() - (48 * 60 * 60 * 1000) - 1, mailboxMessage.messageId],
      (error) => {
        rawMailboxDatabase.close();
        if (error) reject(error);
        else resolve();
      },
    );
  });
  assert.strictEqual((await db.listMailboxMessages('tester')).length, 0);

  const loginTimeUtc = Date.now();
  const avatarImageData = 'data:image/png;base64,' + 'A'.repeat(200000);
  const firstCover = 'data:image/png;base64,Zmlyc3Q=';
  const secondCover = 'data:image/jpeg;base64,c2Vjb25k';
  const recommendationCover = 'data:image/png;base64,cmVjb21tZW5kZWQ=';
  const recommendations = Array.from({ length: 6 }, (_unused, index) => ({
    title: `Recommended Book ${index + 1}`,
    author: `Author ${index + 1}`,
    imageData: index === 0 ? recommendationCover : '',
    length: index === 0 ? '320 pages' : index === 1 ? '12 hours and 30 minutes' : '',
    bookReview: `Review ${index + 1}`,
    rating: index / 2,
    format: index % 2 === 0 ? 'ebook' : 'physical',
  }));
  const tbrBooks = [
    { title: 'The Next Book', author: 'TBR Author', imageData: firstCover, length: '320', reason: 'Recommended by a friend.' },
    { title: '', author: '', imageData: '', length: '', reason: '' },
    { title: 'Another Book', author: 'Another Author', imageData: '', length: '', reason: 'For the history shelf.' },
    { title: '', author: '', imageData: '', length: '', reason: '' },
  ];
  const updated = await db.updateProfile({
    ...profile,
    currentPage: 100,
    totalPageCount: 800,
    loginTimeUtc,
    isActive: true,
    avatarImageData,
    aboutMeBio: 'Reader, gardener, and collector of quiet mornings.',
    aboutMeLink: 'https://example.com/reader',
    booksRead: 0,
    readingGoal: 42,
    recommendations,
    tbrBooks,
    bulletinLastViewedAt: 1795916778444,
    bulletinLastViewedPostId: 7,
    books: [
      { ...profile.books[0], currentRating: 4.5, likeCount: 2, imageData: firstCover, feeling: 'Quietly absorbing so far.', feelingLikeCount: 3 },
      { ...profile.books[1], currentRating: 3.5, likeCount: 1, imageData: secondCover },
      { ...profile.books[2], currentRating: 2, likeCount: 0 },
      { ...profile.books[3], title: 'Book Four', author: 'Fourth Author', currentProgress: 12, totalProgress: 240 },
    ],
    currentBookIndex: 0,
  });

  const reloaded = await db.getProfile('tester');
  const expectedRecommendations = recommendations.map(({ format: _legacyFormat, ...recommendation }, index) => ({
    ...recommendation,
    length: index === 0 ? '320' : '',
  }));
  assert.ok(reloaded);
  assert.strictEqual(reloaded.currentPage, 100);
  assert.strictEqual(reloaded.totalPageCount, 800);
  assert.strictEqual(reloaded.books[0].currentRating, 4.5);
  assert.strictEqual(reloaded.books[1].currentRating, 3.5);
  assert.strictEqual(reloaded.books[2].currentRating, 2);
  assert.strictEqual(reloaded.books[0].likeCount, 2);
  assert.strictEqual(reloaded.books[1].likeCount, 1);
  assert.strictEqual(reloaded.books[2].likeCount, 0);
  assert.strictEqual(reloaded.books[0].imageData, firstCover);
  assert.strictEqual(reloaded.books[0].feeling, 'Quietly absorbing so far.');
  assert.strictEqual(reloaded.books[0].feelingLikeCount, 3);
  assert.strictEqual(reloaded.books[1].feelingLikeCount, 0);
  assert.strictEqual(reloaded.books[1].imageData, secondCover);
  assert.strictEqual(reloaded.books[2].imageData, '');
  assert.strictEqual(reloaded.books[3].title, 'Book Four');
  assert.strictEqual(reloaded.currentBookIndex, 0);
  assert.strictEqual(reloaded.loginTimeUtc, loginTimeUtc);
  assert.strictEqual(reloaded.avatarImageData, avatarImageData);
  assert.strictEqual(reloaded.aboutMeBio, 'Reader, gardener, and collector of quiet mornings.');
  assert.strictEqual(reloaded.aboutMeLink, 'https://example.com/reader');
  assert.strictEqual(reloaded.booksRead, 0);
  assert.strictEqual(reloaded.readingGoal, 42);
  assert.deepStrictEqual(reloaded.recommendations, expectedRecommendations);
  assert.deepStrictEqual(reloaded.tbrBooks, tbrBooks);
  assert.strictEqual(reloaded.bulletinLastViewedAt, 1795916778444);
  assert.strictEqual(reloaded.bulletinLastViewedPostId, 7);

  const rawDatabase = new sqlite3.Database(testDbFile);
  const storedBooksData = await new Promise((resolve, reject) => {
    rawDatabase.get('SELECT books_data FROM profiles WHERE username = ?', ['tester'], (error, row) => {
      if (error) reject(error);
      else resolve(JSON.parse(row.books_data));
    });
  });
  storedBooksData.recommendations[0].format = 'ebook';
  storedBooksData.books[0].format = 'audiobook';
  await new Promise((resolve, reject) => {
    rawDatabase.run('DELETE FROM app_settings WHERE key = ?', ['recommendations_newest_first_v1'], (error) => {
      if (error) reject(error);
      else resolve();
    });
  });
  await new Promise((resolve, reject) => {
    rawDatabase.run('UPDATE profiles SET books_data = ? WHERE username = ?', [JSON.stringify(storedBooksData), 'tester'], (error) => {
      rawDatabase.close();
      if (error) reject(error);
      else resolve();
    });
  });
  await db.ensureSchema();
  const migratedProfile = await db.getProfile('tester');
  assert.equal('format' in migratedProfile.recommendations[0], false);
  assert.equal(migratedProfile.books[0].format, 'audiobook');
  assert.deepStrictEqual(
    migratedProfile.recommendations.map((recommendation) => recommendation.title),
    expectedRecommendations.map((recommendation) => recommendation.title).reverse(),
  );
  await db.ensureSchema();
  const profileAfterSecondStartup = await db.getProfile('tester');
  assert.deepStrictEqual(
    profileAfterSecondStartup.recommendations.map((recommendation) => recommendation.title),
    migratedProfile.recommendations.map((recommendation) => recommendation.title),
  );

  const updatedAfterBulletinRead = await db.updateProfile({
    ...migratedProfile,
    aboutMeLink: 'https://example.com/updated',
  });
  assert.strictEqual(updatedAfterBulletinRead.bulletinLastViewedAt, 1795916778444);
  assert.strictEqual(updatedAfterBulletinRead.bulletinLastViewedPostId, 7);

  const betweenBooks = await db.updateProfile({
    ...migratedProfile,
    currentBook: 'Between books',
    currentAuthor: '',
    currentPage: 0,
    totalPageCount: 0,
    currentBookIndex: 4,
  });
  assert.strictEqual(betweenBooks.currentBook, 'Between books');
  assert.strictEqual(betweenBooks.currentBookIndex, 4);
  assert.strictEqual(betweenBooks.books.length, 4);
  assert.strictEqual(betweenBooks.books[3].title, 'Book Four');

  const legacyBetweenBooks = await db.updateProfile({
    ...reloaded,
    currentBook: 'Between books',
    currentAuthor: '',
    currentPage: 0,
    totalPageCount: 0,
    currentBookIndex: 3,
    books: [
      ...reloaded.books.slice(0, 3),
      { ...reloaded.books[3], title: 'Between books', author: '', currentProgress: 0, totalProgress: 0 },
    ],
  });
  assert.strictEqual(legacyBetweenBooks.currentBook, 'Between books');
  assert.strictEqual(legacyBetweenBooks.currentBookIndex, 4);
  assert.strictEqual(legacyBetweenBooks.books.length, 4);
  assert.strictEqual(legacyBetweenBooks.books[3].title, '');

  await db.recordLoginStreak('tester');
  await db.recordDailyVisit('observer-only');
  const todayReaders = await db.listTodayChatReaders();
  assert.ok(todayReaders.some((reader) => reader.username === 'tester' && reader.avatarImageData === avatarImageData));
  assert.ok(!todayReaders.some((reader) => reader.username === 'observer-only'));

  const firstStats = await db.recordDailyVisit('tester');
  assert.strictEqual(firstStats.visitCount, 2);
  assert.strictEqual(firstStats.userCount, 2);

  const secondStats = await db.recordDailyVisit('tester');
  assert.strictEqual(secondStats.visitCount, 3);
  assert.strictEqual(secondStats.userCount, 2);

  const thirdStats = await db.recordDailyVisit('reader-two');
  assert.strictEqual(thirdStats.visitCount, 4);
  assert.strictEqual(thirdStats.userCount, 3);

  const loadedStats = await db.getDailyVisitStats();
  assert.strictEqual(loadedStats.visitCount, 4);
  assert.strictEqual(loadedStats.userCount, 3);
  assert.strictEqual(loadedStats.totalReadingMinutes, 0);

  const sessionStartUtc = Date.now() - (95 * 60 * 1000);
  await db.updateProfile({
    ...reloaded,
    isActive: true,
    loginTimeUtc: sessionStartUtc,
  }, false);

  await db.updateProfile({
    ...reloaded,
    isActive: false,
    loginTimeUtc: 0,
  }, false);

  const statsAfterLeave = await db.getDailyVisitStats();
  assert.ok(statsAfterLeave.totalReadingMinutes >= 95);

  const fullBulletinImageData = 'data:image/png;base64,' + 'C'.repeat(1400000);
  const fullImagePost = await db.createDailyBulletinPost({
    author: 'tester',
    text: 'Image should be preserved intact.',
    imageData: fullBulletinImageData,
  });
  assert.strictEqual(fullImagePost.imageData, fullBulletinImageData);
  await db.deleteDailyBulletinPost(fullImagePost.postId);
  await assert.rejects(
    db.createDailyBulletinPost({
      author: 'tester',
      text: 'Oversized image should be rejected.',
      imageData: 'data:image/png;base64,' + 'D'.repeat(1500000),
    }),
    /Image exceeds the maximum supported size/
  );

  const bulletinImageData = 'data:image/jpeg;base64,' + 'B'.repeat(120000);
  const bulletinPost = await db.createDailyBulletinPost({
    author: 'tester',
    text: 'Today I am reading in the forest.',
    avatarIcon: '📚',
    avatarImageData,
    imageData: bulletinImageData,
  });
  assert.strictEqual(bulletinPost.author, 'tester');
  assert.strictEqual(bulletinPost.imageData, bulletinImageData);

  const bulletinPosts = await db.listDailyBulletinPosts();
  assert.strictEqual(bulletinPosts.length, 1);
  assert.strictEqual(bulletinPosts[0].text, 'Today I am reading in the forest.');
  assert.strictEqual(bulletinPosts[0].imageData, bulletinImageData);

  const forbiddenDelete = await db.deleteDailyBulletinPostByAuthor(bulletinPost.postId, 'reader-two');
  assert.strictEqual(forbiddenDelete, 'forbidden');

  const ownDelete = await db.deleteDailyBulletinPostByAuthor(bulletinPost.postId, 'tester');
  assert.strictEqual(ownDelete, 'deleted');

  const remainingBulletinPosts = await db.listDailyBulletinPosts();
  assert.strictEqual(remainingBulletinPosts.length, 0);

  const deactivated = await db.updateProfile({
    ...reloaded,
    isActive: false,
    loginTimeUtc: 0,
  }, false);
  assert.strictEqual(deactivated.loginTimeUtc, 0);

  const allProfiles = await db.listAllProfiles();
  assert.ok(allProfiles.some((entry) => entry.username === 'tester' && entry.totalPageCount === 800));

  await db.createProfile('mail-recipient');
  const { app } = require('../dist/index.js');
  const apiServer = app.listen(0);
  await new Promise((resolve) => apiServer.once('listening', resolve));
  const apiAddress = apiServer.address();
  const apiBase = `http://127.0.0.1:${apiAddress.port}`;
  const apiMailText = 'Mailbox API test message, not public chat.';
  const sentMailResponse = await fetch(`${apiBase}/api/mail/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fromUsername: 'tester', toUsername: 'mail-recipient', text: apiMailText }),
  });
  assert.strictEqual(sentMailResponse.status, 201);
  const sentMail = await sentMailResponse.json();

  const inboxResponse = await fetch(`${apiBase}/api/mail/messages/mail-recipient`);
  assert.strictEqual(inboxResponse.headers.get('cache-control'), 'private, no-store');
  const inbox = await inboxResponse.json();
  assert.strictEqual(inbox.unreadCount, 1);
  assert.strictEqual(inbox.messages[0].text, apiMailText);

  const publicChatResponse = await fetch(`${apiBase}/api/chat/messages`);
  const publicChat = await publicChatResponse.json();
  assert.strictEqual(JSON.stringify(publicChat).includes(apiMailText), false);

  const readAsSenderResponse = await fetch(`${apiBase}/api/mail/messages/${sentMail.messageId}/read`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'tester' }),
  });
  assert.strictEqual(readAsSenderResponse.status, 404);
  const readAsRecipientResponse = await fetch(`${apiBase}/api/mail/messages/${sentMail.messageId}/read`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'mail-recipient' }),
  });
  assert.strictEqual(readAsRecipientResponse.status, 200);

  const oversizedForumResponse = await fetch(`${apiBase}/api/bulletin/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      author: 'tester',
      text: 'Oversized image should not be truncated.',
      imageData: 'data:image/png;base64,' + 'E'.repeat(1500000),
    }),
  });
  assert.strictEqual(oversizedForumResponse.status, 400);
  assert.match((await oversizedForumResponse.json()).error, /maximum supported size/);

  const diagnosticsResponse = await fetch(`${apiBase}/api/admin/diagnostics`);
  assert.strictEqual(diagnosticsResponse.status, 200);
  assert.strictEqual(diagnosticsResponse.headers.get('cache-control'), 'no-store');
  const diagnostics = await diagnosticsResponse.json();
  assert.strictEqual(diagnostics.mailboxMessages.length, 1);
  assert.strictEqual(diagnostics.mailboxMessages[0].text, apiMailText);
  assert.strictEqual(diagnostics.mailboxMessages[0].fromUsername, 'tester');
  assert.strictEqual(diagnostics.mailboxMessages[0].toUsername, 'mail-recipient');
  await new Promise((resolve, reject) => apiServer.close((error) => (error ? reject(error) : resolve())));

  console.log('sqlite smoke test passed');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
