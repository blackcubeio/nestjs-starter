/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

/**
 * Call to action bloc: a title, a text and a button on an inverted band.
 */
export class Cta extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('cta', {
            level: this.bloc.headingLevel(),
            title: this.bloc.html('title'),
            description: this.bloc.rich('description'),
            button: await this.bloc.link(),
        });
    }
}
