/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

/**
 * Hero of a page: the properties of the element itself.
 */
export class Hero extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('hero', {
            image: await this.bloc.image('image', 1800),
            alt: this.bloc.text('alt'),
            overline: this.bloc.html('overline'),
            title: this.bloc.html('title'),
            description: this.bloc.rich('description'),
            primary: await this.bloc.link(),
            secondary: await this.bloc.link('secondary'),
        });
    }
}
