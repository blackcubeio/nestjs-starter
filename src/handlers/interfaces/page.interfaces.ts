/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import type { ISsrRequest } from '@blackcube/nestjs-cms';
import type { AbstractBaseWidget } from '../../widgets/abstract-base.widget';
import type { IWidgetContext } from '../../widgets/interfaces/widget.interfaces';

/**
 * A page being built: its element, the widget of its hero and the ones of its blocs.
 */
export interface IPage {
    blocs: AbstractBaseWidget[];
    context: IWidgetContext;
    element: Entities.Content | Entities.Tag;
    hero: AbstractBaseWidget | null;
    request: ISsrRequest;
}
