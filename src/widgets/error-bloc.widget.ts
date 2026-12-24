/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

const LABELS: Record<number, Record<string, string>> = {
    404: {
        fr: 'Page introuvable',
        en: 'Page not found',
    },
    500: {
        fr: 'Erreur interne',
        en: 'Internal error',
    },
};

/**
 * An error of the chain, as the bloc details it.
 */
interface IErrorCause {
    code: string;
    message: string;
    name: string;
    stack: string;
}

/**
 * Error bloc: the HTTP code, the requested path and, when it is given, the detail of the error.
 */
export class ErrorBloc extends AbstractWidget {
    protected exception: Error | null = null;

    protected httpCode: number | null = null;

    protected path = '';

    async render(): Promise<string> {
        const french = this.context.locale === 'fr';
        const label = LABELS[this.httpCode ?? 0]?.[this.context.locale];
        return this.renderView('error', {
            httpCode: this.httpCode,
            label: label ?? (french === true ? 'Erreur' : 'Error'),
            description: this.bloc.rich('description'),
            path: this.path,
            urlLabel: french === true ? 'URL :' : 'URL:',
            causes: this.buildCauses(),
            homeLabel: french === true ? 'Retour à l\'accueil →' : 'Back to home →',
        });
    }

    /**
     * @param exception the error to detail, `null` to keep it from the visitor
     */
    setError(httpCode: number, path: string, exception: Error | null): this {
        this.httpCode = httpCode;
        this.path = path;
        this.exception = exception;
        return this;
    }

    /**
     * The error and the ones that caused it. The stack of an error carries its file and its line.
     */
    protected buildCauses(): IErrorCause[] {
        const causes: IErrorCause[] = [];
        let current: unknown = this.exception;
        while (current instanceof Error) {
            const code = (current as { code?: unknown }).code ?? '';
            causes.push({
                code: code === '' || code === 0 ? '' : ` #${String(code)}`,
                message: current.message,
                name: current.constructor.name,
                stack: current.stack ?? '',
            });
            current = current.cause;
        }
        return causes;
    }
}
