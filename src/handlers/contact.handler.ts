/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { Entities } from '@blackcube/dcore';
import { CmsContentOrTag, CsrfService, type ISsrRequest, RoutingHandler } from '@blackcube/nestjs-cms';
import { MailService } from '@blackcube/nestjs-mailjet';
import { Body, Injectable, Render, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ContactForm } from '../forms/contact.form';
import type { IContact } from '../forms/interfaces/contact.interfaces';
import { Translator } from '../i18n/translator.service';
import { LayoutService } from '../layout/layout.service';
import { ViewRenderer } from '../views/view-renderer.service';
import { Contact } from '../widgets/contact.widget';
import { AbstractCmsHandler } from './abstract-cms.handler';

/**
 * Contact page handler: the page and its form, whose message goes by mail.
 */
@Injectable()
export class ContactHandler extends AbstractCmsHandler {
    constructor(
        layoutService: LayoutService,
        translator: Translator,
        viewRenderer: ViewRenderer,
        private readonly configService: ConfigService,
        private readonly csrfService: CsrfService,
        private readonly mailService: MailService,
    ) {
        super(layoutService, translator, viewRenderer);
    }

    @RoutingHandler({ route: 'contact' })
    @Render('landing/index')
    async handle(
        @CmsContentOrTag() element: Entities.Content | Entities.Tag,
        @Body() body: unknown,
        @Req() request: ISsrRequest,
    ): Promise<Record<string, unknown>> {
        const page = await this.openPage(request, element);
        const contactForm = new ContactForm(this.translator, page.context.locale);
        const sent = request.method === 'POST' && await this.receive(contactForm, body) === true;
        for (const bloc of page.blocs) {
            if (bloc instanceof Contact) {
                bloc.setForm(contactForm)
                    .setSent(sent)
                    .setCsrfToken(this.csrfService.getMaskedToken(request));
            }
        }
        return await this.renderPage(page);
    }

    /**
     * @returns whether the message is gone
     */
    protected async receive(contactForm: ContactForm, body: unknown): Promise<boolean> {
        let sent = false;
        if (contactForm.load(body) === true && await contactForm.validate() === true) {
            sent = await this.sendMail(contactForm.getContact());
        }
        return sent;
    }

    /**
     * The mail goes to the owner of the site, the answer to the visitor.
     *
     * @returns `false` when the mail could not be sent
     */
    protected async sendMail(contact: IContact): Promise<boolean> {
        let sent = true;
        try {
            await this.mailService.send({
                to: this.configService.get<string>('MAILJET_TO', ''),
                replyTo: contact.email,
                locale: 'fr',
                template: 'contact',
                templateData: { ...contact },
            });
        } catch {
            // The error is logged by the mail service: the form is shown again
            sent = false;
        }
        return sent;
    }
}
