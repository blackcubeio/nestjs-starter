/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

/**
 * Code bloc: a source listing with its file name and its language, highlighted by the front.
 */
export class Code extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('code', {
            language: this.bloc.text('language', 'plaintext'),
            filename: this.bloc.text('filename'),
            code: this.bloc.text('code'),
        });
    }
}
