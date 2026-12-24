/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { type Entities, JsonLdBuilder } from '@blackcube/dcore';
import { CsrfService, type ISsrRequest, RequestUri } from '@blackcube/nestjs-cms';
import { phpJsonEncode } from '@blackcube/php-compat';
import { XeoInjection } from '@blackcube/ssr';
import { Injectable } from '@nestjs/common';
import { Html } from '../views/html';
import { AssetCatalogService } from './asset-catalog.service';
import type { ILayoutValues } from './interfaces/layout.interfaces';

const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,500&family=JetBrains+Mono:wght@400;500;600&display=swap';

/**
 * What the layout of a page needs: the CSRF token of the visitor, the SEO tags of the page (`XeoInjection`), then the
 * stylesheets, the favicons and the script of the front.
 */
@Injectable()
export class LayoutService {
    constructor(
        private readonly assetCatalogService: AssetCatalogService,
        private readonly csrfService: CsrfService,
        private readonly jsonLdBuilder: JsonLdBuilder,
    ) {
    }

    /**
     * @param source the id of the slug of the page; the element of an error page, which has its Xeo alone; `null` for
     * a page without SEO data
     */
    async build(request: ISsrRequest, source: number | Entities.Content | Entities.Tag | null): Promise<ILayoutValues> {
        const uri = RequestUri.from(request);
        const assets = await this.assetCatalogService.getEntry('app');
        const faviconUrl = this.assetCatalogService.getFaviconUrl();
        const headTags: string[] = [];
        const bodyScripts: string[] = [];
        let htmlLang = 'en';
        let pageTitle = '';
        let injection: XeoInjection | null = null;
        if (typeof source === 'number') {
            injection = await XeoInjection.from(source, uri, this.jsonLdBuilder, null, true);
        } else if (source !== null) {
            injection = await XeoInjection.from(source, uri);
        }
        headTags.push(Html.tag('meta', { name: 'csrf', content: this.csrfService.getMaskedToken(request) }));
        if (injection !== null) {
            const parameters = injection.getLayoutParameters();
            htmlLang = parameters.htmlLang ?? htmlLang;
            pageTitle = parameters.pageTitle ?? pageTitle;
            for (const tag of [...Object.values(injection.getMetaTags()), ...Object.values(injection.getLinkTags())]) {
                headTags.push(Html.tag(tag.tag, tag.attributes));
            }
        }
        headTags.push(Html.tag('link', { rel: 'stylesheet', href: FONTS_URL }));
        headTags.push(Html.tag('link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }));
        headTags.push(Html.tag('link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'crossorigin' }));
        if (assets.css !== null) {
            headTags.push(Html.tag('link', { rel: 'stylesheet', href: assets.css }));
        }
        headTags.push(Html.tag('link', { rel: 'icon', href: `${faviconUrl}/favicon-96x96.png`, type: 'image/png', sizes: '96x96' }));
        headTags.push(Html.tag('link', { rel: 'apple-touch-icon', href: `${faviconUrl}/apple-touch-icon.png`, sizes: '180x180' }));
        headTags.push(Html.tag('link', { rel: 'shortcut icon', href: `${faviconUrl}/favicon.ico` }));
        if (injection !== null) {
            for (const script of Object.values(injection.getJsonLdScripts())) {
                headTags.push(Html.tag(script.tag, script.attributes, script.content));
            }
        }
        headTags.push(Html.tag('script', {}, `var webpackBaseUrl = ${phpJsonEncode(assets.baseUrl)};`));
        if (assets.js !== null) {
            bodyScripts.push(Html.tag('script', { src: assets.js, type: 'module', defer: true }));
        }
        return { bodyScripts, headTags, htmlLang, pageTitle };
    }
}
