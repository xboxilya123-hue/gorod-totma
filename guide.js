const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const activeMotions = new Set();
const elementMotions = new WeakMap();

function animateEntrance(element, delay = 0, frames) {
  if (!element || motionPreference.matches || !element.animate) return;
  elementMotions.get(element)?.cancel();
  const animation = element.animate(frames || [
    { opacity: 0, transform: 'translateY(18px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], {
    duration: 650,
    delay,
    easing: 'cubic-bezier(.2,.7,.2,1)',
    fill: 'backwards'
  });
  elementMotions.set(element, animation);
  activeMotions.add(animation);
  const finish = () => {
    activeMotions.delete(animation);
    if (elementMotions.get(element) === animation) elementMotions.delete(element);
  };
  animation.addEventListener('finish', finish, { once: true });
  animation.addEventListener('cancel', finish, { once: true });
}

motionPreference.addEventListener('change', event => {
  if (event.matches) {
    activeMotions.forEach(animation => animation.cancel());
    activeMotions.clear();
  }
});

const slides = [
  { file: 'totma-plate', caption: 'Входоиерусалимская церковь · иллюстрация', alt: 'Иллюстрация Входоиерусалимской церкви, северных домов и Сухоны' },
  { file: 'hero', caption: 'Вознесенский собор Спасо-Суморина монастыря', alt: 'Вознесенский собор за золотым полем' },
  { file: 'river', caption: 'Сухона с Успенской колокольни', alt: 'Излучина Сухоны и зелёные берега' },
  { file: 'nativity', caption: 'Церковь Рождества Христова', alt: 'Белая Рождественская церковь с зелёными кровлями' }
];
let slideIndex = 0;
const figure = document.querySelector('.atlas-figure');
const cover = document.querySelector('#atlas-image');
function changeSlide(offset) {
  slideIndex = (slideIndex + offset + slides.length) % slides.length;
  const slide = slides[slideIndex];
  cover.src = 'assets/' + slide.file + '.webp';
  cover.alt = slide.alt;
  animateEntrance(cover, 0, [{ opacity: .3, transform: 'scale(1.025)' }, { opacity: 1, transform: 'scale(1)' }]);
  figure.classList.toggle('is-photo', slideIndex !== 0);
  document.querySelector('#atlas-caption').textContent = slide.caption;
  document.querySelector('#plate-count').textContent = (slideIndex + 1) + ' / ' + slides.length;
  document.querySelector('#slide-description').textContent = 'Вид ' + (slideIndex + 1) + '. ' + slide.caption;
}
document.querySelector('#back').addEventListener('click', () => changeSlide(-1));
document.querySelector('#forward').addEventListener('click', () => changeSlide(1));
figure.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    changeSlide(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

const details = {
  cartouche: { file: 'cartouche', caption: 'Картуш Входоиерусалимской церкви', alt: 'Кирпичный картуш с раковиной на стене церкви' },
  shape: { file: 'jerusalem', caption: 'Входоиерусалимская церковь', alt: 'Колокольня и ярусы Входоиерусалимской церкви' }
};
function connectSwitcher(name, onSelect) {
  const buttons = [...document.querySelectorAll('[data-' + name + ']')];
  const panels = [...document.querySelectorAll('[data-' + name + '-panel]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const selected = button.dataset[name];
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      panels.forEach(panel => { panel.hidden = panel.dataset[name + 'Panel'] !== selected; });
      if (onSelect) onSelect(selected);
      const currentPanel = panels.find(panel => !panel.hidden);
      animateEntrance(currentPanel);
    });
  }
}
connectSwitcher('detail', key => {
  const detail = details[key];
  const photo = document.querySelector('#detail-photo');
  photo.src = 'assets/' + detail.file + '.webp';
  photo.alt = detail.alt;
  photo.dataset.view = key;
  animateEntrance(photo);
  document.querySelector('#detail-caption').textContent = detail.caption;
});
connectSwitcher('route');

const cards = [...document.querySelectorAll('.card')];
const filters = [...document.querySelectorAll('[data-filter]')];
const more = document.querySelector('#more');
const search = document.querySelector('#place-search');
let filter = 'all';
let showAll = false;
function showPlaces() {
  const query = search.value.trim().toLocaleLowerCase('ru');
  const matching = cards.filter(card => (filter === 'all' || card.dataset.category === filter) && card.textContent.toLocaleLowerCase('ru').includes(query));
  document.querySelector('#search-empty').hidden = matching.length > 0;
  const visible = filter === 'all' && !showAll ? matching.slice(0, 3) : matching;
  const entering = visible.filter(card => card.hidden);
  cards.forEach(card => { card.hidden = !visible.includes(card); });
  entering.forEach((card, index) => animateEntrance(card, index * 60));
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  more.hidden = filter !== 'all' || matching.length <= 3;
  more.setAttribute('aria-expanded', String(showAll));
  more.setAttribute('aria-controls', 'cards');
  more.lastChild.textContent = showAll ? 'Свернуть каталог' : 'Показать все ' + matching.length + ' мест';
  more.querySelector('svg').style.transform = showAll ? 'rotate(45deg)' : '';
  document.querySelector('#result-count').textContent = 'Показано мест: ' + visible.length;
}
for (const button of filters) {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    showAll = false;
    showPlaces();
  });
}
more.addEventListener('click', () => {
  showAll = !showAll;
  showPlaces();
  if (showAll) cards.filter(card => !card.hidden)[3]?.querySelector('button').focus({ preventScroll: true });
});
search.addEventListener('input', () => { showAll = false; showPlaces(); });
showPlaces();

const dialog = document.querySelector('#dialog');
const content = document.querySelector('#dialog-content');
function openDetails(templateId) {
  const template = document.getElementById(templateId);
  content.replaceChildren(template.content.cloneNode(true));
  content.querySelector('h2').id = 'dialog-title';
  dialog.showModal();
  dialog.scrollTop = 0;
  animateEntrance(dialog, 0, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }]);
}
for (const button of document.querySelectorAll('[data-place]')) {
  button.addEventListener('click', () => openDetails('place-' + button.dataset.place));
}
document.querySelector('#sources').addEventListener('click', () => openDetails('credit-details'));
dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

const menuButton = document.querySelector('.mobile-menu');
const mobileNav = document.querySelector('#mobile-nav');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  menuButton.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
  mobileNav.hidden = !open;
  if (open) animateEntrance(mobileNav, 0, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'translateY(0)' }]);
}
menuButton.addEventListener('click', () => setMenu(mobileNav.hidden));
mobileNav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileNav.hidden) { setMenu(false); menuButton.focus(); }
});
document.addEventListener('click', event => {
  if (!mobileNav.hidden && !event.target.closest('.masthead')) setMenu(false);
});
window.matchMedia('(min-width: 721px)').addEventListener('change', event => { if (event.matches) setMenu(false); });


// Animate sections when they enter the viewport. Content stays visible by default.
if ('IntersectionObserver' in window) {
  const revealObserver = new window.IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      revealObserver.unobserve(entry.target);
      animateEntrance(entry.target);
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.places-top, .card, .notes-grid, .history-inner, .routes-head, .route-panel, .quiz-grid, .city-gallery, .trip-inner').forEach(element => {
    revealObserver.observe(element);
  });
}

document.querySelectorAll('.atlas-region, .atlas-copy h1, .atlas-copy > p, .atlas-actions').forEach((element, index) => {
  animateEntrance(element, index * 90);
});
animateEntrance(figure, 100, [
  { opacity: 0, transform: 'translateX(18px)' },
  { opacity: 1, transform: 'translateX(0)' }
]);

const stopChoices = [...document.querySelectorAll('[data-build-stop]')];
const selectedStops = document.querySelector('#selected-stops');
const customMap = document.querySelector('#custom-map');
function updateCustomRoute() {
  const chosen = stopChoices.filter(choice => choice.checked);
  selectedStops.replaceChildren(...chosen.map(choice => {
    const item = document.createElement('li');
    item.textContent = choice.value;
    return item;
  }));
  document.querySelector('#route-selection-status').textContent = chosen.length
    ? 'Выбрано мест: ' + chosen.length
    : 'Выберите места слева, чтобы составить прогулку.';
  customMap.hidden = chosen.length < 2;
  if (chosen.length >= 2) {
    customMap.href = 'https://yandex.ru/maps/?mode=routes&rtt=pd&rtext=' + chosen.map(choice => choice.dataset.coordinates).join('~');
  } else {
    customMap.removeAttribute('href');
  }
}
stopChoices.forEach(choice => choice.addEventListener('change', updateCustomRoute));
updateCustomRoute();

const quiz = [
  {
    question: 'Из чего мастера делали тотемские картуши?',
    answers: ['Из резного дерева', 'Из кирпича', 'Из кованого железа'],
    correct: 1,
    explanation: 'Узоры выкладывали из кирпича прямо в стене. Боковой свет помогает рассмотреть их выступающий контур.'
  },
  {
    question: 'Куда отправлялись экспедиции тотемских купцов?',
    answers: ['К Алеутским островам и Аляске', 'К берегам Антарктиды', 'В Средиземное море'],
    correct: 0,
    explanation: 'Купцы снаряжали экспедиции к Алеутским островам и Аляске. Тотьмич Иван Кусков основал крепость Росс в Калифорнии.'
  },
  {
    question: 'Для чего солеварам был нужен црен?',
    answers: ['Для хранения рыбы', 'Для подъёма рассола', 'Для выпаривания соли'],
    correct: 2,
    explanation: 'В большой плоской железной сковороде нагревали рассол. Вода испарялась, и оставалась соль.'
  }
];
let questionIndex = 0;
let quizScore = 0;
let answered = false;
const quizQuestion = document.querySelector('#quiz-question');
const quizAnswers = document.querySelector('#quiz-answers');
const quizFeedback = document.querySelector('#quiz-feedback');
const quizNext = document.querySelector('#quiz-next');
const quizRestart = document.querySelector('#quiz-restart');
const quizProgress = document.querySelector('#quiz-progress');
function renderQuestion() {
  answered = false;
  const current = quiz[questionIndex];
  quizQuestion.textContent = current.question;
  document.querySelector('#quiz-count').textContent = 'Вопрос ' + (questionIndex + 1) + ' из ' + quiz.length;
  quizProgress.value = questionIndex;
  quizAnswers.replaceChildren(...current.answers.map((answer, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quiz-answer';
    button.textContent = answer;
    button.addEventListener('click', () => answerQuestion(index));
    return button;
  }));
  quizFeedback.textContent = '';
  quizNext.hidden = true;
  quizRestart.hidden = true;
  animateEntrance(quizQuestion);
}
function answerQuestion(index) {
  if (answered) return;
  answered = true;
  const current = quiz[questionIndex];
  const correct = index === current.correct;
  if (correct) quizScore++;
  [...quizAnswers.children].forEach((button, answerIndex) => {
    button.disabled = true;
    if (answerIndex === current.correct) {
      button.classList.add('answer-correct');
      button.textContent += ' — верно';
    } else if (answerIndex === index) {
      button.classList.add('answer-chosen');
      button.textContent += ' — ваш ответ';
    }
  });
  quizFeedback.textContent = (correct ? 'Верно! ' : 'Правильный ответ — «' + current.answers[current.correct] + '». ') + current.explanation;
  quizProgress.value = questionIndex + 1;
  quizNext.textContent = questionIndex === quiz.length - 1 ? 'Посмотреть результат' : 'Следующий вопрос';
  quizNext.hidden = false;
  animateEntrance(quizFeedback);
  quizNext.focus({ preventScroll: true });
}
quizNext.addEventListener('click', () => {
  if (!answered) return;
  questionIndex++;
  if (questionIndex < quiz.length) {
    renderQuestion();
  } else {
    document.querySelector('#quiz-count').textContent = 'Прогулка по фактам завершена';
    quizQuestion.textContent = 'Правильных ответов: ' + quizScore + ' из ' + quiz.length;
    quizAnswers.replaceChildren();
    quizFeedback.textContent = 'На прогулке найдите картуш с раковиной, загляните в дом Кускова и вспомните, как добывали тотемскую соль.';
    quizNext.hidden = true;
    quizRestart.hidden = false;
    animateEntrance(quizQuestion);
  }
  quizQuestion.focus({ preventScroll: true });
});
quizRestart.addEventListener('click', () => {
  questionIndex = 0;
  quizScore = 0;
  renderQuestion();
  quizQuestion.focus({ preventScroll: true });
});
renderQuestion();

const galleryPhotos = [
  {
    "file": "river",
    "title": "Сухона с колокольни Успенской церкви",
    "alt": "Вид на Сухону с колокольни Успенской церкви",
    "author": "Dunaeva A.V. / Дунаева А. В.",
    "license": "CC BY-SA 3.0",
    "source": "https://commons.wikimedia.org/wiki/File:%D0%A2%D0%BE%D1%82%D1%8C%D0%BC%D0%B0._%D0%92%D0%B8%D0%B4_%D0%BD%D0%B0_%D0%A1%D1%83%D1%85%D0%BE%D0%BD%D1%83.jpg"
  },
  {
    "file": "jerusalem",
    "title": "Входоиерусалимская церковь",
    "alt": "Входоиерусалимская церковь на фоне голубого неба",
    "author": "Alex Vologda35",
    "license": "CC BY-SA 3.0",
    "source": "https://commons.wikimedia.org/wiki/File:%D0%A5%D1%80%D0%B0%D0%BC_%D0%92%D1%85%D0%BE%D0%B4%D0%B0_%D0%93%D0%BE%D1%81%D0%BF%D0%BE%D0%B4%D0%BD%D1%8F_%D0%B2_%D0%98%D0%B5%D1%80%D1%81%D0%B0%D0%BB%D0%B8%D0%BC_%D0%B2_%D0%A2%D0%BE%D1%82%D1%8C%D0%BC%D0%B5.JPG"
  },
  {
    "file": "hero",
    "title": "Вознесенский собор Спасо-Суморина монастыря",
    "alt": "Вознесенский собор Спасо-Суморина монастыря",
    "author": "Olga1969",
    "license": "CC BY-SA 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:%D0%A2%D0%BE%D1%82%D1%8C%D0%BC%D0%B0,_%D1%81%D0%BE%D0%B1%D0%BE%D1%80_%D0%92%D0%BE%D0%B7%D0%BD%D0%B5%D1%81%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9.jpg"
  },
  {
    "file": "kuskov",
    "title": "Дом-музей Ивана Кускова",
    "alt": "Деревянный дом Ивана Кускова в Тотьме",
    "author": "Ivanpopoff",
    "license": "CC BY-SA 3.0",
    "source": "https://commons.wikimedia.org/wiki/File:Ivan_Kuskov's_house_museum.jpg"
  }
];
const viewer = document.querySelector('#photo-viewer');
const viewerImage = document.querySelector('#viewer-image');
let photoIndex = 0;
function displayPhoto(index) {
  photoIndex = (index + galleryPhotos.length) % galleryPhotos.length;
  const photo = galleryPhotos[photoIndex];
  viewerImage.src = 'assets/' + photo.file + '.webp';
  viewerImage.alt = photo.alt;
  document.querySelector('#viewer-title').textContent = photo.title;
  document.querySelector('#viewer-author').textContent = photo.author + ' · ' + photo.license;
  document.querySelector('#viewer-source').href = photo.source;
  document.querySelector('#viewer-count').textContent = (photoIndex + 1) + ' / ' + galleryPhotos.length;
  animateEntrance(viewerImage, 0, [{ opacity: .3 }, { opacity: 1 }]);
}
document.querySelectorAll('[data-photo]').forEach(button => {
  button.addEventListener('click', () => {
    displayPhoto(Number(button.dataset.photo));
    viewer.showModal();
    animateEntrance(viewer, 0, [{ opacity: 0 }, { opacity: 1 }]);
  });
});
viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.querySelector('.viewer-prev').addEventListener('click', () => displayPhoto(photoIndex - 1));
viewer.querySelector('.viewer-next').addEventListener('click', () => displayPhoto(photoIndex + 1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    displayPhoto(photoIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

const backTop = document.querySelector('.back-top');
let scrollFrame = false;
window.addEventListener('scroll', () => {
  if (scrollFrame) return;
  scrollFrame = true;
  window.requestAnimationFrame(() => {
    backTop.hidden = window.scrollY < window.innerHeight;
    scrollFrame = false;
  });
}, { passive: true });
