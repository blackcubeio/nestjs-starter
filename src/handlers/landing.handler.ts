/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import { CmsContentOrTag, type ISsrRequest, RoutingHandler } from '@blackcube/nestjs-cms';
import { Injectable, Render, Req } from '@nestjs/common';
import { AbstractCmsHandler } from './abstract-cms.handler';

/**
 * Landing page handler: the hero and the blocs on the whole width.
 */
@Injectable()
export class LandingHandler extends AbstractCmsHandler {
    @RoutingHandler({ route: 'landing' })
    @Render('landing/index')
    async handle(
        @CmsContentOrTag() element: Entities.Content | Entities.Tag,
        @Req() request: ISsrRequest,
    ): Promise<Record<string, unknown>> {
        return await this.renderPage(await this.openPage(request, element));
    }
}
