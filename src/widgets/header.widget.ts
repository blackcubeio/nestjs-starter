/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import { AbstractNavigation } from './abstract-navigation.widget';

/**
 * A translation of the current page, for the language switch.
 */
interface ITranslationLink {
    label: string;
    url: string;
}

/**
 * Header of the site: the language switch, the home link, the Header menu and the mobile drawer.
 */
export class Header extends AbstractNavigation {
    protected element: Entities.Content | Entities.Tag | null = null;

    protected sidebar = '';

    async render(): Promise<string> {
        const locale = this.context.locale;
        return this.renderView('header', {
            homeUrl: await this.homeUrl(locale),
            navItems: await this.buildNavItems(locale),
            translations: await this.buildTranslations(),
            sidebar: this.sidebar,
        });
    }

    setElement(element: Entities.Content | Entities.Tag): this {
        this.element = element;
        return this;
    }

    /**
     * @param sidebarHtml the sidebar of the page, written again in the mobile drawer
     */
    setSidebar(sidebarHtml: string): this {
        this.sidebar = sidebarHtml;
        return this;
    }

    protected async buildTranslations(): Promise<ITranslationLink[]> {
        const translations: ITranslationLink[] = [];
        if (this.element !== null) {
            const translationsQuery = this.element.getTranslationsQuery().with('slug');
            for await (const record of translationsQuery.each()) {
                const translation = record as Entities.Content | Entities.Tag;
                const translationSlug = await translation.relation('slug') as Entities.Slug | null;
                if (translationSlug !== null) {
                    translations.push({
                        label: (translation.getLanguageId() ?? '').toUpperCase(),
                        url: (await translationSlug.getLink()).getHref(),
                    });
                }
            }
        }
        return translations;
    }

    protected menuName(): string {
        return 'Header';
    }
}
