/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import { CmsContentOrTag, type ISsrRequest, RoutingHandler } from '@blackcube/nestjs-cms';
import { phpLocaleGetPrimaryLanguage } from '@blackcube/php-compat';
import { HttpStatus, Injectable, Req, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AbstractCmsHandler } from './abstract-cms.handler';

/**
 * Redirects to the first child content matching the browser language.
 */
@Injectable()
export class RedirectLangHandler extends AbstractCmsHandler {
    @RoutingHandler({ route: 'redirect-lang' })
    async handle(
        @CmsContentOrTag() element: Entities.Content | Entities.Tag,
        @Req() request: ISsrRequest,
        @Res() response: Response,
    ): Promise<void> {
        let url: string | null = null;
        const locale = phpLocaleGetPrimaryLanguage(this.locale(request));
        const child = await element.relativeQuery()
            .children()
            .andWhere({
                languageId: locale,
            })
            .one() as Entities.Content | Entities.Tag | null
            ?? await element.relativeQuery()
                .children()
                .one() as Entities.Content | Entities.Tag | null;

        if (child !== null && child.getSlugId() !== null) {
            const slug = await child.getSlugQuery().one() as Entities.Slug | null;

            if (slug !== null) {
                url = (await slug.getLink()).getHref();
            }
        }

        if (url !== null) {
            response.status(HttpStatus.FOUND).location(url).end();
        } else {
            response.status(HttpStatus.NOT_FOUND).end();
        }
    }
}
