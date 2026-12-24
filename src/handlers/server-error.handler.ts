/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import { CmsContentOrTag, CmsException, type ISsrRequest, RequestUri, RoutingHandler, SettingsService } from '@blackcube/nestjs-cms';
import { HttpStatus, Injectable, Logger, Render, Req } from '@nestjs/common';
import { Translator } from '../i18n/translator.service';
import { LayoutService } from '../layout/layout.service';
import { ViewRenderer } from '../views/view-renderer.service';
import { AbstractErrorHandler } from './abstract-error.handler';

/**
 * 5xx error handler. The error goes to the log; the page details it in debug only.
 */
@Injectable()
export class ServerErrorHandler extends AbstractErrorHandler {
    private readonly logger = new Logger(ServerErrorHandler.name);

    constructor(
        layoutService: LayoutService,
        translator: Translator,
        viewRenderer: ViewRenderer,
        private readonly settingsService: SettingsService,
    ) {
        super(layoutService, translator, viewRenderer);
    }

    @RoutingHandler({ route: 'server-error', errorCodesRange: [500, 599] })
    @Render('server-error/index')
    async handle(
        @CmsContentOrTag() element: Entities.Content | Entities.Tag,
        @CmsException() exception: Error | null,
        @Req() request: ISsrRequest,
    ): Promise<Record<string, unknown>> {
        if (exception !== null) {
            const uri = RequestUri.from(request);

            this.logger.error(`[ServerError] ${exception.message} — ${request.method} ${uri.scheme}://${uri.host}${request.originalUrl}`, exception.stack);
        }

        const page = await this.openPage(request, element);
        const detailedException = this.settingsService.isDebug() === true ? exception : null;

        return await this.renderError(page, HttpStatus.INTERNAL_SERVER_ERROR, detailedException, {
            timestamp: `${new Date().toISOString().substring(0, 19).replace('T', ' ')} UTC`,
        });
    }
}
