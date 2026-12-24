/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { join } from 'node:path';
import { CmsModule, SettingsService } from '@blackcube/nestjs-cms';
import { type IMailjetOptions, MailjetModule } from '@blackcube/nestjs-mailjet';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ContactHandler } from './handlers/contact.handler';
import { LandingHandler } from './handlers/landing.handler';
import { NotFoundHandler } from './handlers/not-found.handler';
import { PageHandler } from './handlers/page.handler';
import { RedirectLangHandler } from './handlers/redirect-lang.handler';
import { ServerErrorHandler } from './handlers/server-error.handler';
import { DEFAULT_LOCALE } from './i18n/default-locale';
import { Translator } from './i18n/translator.service';
import { AssetCatalogService } from './layout/asset-catalog.service';
import { LayoutService } from './layout/layout.service';
import { ViewRenderer } from './views/view-renderer.service';

const cmsModule = CmsModule.forRoot({
    defaultLocale: DEFAULT_LOCALE,
    excludedPrefixes: [
        'assets/',
    ],
    xeo: true,
    mdAlternate: true,
});

/**
 * The application: the Blackcube CMS mounted by `CmsModule`, its pages answered by the handlers of `handlers/`, and
 * the mails of the contact form sent by `MailjetModule`.
 */
@Module({
    imports: [
        cmsModule,
        MailjetModule.forRootAsync({
            imports: [
                cmsModule,
            ],
            inject: [
                ConfigService,
                SettingsService,
            ],
            useFactory: (configService: ConfigService, settingsService: SettingsService): IMailjetOptions => {
                return {
                    enabled: settingsService.isEnabled('MAILJET_ENABLED'),
                    apiKey: configService.get<string>('MAILJET_API_KEY', ''),
                    apiSecret: configService.get<string>('MAILJET_API_SECRET', ''),
                    from: configService.get<string>('MAILJET_FROM', ''),
                    templatesPath: join(process.cwd(), 'views', 'emails'),
                    defaultLocale: 'fr',
                };
            },
        }),
    ],
    providers: [
        AssetCatalogService,
        ContactHandler,
        LandingHandler,
        LayoutService,
        NotFoundHandler,
        PageHandler,
        RedirectLangHandler,
        ServerErrorHandler,
        Translator,
        ViewRenderer,
    ],
})
export class AppModule {
}
