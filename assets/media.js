(() => {
  const en = document.documentElement.lang === 'en';
  const t = (ru, eng) => en ? eng : ru;
  const select = document.querySelector('#media-service');
  const gallery = document.querySelector('.showcase');
  const modal = document.querySelector('.case-window');
  const demo = modal.querySelector('.case-demo');
  const items = [
    {
      price: 24000, days: '5–7',
      title: t('Промо для PULSE', 'PULSE launch film'),
      note: t('Восемь секунд о музыкальном секвенсоре. Ритм, движение и обложка собраны для этой демонстрации.', 'An eight-second sequencer promo with an original beat, motion graphics and cover.'),
      scope: t('Сценарий, ролик до 15 секунд, обложка и один редактируемый макет поста.', 'A script, a promo up to 15 seconds, a cover and one editable post layout.'),
      tools: t('HyperFrames для анимации, FFmpeg для сборки ролика, Figma для макетов.', 'HyperFrames for motion, FFmpeg for video output and Figma for layouts.'),
      input: t('Описание продукта, логотип, фото или запись экрана. Съёмка оплачивается отдельно.', 'Product description, logo and photos or a screen recording. Filming is quoted separately.')
    },
    {
      price: 6000, days: '2–3',
      title: t('Из горизонтального видео в шортс', 'From widescreen to a short'),
      note: t('Сравните исходную запись PULSE и вертикальную версию. В кадре остаётся нужная часть экрана, а титры объясняют действия.', 'Compare the PULSE recording with the vertical edit. The crop follows the action and titles explain each step.'),
      scope: t('Один ролик до 60 секунд из записи до 10 минут. Отбор фрагментов, кадрирование, звук и титры.', 'One clip up to 60 seconds from up to 10 minutes of footage. Includes cuts, reframing, sound and titles.'),
      tools: t('FFmpeg для кадрирования, титров и экспорта в MP4.', 'FFmpeg for cropping, titles and MP4 export.'),
      input: t('Исходное видео, площадка и ключевая мысль. Новая озвучка в цену не входит.', 'Footage, target platform and key message. New voice-over is extra.')
    },
    {
      price: 9000, days: '3–4',
      title: t('Свет и фактура в рекламе наушников', 'Headphones in studio light'),
      note: t('В демонстрации весь кадр создан с ИИ. Для реального товара сверяем форму, цвет и надписи с вашими фото.', 'This demo is fully AI-generated. For a real product we check its shape, colour and labels against your photos.'),
      scope: t('Одна композиция, ретушь и три размера для баннера, поста и истории.', 'One composition, retouching and three sizes for a banner, post and story.'),
      tools: t('Генерация сцены с ИИ, ручная проверка деталей, кадрирование в Figma.', 'AI scene generation, manual detail checks and cropping in Figma.'),
      input: t('Чёткие фото товара, фирменные цвета и размеры площадок. Фотосъёмка отдельно.', 'Clear product photos, brand colours and dimensions. Photography is separate.')
    },
    {
      price: 12000, days: '3–5',
      title: t('Журнал KROMA и анонс выпуска', 'KROMA magazine launch'),
      note: t('Демо для вымышленного журнала о моде. Портрет создан с ИИ. Введите свою тему и сравните три макета.', 'A fictional fashion magazine with an AI-generated portrait. Try your own headline across all three layouts.'),
      scope: t('Цифровая обложка 4:5, квадратный пост и история 9:16. Передадим все три макета в Figma, чтобы вы могли оформить следующий выпуск.', 'A 4:5 digital cover, square post and 9:16 story. You get all three editable Figma layouts to reuse for the next issue.'),
      tools: t('В Figma настраиваем сетку, шрифты и стили. Подготовим файлы для публикации в JPG или PNG.', 'We set up grids, type and styles in Figma and export ready-to-publish JPG or PNG files.'),
      input: t('Название, тема выпуска и фото, которое можно публиковать. Создание изображения с ИИ, съёмку и подготовку к печати оценим отдельно.', 'A publication name, theme and an image cleared for publication. AI imagery, photography and print preparation are quoted separately.')
    },
    {
      price: 29000, days: '5–7',
      title: t('Как команда готовит публикацию', 'A team publishing workflow'),
      note: t('Пример для магазина. Сравните путь от карточки товара до согласованного поста. Решение о публикации остаётся у редактора.', 'A shop workflow from product details to an approved post. The editor always decides what goes live.'),
      scope: t('Одна рубрика, шаблон задания для ИИ, макет, пробный выпуск, обучение и инструкция.', 'One recurring series, an AI prompt, layout, trial post, training and a guide.'),
      tools: t('Таблица с данными о товарах, ИИ для черновика и Figma для оформления.', 'A product spreadsheet, AI drafting and Figma layouts.'),
      input: t('Пример публикации, правила бренда и ответственный за проверку. Подписки и интеграции отдельно.', 'A sample post, brand guidelines and a reviewer. Subscriptions and integrations are separate.')
    }
  ];
  const issueTitle = t('Сила красного', 'The power of red');
  const issue = `
    <span class="issue" data-layout="cover">
      <img src="/assets/kroma-cover.webp" width="1122" height="1402" loading="lazy"
        alt="${t('Модель в красном плаще на голубом фоне','Model in a red coat against a pale blue backdrop')}">
      <span class="issue-line"><span>${t('Мода и культура','Fashion & culture')}</span><span>№ 04 / 2026</span></span>
      <svg class="masthead" viewBox="0 0 100 21" role="img" aria-label="KROMA">
        <text x="0" y="20" font-size="29" textLength="100" lengthAdjust="spacingAndGlyphs">KROMA</text>
      </svg>
      <span class="issue-kicker">${t('Новый выпуск','New issue')}</span>
      <strong class="issue-title">${issueTitle}</strong>
      <span class="issue-foot">${t('Спецвыпуск о цвете','The colour issue')}</span>
    </span>`;
  const shots = [
    '<img src="/assets/pulse-cover.webp" alt="">',
    '<img src="/assets/pulse-promo.webp" alt="">',
    '<img src="/assets/media-headphones.png" alt="" loading="lazy">',
    '<span class="issue-mockup">'+issue+'</span>',
    '<span class="workflow-art">' + t('Карточка товара|Черновик ИИ|Проверка редактора','Product details|AI draft|Editor review').split('|').map(x => '<b>'+x+'</b>').join('') + '</span>'
  ];
  const before = t('До','Before'), after = t('После','After');
  const labels = [t('Что входит','Included'), t('Инструменты','Tools'), t('Что нужно от вас','What we need')];
  items.forEach((item,i) => {
    item.priceText = t('от ','from ') + item.price.toLocaleString('ru-RU') + ' ₽';
    item.term = item.days + t(Number(item.days.split('–')[1]) < 5 ? ' рабочих дня' : ' рабочих дней', ' business days');
    const card = document.querySelector('.cards [data-case="'+i+'"]');
    card.dataset.estimate = t('Ориентир','Estimate')+' · '+item.priceText+' · '+item.term;
    card.querySelector('.cp').textContent = item.priceText;
    card.querySelector('.ct').textContent = item.term;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'case-tile';
    tile.dataset.case = i;
    tile.setAttribute('aria-haspopup','dialog');
    tile.innerHTML = '<span class="case-art" aria-hidden="true">' + shots[i] +
      (i < 2 ? '<span class="duration"><svg width="14" height="14" viewBox="0 0 14 14"><path fill="currentColor" d="M3 1L13 7L3 13Z"/></svg>0:08</span>' : '') +
      '</span><span class="case-caption"><small>'+select.options[i].text+'</small><strong>'+item.title+'</strong></span>';
    gallery.append(tile);
  });
  const current = document.querySelector('.cta .btn').dataset.order;
  document.querySelector('#deadline').textContent = document.querySelector('.cards [data-case="'+current+'"]').dataset.estimate;

  function video(name) {
    return '<video controls playsinline preload="metadata" poster="/assets/pulse-'+name+'.webp" src="/assets/pulse-'+name+'.mp4"></video>';
  }
  function compare(render) {
    demo.innerHTML = '<div class="compare"><button type="button">'+before+'</button><button type="button">'+after+'</button></div><div class="comparison"></div>';
    const buttons = demo.querySelectorAll('button');
    function show(index) {
      buttons.forEach((b,j) => b.setAttribute('aria-pressed',String(j===index)));
      demo.querySelector('.comparison').innerHTML = render(index);
    }
    buttons.forEach((b,j) => b.onclick = () => show(j));
    show(1);
  }
  function workflow(index) {
    const steps = index ? t(
      ['Менеджер вносит характеристики в таблицу.', 'ИИ готовит черновик по шаблону рубрики.', 'Редактор проверяет факты и утверждает пост в готовом макете.'],
      ['The manager enters product details in a sheet.', 'AI drafts a post from the series template.', 'The editor checks facts and approves the post in a reusable layout.']
    ) : t(
      ['Менеджер присылает фото и цену в разных чатах.', 'Автор собирает данные и пишет пост с нуля.', 'Дизайнер собирает макет. Редактор ищет последнюю версию в переписке.'],
      ['Photos and prices arrive in different chats.', 'The writer gathers details and starts from scratch.', 'A designer builds a layout. The editor searches chat for the latest version.']
    );
    const sample = index ? t(
      'Термокружка «Север» в графитовом цвете. Объём 450 мл, цена 1 890 ₽. Забрать заказ можно в магазине.',
      'North travel mug in graphite. Capacity 450 ml, price 1,890 ₽. Available for in-store pickup.'
    ) : t(
      'Север, графит, 450 мл. Кружка термо. Цену обновили до 1890. Только самовывоз.',
      'North, graphite, 450 ml. Travel mug. New price 1890. Pickup only.'
    );
    const heading = index ? t('Черновик на проверку','Draft for review') : t('Сообщение менеджера','Message from the manager');
    return '<div class="sample-copy"><b>'+heading+'</b>'+sample+'</div><ol>'+steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>';
  }
  function showMagazine() {
    const layouts = {photo:t('Фото','Photo'),cover:t('Обложка','Cover'),post:t('Пост','Post'),story:t('История','Story')};
    demo.innerHTML = `
      <div class="compare formats" role="group" aria-label="${t('Формат','Format')}">
        ${Object.entries(layouts).map(([key,name])=>`<button type="button" data-layout="${key}">${name}</button>`).join('')}
      </div>
      <div class="issue-stage">${issue}</div>
      <label>${t('Заголовок выпуска','Issue headline')}<input maxlength="28" autocomplete="off" placeholder="${issueTitle}"></label>`;
    const art = demo.querySelector('.issue');
    const title = art.querySelector('.issue-title');
    const field = demo.querySelector('input');
    const buttons = demo.querySelectorAll('.formats button');
    function updateHeadline() {
      title.textContent = field.value.trim() || issueTitle;
      title.style.fontSize = '';
      if (art.dataset.layout === 'photo') return;
      // Fit the actual lines inside the headline area without covering the face or footer.
      const limit = {cover:.26, post:.44, story:.21}[art.dataset.layout] * art.clientHeight;
      const size = parseFloat(getComputedStyle(title).fontSize) / art.clientWidth * 100;
      for (let n = 1; n <= 7 && title.offsetHeight > limit; n++) {
        title.style.fontSize = size * (1 - n * .1) + 'cqw';
      }
    }
    function changeLayout(layout) {
      art.dataset.layout = layout;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout === layout)));
      field.disabled = layout === 'photo';
      updateHeadline();
    }
    field.value = issueTitle;
    field.oninput = updateHeadline;
    buttons.forEach(b=>b.onclick = () => changeLayout(b.dataset.layout));
    changeLayout('cover');
  }
  const reels = document.querySelectorAll('.reel video');
  function pauseReels(except) {
    reels.forEach(video => {
      if (video !== except && !video.paused) video.pause();
    });
  }
  reels.forEach(video => {
    const play = document.createElement('button');
    play.className = 'reel-start';
    play.type = 'button';
    const title = document.getElementById(video.getAttribute('aria-labelledby')).textContent;
    play.setAttribute('aria-label', t('Смотреть ролик «'+title+'», 12 секунд', 'Play '+title+', 12 seconds'));
    play.innerHTML = '<span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1L15 8L3 15Z" fill="currentColor"/></svg>0:12</span>';
    video.after(play);
    video.controls = false;
    function showControls() {
      video.controls = true;
      if (document.activeElement === play) video.focus({preventScroll:true});
      play.hidden = true;
    }
    play.addEventListener('click', () => {
      video.play().catch(showControls);
    });
    video.addEventListener('play', () => {
      pauseReels(video);
      showControls();
    });
    video.addEventListener('ended', () => {
      const focused = document.activeElement === video;
      video.load();
      video.controls = false;
      play.hidden = false;
      if (focused) play.focus({preventScroll:true});
    });
  });

  function openCase(i) {
    const item = items[i];
    modal.querySelector('h2').textContent = select.options[i].text;
    modal.querySelector('.case-price').textContent = item.priceText;
    modal.querySelector('.case-term').textContent = t('Ориентир','Estimate')+' · '+item.term;
    modal.querySelector('dl').innerHTML = [item.scope,item.tools,item.input].map((text,j)=>'<dt>'+labels[j]+'</dt><dd>'+text+'</dd>').join('');
    modal.querySelector('.btn').dataset.order = i;
    pauseReels();
    modal.showModal();
    if (i === 0) demo.innerHTML = video('promo');
    if (i === 1) compare(index=>video(index ? 'short':'take'));
    if (i === 2) demo.innerHTML = '<img src="/assets/media-headphones.png" alt="'+item.title+'">';
    if (i === 3) showMagazine();
    if (i === 4) compare(workflow);
    demo.insertAdjacentHTML('beforeend','<p>'+item.note+'</p>');
    modal.scrollTop = 0;
  }
  modal.querySelector('.case-close').onclick = () => modal.close();
  modal.addEventListener('click', e => {
    if (e.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom) modal.close();
  });
  modal.addEventListener('close', () => { if (!modal.open) demo.replaceChildren(); });
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-case],[data-order]');
    if (!target) return;
    if (target.hasAttribute('data-case')) {
      event.preventDefault();
      openCase(Number(target.dataset.case));
    } else {
      if (modal.open) modal.close();
      select.selectedIndex = Number(target.dataset.order);
      requestAnimationFrame(()=>select.focus({preventScroll:true}));
    }
  });
})();
