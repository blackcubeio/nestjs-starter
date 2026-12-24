/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

/**
 * What a visitor sends with the contact form.
 */
export interface IContact {
    company: string;
    email: string;
    message: string;
    name: string;
}

/**
 * A property of the contact form.
 */
export type IContactProperty = keyof IContact;
