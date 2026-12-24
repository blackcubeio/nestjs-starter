/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import { AbstractBaseWidget } from './abstract-base.widget';

/**
 * Previous and next siblings of the current page, from the third level of the tree.
 */
export class PrevNext extends AbstractBaseWidget {
    protected element: Entities.Content | Entities.Tag | null = null;

    async render(): Promise<string> {
        let prevNextHtml = '';
        if (this.element !== null && (this.element.getLevel() ?? 0) >= 3) {
            const prev = await this.element.relativeQuery().siblings().previous().one() as Entities.Content | Entities.Tag | null;
            const next = await this.element.relativeQuery().siblings().next().one() as Entities.Content | Entities.Tag | null;
            prevNextHtml = await this.renderLinks(prev, next);
        }
        return prevNextHtml;
    }

    setElement(element: Entities.Content | Entities.Tag): this {
        this.element = element;
        return this;
    }

    protected async nodeUrl(node: Entities.Content | Entities.Tag | null): Promise<string | null> {
        let nodeUrl: string | null = null;
        const slug = node === null ? null : await node.getSlugQuery().one() as Entities.Slug | null;
        if (slug !== null) {
            nodeUrl = (await slug.getLink()).getHref();
        }
        return nodeUrl;
    }

    /**
     * The two links, nothing when neither node has an address.
     */
    protected async renderLinks(
        prev: Entities.Content | Entities.Tag | null,
        next: Entities.Content | Entities.Tag | null,
    ): Promise<string> {
        let linksHtml = '';
        const prevUrl = await this.nodeUrl(prev);
        const nextUrl = await this.nodeUrl(next);
        if (prevUrl !== null || nextUrl !== null) {
            linksHtml = this.renderView('prev-next', {
                prevUrl,
                prevName: prev?.getName() ?? '',
                nextUrl,
                nextName: next?.getName() ?? '',
            });
        }
        return linksHtml;
    }
}
