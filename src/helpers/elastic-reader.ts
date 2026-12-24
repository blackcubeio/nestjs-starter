/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { IElastic } from '@blackcube/active-record';
import { Dcore, Element } from '@blackcube/dcore';
import { isPhpTruthy, phpInteger } from '@blackcube/php-compat';
import { Quill } from '@blackcube/ssr';
import type { ILink } from './interfaces/elastic-reader.interfaces';

/**
 * Reads the properties of an element or a bloc the way the views of the Yii starter do: a missing property has its
 * fallback, and a value PHP takes as empty (`''`, `'0'`, `null`) is not written.
 */
export class ElasticReader {
    constructor(
        readonly elastic: IElastic,
    ) {
    }

    /**
     * A property among the values it accepts, the fallback for anything else.
     */
    choice(name: string, values: string[], fallback: string): string {
        const value = this.text(name, fallback);

        return values.includes(value) === true ? value : fallback;
    }

    /**
     * Whether a property has a value PHP takes as not empty.
     */
    flag(name: string): boolean {
        return isPhpTruthy(this.value(name)) === true;
    }

    /**
     * The level of a heading, kept between 2 and 6.
     */
    headingLevel(): number {
        return Math.min(6, Math.max(2, this.integer('level', 2)));
    }

    /**
     * A property holding HTML, written as it is; empty when PHP takes it as empty.
     */
    html(name: string): string {
        return this.flag(name) === true ? this.text(name) : '';
    }

    /**
     * The address of an image scaled to a width, empty without an image.
     */
    async image(name: string, width: number): Promise<string> {
        let imageUrl = '';

        if (this.flag(name) === true) {
            imageUrl = await Dcore.cacheFile().from(this.text(name)).scale(width).getUrl();
        }

        return imageUrl;
    }

    integer(name: string, fallback: number): number {
        const value = this.value(name);

        return value === null ? fallback : Number(phpInteger(value));
    }

    /**
     * The link whose properties start with a prefix: `secondary` reads `secondaryLabel`, `secondaryRoute` and
     * `secondaryUrl`, no prefix `label`, `route` and `url`.
     *
     * @param label the label of a link that has none of its own
     * @returns `null` without a label or without an address
     */
    async link(prefix = '', label: string | null = null): Promise<ILink | null> {
        const linkLabel = label ?? this.html(this.prefixed(prefix, 'label'));
        const url = await Element.extractUrl(this.elastic, [
            this.prefixed(prefix, 'route'),
            this.prefixed(prefix, 'url'),
        ]) ?? '';

        return linkLabel !== '' && isPhpTruthy(url) === true ? { label: linkLabel, url } : null;
    }

    /**
     * A property holding rich text, cleaned as the editor of the CMS writes it.
     */
    rich(name: string): string {
        const html = this.html(name);

        return html === '' ? '' : Quill.cleanHtml(html) ?? '';
    }

    /**
     * The id of the elastic schema of the model.
     */
    schemaId(): number | null {
        const value = this.value(this.elastic.elasticSchemaColumn());

        return value === null ? null : Number(value);
    }

    /**
     * The markup of an icon with these classes, empty without an icon.
     */
    async svg(name: string, cssClass: string): Promise<string> {
        return this.flag(name) === true ? await Dcore.cacheFile().from(this.text(name)).svg({ class: cssClass }) ?? '' : '';
    }

    /**
     * A property as a text, the fallback when the model has no such property or no value for it.
     */
    text(name: string, fallback = ''): string {
        const value = this.value(name);

        return value === null ? fallback : String(value);
    }

    protected prefixed(prefix: string, name: string): string {
        return prefix === '' ? name : `${prefix}${name.charAt(0).toUpperCase()}${name.slice(1)}`;
    }

    protected value(name: string): unknown {
        return (this.elastic as unknown as Record<string, unknown>)[name] ?? null;
    }
}
