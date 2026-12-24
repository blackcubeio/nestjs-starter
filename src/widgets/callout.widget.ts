/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

const FRAMES: Record<string, string> = {
    info: 'border-l-4 border-info-500 bg-info-50 dark:bg-info-900/30 p-6 flex flex-col gap-2',
    success: 'border-l-4 border-success-500 bg-success-50 dark:bg-success-900/30 p-6 flex flex-col gap-2',
    warning: 'border-l-4 border-warning-500 bg-warning-50 dark:bg-warning-900/30 p-6 flex flex-col gap-2',
    danger: 'border-l-4 border-danger-500 bg-danger-50 dark:bg-danger-900/30 p-6 flex flex-col gap-2',
};

/**
 * Callout bloc: a framed note, coloured by its level.
 */
export class Callout extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('callout', {
            frameClass: FRAMES[this.bloc.choice('level', Object.keys(FRAMES), 'info')],
            title: this.bloc.html('title'),
            description: this.bloc.rich('description'),
        });
    }
}
