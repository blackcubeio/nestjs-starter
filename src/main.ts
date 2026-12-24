/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { AssetCatalogService } from './layout/asset-catalog.service';
import { ViewRenderer } from './views/view-renderer.service';

async function bootstrap(): Promise<void> {
    const application = await NestFactory.create<NestExpressApplication>(AppModule);
    const assetCatalogService = application.get(AssetCatalogService);
    const viewRenderer = application.get(ViewRenderer);
    const port = Number(application.get(ConfigService).get<string>('APP_PORT', '3000'));

    application.enableShutdownHooks();
    // A message of the contact form holds up to 65535 characters, each one up to twelve bytes once posted
    application.useBodyParser('urlencoded', { extended: true, limit: '1mb' });

    application.useStaticAssets(assetCatalogService.getAssetsPath(), { prefix: assetCatalogService.getAssetsUrl(), index: false });
    application.useStaticAssets(assetCatalogService.getFaviconPath(), { prefix: assetCatalogService.getFaviconUrl(), index: false });

    application.engine(viewRenderer.getExtension(), viewRenderer.getEngine());
    application.setViewEngine(viewRenderer.getExtension());
    application.setBaseViewsDir(viewRenderer.getViewsPath());

    await application.listen(port, '127.0.0.1');
    new Logger('Bootstrap').log(`Starter listening on http://127.0.0.1:${port}`);
}

void bootstrap();
