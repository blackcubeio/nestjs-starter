/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { CsrfService } from '@blackcube/nestjs-cms';
import { ContactForm } from '../forms/contact.form';
import type { IContactProperty } from '../forms/interfaces/contact.interfaces';
import { AbstractWidget } from './abstract.widget';
import type { IContactField } from './interfaces/widget.interfaces';

/**
 * Contact bloc: the contact form with its CSRF token, or the thanks once the message is gone.
 */
export class Contact extends AbstractWidget {
    protected csrfToken: string | null = null;

    protected form: ContactForm | null = null;

    protected sent = false;

    async render(): Promise<string> {
        return this.sent === true ? await this.renderSent() : await this.renderForm();
    }

    setCsrfToken(csrfToken: string): this {
        this.csrfToken = csrfToken;
        return this;
    }

    setForm(form: ContactForm): this {
        this.form = form;
        return this;
    }

    setSent(sent: boolean): this {
        this.sent = sent;
        return this;
    }

    /**
     * What the view writes for a property: its label, its value, its rules and its error.
     */
    protected async buildField(form: ContactForm, property: IContactProperty): Promise<IContactField> {
        return {
            error: form.getError(property),
            id: form.getInputId(property),
            label: await form.getPropertyLabel(property),
            maxLength: form.getMaxLength(property),
            name: form.getInputName(property),
            required: form.isRequired(property),
            value: form.getValue(property),
        };
    }

    protected async renderForm(): Promise<string> {
        const form = this.form ?? new ContactForm(this.context.translator, this.context.locale);
        return this.renderView('contact', {
            formLabel: await this.translate('Form', 'app-contact'),
            description: this.bloc.rich('description'),
            csrfParameter: CsrfService.PARAMETER_NAME,
            csrfToken: this.csrfToken,
            name: await this.buildField(form, 'name'),
            email: await this.buildField(form, 'email'),
            company: await this.buildField(form, 'company'),
            message: await this.buildField(form, 'message'),
            messagePlaceholder: await this.translate('MessagePlaceholder', 'app-contact'),
            sendLabel: await this.translate('Send', 'app-contact'),
        });
    }

    protected async renderSent(): Promise<string> {
        return this.renderView('contact-sent', {
            label: await this.translate('Sent', 'app-contact'),
            title: this.bloc.html('successTitle'),
            description: this.bloc.rich('successDescription'),
        });
    }
}
