/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractNavigation } from './abstract-navigation.widget';

/**
 * Footer of the site: the home link and the Footer menu of the current language.
 */
export class Footer extends AbstractNavigation {
    async render(): Promise<string> {
        const locale = this.context.locale;

        return this.renderView('footer', {
            homeUrl: await this.homeUrl(locale),
            navItems: await this.buildNavItems(locale),
        });
    }

    protected menuName(): string {
        return 'Footer';
    }
}
