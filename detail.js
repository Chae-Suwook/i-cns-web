/* 세부 페이지(kc, global, debugging)가 함께 쓰는 동작 */
const SITE = window.SITE || {};
const langBtns = document.querySelectorAll('.lang button');
const saved = {   // 다른 페이지로 넘어가도 언어와 문의 유형이 이어지게 기억
  get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* 저장이 막힌 브라우저 */ } }
};

function showBizInfo(en) {
  const parts = [], address = en ? SITE.addressEn || SITE.address : SITE.address;
  if (SITE.bizNo) parts.push((en ? 'Business Registration No. ' : '사업자등록번호 ') + SITE.bizNo);
  if (address) parts.push((en ? 'Address: ' : '주소: ') + address);
  const box = document.getElementById('bizInfo');
  box.textContent = parts.join(' | ');
  box.hidden = !parts.length;
}

function carryLang(lang) {
  document.querySelectorAll('a[href*=".html"]').forEach(a => {
    const [path, hash] = a.getAttribute('href').split('#');
    const [file, query] = path.split('?');
    const q = new URLSearchParams(query);
    if (lang === 'en') q.set('lang', 'en'); else q.delete('lang');
    a.setAttribute('href', file + (q.toString() ? '?' + q : '') + (hash ? '#' + hash : ''));
  });
}

function setLang(lang) {
  langBtns.forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
    b.setAttribute('aria-pressed', b.dataset.lang === lang);
  });
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-ko][data-en]').forEach(el => {
    if (el.tagName === 'META') el.setAttribute('content', el.dataset[lang]);
    else el.innerHTML = el.dataset[lang];
  });
  showBizInfo(lang === 'en');
  carryLang(lang);
  saved.set('lang', lang);
}

langBtns.forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
document.querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => saved.set('topic', a.dataset.topic)));
if (/^https:\/\//.test(SITE.kakaoUrl)) document.querySelectorAll('[data-kakao]').forEach(a => { a.href = SITE.kakaoUrl; a.hidden = false; });
['contextmenu', 'dragstart'].forEach(n => document.addEventListener(n, e => { if (e.target.closest('img')) e.preventDefault(); }));

setLang((new URLSearchParams(location.search).get('lang') || saved.get('lang')) === 'en' ? 'en' : 'ko');
