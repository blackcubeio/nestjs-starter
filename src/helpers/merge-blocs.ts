/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import type { ElasticReader } from './elastic-reader';

/**
 * Gathers the consecutive blocs that share a schema and are flagged as grouped.
 */
export class MergeBlocs {
    /**
     * @returns the blocs in their order, in runs: a run of several blocs is a group
     */
    static merge(blocs: ElasticReader[]): ElasticReader[][] {
        const runs: ElasticReader[][] = [];
        let openRun: ElasticReader[] | null = null;

        for (const bloc of blocs) {
            const grouped = bloc.flag('group');

            if (grouped === true && openRun !== null && openRun[0].schemaId() === bloc.schemaId()) {
                openRun.push(bloc);
            } else {
                const run = [bloc];

                runs.push(run);
                openRun = grouped === true ? run : null;
            }
        }

        return runs;
    }
}
