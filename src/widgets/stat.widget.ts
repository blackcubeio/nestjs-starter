/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

/**
 * Stat bloc: a figure and what it measures.
 */
export class Stat extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('stat', {
            title: this.bloc.html('title'),
            description: this.bloc.html('description'),
        });
    }
}
