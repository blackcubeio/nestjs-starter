/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Translator } from '../../i18n/translator.service';
import type { ViewRenderer } from '../../views/view-renderer.service';

/**
 * What a widget is given by the handler that renders it: what the widgets of the Yii starter take from the container.
 */
export interface IWidgetContext {
    /** The language of the request (`LocaleProvider`). */
    locale: string;
    /** The texts of the interface (`TranslatorInterface`). */
    translator: Translator;
    viewRenderer: ViewRenderer;
}

/**
 * A field of the contact form, as its view writes it.
 */
export interface IContactField {
    error: string | null;
    id: string;
    label: string;
    /** `null` without a limit. */
    maxLength: number | null;
    name: string;
    required: boolean;
    /** `null` for a form that was not posted. */
    value: string | null;
}

/**
 * An entry of a menu.
 */
export interface INavItem {
    name: string;
    route: string;
    url: string | null;
}
