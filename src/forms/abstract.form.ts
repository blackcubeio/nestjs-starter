/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { getMetadataStorage, IS_NOT_EMPTY, MAX_LENGTH, validate, type ValidationError } from 'class-validator';
import { IntlMessageFormat } from 'intl-messageformat';
import type { Translator } from '../i18n/translator.service';

/**
 * Base of the forms: a form is a model whose properties carry the rules of class-validator. The base fills it from
 * a request, validates it, and gives the view its names, its labels and its errors in the language of the visitor.
 *
 * The rule written closest to the property is checked first.
 *
 * `P` names the properties of the form.
 */
export abstract class AbstractForm<P extends string> {
    protected readonly errors = new Map<P, string>();

    /** The name of the form in the body of a request: `<formName>[<property>]`. */
    protected abstract readonly formName: string;

    /** The category of the translations of the labels. */
    protected abstract readonly labelCategory: string;

    constructor(
        protected readonly translator: Translator,
        protected readonly locale: string,
    ) {
    }

    getError(property: P): string | null {
        return this.errors.get(property) ?? null;
    }

    getInputId(property: P): string {
        return `${this.formName.toLowerCase()}-${property}`;
    }

    getInputName(property: P): string {
        return `${this.formName}[${property}]`;
    }

    /**
     * @returns `null` for a property without a limit
     */
    getMaxLength(property: P): number | null {
        const lengthRule = this.getRules().find((rule) => rule.propertyName === property && rule.name === MAX_LENGTH);

        return lengthRule === undefined ? null : lengthRule.constraints[0] as number;
    }

    async getPropertyLabel(property: P): Promise<string> {
        return await this.translator.translate(this.getLabels()[property], this.labelCategory, this.locale);
    }

    getValue(property: P): string | null {
        return (this as unknown as Record<P, string | null>)[property];
    }

    isRequired(property: P): boolean {
        return this.getRules().some((rule) => rule.propertyName === property && rule.name === IS_NOT_EMPTY);
    }

    /**
     * Fill the form from the body of a request, the blanks around the values left out. A property without a rule and a
     * value that is not a string are left aside.
     *
     * @returns whether the body carries the form
     */
    load(body: unknown): boolean {
        const values = this.readObject(this.readObject(body)?.[this.formName]);

        if (values !== null) {
            for (const { propertyName } of this.getRules()) {
                const value = values[propertyName];

                if (typeof value === 'string') {
                    Object.assign(this, { [propertyName]: value.trim() });
                }
            }
        }

        return values !== null;
    }

    setError(property: P, error: string): void {
        this.errors.set(property, error);
    }

    /**
     * Check every property: it keeps the error of the first rule it breaks.
     */
    async validate(): Promise<boolean> {
        const validationErrors = await validate(this, { stopAtFirstError: true });

        this.errors.clear();
        for (const validationError of validationErrors) {
            this.setError(validationError.property as P, await this.formatError(validationError));
        }

        return validationErrors.length === 0;
    }

    protected capitalize(label: string): string {
        const [first = '', ...others] = Array.from(label);

        return `${first.toUpperCase()}${others.join('')}`;
    }

    /**
     * The message of an error in the language of the form, its placeholders filled the way ICU fills them.
     */
    protected async formatError(validationError: ValidationError): Promise<string> {
        const property = validationError.property as P;
        const [message] = Object.values(validationError.constraints ?? {});
        const translation = await this.translator.translate(message, 'app-validators', this.locale);
        const label = await this.getPropertyLabel(property);
        const formatter = new IntlMessageFormat(translation, this.locale, undefined, { ignoreTag: true });

        return String(formatter.format({
            max: this.getMaxLength(property),
            Property: this.capitalize(label),
            property: label,
        }));
    }

    /** The label of each property, before its translation. */
    protected abstract getLabels(): Record<P, string>;

    /**
     * The rules the properties carry.
     */
    protected getRules(): ReturnType<ReturnType<typeof getMetadataStorage>['getTargetValidationMetadatas']> {
        return getMetadataStorage().getTargetValidationMetadatas(this.constructor, '', false, false);
    }

    protected readObject(value: unknown): Record<string, unknown> | null {
        return typeof value === 'object' && value !== null ? value as Record<string, unknown> : null;
    }
}
