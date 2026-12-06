// Publisher-supplied share images for already checked URLs. Unknown URLs use the text card.
const verifiedImages = new Map(Object.entries({
  "https://thehackernews.com/2026/12/cisa-warns-of-3-critical-pingidm-and.html": "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgJHtrZ34R5gZH2s3YhEhnJjtm0f-ReoFEdQyikh2JamXW-nbW_HBSFfBiiqXWZZxnF0gVLOxCmr-21hv21UCpYaP_Vq8F1ORrHmnZka5rmvJU8kqVySq9-fYtKNBZKRDmfqdHQY8YGzWicMyRSon0zqoGVYuvLVW8oNNaiy-3jL4OCPv5sStpq7JRGu2rs/s1600/cisaa.png",
  "https://www.yna.co.kr/view/AKR20261204175200054": "https://img1.yna.co.kr/photo/cms/2017/05/13/01/C0A8CA3C0000015C65400200082AA7_P4.jpeg",
  "https://www.boannews.com/news/articleView.html?idxno=147757": "https://cdn.boannews.com/news/photo/202612/147757_130683_1045.png",
  "https://www.boannews.com/news/articleView.html?idxno=147731": "https://cdn.boannews.com/news/photo/202612/147731_130645_225.jpg",
  "https://www.boannews.com/news/articleView.html?idxno=147699": "https://cdn.boannews.com/news/photo/202612/147699_130603_4633.png"
}));

function safeWebUrl(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return /^(http|https):$/.test(url.protocol) && !url.username && !url.password ? url : null;
  } catch { return null; }
}

function node(tag, className, value) {
  const el = document.createElement(tag);
  el.className = className;
  if (value) el.textContent = value;
  return el;
}

export function renderNewsPreview(post, excerpt) {
  const slot = document.getElementById('article-news-preview');
  if (!slot) return;
  const url = post?.category === 'News' ? safeWebUrl(post.newsLink) : null;
  if (!url) {
    slot.replaceChildren();
    slot.hidden = true;
    return;
  }

  const summary = excerpt?.replace(/\s+/g, ' ').trim() || '';
  if (!slot.hidden && slot.firstElementChild?.href === url.href && !post.images?.length) {
    const current = slot.querySelector('.news-preview-description');
    if (current) {
      current.textContent = summary ? 'AndySec 요약: ' + summary : '';
      current.hidden = !summary;
    }
    return;
  }
  const link = node('a', 'news-preview-card');
  link.href = url.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  const info = node('span', 'news-preview-info');
  const source = post.source?.trim();
  const host = url.hostname.replace(/^www\./, '');
  info.append(
    node('span', 'news-preview-source', [source, host, post.date].filter(Boolean).join(' · ')),
    node('strong', 'news-preview-title', post.title || host)
  );
  const description = node('span', 'news-preview-description', summary ? 'AndySec 요약: ' + summary : '');
  description.hidden = !summary;
  info.append(description, node('span', 'news-preview-cta', '원문 기사 열기 ↗'));
  link.append(info);

  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith('utm_') || ['fbclid', 'gclid'].includes(key)) url.searchParams.delete(key);
  }
  const embedded = safeWebUrl(Array.isArray(post.images) ? post.images[0] : null);
  const publisherDomains = ['boannews.com', 'dailysecu.com', 'yna.co.kr', 'bleepingcomputer.com', 'thehackernews.com'];
  const allowedImage = embedded?.protocol === 'https:' && publisherDomains.some(domain =>
    (host === domain || host.endsWith('.' + domain)) &&
    (embedded.hostname === domain || embedded.hostname.endsWith('.' + domain))
  );
  const image = verifiedImages.get(url.href) || (allowedImage ? embedded.href : null);
  if (image) {
    const thumb = node('img', 'news-preview-image');
    thumb.alt = '';
    thumb.loading = 'lazy';
    thumb.decoding = 'async';
    thumb.referrerPolicy = 'no-referrer';
    thumb.addEventListener('error', () => thumb.remove(), { once: true });
    thumb.src = image;
    link.append(thumb);
  }
  slot.replaceChildren(link);
  slot.hidden = false;
}
