/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { Dcore } from '@blackcube/dcore';
import { Connection, Query } from '@blackcube/query';
import { Injectable } from '@nestjs/common';

const MEMORY_KEY = 'starter.translator';

/**
 * The texts of the interface, read in the tables the Yii starter translates from (`yii_source_message` and
 * `yii_message`): the messages of a category in a language are read once for a request.
 */
@Injectable()
export class Translator {
    constructor(
        private readonly connection: Connection,
    ) {
    }

    /**
     * The translation of a message, the message itself when the category has none in this language.
     */
    async translate(id: string, category: string, locale: string): Promise<string> {
        const messages = await this.readMessages(category, locale);

        return messages.get(id) ?? id;
    }

    protected async readMessages(category: string, locale: string): Promise<Map<string, string>> {
        const memory = Dcore.memory();
        const memoryKey = `${MEMORY_KEY}.${category}.${locale}`;
        let messages = (memory?.get(memoryKey) ?? null) as Map<string, string> | null;

        if (messages === null) {
            messages = new Map<string, string>();

            const rows = await new Query(this.connection)
                .select([
                    'message_id',
                    'translation',
                ])
                .from({ ts: '{{%yii_source_message}}' })
                .innerJoin({ td: '{{%yii_message}}' }, 'td.[[id]] = ts.[[id]]')
                .andWhere({
                    locale,
                    category,
                })
                .all() as Array<Record<string, unknown>>;

            for (const row of rows) {
                if (row.translation !== null && row.translation !== undefined) {
                    messages.set(String(row.message_id), String(row.translation));
                }
            }
            memory?.set(memoryKey, messages);
        }

        return messages;
    }
}
