/**
 * @copyright 2010-2027 Blackcube - Philippe Gaultier
 * @license https://www.blackcube.io/license
 * @link https://www.blackcube.io
 */

import { AbstractWidget } from './abstract.widget';

/**
 * A media of a hosting service in its player.
 */
interface IPlayer {
    /** The height of a sound player in pixels; `null` for a video, on 16:9. */
    height: number | null;
    name: string;
    url: string;
}

const YOUTUBE = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]+)/;
const VIMEO = /(?:vimeo\.com\/(?:video\/)?|player\.vimeo\.com\/video\/)(\d+)/;

/**
 * Media bloc: a video or a sound of a hosting service, embedded in its player.
 */
export class Media extends AbstractWidget {
    async render(): Promise<string> {
        const url = this.bloc.html('url');
        const title = this.bloc.html('title');
        const description = this.bloc.rich('description');
        const player = url === '' ? null : this.player(url);
        return this.renderView('media', {
            player,
            playerTitle: title === '' ? player?.name : title,
            hasCaption: title !== '' || description !== '',
            title,
            description,
        });
    }

    /**
     * A value as `urlencode()` of PHP writes it: a space as `+`, everything but letters, digits, `-`, `_` and `.`
     * as `%XX`.
     */
    protected encodeUrl(value: string): string {
        return encodeURIComponent(value)
            .replace(/[!'()*~]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
            .replaceAll('%20', '+');
    }

    protected player(url: string): IPlayer {
        const youtube = YOUTUBE.exec(url);
        const vimeo = VIMEO.exec(url);
        let player: IPlayer = { name: 'unknown', url, height: null };
        if (youtube !== null) {
            player = { name: 'youtube', url: `https://www.youtube.com/embed/${youtube[1]}`, height: null };
        } else if (vimeo !== null) {
            player = { name: 'vimeo', url: `https://player.vimeo.com/video/${vimeo[1]}`, height: null };
        } else if (url.includes('open.spotify.com') === true) {
            player = { name: 'spotify', url: url.replaceAll('open.spotify.com/', 'open.spotify.com/embed/'), height: 152 };
        } else if (url.includes('soundcloud.com') === true) {
            player = {
                name: 'soundcloud',
                url: `https://w.soundcloud.com/player/?url=${this.encodeUrl(url)}&color=%231a66b3&auto_play=false`,
                height: 166,
            };
        }
        return player;
    }
}
