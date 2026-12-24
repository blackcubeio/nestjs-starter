/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { Element, Entities, type HazeltreeQuery } from '@blackcube/dcore';
import { isPhpTruthy } from '@blackcube/php-compat';
import { AbstractBaseWidget } from './abstract-base.widget';
import type { INavItem } from './interfaces/widget.interfaces';

/**
 * Base of the navigation widgets: the home link of the current language and the items of the menu named by the
 * child.
 */
export abstract class AbstractNavigation extends AbstractBaseWidget {
    /**
     * The entries of the menu that have a route.
     */
    protected async buildNavItems(locale: string): Promise<INavItem[]> {
        const navItems: INavItem[] = [];
        const menuRoot = await (Entities.Menu.query() as unknown as HazeltreeQuery<Entities.Menu>)
            .roots()
            .andWhere({
                name: this.menuName(),
                languageId: locale,
            })
            .one() as Entities.Menu | null;
        if (menuRoot !== null) {
            const menuItemsQuery = menuRoot.relativeQuery().children();
            const routes: string[] = [];
            for await (const record of menuItemsQuery.each()) {
                const menuItem = record as Entities.Menu;
                const route = menuItem.getRoute();
                if (isPhpTruthy(route) === true) {
                    navItems.push({
                        name: menuItem.getName(),
                        url: null,
                        route: route as string,
                    });
                    routes.push(route as string);
                }
            }
            const urls = await Element.getUrlsFromRoutes(routes);
            for (const navItem of navItems) {
                navItem.url = urls.get(navItem.route) ?? null;
            }
        }
        return navItems;
    }

    protected async homeUrl(locale: string): Promise<string> {
        let homeUrl = '/';
        const treeRoot = await Entities.Content.query()
            .andWhere({
                id: 1,
            })
            .one() as Entities.Content | null;
        if (treeRoot !== null) {
            const langRoot = await treeRoot.relativeQuery()
                .with('slug')
                .children()
                .andWhere({
                    languageId: locale,
                })
                .one() as Entities.Content | null;
            const slug = langRoot === null ? null : await langRoot.relation('slug') as Entities.Slug | null;
            if (slug !== null) {
                homeUrl = (await slug.getLink()).getHref();
            }
        }
        return homeUrl;
    }

    protected abstract menuName(): string;
}
