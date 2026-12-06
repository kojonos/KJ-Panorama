import app from 'flarum/forum/app';

const COLLAPSE_KEY = 'kojonos-kj-panorama.collapsed';

function setting(name, fallback) {
  return app.forum.attribute('panorama' + name) ?? fallback;
}

function safeImageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';

  try {
    const url = new URL(value.trim(), document.baseURI);

    return ['http:', 'https:'].includes(url.protocol)
      ? url.href
      : '';
  } catch {
    return '';
  }
}

function numberValue(value, fallback, min, max) {
  const number = Number(value);

  return Number.isFinite(number)
    ? Math.max(min, Math.min(max, number))
    : fallback;
}

function colorValue(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(value)
    ? value
    : fallback;
}

function renderPanorama() {
  const main = document.querySelector('#app > .App-content');

  if (!main) return;

  let shell = main.querySelector(':scope > .Panorama');

  const light = safeImageUrl(
    app.forum.attribute('headerImageUrl')
  );

  const dark = safeImageUrl(
    app.forum.attribute('headerImageDarkUrl')
  );

  const isDark =
    document.documentElement.getAttribute('data-theme') === 'dark';

  const imageUrl = isDark
    ? dark || light
    : light || dark;

  if (!setting('Enabled', true) || !imageUrl) {
    shell?.remove();
    return;
  }

  if (!shell) {
    shell = document.createElement('section');
    shell.className = 'Panorama';

    shell.innerHTML = `
      <div class="Panorama-image">
        <div class="Panorama-content">
          <div class="Panorama-title"></div>
          <div class="Panorama-subtitle"></div>
          <div class="Panorama-description" hidden></div>
        </div>
      </div>
      <button type="button" class="Panorama-toggle">
        <svg viewBox="0 0 10 10" aria-hidden="true">
          <path
            d="M1 3 l4 4 4-4"
            fill="none"
            stroke="white"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    `;

    main.prepend(shell);

    const toggle = shell.querySelector('.Panorama-toggle');

    toggle.addEventListener('click', () => {
      const collapsed =
        shell.classList.toggle('is-collapsed');

      toggle.setAttribute('aria-expanded', String(!collapsed));

      try {
        localStorage.setItem(
          COLLAPSE_KEY,
          collapsed ? '1' : '0'
        );
      } catch {}
    });
  }

  const image = shell.querySelector('.Panorama-image');
  const title = shell.querySelector('.Panorama-title');
  const subtitle = shell.querySelector('.Panorama-subtitle');
  const description = shell.querySelector('.Panorama-description');
  const toggle = shell.querySelector('.Panorama-toggle');

  image.style.backgroundImage =
    `url(${JSON.stringify(imageUrl)})`;

  title.textContent = setting('Title', '');
  subtitle.textContent = setting('Subtitle', '');

  title.hidden = !title.textContent;
  subtitle.hidden = !subtitle.textContent;

  shell.style.setProperty(
    '--panorama-height',
    numberValue(setting('Height', 260), 260, 100, 600) + 'px'
  );

  shell.style.setProperty(
    '--panorama-title-size',
    numberValue(setting('TitleSize', 35), 35, 12, 80) + 'px'
  );

  shell.style.setProperty(
    '--panorama-subtitle-size',
    numberValue(setting('SubtitleSize', 24), 24, 10, 60) + 'px'
  );

  shell.style.setProperty(
    '--panorama-title-color',
    colorValue(setting('TitleColor', '#ffffff'), '#ffffff')
  );

  shell.style.setProperty(
    '--panorama-subtitle-color',
    colorValue(setting('SubtitleColor', '#ffffff'), '#ffffff')
  );

  description.textContent = setting('Description', '');
  description.hidden = !description.textContent.trim();

  const descriptionBackground =
    setting('DescriptionBackground', 'black') === 'white'
      ? '255, 255, 255'
      : '0, 0, 0';

  const descriptionOpacity =
    numberValue(setting('DescriptionOpacity', 45), 45, 0, 100) / 100;

  description.style.backgroundColor =
    `rgba(${descriptionBackground}, ${descriptionOpacity})`;



  description.style.color =
    colorValue(setting('DescriptionColor', '#ffffff'), '#ffffff');

  description.style.fontSize =
    numberValue(setting('DescriptionSize', 14), 14, 10, 40) + 'px';

  description.style.width =
    numberValue(setting('DescriptionWidth', 60), 60, 20, 100) + '%';

  const collapsible = setting('Collapsible', true);

  toggle.hidden = !collapsible;

  toggle.setAttribute(
    'aria-label',
    app.translator.trans('kojonos-kj-panorama.forum.toggle')
  );

  let collapsed = false;

  if (collapsible) {
    try {
      collapsed = localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {}
  }

  shell.classList.toggle('is-collapsed', collapsed);
  toggle.setAttribute('aria-expanded', String(!collapsed));
}

app.initializers.add('kojonos-kj-panorama', () => {
  app.beforeMount(() => {
    renderPanorama();

    const observer = new MutationObserver(renderPanorama);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  });
});
