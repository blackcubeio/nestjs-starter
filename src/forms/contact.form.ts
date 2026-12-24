/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { IsEmail, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { AbstractForm } from './abstract.form';
import { FormMessage } from './enums/form-message.enums';
import type { IContact, IContactProperty } from './interfaces/contact.interfaces';

/**
 * Contact form: name, email, optional company and message.
 */
export class ContactForm extends AbstractForm<IContactProperty> {
    @MaxLength(255, { message: FormMessage.MAX_LENGTH })
    @IsNotEmpty({ message: FormMessage.REQUIRED })
    name: string | null = null;

    @MaxLength(255, { message: FormMessage.MAX_LENGTH })
    @IsEmail({}, { message: FormMessage.EMAIL })
    @IsNotEmpty({ message: FormMessage.REQUIRED })
    email: string | null = null;

    @IsOptional()
    @MaxLength(255, { message: FormMessage.MAX_LENGTH })
    company: string | null = null;

    @MaxLength(65535, { message: FormMessage.MAX_LENGTH })
    @IsNotEmpty({ message: FormMessage.REQUIRED })
    message: string | null = null;

    protected readonly formName = 'ContactForm';

    protected readonly labelCategory = 'app-contact';

    /**
     * What the visitor sent.
     */
    getContact(): IContact {
        return {
            name: this.name ?? '',
            email: this.email ?? '',
            company: this.company ?? '',
            message: this.message ?? '',
        };
    }

    protected getLabels(): Record<IContactProperty, string> {
        return {
            name: 'Name',
            email: 'Email',
            company: 'Company',
            message: 'Message',
        };
    }
}
