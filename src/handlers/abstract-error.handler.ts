/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import { RequestUri } from '@blackcube/nestjs-cms';
import { Injectable } from '@nestjs/common';
import { ErrorBloc } from '../widgets/error-bloc.widget';
import { AbstractCmsHandler } from './abstract-cms.handler';
import type { IPage } from './interfaces/page.interfaces';

/**
 * Base of the error handlers: the Error blocs of the page tell the error; a page without one gets the default text of
 * the view.
 */
@Injectable()
export abstract class AbstractErrorHandler extends AbstractCmsHandler {
    /**
     * An error page has no slug: its element carries its SEO data.
     */
    protected layoutSource(page: IPage): Entities.Content | Entities.Tag {
        return page.element;
    }

    /**
     * @param exception the error to detail, `null` to keep it from the visitor
     */
    protected async renderError(page: IPage, httpCode: number, exception: Error | null, values: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
        const path = RequestUri.from(page.request).path;
        const errorBlocs = page.blocs.filter((bloc) => bloc instanceof ErrorBloc);

        for (const errorBloc of errorBlocs) {
            errorBloc.setError(httpCode, path, exception);
        }

        return await this.renderPage(page, {
            ...values,
            hasErrorBloc: errorBlocs.length > 0,
            path,
        });
    }
}
