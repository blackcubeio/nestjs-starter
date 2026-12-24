/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { HeadingClass } from '../helpers/heading-class';
import { Html } from './html';

/**
 * What every view calls by its name, next to `layout()` of eta. `attr()`, `encode()` and `partial()` write HTML:
 * `<%~ partial('logo', { cssClass: 'h-5 w-5' }) %>`; `classes()` and `headingClass()` a value:
 * `class="<%= headingClass(2) %>"`.
 */
export interface IViewHelpers {
    /** An attribute and the space before it: nothing without a value, the name alone for an empty value. */
    attr: (name: string, value: unknown) => string;
    /** A text as `Html::encode()` writes it: `<%~ encode(it.name) %>`. Its quotes are kept, which `<%= %>` encodes. */
    encode: (content: string) => string;
    /** The classes of an element: the values that are a class, `false` or empty for the ones left out. */
    classes: (...values: Array<string | false>) => string;
    /** The classes of a heading, by level. */
    headingClass: (level: number) => string;
    /** A view of `views/partials`, given these values and nothing else: `include()` adds the ones of the caller. */
    partial: (name: string, values?: object) => string;
}

/**
 * Writes the helpers of the views.
 */
export class ViewHelpers {
    /**
     * @param renderView renders a view from its path in the views folder
     */
    create(renderView: (view: string, values: object) => string): IViewHelpers {
        return {
            attr: (name, value) => this.renderAttribute(name, value),
            encode: (content) => Html.encode(content),
            classes: (...values) => values.filter((value) => value !== false && value !== '').join(' '),
            headingClass: (level) => HeadingClass.level(level),
            // Without the newline that ends the file: a partial is also written inside a line
            partial: (name, values = {}) => renderView(`partials/${name}`, values).trimEnd(),
        };
    }

    /**
     * An attribute as the tags of the Yii starter write it.
     */
    protected renderAttribute(name: string, value: unknown): string {
        let attribute = '';
        if (value !== null && value !== undefined) {
            const encodedValue = Html.encodeAttribute(String(value));
            attribute = encodedValue === '' ? ` ${name}` : ` ${name}="${encodedValue}"`;
        }
        return attribute;
    }
}
