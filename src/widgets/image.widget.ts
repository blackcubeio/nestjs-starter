/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

/**
 * Image bloc: an image that opens in full size, with an optional caption.
 */
export class Image extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('image', {
            image: await this.bloc.image('image', 1600),
            alt: this.bloc.text('alt'),
            placeholder: this.bloc.flag('alt') === true ? this.bloc.text('alt') : 'image',
            caption: this.bloc.html('description'),
        });
    }
}
