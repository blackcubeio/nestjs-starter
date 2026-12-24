/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

/**
 * Content bloc: rich text, with an optional image on its left or on its right.
 */
export class Content extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('content', {
            position: this.bloc.choice('position', ['left', 'right'], 'right'),
            image: await this.bloc.image('image', 1024),
            alt: this.bloc.text('alt'),
            description: this.bloc.rich('description'),
        });
    }
}
