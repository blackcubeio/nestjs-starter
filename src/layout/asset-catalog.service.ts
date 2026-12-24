/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Injectable } from '@nestjs/common';
import type { IAssetEntry } from './interfaces/layout.interfaces';

/**
 * The static files of the site, under the folder the application is started from: the built front — the catalog the
 * build writes names the hashed script and stylesheet of each entry — and the favicons.
 */
@Injectable()
export class AssetCatalogService {
    /**
     * The folder of the built front, served under `getAssetsUrl()`.
     */
    getAssetsPath(): string {
        return join(process.cwd(), 'src', 'assets', 'app', 'dist-vite');
    }

    getAssetsUrl(): string {
        return '/assets/app';
    }

    /**
     * The URLs of the script and of the stylesheet of an entry of the catalog; `null` for a file the entry has not.
     */
    async getEntry(name: string): Promise<IAssetEntry> {
        const catalogPath = join(this.getAssetsPath(), 'assets-catalog.json');
        const catalog = JSON.parse(await readFile(catalogPath, 'utf8')) as Record<string, { css?: string; js?: string }>;
        const entry = catalog[name] ?? {};
        const baseUrl = this.getAssetsUrl();

        return {
            baseUrl: `${baseUrl}/`,
            css: entry.css === undefined ? null : `${baseUrl}/${entry.css}`,
            js: entry.js === undefined ? null : `${baseUrl}/${entry.js}`,
        };
    }

    /**
     * The folder of the favicons, served under `getFaviconUrl()`.
     */
    getFaviconPath(): string {
        return join(process.cwd(), 'src', 'assets', 'favicon');
    }

    getFaviconUrl(): string {
        return '/assets/favicon';
    }
}
