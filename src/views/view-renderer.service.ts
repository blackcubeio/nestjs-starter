/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { join, relative } from 'node:path';
import { SettingsService } from '@blackcube/nestjs-cms';
import { Injectable } from '@nestjs/common';
import { ViewEngine } from './view-engine';

/**
 * How Express renders a page: the path of the view, its values with the ones of `response.locals`, the answer.
 */
export type IExpressEngine = (path: string, values: object, callback: (error: unknown, html?: string) => void) => void;

/**
 * The eta views of the application, in the folder `views` under the one the application is started from: the engine
 * Express renders a page with, and `render()` for a widget, whose markup lives in `views/widgets/<name>.eta`.
 */
@Injectable()
export class ViewRenderer {
    private readonly viewEngine: ViewEngine;

    private readonly viewsPath: string;

    constructor(
        settingsService: SettingsService,
    ) {
        this.viewsPath = join(process.cwd(), 'views');
        this.viewEngine = new ViewEngine(this.viewsPath, settingsService.isDebug());
    }

    getEngine(): IExpressEngine {
        return (path, values, callback) => {
            let error: unknown = null;
            let html: string | undefined;

            try {
                html = this.render(relative(this.viewsPath, path), values);
            } catch (renderError: unknown) {
                error = renderError;
            }

            callback(error, html);
        };
    }

    getExtension(): string {
        return 'eta';
    }

    getViewsPath(): string {
        return this.viewsPath;
    }

    /**
     * Render a view of the views folder.
     *
     * @param view the path of the view in the views folder, its extension left out or not
     */
    render(view: string, values: object = {}): string {
        return this.viewEngine.render(view, values);
    }
}
