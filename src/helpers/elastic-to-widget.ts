/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { ActiveQuery, IElastic } from '@blackcube/active-record';
import { Dcore, Entities } from '@blackcube/dcore';
import type { AbstractBaseWidget } from '../widgets/abstract-base.widget';
import type { AbstractWidget } from '../widgets/abstract.widget';
import { Callout } from '../widgets/callout.widget';
import { Code } from '../widgets/code.widget';
import { Contact } from '../widgets/contact.widget';
import { Content } from '../widgets/content.widget';
import { Cta } from '../widgets/cta.widget';
import { ErrorBloc } from '../widgets/error-bloc.widget';
import { Faq } from '../widgets/faq.widget';
import { Faqs } from '../widgets/faqs.widget';
import { Feature } from '../widgets/feature.widget';
import { Features } from '../widgets/features.widget';
import { Hero } from '../widgets/hero.widget';
import { Image } from '../widgets/image.widget';
import { Images } from '../widgets/images.widget';
import type { IWidgetContext } from '../widgets/interfaces/widget.interfaces';
import { Media } from '../widgets/media.widget';
import { Section } from '../widgets/section.widget';
import { Stat } from '../widgets/stat.widget';
import { Stats } from '../widgets/stats.widget';
import { ElasticReader } from './elastic-reader';
import { MergeBlocs } from './merge-blocs';

type IWidgetClass = new (context: IWidgetContext, bloc: ElasticReader) => AbstractWidget;
type IGroupClass = new (context: IWidgetContext, blocs: ElasticReader[]) => AbstractBaseWidget;

const SCHEMA_NAMES_KEY = 'starter.schemaNames';

/**
 * The widget of a CMS element or bloc, by the name of its elastic schema.
 */
export class ElasticToWidget {
    protected static readonly WIDGETS: Record<string, IWidgetClass> = {
        hero: Hero,
        section: Section,
        content: Content,
        code: Code,
        callout: Callout,
        image: Image,
        media: Media,
        faq: Faq,
        cta: Cta,
        contact: Contact,
        feature: Feature,
        stat: Stat,
        error: ErrorBloc,
    };

    protected static readonly GROUPS: Record<string, IGroupClass> = {
        feature: Features,
        image: Images,
        stat: Stats,
        faq: Faqs,
    };

    static async convert(context: IWidgetContext, elastic: IElastic): Promise<AbstractWidget | null> {
        const bloc = new ElasticReader(elastic);
        const widgetClass = this.find(this.WIDGETS, await this.schemaName(bloc));
        return widgetClass === null ? null : new widgetClass(context, bloc);
    }

    /**
     * The widgets of a page, in the order of its blocs. A group of FAQs takes the Section bloc right before it as its
     * title.
     */
    static async convertAll(context: IWidgetContext, blocsQuery: ActiveQuery): Promise<AbstractBaseWidget[]> {
        const blocs: ElasticReader[] = [];
        const widgets: AbstractBaseWidget[] = [];
        for await (const elastic of blocsQuery.each()) {
            blocs.push(new ElasticReader(elastic as unknown as IElastic));
        }
        for (const run of MergeBlocs.merge(blocs)) {
            const widget = await this.convertRun(context, run);
            if (widget instanceof Faqs) {
                const previousWidget = widgets.at(-1);
                if (previousWidget instanceof Section) {
                    widget.setHeader(previousWidget.getBloc());
                    widgets.pop();
                }
            }
            if (widget !== null) {
                widgets.push(widget);
            }
        }
        return widgets;
    }

    protected static async convertRun(context: IWidgetContext, run: ElasticReader[]): Promise<AbstractBaseWidget | null> {
        const schemaName = await this.schemaName(run[0]);
        let widget: AbstractBaseWidget | null = null;
        if (run.length > 1) {
            const groupClass = this.find(this.GROUPS, schemaName);
            widget = groupClass === null ? null : new groupClass(context, run);
        } else {
            const widgetClass = this.find(this.WIDGETS, schemaName);
            widget = widgetClass === null ? null : new widgetClass(context, run[0]);
        }
        return widget;
    }

    protected static find<TClass>(classes: Record<string, TClass>, schemaName: string | null): TClass | null {
        return schemaName !== null && Object.hasOwn(classes, schemaName) === true ? classes[schemaName] : null;
    }

    /**
     * The name of the schema of a bloc in lower case: the schemas are read once for a request.
     */
    protected static async schemaName(bloc: ElasticReader): Promise<string | null> {
        const memory = Dcore.memory();
        const schemaId = bloc.schemaId();
        let schemaNames = (memory?.get(SCHEMA_NAMES_KEY) ?? null) as Map<number, string> | null;
        if (schemaNames === null) {
            schemaNames = new Map<number, string>();
            for await (const record of Entities.ElasticSchema.query().each()) {
                const schema = record as Entities.ElasticSchema;
                schemaNames.set(schema.getId() as number, schema.getName().toLowerCase());
            }
            memory?.set(SCHEMA_NAMES_KEY, schemaNames);
        }
        return schemaId === null ? null : schemaNames.get(schemaId) ?? null;
    }
}
