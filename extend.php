<?php

use Flarum\Extend;

return [
    (new Extend\Frontend('forum'))
        ->js(__DIR__ . '/js/dist/forum.js')
        ->css(__DIR__ . '/resources/less/forum.less'),

    (new Extend\Frontend('admin'))
        ->js(__DIR__ . '/js/dist/admin.js')
        ->css(__DIR__ . '/resources/less/admin.less'),

    new Extend\Locales(__DIR__ . '/resources/locale'),

    (new Extend\Settings())

        // Default settings
        ->default('kojonos-kj-panorama.image-url', '')
        ->default('kojonos-kj-panorama.dark-image-url', '')
        ->default('kojonos-kj-panorama.enabled', '1')
        ->default('kojonos-kj-panorama.height', '260')
        ->default('kojonos-kj-panorama.title', '')
        ->default('kojonos-kj-panorama.subtitle', '')
        ->default('kojonos-kj-panorama.title-size', '35')
        ->default('kojonos-kj-panorama.subtitle-size', '24')
        ->default('kojonos-kj-panorama.title-color', '#ffffff')
        ->default('kojonos-kj-panorama.subtitle-color', '#ffffff')
        ->default('kojonos-kj-panorama.collapsible', '1')

        ->default('kojonos-kj-panorama.description', '')
        ->default('kojonos-kj-panorama.description-size', '14')
        ->default('kojonos-kj-panorama.description-color', '#ffffff')
        ->default('kojonos-kj-panorama.description-background', 'black')
        ->default('kojonos-kj-panorama.description-opacity', '45')
        ->default('kojonos-kj-panorama.description-width', '60')

        // Forum attributes
        ->serializeToForum(
            'headerImageUrl',
            'kojonos-kj-panorama.image-url'
        )
        ->serializeToForum(
            'headerImageDarkUrl',
            'kojonos-kj-panorama.dark-image-url'
        )
        ->serializeToForum(
            'panoramaEnabled',
            'kojonos-kj-panorama.enabled',
            'boolval'
        )
        ->serializeToForum(
            'panoramaHeight',
            'kojonos-kj-panorama.height',
            'intval'
        )
        ->serializeToForum(
            'panoramaTitle',
            'kojonos-kj-panorama.title'
        )
        ->serializeToForum(
            'panoramaSubtitle',
            'kojonos-kj-panorama.subtitle'
        )
        ->serializeToForum(
            'panoramaTitleSize',
            'kojonos-kj-panorama.title-size',
            'intval'
        )
        ->serializeToForum(
            'panoramaSubtitleSize',
            'kojonos-kj-panorama.subtitle-size',
            'intval'
        )
        ->serializeToForum(
            'panoramaTitleColor',
            'kojonos-kj-panorama.title-color'
        )
        ->serializeToForum(
            'panoramaSubtitleColor',
            'kojonos-kj-panorama.subtitle-color'
        )
        ->serializeToForum(
            'panoramaDescription',
            'kojonos-kj-panorama.description'
        )
        ->serializeToForum(
            'panoramaDescriptionSize',
            'kojonos-kj-panorama.description-size',
            'intval'
        )
        ->serializeToForum(
            'panoramaDescriptionColor',
            'kojonos-kj-panorama.description-color'
        )
        ->serializeToForum(
            'panoramaDescriptionBackground',
            'kojonos-kj-panorama.description-background'
        )
        ->serializeToForum(
            'panoramaDescriptionOpacity',
            'kojonos-kj-panorama.description-opacity',
            'intval'
        )
        ->serializeToForum(
            'panoramaDescriptionWidth',
            'kojonos-kj-panorama.description-width',
            'intval'
        )
        ->serializeToForum(
            'panoramaCollapsible',
            'kojonos-kj-panorama.collapsible',
            'boolval'
        ),
];
