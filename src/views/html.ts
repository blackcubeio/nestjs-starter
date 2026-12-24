/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

/**
 * The value of an attribute: `true` writes the attribute alone, `false` and `null` leave it out.
 */
export type IHtmlAttribute = string | boolean | null;

const VOID_TAGS = ['img', 'input', 'link', 'meta'];

/**
 * Writes HTML as `Yiisoft\Html\Html` of the Yii starter does: a text keeps its quotes, the value of an attribute has
 * them encoded (`&quot;`, `&apos;`).
 */
export class Html {
    /**
     * A text of the page (`Html::encode()`): `&`, `<` and `>` are encoded.
     */
    static encode(content: string): string {
        return content
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;');
    }

    /**
     * The value of an attribute (`Html::encodeAttribute()`): the quotes are encoded too.
     */
    static encodeAttribute(value: string): string {
        return this.encode(value)
            .replaceAll('"', '&quot;')
            .replaceAll('\'', '&apos;');
    }

    /**
     * A tag with its attributes in the order they are given; `content` is written as it is.
     */
    static tag(name: string, attributes: Record<string, IHtmlAttribute>, content = ''): string {
        let html = `<${name}`;

        for (const [attribute, value] of Object.entries(attributes)) {
            // The value, along with the "=" character, is omitted when the value is the empty string
            if (value === true || value === '') {
                html += ` ${attribute}`;
            } else if (typeof value === 'string') {
                html += ` ${attribute}="${this.encodeAttribute(value)}"`;
            }
        }
        html += '>';

        if (VOID_TAGS.includes(name) === false) {
            html += `${content}</${name}>`;
        }

        return html;
    }
}
