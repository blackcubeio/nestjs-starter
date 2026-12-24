/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractGroupWidget } from './abstract-group.widget';

/**
 * Stat group: the consecutive Stat blocs in a grid.
 */
export class Stats extends AbstractGroupWidget {
    async render(): Promise<string> {
        return this.renderView('stats', {
            stats: this.blocs.map((bloc) => ({
                title: bloc.html('title'),
                description: bloc.html('description'),
            })),
        });
    }
}
