/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

/**
 * Feature bloc: a card with an icon, a title, a text and an optional link.
 */
export class Feature extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('feature', {
            icon: await this.bloc.svg('icon', 'w-5 h-5'),
            title: this.bloc.html('title'),
            description: this.bloc.html('description'),
            link: await this.bloc.link('', await this.translate('Learn more')),
        });
    }
}
