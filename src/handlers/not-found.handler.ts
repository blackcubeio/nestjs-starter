/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import { CmsContentOrTag, type ISsrRequest, RoutingHandler } from '@blackcube/nestjs-cms';
import { HttpStatus, Injectable, Render, Req } from '@nestjs/common';
import { AbstractErrorHandler } from './abstract-error.handler';

/**
 * 404 error handler.
 */
@Injectable()
export class NotFoundHandler extends AbstractErrorHandler {
    @RoutingHandler({ route: 'not-found', errorCode: HttpStatus.NOT_FOUND })
    @Render('not-found/index')
    async handle(
        @CmsContentOrTag() element: Entities.Content | Entities.Tag,
        @Req() request: ISsrRequest,
    ): Promise<Record<string, unknown>> {
        return await this.renderError(await this.openPage(request, element), HttpStatus.NOT_FOUND, null);
    }
}
