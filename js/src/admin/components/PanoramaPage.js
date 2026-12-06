import app from 'flarum/admin/app';
import ExtensionPage from 'flarum/admin/components/ExtensionPage';
import Button from 'flarum/common/components/Button';
import Switch from 'flarum/common/components/Switch';

const PREFIX = 'kojonos-kj-panorama.';
const LEGACY = 'kojonos-kj-panorama.';

const fields = {
  enabled: [PREFIX + 'enabled', '1'],
  light: [LEGACY + 'image-url', ''],
  dark: [LEGACY + 'dark-image-url', ''],
  height: [PREFIX + 'height', '260'],
  title: [PREFIX + 'title', ''],
  subtitle: [PREFIX + 'subtitle', ''],
  titleSize: [PREFIX + 'title-size', '35'],
  subtitleSize: [PREFIX + 'subtitle-size', '24'],
  titleColor: [PREFIX + 'title-color', '#ffffff'],
  subtitleColor: [PREFIX + 'subtitle-color', '#ffffff'],
  collapsible: [PREFIX + 'collapsible', '1'],
  description: [PREFIX + 'description', ''],
  descriptionSize: [PREFIX + 'description-size', '14'],
  descriptionColor: [PREFIX + 'description-color', '#ffffff'],
  descriptionBackground: [PREFIX + 'description-background', 'black'],
  descriptionOpacity: [PREFIX + 'description-opacity', '45'],
  descriptionWidth: [PREFIX + 'description-width', '60'],
};

export default class PanoramaPage extends ExtensionPage {
  oninit(vnode) {
    super.oninit(vnode);

    this.values = {};
    this.saving = false;
    this.previewDark = false;
    this.previewWidth = 0;
    this.viewportWidth = document.documentElement.clientWidth;

    Object.entries(fields).forEach(([name, [key, fallback]]) => {
      this.values[name] = String(
        app.data.settings[key] ?? fallback
      );
    });

    this.original = JSON.stringify(this.values);
  }

  onremove(vnode) {
    this.previewObserver?.disconnect();
    super.onremove(vnode);
  }

  measurePreview(element) {
    this.previewObserver?.disconnect();

    const update = () => {
      const width = element.clientWidth;
      const viewport = document.documentElement.clientWidth;

      if (width !== this.previewWidth ||
          viewport !== this.viewportWidth) {
        this.previewWidth = width;
        this.viewportWidth = viewport;
        m.redraw();
      }
    };

    this.previewObserver = new ResizeObserver(update);
    this.previewObserver.observe(element);
    this.previewObserver.observe(document.documentElement);

    update();
  }

  t(key) {
    return app.translator.trans(
      'kojonos-kj-panorama.admin.' + key
    );
  }

  validUrl(value) {
    if (!value.trim()) return true;

    try {
      const url = new URL(value.trim(), document.baseURI);
      return ['http:', 'https:'].includes(url.protocol);
    } catch {
      return false;
    }
  }

  save() {
    if (this.saving) return;

    if (!this.validUrl(this.values.light) ||
        !this.validUrl(this.values.dark)) {
      app.alerts.show(
        { type: 'error' },
        this.t('invalid_url')
      );
      return;
    }

    const body = {};

    Object.entries(fields).forEach(([name, [key]]) => {
      body[key] = this.values[name];
    });

    const snapshot = JSON.stringify(this.values);

    this.saving = true;

    app.request({
      method: 'POST',
      url: app.forum.attribute('apiUrl') + '/settings',
      body,
    })
      .then(() => {
        Object.assign(app.data.settings, body);
        this.original = snapshot;

        app.alerts.show(
          { type: 'success' },
          this.t('saved')
        );
      })
      .catch(() => {
        app.alerts.show(
          { type: 'error' },
          this.t('save_error')
        );
      })
      .finally(() => {
        this.saving = false;
        m.redraw();
      });
  }

  toggle(name) {
    return (
      <div className="Form-group">
        <Switch
          state={this.values[name] === '1'}
          onchange={value => {
            this.values[name] = value ? '1' : '0';
          }}
        >
          {this.t(name)}
        </Switch>
      </div>
    );
  }

  input(name, placeholder = '') {
    return (
      <div className="Form-group">
        <label>{this.t(name)}</label>
        <input
          className="FormControl"
          type="text"
          placeholder={placeholder}
          value={this.values[name]}
          oninput={e => {
            this.values[name] = e.target.value;
          }}
        />
      </div>
    );
  }

  textarea(name) {
    return (
      <div className="Form-group">
        <label>{this.t(name)}</label>
        <textarea
          className="FormControl"
          rows="3"
          value={this.values[name]}
          oninput={e => {
            this.values[name] = e.target.value;
          }}
        />
      </div>
    );
  }

  backgroundSelect() {
    return (
      <div className="Form-group">
        <label>{this.t('descriptionBackground')}</label>
        <select
          className="FormControl"
          value={this.values.descriptionBackground}
          onchange={e => {
            this.values.descriptionBackground = e.target.value;
          }}
        >
          <option value="black">{this.t('black')}</option>
          <option value="white">{this.t('white')}</option>
        </select>
      </div>
    );
  }

  slider(name, min, max, unit = 'px') {
    return (
      <div className="Form-group">
        <label>{this.t(name)}</label>

        <div className="PanoramaAdmin-slider">
          <input
            type="range"
            min={min}
            max={max}
            value={this.values[name]}
            oninput={e => {
              this.values[name] = e.target.value;
            }}
          />
          <span>{this.values[name]} {unit}</span>
        </div>
      </div>
    );
  }

  color(name) {
    return (
      <div className="Form-group">
        <label>{this.t(name)}</label>

        <div className="PanoramaAdmin-color">
          <input
            type="color"
            value={this.values[name]}
            oninput={e => {
              this.values[name] = e.target.value;
            }}
          />
          <span>{this.values[name]}</span>
        </div>
      </div>
    );
  }

  preview() {
    const v = this.values;

    const scale = this.previewWidth
      ? this.previewWidth / this.viewportWidth
      : 1;

    const raw = this.previewDark
      ? v.dark.trim() || v.light.trim()
      : v.light.trim() || v.dark.trim();

    const image = raw && this.validUrl(raw)
      ? new URL(raw, document.baseURI).href
      : '';

    return (
      <div className="PanoramaAdmin-previewSection"
        oncreate={vnode => this.measurePreview(vnode.dom)}
      >
        <h3>{this.t('preview')}</h3>

        <div className="PanoramaAdmin-previewButtons">
          <Button
            className={
              'Button' +
              (!this.previewDark ? ' Button--primary' : '')
            }
            onclick={() => {
              this.previewDark = false;
            }}
          >
            {this.t('light_mode')}
          </Button>

          <Button
            className={
              'Button' +
              (this.previewDark ? ' Button--primary' : '')
            }
            onclick={() => {
              this.previewDark = true;
            }}
          >
            {this.t('dark_mode')}
          </Button>
        </div>

        <div
          className="PanoramaAdmin-preview"
          style={{
            height: (Number(v.height) * scale) + 'px',
            padding: (20 * scale) + 'px',
            gap: (8 * scale) + 'px',
            backgroundColor: this.previewDark
              ? '#20232b'
              : '#b5bcc9',
            backgroundImage: image
              ? `url(${JSON.stringify(image)})`
              : 'none',
          }}
        >
          <div
            className="PanoramaAdmin-previewTitle"
            style={{
              color: v.titleColor,
              fontSize: (Number(v.titleSize) * scale) + 'px',
            }}
          >
            {v.title}
          </div>

          <div
            className="PanoramaAdmin-previewSubtitle"
            style={{
              color: v.subtitleColor,
              fontSize: (Number(v.subtitleSize) * scale) + 'px',
            }}
          >
            {v.subtitle}
          </div>

          {v.description.trim() && (
            <div
              className="PanoramaAdmin-previewDescription"
              style={{
                color: v.descriptionColor,
                fontSize: (Number(v.descriptionSize) * scale) + 'px',
                width: v.descriptionWidth + '%',
                padding: (10 * scale) + 'px ' + (15 * scale) + 'px',
                borderRadius: (8 * scale) + 'px',
                backgroundColor:
                  `rgba(${v.descriptionBackground === 'white'
                    ? '255, 255, 255'
                    : '0, 0, 0'}, ${Number(v.descriptionOpacity) / 100})`,
              }}
            >
              {v.description}
            </div>
          )}
        </div>

        {v.enabled !== '1' && (
          <p className="helpText">
            {this.t('disabled_notice')}
          </p>
        )}
      </div>
    );
  }

  content() {
    return (
      <div className="ExtensionPage-settings PanoramaAdmin">
        <div className="container">
          <div className="PanoramaAdmin-layout">

            <div className="PanoramaAdmin-previewColumn">
              {this.preview()}
            </div>

            <div className="Form">

              {this.slider('height', 100, 600)}

              {this.input('title')}

              <div className="PanoramaAdmin-columns">
                {this.slider('titleSize', 12, 80)}
                {this.color('titleColor')}
              </div>

              {this.input('subtitle')}

              <div className="PanoramaAdmin-columns">
                {this.slider('subtitleSize', 10, 60)}
                {this.color('subtitleColor')}
              </div>

              <hr />

              <h3>{this.t('descriptionHeading')}</h3>

              {this.textarea('description')}

              <div className="PanoramaAdmin-columns">
                {this.slider('descriptionSize', 10, 40)}
                {this.color('descriptionColor')}
              </div>

              <div className="PanoramaAdmin-columns">
                {this.backgroundSelect()}
                {this.slider('descriptionOpacity', 0, 100, '%')}
                {this.slider('descriptionWidth', 20, 100, '%')}
              </div>

              <hr />

              <h3>{this.t('images')}</h3>

              {this.input('light', 'https://example.com/header.jpg')}
              {this.input('dark', 'https://example.com/header-dark.jpg')}

              <p className="helpText">
                {this.t('image_help')}
              </p>

              <hr />

              <h3>{this.t('general')}</h3>

              {this.toggle('enabled')}
              {this.toggle('collapsible')}

              <div className="Form-group PanoramaAdmin-save">
                <Button
                  className="Button Button--primary"
                  loading={this.saving}
                  disabled={
                    this.original === JSON.stringify(this.values)
                  }
                  onclick={() => this.save()}
                >
                  {this.t('save')}
                </Button>
              </div>

            </div>
          </div>
        </div>
      </div>
    );
  }
}
