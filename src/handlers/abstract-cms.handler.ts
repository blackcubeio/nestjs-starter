/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import type { ISsrRequest } from '@blackcube/nestjs-cms';
import { Injectable } from '@nestjs/common';
import { ElasticToWidget } from '../helpers/elastic-to-widget';
import { DEFAULT_LOCALE } from '../i18n/default-locale';
import { Translator } from '../i18n/translator.service';
import { LayoutService } from '../layout/layout.service';
import { ViewRenderer } from '../views/view-renderer.service';
import { Footer } from '../widgets/footer.widget';
import { Header } from '../widgets/header.widget';
import type { IPage } from './interfaces/page.interfaces';

/**
 * Base of the CMS handlers: a page is opened from its element, completed by the handler, then rendered.
 */
@Injectable()
export abstract class AbstractCmsHandler {
    constructor(
        protected readonly layoutService: LayoutService,
        protected readonly translator: Translator,
        protected readonly viewRenderer: ViewRenderer,
    ) {
    }

    /**
     * The language of the request.
     */
    protected locale(request: ISsrRequest): string {
        return request.locale ?? DEFAULT_LOCALE;
    }

    /**
     * What the layout reads the SEO data of the page from: its slug.
     */
    protected layoutSource(page: IPage): number | Entities.Content | Entities.Tag | null {
        return page.element.getSlugId();
    }

    /**
     * The page of an element, its hero and its blocs turned into widgets.
     */
    protected async openPage(request: ISsrRequest, element: Entities.Content | Entities.Tag): Promise<IPage> {
        const context = {
            locale: this.locale(request),
            translator: this.translator,
            viewRenderer: this.viewRenderer,
        };

        return {
            blocs: await ElasticToWidget.convertAll(context, element.getBlocsQuery()),
            context,
            element,
            hero: await ElasticToWidget.convert(context, element),
            request,
        };
    }

    /**
     * The values of the view of a page: the header, the hero, the blocs, the footer, the ones of the layout and the
     * ones of the handler.
     *
     * @param values the values of the handler; `sidebar` is also written in the mobile drawer of the header
     */
    protected async renderPage(page: IPage, values: Record<string, unknown> & { sidebar?: string } = {}): Promise<Record<string, unknown>> {
        const blocs: string[] = [];

        for (const bloc of page.blocs) {
            blocs.push(await bloc.render());
        }

        return {
            ...values,
            header: await new Header(page.context).setElement(page.element).setSidebar(values.sidebar ?? '').render(),
            hero: await page.hero?.render() ?? '',
            blocs,
            footer: await new Footer(page.context).render(),
            ...await this.layoutService.build(page.request, this.layoutSource(page)),
        };
    }
}
