/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { IWidgetContext } from './interfaces/widget.interfaces';

/**
 * Base of the widgets rendered by a view: the markup lives in `views/widgets/<name>.eta`, the widget gives it its
 * values.
 */
export abstract class AbstractBaseWidget {
    constructor(
        protected readonly context: IWidgetContext,
    ) {
    }

    abstract render(): Promise<string>;

    /**
     * A text of the interface in the language of the request (`$translator->translate($id, category: $category)`).
     */
    protected async translate(id: string, category = 'app-common'): Promise<string> {
        return await this.context.translator.translate(id, category, this.context.locale);
    }

    protected renderView(viewName: string, values: Record<string, unknown> = {}): string {
        return this.context.viewRenderer.render(`widgets/${viewName}`, values);
    }
}
