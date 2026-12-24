/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

/**
 * FAQ bloc: a question that unfolds its answer.
 */
export class Faq extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('faq', {
            title: this.bloc.text('title'),
            description: this.bloc.rich('description'),
        });
    }
}
