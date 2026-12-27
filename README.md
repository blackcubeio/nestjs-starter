# Blackcube Demo — NestJS

Demonstration application for [Blackcube CMS](https://www.blackcube.io) on NestJS. Use as a starting point.

[![License](https://img.shields.io/badge/license-BSD--3--Clause-blue.svg)](LICENSE.md)

## What this is

A **starter** — a point of departure, not a framework to follow.

Blackcube gives you **content**: structured entities ([dcore](https://github.com/blackcubeio/nodejs-dcore)) and routing
that hands each public URL to your code ([ssr](https://github.com/blackcubeio/nodejs-ssr),
[nestjs-cms](https://github.com/blackcubeio/nestjs-cms)). It ships no theme and no templates. This is not WordPress.

Everything under `src/` and `views/` — handlers, views, helpers, widgets — is just **one example** of how to render
that content, here to get you running. **Modify it, replace it, or throw it away** and build the site you need. There
is no required structure and no rendering model to respect: the content comes from Blackcube, every choice about how
to display it is yours.

## What's included

Example handlers, ready to adapt or replace:

| Handler               | Route           | Role                                                     |
|-----------------------|-----------------|----------------------------------------------------------|
| `LandingHandler`      | `landing`       | landing page                                             |
| `PageHandler`         | `page`          | page with a sidebar, previous/next and table of contents |
| `ContactHandler`      | `contact`       | page with the contact form, sent by mail                 |
| `NotFoundHandler`     | `not-found`     | 404 error page                                           |
| `ServerErrorHandler`  | `server-error`  | 5xx error page                                           |
| `RedirectLangHandler` | `redirect-lang` | language redirect at the root (`/` -> `/fr`)             |

Alongside them: the Eta views (`views`), the bloc widgets (`src/widgets`), the helpers (`src/helpers`), the contact
form (`src/forms`) and the front (`src/assets/app`: Aurelia in enhance mode, Tailwind). All of it is a starting point —
keep what fits, change the rest.

The pages, the views and the front are the ones of the [Yii starter](https://github.com/blackcubeio/starter): on the
same database, both write the same HTML.

## Related starters

This starter exists on five technologies, on the same database and the same content:

| Starter | |
|---|---|
| [Yii](https://github.com/blackcubeio/starter) | PHP, Yii3, PHP views. It creates the tables, imports the sample content and carries the admin panel |
| [Slim](https://github.com/blackcubeio/slim-starter) | PHP, Slim 4, Twig templates |
| [Laravel](https://github.com/blackcubeio/laravel-starter) | PHP, Laravel, Blade views |
| [Rust](https://github.com/blackcubeio/rust-starter) | Rust, axum, Sailfish templates |

## Requirements

- Node.js 26
- MySQL / MariaDB: the database of a Blackcube CMS, with its tables and its content
- The files of the contents (images, icons)

## Installation

```sh
npm install
cp .env.example .env
```

| Variable                | Role                                                                                 |
|-------------------------|--------------------------------------------------------------------------------------|
| `APP_PORT`              | Port the application listens on (default `3000`)                                     |
| `APP_DEBUG`             | `true` reads the views again at each request and details the errors                  |
| `APP_TIMEZONE`          | Time zone the publication dates of the contents are compared in, a name the database server knows (default: the one of that server) |
| `DB_HOST`               | Host of the database                                                                 |
| `DB_PORT`               | Port of the database                                                                 |
| `DB_DATABASE`           | Name of the database                                                                 |
| `DB_USER`               | User of the database                                                                 |
| `DB_PASSWORD`           | Password of the database                                                             |
| `DB_TABLE_PREFIX`       | Prefix of the tables, when they have one                                             |
| `FILESYSTEM_LOCAL_PATH` | Absolute path of the files of the contents                                           |
| `MAILJET_ENABLED`       | `true` sends the messages of the contact form                                        |
| `MAILJET_FROM`          | Sender of the mails                                                                  |
| `MAILJET_TO`            | Address the contact messages are sent to                                             |
| `MAILJET_API_KEY`       | Key of the Mailjet API                                                               |
| `MAILJET_API_SECRET`    | Secret of the Mailjet API                                                            |

This starter does not create the tables: they are the ones the migrations of `blackcube/dcore` create. The
[Yii starter](https://github.com/blackcubeio/starter) creates them and imports a sample content
(`php yii.php migrate:up`, `php yii.php app:seed`); this starter then reads the same database.
`FILESYSTEM_LOCAL_PATH` is the folder the panel stores the files in (`data/files` of the Yii starter).

## Build and run

```sh
npm run build        # server: dist/
npm run start        # node dist/main.js
```

The built front is in the repository (`src/assets/app/dist-vite`, `src/assets/app/dist-webpack`). After a change in
`src/assets/app/src` or in the classes of a view:

```sh
npm run dist-clean   # front: vite and webpack builds
```

The application listens on `127.0.0.1` and is meant to sit behind a proxy that forwards `Host`, `X-Forwarded-Proto`
and `X-Forwarded-For`. It is started from its own folder: the views, the built front and the cache of the derived
images are read under it.

## Administration

This starter has no administration panel. The content is managed with
[dboard](https://github.com/blackcubeio/dboard), on the same database: the
[Yii starter](https://github.com/blackcubeio/starter) carries it, the
[Slim](https://github.com/blackcubeio/slim-starter) and [Laravel](https://github.com/blackcubeio/laravel-starter)
starters run it through `blackcube/dboard-bridge`.

## Configuration

The CMS is mounted by `CmsModule` of `@blackcube/nestjs-cms` (`src/app.module.ts`): the database, the files of the
contents, the routing of the pages, the special routes, the cache of the derived images and the CSRF token are the
module's.

```typescript
const cmsModule = CmsModule.forRoot({
    defaultLocale: DEFAULT_LOCALE,
    excludedPrefixes: [
        'assets/',
    ],
    xeo: true,
    mdAlternate: true,
});
```

The handlers are the providers of `AppModule`: `CmsModule` finds them by their `@RoutingHandler`.

## Layout

| Path             | Content                                                             |
|------------------|---------------------------------------------------------------------|
| `src/handlers`   | One handler per type of page, routed by `@blackcube/nestjs-cms`     |
| `src/widgets`    | One widget per bloc: it computes its values and renders its view    |
| `src/helpers`    | Reading of the blocs, mapping of the elastic schemas to the widgets |
| `src/layout`     | Head and scripts of the page: SEO tags, built assets                |
| `src/forms`      | Forms: a model, its rules, its errors in the language of the visitor |
| `src/i18n`       | Texts of the interface, read in the database                        |
| `src/views`      | Eta engine, helpers of the views, HTML encoding                     |
| `src/assets/app` | Front: Aurelia in enhance mode, Tailwind                            |
| `views`          | Eta views: layouts, pages, widgets, partials, mails                 |

## Writing a handler

A handler is a provider whose method answers a route of the CMS: the type of a content names the route.

```typescript
@Injectable()
export class LandingHandler extends AbstractCmsHandler {
    @RoutingHandler({ route: 'landing' })
    @Render('landing/index')
    async handle(
        @CmsContentOrTag() element: Entities.Content | Entities.Tag,
        @Req() request: ISsrRequest,
    ): Promise<Record<string, unknown>> {
        return await this.renderPage(await this.openPage(request, element));
    }
}
```

`@RoutingHandler`, `@CmsContentOrTag` and `@CmsException` are the contract of `@blackcube/nestjs-cms`.
`AbstractCmsHandler` is the example: it opens the page (language, widgets of the blocs) and gives the view its header,
its hero, its blocs, its footer and its layout.

### Error handlers

```typescript
export class NotFoundHandler extends AbstractErrorHandler {
    @RoutingHandler({ route: 'not-found', errorCode: HttpStatus.NOT_FOUND })
    @Render('not-found/index')
    async handle(/* … */): Promise<Record<string, unknown>> { /* … */ }
}

export class ServerErrorHandler extends AbstractErrorHandler {
    @RoutingHandler({ route: 'server-error', errorCodesRange: [500, 599] })
    @Render('server-error/index')
    async handle(/* … */): Promise<Record<string, unknown>> { /* … */ }
}
```

An error is handed to the handler that names its code, with the content of the type its route names: an unknown url
is answered by `NotFoundHandler`. `@CmsException()` gives the handler the exception.

## Writing a widget

A widget reads its bloc with `ElasticReader` and gives its values to its view; the markup and its classes are in the
view.

```typescript
export class Cta extends AbstractWidget {
    async render(): Promise<string> {
        return this.renderView('cta', {
            level: this.bloc.headingLevel(),
            title: this.bloc.html('title'),
            description: this.bloc.rich('description'),
            button: await this.bloc.link(),
        });
    }
}
```

It is then named by its schema in `src/helpers/elastic-to-widget.ts`.

## Writing a view

The views are [Eta](https://eta.js.org) templates. The view of a widget reads its values on `it`:

```eta
<section>
<% if (it.title !== '') { %>
    <h<%= it.level %> class="<%= headingClass(it.level) %>"><%~ it.title %></h<%= it.level %>>
<% } %>
<% if (it.button !== null) { %>
    <a class="cta" href="<%= it.button.url %>"><%~ encode(it.button.label) %></a>
<% } %>
</section>
```

- `<%= value %>` is encoded for an attribute; `<%~ html %>` is written as it is. Both write nothing for `null` and
  `undefined`.
- `encode(text)` encodes a text and keeps its quotes; `attr(name, value)` writes an attribute, nothing without a value;
  `classes(...values)` joins the classes that are not `false`; `headingClass(level)` gives the classes of a heading.
- `partial(name, values)` writes a view of `views/partials`. A partial names its parameters on its first lines and
  receives nothing else, where `include()` of Eta adds the values of the caller.
- The control tags are at the start of their line: the line leaves no trace in the page.

## Writing a form

A form is a model: its properties carry the rules of
[class-validator](https://github.com/typestack/class-validator), the rule closest to the property being checked first.

```typescript
export class ContactForm extends AbstractForm<IContactProperty> {
    @MaxLength(255, { message: FormMessage.MAX_LENGTH })
    @IsEmail({}, { message: FormMessage.EMAIL })
    @IsNotEmpty({ message: FormMessage.REQUIRED })
    email: string | null = null;
}
```

`load(body)` fills it from a request, `validate()` checks it, `getContact()` gives what the visitor sent. The view reads
the names, the labels, the error and the attributes `required` and `maxlength` of a field from the same rules. The
messages are the keys of the translations of the category `app-validators`.

## Mails

The mails are sent by [`@blackcube/nestjs-mailjet`](https://github.com/blackcubeio/nestjs-mailjet): a mail is three Eta
files in `views/emails/<locale>`, its subject, its HTML and its text. With `MAILJET_ENABLED=false` they are written in
the log.

## Special routes

Answered by `@blackcube/nestjs-cms`, no code needed:

| Route | Content-Type | Source |
|---|---|---|
| `/sitemap.xml` | `application/xml` | Active CMS slugs with sitemap metadata |
| `/robots.txt` | `text/plain` | GlobalXeo "Robots" entry |
| `/llms.txt` | `text/plain` | LlmMenu navigation tree |
| `/llms-full.txt` | `text/plain` | LlmMenu tree with full markdown content |
| `/{slug}.md` | `text/markdown` | Markdown export of any CMS page |
| Redirects | 301/302 | Slugs with a target URL |

## Stack

- [@blackcube/dcore](https://github.com/blackcubeio/nodejs-dcore) — data layer (entities, slugs, SEO)
- [@blackcube/ssr](https://github.com/blackcubeio/nodejs-ssr) — server-side routing and rendering
- [@blackcube/nestjs-cms](https://github.com/blackcubeio/nestjs-cms) — the CMS as a NestJS module
- [@blackcube/nestjs-mailjet](https://github.com/blackcubeio/nestjs-mailjet) — mails

## License

BSD-3-Clause. See [LICENSE.md](LICENSE.md).

## Author

Philippe Gaultier <philippe@blackcube.io>
