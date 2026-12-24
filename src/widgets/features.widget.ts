/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractGroupWidget } from './abstract-group.widget';

/**
 * Feature group: the consecutive Feature blocs, two cards per row up to two blocs, three beyond.
 */
export class Features extends AbstractGroupWidget {
    async render(): Promise<string> {
        const linkLabel = await this.translate('Learn more');
        const features: Array<Record<string, unknown>> = [];
        for (const [index, bloc] of this.blocs.entries()) {
            features.push({
                icon: await bloc.svg('icon', 'w-5 h-5'),
                // A card without an icon bears its rank
                rank: String(index + 1).padStart(2, '0'),
                title: bloc.html('title'),
                description: bloc.html('description'),
                link: await bloc.link('', linkLabel),
            });
        }
        return this.renderView('features', {
            cardClass: this.blocs.length <= 2 ? 'w-full md:w-1/2 px-3 py-3' : 'w-full md:w-1/2 lg:w-1/3 px-3 py-3',
            features,
        });
    }
}
