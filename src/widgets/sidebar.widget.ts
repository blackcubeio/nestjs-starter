/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import { isPhpTruthy } from '@blackcube/php-compat';
import { SortDirection } from '@blackcube/query';
import { Html } from '../views/html';
import { AbstractBaseWidget } from './abstract-base.widget';

/**
 * A link of the sidebar: the name is encoded here, as the view of the Yii starter encodes it before its tag does.
 */
interface ISidebarLink {
    name: string;
    url: string | null;
}

/**
 * A section of the sidebar and its pages.
 */
interface ISidebarGroup extends ISidebarLink {
    items: ISidebarLink[];
}

/**
 * Sidebar of a page: the sections of the current language root and their pages.
 */
export class Sidebar extends AbstractBaseWidget {
    protected element: Entities.Content | Entities.Tag | null = null;

    protected title: string | null = null;

    async render(): Promise<string> {
        let sidebarHtml = '';

        if (this.element !== null) {
            const treeRoot = await this.element.relativeQuery()
                .parent()
                .includeAncestors()
                .orderBy({
                    level: SortDirection.ASC,
                })
                .limit(1)
                .one() as Entities.Content | Entities.Tag | null ?? this.element;
            const langRoot = await treeRoot.relativeQuery()
                .children()
                .andWhere({
                    languageId: this.context.locale,
                })
                .one() as Entities.Content | Entities.Tag | null;

            if (langRoot !== null) {
                const langRootLevel = langRoot.getLevel() ?? 0;
                const treeNodesQuery = langRoot.relativeQuery()
                    .children()
                    .includeDescendants()
                    .with('slug')
                    .andWhere([
                        '<=',
                        'level',
                        langRootLevel + 2,
                    ]);
                const groups: ISidebarGroup[] = [];
                let currentGroup: ISidebarGroup | null = null;

                for await (const record of treeNodesQuery.each()) {
                    const treeNode = record as Entities.Content | Entities.Tag;
                    const treeNodeLevel = treeNode.getLevel();

                    if (treeNodeLevel === langRootLevel + 1) {
                        if (currentGroup !== null) {
                            groups.push(currentGroup);
                        }

                        const sectionLink = await this.buildLink(treeNode);

                        currentGroup = {
                            ...sectionLink,
                            items: [],
                        };
                    } else if (treeNodeLevel === langRootLevel + 2 && currentGroup !== null) {
                        const pageLink = await this.buildLink(treeNode);

                        if (pageLink.url !== null) {
                            currentGroup.items.push(pageLink);
                        }
                    }
                }
                if (currentGroup !== null) {
                    groups.push(currentGroup);
                }

                sidebarHtml = this.renderView('sidebar', {
                    title: isPhpTruthy(this.title) === true ? Html.encode(this.title ?? '') : '',
                    groups,
                });
            }
        }

        return sidebarHtml;
    }

    setElement(element: Entities.Content | Entities.Tag): this {
        this.element = element;

        return this;
    }

    setTitle(title: string | null): this {
        this.title = title;

        return this;
    }

    /**
     * The name of a node and the address of its slug, null without a slug.
     */
    protected async buildLink(node: Entities.Content | Entities.Tag): Promise<ISidebarLink> {
        const slug = await node.relation('slug') as Entities.Slug | null;

        return {
            name: Html.encode(node.getName() ?? ''),
            url: slug === null ? null : (await slug.getLink()).getHref(),
        };
    }
}
