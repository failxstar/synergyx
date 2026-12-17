const KEY = '437d8594212db6bf2abb5bc9bcba6016';
const HOST = 'insyraa.com';
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const sitemap = await fetch(SITEMAP_URL, { headers: { 'cache-control': 'no-cache' } });
if (!sitemap.ok) {
  throw new Error(`Could not read ${SITEMAP_URL}: HTTP ${sitemap.status}`);
}

const xml = await sitemap.text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (urlList.length === 0 || urlList.length > 10000) {
  throw new Error(`Unexpected sitemap URL count: ${urlList.length}`);
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
});

const body = await response.text();
console.log(`IndexNow submitted ${urlList.length} URLs: HTTP ${response.status}`);
if (body) console.log(body);
if (!response.ok) process.exitCode = 1;
