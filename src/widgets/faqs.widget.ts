/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { ElasticReader } from '../helpers/elastic-reader';
import { AbstractGroupWidget } from './abstract-group.widget';

/**
 * FAQ group: the consecutive FAQ blocs, the Section bloc before them as title.
 */
export class Faqs extends AbstractGroupWidget {
    protected header: ElasticReader | null = null;

    async render(): Promise<string> {
        const title = this.header?.html('title') ?? '';
        const defaultTitle = this.context.locale === 'fr' ? 'Questions fréquentes' : 'Frequently asked questions';
        return this.renderView('faqs', {
            level: this.header?.headingLevel() ?? 2,
            title: title === '' ? defaultTitle : title,
            description: this.header?.rich('description') ?? '',
            faqs: this.blocs.map((bloc) => ({
                title: bloc.text('title'),
                description: bloc.rich('description'),
            })),
        });
    }

    /**
     * @param header the Section bloc taken as title
     */
    setHeader(header: ElasticReader): this {
        this.header = header;
        return this;
    }
}
