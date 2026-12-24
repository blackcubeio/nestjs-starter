/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

/**
 * Section bloc: a heading that opens a part of the page.
 */
export class Section extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('section', {
            level: this.bloc.headingLevel(),
            title: this.bloc.html('title'),
        });
    }
}
