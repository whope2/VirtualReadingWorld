const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vrw-feeling-like-'));
process.env.DATABASE_FILE = path.join(testDir, 'test.sqlite');
process.env.DB_TYPE = 'sqlite';

(async () => {
  const db = require('../dist/db.js');
  const { app } = require('../dist/index.js');
  await db.ensureSchema();
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const request = async (pathName, method = 'GET', body) => {
    const response = await fetch(`${base}${pathName}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    return { status: response.status, data: await response.json() };
  };
  try {
    const adminPage = await fetch(`http://127.0.0.1:${server.address().port}/admin`);
    assert.equal(adminPage.status, 200);
    assert.match(await adminPage.text(), /Admin diagnostics/);
    const adminData = await request('/admin/diagnostics');
    assert.equal(adminData.status, 200);
    assert.ok(Array.isArray(adminData.data.readers));
    assert.ok(Array.isArray(adminData.data.chatMessages));
    assert.ok(Array.isArray(adminData.data.forumPosts));
    assert.equal((await fetch(`http://127.0.0.1:${server.address().port}/api/profiles/all`, {
      headers: { 'X-Forwarded-For': '203.0.113.8' },
    })).status, 403);
    assert.equal((await fetch(`http://127.0.0.1:${server.address().port}/api/admin/diagnostics`, {
      headers: { Origin: 'https://attacker.example' },
    })).status, 403);
    await db.createProfile('device-test');
    const readerBeforeAccess = (await request('/admin/diagnostics')).data.readers.find((entry) => entry.username === 'device-test');
    assert.equal(readerBeforeAccess.lastDeviceType, 'Unknown');
    assert.equal(readerBeforeAccess.lastBrowserName, 'Unknown');
    assert.equal(readerBeforeAccess.lastDeviceAccessAt, null);
    const iphoneAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    const chromeAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
    const iphoneLogin = await fetch(`${base}/profile/device-test`, { headers: { 'User-Agent': iphoneAgent } });
    assert.equal(iphoneLogin.status, 200);
    const publicProfile = await iphoneLogin.json();
    assert.equal(publicProfile.lastDeviceType, undefined);
    let deviceReader = (await request('/admin/diagnostics')).data.readers.find((entry) => entry.username === 'device-test');
    assert.equal(deviceReader.lastDeviceType, 'Mobile');
    assert.equal(deviceReader.lastBrowserName, 'Safari');
    assert.ok(deviceReader.lastDeviceAccessAt > 0);
    assert.ok(!JSON.stringify(deviceReader).includes(iphoneAgent));
    const ipadAgent = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    assert.equal((await fetch(`${base}/profile/device-test`, { headers: { 'User-Agent': ipadAgent } })).status, 200);
    deviceReader = (await request('/admin/diagnostics')).data.readers.find((entry) => entry.username === 'device-test');
    assert.equal(deviceReader.lastDeviceType, 'Tablet');
    assert.equal(deviceReader.lastBrowserName, 'Safari');
    assert.equal((await fetch(`${base}/profile/device-test`, { headers: { 'User-Agent': chromeAgent } })).status, 200);
    deviceReader = (await request('/admin/diagnostics')).data.readers.find((entry) => entry.username === 'device-test');
    assert.equal(deviceReader.lastDeviceType, 'Desktop');
    assert.equal(deviceReader.lastBrowserName, 'Chrome');
    assert.equal((await fetch(`${base}/profile/device-test`, { headers: { 'User-Agent': 'unknown' } })).status, 200);
    deviceReader = (await request('/admin/diagnostics')).data.readers.find((entry) => entry.username === 'device-test');
    assert.equal(deviceReader.lastDeviceType, 'Unknown');
    assert.equal(deviceReader.lastBrowserName, 'Unknown');
    assert.equal((await request('/admin/profiles/device-test', 'DELETE')).status, 200);
    assert.ok(!(await db.listReaderDevices()).some((entry) => entry.username === 'device-test'));
    const profile = (await request('/profile/feeling-test')).data;
    const nightScene = await request('/profile/feeling-test', 'PUT', { backgroundScene: 'night' });
    assert.equal(nightScene.data.backgroundScene, 'night');
    assert.equal((await request('/profile/feeling-test')).data.backgroundScene, 'night');
    const holidayScene = await request('/profile/feeling-test', 'PUT', { backgroundScene: 'holiday' });
    assert.equal(holidayScene.data.backgroundScene, 'holiday');
    assert.equal((await request('/profile/feeling-test')).data.backgroundScene, 'holiday');
    const cafeScene = await request('/profile/feeling-test', 'PUT', { backgroundScene: 'cafe' });
    assert.equal(cafeScene.data.backgroundScene, 'cafe');
    assert.equal((await request('/profile/feeling-test')).data.backgroundScene, 'cafe');
    const fireplaceScene = await request('/profile/feeling-test', 'PUT', { backgroundScene: 'fireplace' });
    assert.equal(fireplaceScene.data.backgroundScene, 'fireplace');
    assert.equal((await request('/profile/feeling-test')).data.backgroundScene, 'fireplace');
    const customSceneImageData = 'data:image/jpeg;base64,ZmFrZS1jdXN0b20tc2NlbmU=';
    const customScene = await request('/profile/feeling-test', 'PUT', {
      backgroundScene: 'custom',
      customSceneImageData,
    });
    assert.equal(customScene.data.backgroundScene, 'custom');
    assert.equal(customScene.data.customSceneImageData, customSceneImageData);
    const reloadedCustomScene = await request('/profile/feeling-test');
    assert.equal(reloadedCustomScene.data.backgroundScene, 'custom');
    assert.equal(reloadedCustomScene.data.customSceneImageData, customSceneImageData);
    const clearedCustomScene = await request('/profile/feeling-test', 'PUT', {
      backgroundScene: 'ocean-beach',
      customSceneImageData: '',
    });
    assert.equal(clearedCustomScene.data.backgroundScene, 'ocean-beach');
    assert.equal(clearedCustomScene.data.customSceneImageData, '');
    const reloadedClearedCustomScene = await request('/profile/feeling-test');
    assert.equal(reloadedClearedCustomScene.data.customSceneImageData, '');
    const checkRevalidation = async (endpoint, change) => {
      const initial = await fetch(`${base}${endpoint}`);
      assert.equal(initial.status, 200);
      assert.equal(initial.headers.get('cache-control'), 'private, no-cache');
      const etag = initial.headers.get('etag');
      assert.ok(etag);
      await initial.arrayBuffer();
      const unchanged = await fetch(`${base}${endpoint}`, { headers: { 'If-None-Match': etag, 'Cache-Control': 'max-age=0' } });
      assert.equal(unchanged.status, 304);
      assert.equal((await unchanged.arrayBuffer()).byteLength, 0);
      await change();
      const changed = await fetch(`${base}${endpoint}`, { headers: { 'If-None-Match': etag, 'Cache-Control': 'max-age=0' } });
      assert.equal(changed.status, 200);
      assert.notEqual(changed.headers.get('etag'), etag);
      return changed.json();
    };
    const changedProfiles = await checkRevalidation('/profiles', async () => {
      assert.equal((await request('/profile/feeling-test', 'PUT', { status: 'Cache test' })).status, 200);
    });
    assert.ok(changedProfiles.some((entry) => entry.username === 'feeling-test' && entry.status === 'Cache test'));
    const changedPosts = await checkRevalidation('/bulletin/posts', async () => {
      assert.equal((await request('/bulletin/posts', 'POST', { author: 'feeling-test', text: 'Cache test' })).status, 201);
    });
    assert.ok(changedPosts.some((entry) => entry.text === 'Cache test'));
    const diagnostics = await request('/admin/diagnostics');
    const diagnosticReader = diagnostics.data.readers.find((entry) => entry.username === 'feeling-test');
    assert.ok(diagnosticReader);
    assert.equal(diagnosticReader.backgroundScene, 'ocean-beach');
    assert.ok(diagnostics.data.forumPosts.some((entry) => entry.text === 'Cache test'));
    const savedRecommendations = await request('/profile/feeling-test', 'PUT', {
      recommendations: [{
        title: 'Recommended Test Book',
        author: 'Recommendation Author',
        imageData: 'data:image/png;base64,dGVzdA==',
        length: '240',
        bookReview: 'A thoughtful recommendation.',
        rating: 4.5,
        format: 'ebook',
      }],
    });
    assert.equal(savedRecommendations.status, 200);
    const recommendationReader = (await request('/admin/diagnostics')).data.readers.find((entry) => entry.username === 'feeling-test');
    assert.deepEqual(recommendationReader.recommendations, [{
      title: 'Recommended Test Book',
      author: 'Recommendation Author',
      length: '240',
      bookReview: 'A thoughtful recommendation.',
      rating: 4.5,
      hasImage: true,
    }]);
    const savedTbr = await request('/profile/feeling-test', 'PUT', {
      tbrBooks: [{ title: 'TBR Test Book', author: 'TBR Author', length: '180', reason: 'Curious about this one.' }],
    });
    assert.equal(savedTbr.status, 200);
    const listLikePath = (listType, likeType) => `/profile/feeling-test/book-lists/${listType}/0/${likeType}`;
    assert.equal((await request(listLikePath('recommendations', 'book'), 'POST', { title: 'Recommended Test Book' })).status, 200);
    assert.equal((await request(listLikePath('recommendations', 'remark'), 'POST', { title: 'Recommended Test Book', remark: 'A thoughtful recommendation.' })).status, 200);
    assert.equal((await request(listLikePath('tbr', 'book'), 'POST', { title: 'TBR Test Book' })).status, 200);
    assert.equal((await request(listLikePath('tbr', 'remark'), 'POST', { title: 'TBR Test Book', remark: 'Curious about this one.' })).status, 200);
    assert.equal((await request(listLikePath('recommendations', 'remark'), 'POST', { title: 'Recommended Test Book', remark: 'A stale review.' })).status, 409);
    let likedLists = (await request('/profile/feeling-test')).data;
    assert.equal(likedLists.recommendations[0].likeCount, 1);
    assert.equal(likedLists.recommendations[0].reviewLikeCount, 1);
    assert.equal(likedLists.tbrBooks[0].likeCount, 1);
    assert.equal(likedLists.tbrBooks[0].reasonLikeCount, 1);
    assert.equal((await request('/profile/feeling-test', 'PUT', { status: 'Keep my list likes' })).status, 200);
    likedLists = (await request('/profile/feeling-test')).data;
    assert.equal(likedLists.recommendations[0].likeCount, 1);
    assert.equal(likedLists.recommendations[0].reviewLikeCount, 1);
    assert.equal(likedLists.tbrBooks[0].likeCount, 1);
    assert.equal(likedLists.tbrBooks[0].reasonLikeCount, 1);
    for (const listType of ['recommendations', 'tbr']) {
      for (const likeType of ['book', 'remark']) {
        assert.equal((await request(listLikePath(listType, likeType), 'DELETE', {
          title: listType === 'tbr' ? 'TBR Test Book' : 'Recommended Test Book',
          ...(likeType === 'remark' ? { remark: listType === 'tbr' ? 'Curious about this one.' : 'A thoughtful recommendation.' } : {}),
        })).status, 200);
      }
    }
    likedLists = (await request('/profile/feeling-test')).data;
    assert.equal(likedLists.recommendations[0].likeCount, 0);
    assert.equal(likedLists.recommendations[0].reviewLikeCount, 0);
    assert.equal(likedLists.tbrBooks[0].likeCount, 0);
    assert.equal(likedLists.tbrBooks[0].reasonLikeCount, 0);
    const profileBeforePublicRead = (await db.listAllProfiles()).find((entry) => entry.username === 'feeling-test');
    await db.updateProfile({ ...profileBeforePublicRead, isActive: false, loginTimeUtc: 0 }, false);
    const publicReaderPageData = await request('/public-profile/feeling-test');
    assert.equal(publicReaderPageData.status, 200);
    assert.equal(publicReaderPageData.data.username, 'feeling-test');
    assert.equal(publicReaderPageData.data.recommendations[0].title, 'Recommended Test Book');
    assert.equal(publicReaderPageData.data.books[0].title, '');
    assert.equal('status' in publicReaderPageData.data, false);
    assert.equal('positionX' in publicReaderPageData.data, false);
    const profileAfterPublicRead = (await db.listAllProfiles()).find((entry) => entry.username === 'feeling-test');
    assert.equal(profileAfterPublicRead.isActive, false);
    assert.equal(profileAfterPublicRead.loginTimeUtc, 0);
    assert.equal((await request('/public-profile/unknown-reader')).status, 404);
    const storedMax = await db.createProfile('Max');
    const duplicateCaseProfile = await db.createProfile('max');
    assert.equal(storedMax.username, 'max');
    assert.equal(duplicateCaseProfile.username, 'max');
    assert.equal((await db.listAllProfiles()).filter((entry) => entry.username.toLowerCase() === 'max').length, 1);
    await db.updateProfile({
      ...storedMax,
      aboutMeBio: 'Max reader profile',
      currentBook: 'Max Current Book',
      currentAuthor: 'Max Author',
      books: [{ ...storedMax.books[0], title: 'Max Current Book', author: 'Max Author' }],
      recommendations: [{ title: 'Max Recommendation', author: 'Max Recommender', length: '280', bookReview: 'A favorite.', rating: 5, format: 'physical' }],
    }, false);
    const savedMax = (await db.listAllProfiles()).find((entry) => entry.username === 'max');
    assert.equal('format' in savedMax.recommendations[0], false);
    const lowercaseMaxPage = await request('/public-profile/max');
    assert.equal(lowercaseMaxPage.status, 200);
    assert.equal(lowercaseMaxPage.data.username, 'max');
    assert.equal(lowercaseMaxPage.data.books[0].title, 'Max Current Book');
    assert.equal(lowercaseMaxPage.data.recommendations[0].title, 'Max Recommendation');
    assert.equal('format' in lowercaseMaxPage.data.recommendations[0], false);
    const lowercaseMaxLogin = await request('/profile/max');
    assert.equal(lowercaseMaxLogin.status, 200);
    assert.equal(lowercaseMaxLogin.data.username, 'max');
    const maxSceneReaders = await request('/profiles');
    assert.equal(maxSceneReaders.data.filter((entry) => entry.username.toLowerCase() === 'max').length, 1);
    const newCaseProfile = await db.createProfile('NewReader');
    const duplicateNewCaseProfile = await db.createProfile('newreader');
    assert.equal(newCaseProfile.username, 'newreader');
    assert.equal(duplicateNewCaseProfile.username, 'newreader');
    assert.equal((await db.listAllProfiles()).filter((entry) => entry.username.toLowerCase() === 'newreader').length, 1);
    const bulletinRead = await request('/bulletin/read', 'POST', {
      username: 'feeling-test',
      createdAt: 1795916778444,
      postId: 7,
    });
    assert.equal(bulletinRead.status, 200);
    const profileEdit = await request('/profile/feeling-test', 'PUT', { status: 'Reading' });
    assert.equal(profileEdit.data.bulletinLastViewedAt, 1795916778444);
    assert.equal(profileEdit.data.bulletinLastViewedPostId, 7);
    const profileReload = await request('/profile/feeling-test');
    assert.equal(profileReload.data.bulletinLastViewedAt, 1795916778444);
    assert.equal(profileReload.data.bulletinLastViewedPostId, 7);

    const readingStatus = await request('/profile/feeling-test', 'PUT', { booksRead: 0, readingGoal: 24 });
    assert.equal(readingStatus.data.booksRead, 0);
    assert.equal(readingStatus.data.readingGoal, 24);
    const preserved = await request('/profile/feeling-test', 'PUT', { status: 'Reading' });
    assert.equal(preserved.data.booksRead, 0);
    assert.equal(preserved.data.readingGoal, 24);
    assert.equal((await request('/profile/feeling-test', 'PUT', { booksRead: -1 })).status, 400);
    assert.equal((await request('/profile/feeling-test', 'PUT', { readingGoal: 1.5 })).status, 400);
    const cleared = await request('/profile/feeling-test', 'PUT', { booksRead: null });
    assert.equal(cleared.data.booksRead, null);
    assert.equal(cleared.data.readingGoal, 24);
    const books = profile.books.map((book, index) => index === 0
      ? { ...book, title: 'Test book', feeling: 'A lovely read.' }
      : book);
    const saved = await request('/profile/feeling-test', 'PUT', { books, currentBookIndex: 0 });
    assert.equal(saved.status, 200);
    const endpoint = '/profile/feeling-test/books/0/feeling-like';
    const body = { title: 'Test book', feeling: 'A lovely read.' };
    assert.equal((await request(endpoint, 'POST', body)).data.feelingLikeCount, 1);
    const reloaded = await request('/profile/feeling-test');
    assert.equal(reloaded.data.books[0].feelingLikeCount, 1);
    assert.equal(reloaded.data.books[0].likeCount, 0);
    assert.equal((await request(endpoint, 'DELETE', body)).data.feelingLikeCount, 0);
    assert.equal((await request(endpoint, 'DELETE', body)).data.feelingLikeCount, 0);
    await request(endpoint, 'POST', body);
    const unchanged = await request('/profile/feeling-test', 'PUT', { status: 'Reading' });
    assert.equal(unchanged.data.books[0].feelingLikeCount, 1);
    const updatedBooks = unchanged.data.books.map((book, index) => index === 0 ? { ...book, feeling: 'A new feeling.' } : book);
    const updated = await request('/profile/feeling-test', 'PUT', { books: updatedBooks });
    assert.equal(updated.data.books[0].feelingLikeCount, 0);
    assert.equal((await request(endpoint, 'POST', body)).status, 409);
    assert.equal((await request(endpoint, 'POST', { title: 'Test book', feeling: '' })).status, 400);
    assert.equal((await request('/profile/feeling-test/books/4/feeling-like', 'POST', body)).status, 400);
    const deactivated = await request('/admin/profiles/feeling-test/deactivate', 'POST');
    assert.equal(deactivated.status, 200);
    const preservedProfile = await db.getProfile('feeling-test');
    assert.equal(preservedProfile.isActive, false);
    assert.equal(preservedProfile.isGhost, false);
    assert.equal(preservedProfile.books[0].title, 'Test book');

    const otherProfile = await db.createProfile('reader-two');
    await db.updateProfile({ ...otherProfile, favoriteAuthors: ['feeling-test', 'Other Author'] });
    await db.recordDailyVisit('reader-two');
    await db.recordLoginStreak('reader-two');
    await db.createChatMessage({ author: 'feeling-test', text: 'Outgoing test message', toUsername: 'reader-two' });
    await db.createChatMessage({ author: 'reader-two', text: 'Incoming test message', toUsername: 'feeling-test' });
    await db.createChatPing({ from: 'feeling-test', to: 'reader-two' });
    await db.createChatPing({ from: 'reader-two', to: 'feeling-test' });
    await db.createDailyBulletinPost({ author: 'feeling-test', text: 'Reader-owned test post' });
    const visitCountBeforeDeletion = (await db.getDailyVisitStats()).visitCount;

    const permanentDelete = await request('/admin/profiles/feeling-test', 'DELETE');
    assert.equal(permanentDelete.status, 200);
    assert.equal((await request('/profile/feeling-test', 'PUT', { status: 'stale tab update' })).status, 404);
    assert.equal(await db.getProfile('feeling-test'), null);
    assert.ok(!(await db.listAllProfiles()).some((entry) => entry.username === 'feeling-test'));
    assert.ok(!(await db.listReaderStreaks()).some((entry) => entry.username === 'feeling-test'));
    assert.ok(!(await db.listDailyBulletinPosts()).some((entry) => entry.author === 'feeling-test'));
    const retainedChat = await db.listChatMessages('', 0);
    assert.ok(!retainedChat.messages.some((entry) => entry.author === 'feeling-test' || entry.toUsername === 'feeling-test'));
    assert.deepEqual(await db.listChatPings('feeling-test'), []);
    assert.ok(!(await db.listChatPings('reader-two')).some((entry) => entry.fromUsername === 'feeling-test'));
    assert.deepEqual((await db.getProfile('reader-two')).favoriteAuthors, ['Other Author']);
    assert.equal((await db.getDailyVisitStats()).visitCount, visitCountBeforeDeletion);
    assert.equal((await request('/admin/profiles/feeling-test', 'DELETE')).status, 404);
    console.log('feeling-like API test passed');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(testDir, { recursive: true, force: true });
  }
})().then(() => process.exit(0)).catch((error) => {
  console.error(error);
  process.exit(1);
});