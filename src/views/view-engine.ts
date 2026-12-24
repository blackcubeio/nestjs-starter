/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { Eta } from 'eta';
import { Html } from './html';
import { type IViewHelpers, ViewHelpers } from './view-helpers';

/**
 * Eta set for the site: `<%= value %>` is encoded and safe in a text as in an attribute, `<%~ html %>` is written as
 * it is, and both write nothing for `null` and `undefined`. The helpers are called by their name in every view.
 */
export class ViewEngine extends Eta {
    /** Read by the views, through `functionHeader`. */
    readonly helpers: IViewHelpers;

    /**
     * @param debug reads the views again at each rendering and points at the line of an error
     */
    constructor(viewsPath: string, debug: boolean) {
        const helpers = new ViewHelpers().create((view, values) => this.render(view, values));

        super({
            autoFilter: true,
            cache: debug === false,
            debug,
            escapeFunction: (value) => Html.encodeAttribute(String(value)),
            filterFunction: (value) => String(value ?? ''),
            functionHeader: `const { ${Object.keys(helpers).join(', ')} } = this.helpers;`,
            views: viewsPath,
        });

        this.helpers = helpers;
    }
}
