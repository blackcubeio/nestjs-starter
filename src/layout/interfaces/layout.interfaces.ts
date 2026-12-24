/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

/**
 * An entry of the catalog of the built front, by URL.
 */
export interface IAssetEntry {
    /** The URL of the folder of the build, with its trailing slash. */
    baseUrl: string;
    css: string | null;
    js: string | null;
}

/**
 * What the layout of a page writes around its view (`views/layouts/main.eta`).
 */
export interface ILayoutValues {
    /** The scripts written at the end of the body. */
    bodyScripts: string[];
    /** The tags of the head, after the title. */
    headTags: string[];
    htmlLang: string;
    pageTitle: string;
}
