/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

const HEADING_CLASSES: Record<number, string> = {
    1: 'text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight leading-none',
    2: 'text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-none',
    3: 'text-2xl md:text-3xl font-semibold tracking-tight',
    4: 'text-xl font-semibold tracking-tight',
    5: 'text-lg font-semibold tracking-tight',
    6: 'text-base font-semibold tracking-tight',
};

/**
 * Tailwind classes of the headings, by level: `headingClass(level)` in a view.
 */
export class HeadingClass {
    static level(level: number): string {
        return HEADING_CLASSES[level] ?? 'text-base font-semibold tracking-tight';
    }
}
