/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import { CmsContentOrTag, type ISsrRequest, RoutingHandler } from '@blackcube/nestjs-cms';
import { phpStripTags, phpTrim } from '@blackcube/php-compat';
import { Injectable, Render, Req } from '@nestjs/common';
import { ElasticReader } from '../helpers/elastic-reader';
import { PrevNext } from '../widgets/prev-next.widget';
import { Sidebar } from '../widgets/sidebar.widget';
import { AbstractCmsHandler } from './abstract-cms.handler';

/**
 * Page handler: 3-column layout with sidebar, prev/next and table of contents.
 */
@Injectable()
export class PageHandler extends AbstractCmsHandler {
    @RoutingHandler({ route: 'page' })
    @Render('page/index')
    async handle(
        @CmsContentOrTag() element: Entities.Content | Entities.Tag,
        @Req() request: ISsrRequest,
    ): Promise<Record<string, unknown>> {
        const page = await this.openPage(request, element);

        return await this.renderPage(page, {
            sidebar: await new Sidebar(page.context).setElement(element).setTitle(this.sidebarTitle(element)).render(),
            prevNext: await new PrevNext(page.context).setElement(element).render(),
        });
    }

    /**
     * The title of the page without its tags, else the name of its element.
     */
    protected sidebarTitle(element: Entities.Content | Entities.Tag): string {
        const title = phpTrim(phpStripTags(new ElasticReader(element).text('title')));

        return title === '' ? element.getName() ?? '' : title;
    }
}
