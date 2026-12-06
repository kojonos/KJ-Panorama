import app from 'flarum/admin/app';
import PanoramaPage from './components/PanoramaPage';

app.initializers.add('kojonos-kj-panorama', () => {
  app.registry
    .for('kojonos-kj-panorama')
    .registerPage(PanoramaPage);
});
