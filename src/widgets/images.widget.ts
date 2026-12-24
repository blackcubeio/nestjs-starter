/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractGroupWidget } from './abstract-group.widget';

/**
 * Image group: the consecutive Image blocs in a grid.
 */
export class Images extends AbstractGroupWidget {
    async render(): Promise<string> {
        const images: Array<Record<string, string>> = [];

        for (const bloc of this.blocs) {
            images.push({
                image: await bloc.image('image', 1024),
                alt: bloc.text('alt'),
                placeholder: bloc.flag('alt') === true ? bloc.text('alt') : 'image',
                caption: bloc.html('description'),
            });
        }

        return this.renderView('images', { images });
    }
}
