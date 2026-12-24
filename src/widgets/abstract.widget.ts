/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { ElasticReader } from '../helpers/elastic-reader';
import { AbstractBaseWidget } from './abstract-base.widget';
import type { IWidgetContext } from './interfaces/widget.interfaces';

/**
 * Base of the widgets that render one bloc or one element.
 */
export abstract class AbstractWidget extends AbstractBaseWidget {
    constructor(
        context: IWidgetContext,
        protected readonly bloc: ElasticReader,
    ) {
        super(context);
    }

    getBloc(): ElasticReader {
        return this.bloc;
    }
}
