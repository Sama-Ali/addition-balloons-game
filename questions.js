/* أسئلة لعبة جمع عددين — مشتركة بين اللعبة وصفحة التعديل */
(function () {
  const KEY = 'balloonAdditionQuestions';
  const N_OPTIONS = 4;

  // الأسئلة الأصلية من ملف العرض (الخيارات مرتبة من اليمين إلى اليسار كما في الشرائح)
  const DEFAULT_QUESTIONS = [
    { text: 'ناتج الجمع:', expr: '٣ + ٤ =',  options: ['٥', '٧', '٨', '٣'],     answer: 1 },
    { text: 'ناتج الجمع:', expr: '١٠ + ٣٠ =', options: ['٤٠', '٣٠', '٦٠', '٥٠'], answer: 0 },
    { text: 'ناتج الجمع:', expr: '٤٠ + ٤٠ =', options: ['٦٠', '٧٠', '٨٠', '٩٠'], answer: 2 },
    { text: 'ناتج الجمع:', expr: '٣٢ + ١٠ =', options: ['٢٢', '٤٣', '٣٣', '٤٢'], answer: 3 },
    { text: 'ناتج الجمع:', expr: '٥٣ + ٤٠ =', options: ['٧٣', '٩٣', '٥٧', '٨٣'], answer: 1 },
    { text: 'بمناسبة اليوم الوطني علّقت الطالبات ٢٠ بالونًا أخضر و١٥ بالونًا أبيض، فما مجموع البالونات؟', expr: '',
      options: ['٢٠', '٣٥', '٥', '٣٣'], answer: 1 },
    { text: 'ناتج الجمع:', expr: '٢٣ + ٦ =',  options: ['٢٤', '٢٧', '٢٩', '٧٣'], answer: 2 },
    { text: 'ناتج الجمع:', expr: '٢٥ + ٤ =',  options: ['٢٨', '٢٩', '٢٧', '٢٦'], answer: 1 },
    { text: 'ناتج الجمع:', expr: '٤٣ + ٩ =',  options: ['٤٦', '٤٧', '٤٢', '٥٢'], answer: 3 },
    { text: 'قدّري ناتج الجمع:', expr: '٤٦ + ٢٣', options: ['٧٠', '٦٠', '٥٠', '٤٠'], answer: 0 },
    { text: 'ناتج الجمع:', expr: '٤٠ + ٢٠ + ٥ =', options: ['٦٥', '٦٠', '٥٠', '٤٠'], answer: 0 },
  ];

  // أرقام عربية + إشارات صحيحة
  const toArabic = s => String(s ?? '')
    .replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d])
    .replace(/(^|[\s٠-٩])-(?=[\s٠-٩]|$)/g, '$1−')
    .replace(/\?/g, '؟');

  const clone = o => JSON.parse(JSON.stringify(o));

  function normalize(list) {
    if (!Array.isArray(list) || !list.length) return null;
    return list.map(q => {
      const options = (Array.isArray(q.options) ? q.options : []).slice(0, N_OPTIONS).map(toArabic);
      while (options.length < N_OPTIONS) options.push('');
      const answer = Math.min(Math.max(0, q.answer | 0), N_OPTIONS - 1);
      return { text: toArabic(q.text), expr: toArabic(q.expr || ''), options, answer };
    });
  }

  // رابط قابل للمشاركة: الأسئلة مضمّنة في الرابط نفسه
  function encode(list) {
    const bytes = new TextEncoder().encode(JSON.stringify(list));
    let bin = '';
    bytes.forEach(b => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(str) {
    try {
      const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      return normalize(JSON.parse(new TextDecoder().decode(bytes)));
    } catch (e) { return null; }
  }

  function loadSaved() {
    try { return normalize(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return null; }
  }
  function save(list) { localStorage.setItem(KEY, JSON.stringify(list)); }
  function reset() { localStorage.removeItem(KEY); }

  // اللعبة: الرابط أولاً، ثم المحفوظ على هذا الجهاز، ثم الأسئلة الأصلية
  function loadForGame() {
    const m = location.hash.match(/[#&]q=([^&]+)/);
    if (m) { const fromLink = decode(m[1]); if (fromLink) return fromLink; }
    return loadSaved() || normalize(clone(DEFAULT_QUESTIONS));
  }

  window.BalloonQuestions = {
    N_OPTIONS, DEFAULT_QUESTIONS, normalize, toArabic, encode, decode, loadSaved, save, reset, loadForGame,
    defaults: () => normalize(clone(DEFAULT_QUESTIONS)),
  };
})();
