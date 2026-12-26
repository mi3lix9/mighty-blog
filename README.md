<img src="public/icon.svg" width="64" height="64" alt="">

# Mighty Blog

My portfolio and blog, in English, Arabic and Japanese. Everything I made is one list, and each piece plays on its own full screen instead of showing a screenshot. Posts are built, not written: each one is its own small world of 3D, charts and motion.

**First post:** [One server. One system.](src/posts/homelab) How [my homelab](https://github.com/mi3lix9/meteor-homelab) went from a stack of virtual machines to a single NixOS server.

## Run it

```sh
bun install
bun dev        # http://localhost:3000
bun check      # types and tests
VITE_SITE_URL=https://example.com bun run build  # plain HTML in dist/client, for any static host
```

`VITE_SITE_URL` is the blog's address. Without it the build works, but leaves out what search engines and shared links need: canonical and language links, share pictures and the sitemap.

## Host it with Docker

`compose.yaml` fits [my server](https://github.com/mi3lix9/meteor-homelab): Traefik at home and a Cloudflare Tunnel, through DockFlare, from outside. It expects their two networks, `traefik` and `cloudflare-net`.

```sh
cp .env.example .env           # set BLOG_HOST
docker compose up -d --build   # run it again after git pull, or after changing BLOG_HOST
```

Without Traefik, the image runs anywhere:

```sh
docker build --build-arg VITE_SITE_URL=https://example.com -t mighty-blog .
docker run -d --restart unless-stopped -p 8080:8080 mighty-blog
```

## Add a post

```sh
bun new-post my-post
```

This makes a small working post. A post is a folder in `src/posts`, and adding the folder is enough:

| File | What it holds |
|---|---|
| `meta.ts` | Title, date, and its colour on the home page |
| `Cover.tsx` | What plays on the home page, instead of a photo |
| `Post.tsx` | The post. It can look and behave however it likes |
| `post.css` | Its styles |
| `copy/en.ts`, `ar.ts`, `ja.ts` | Its words. All three share one type, so a missing translation is a type error |

`meta.ts` also has a `search` title and description. Write them in the words people search for. When the post is ready, run `bun share-images` next to `bun dev` to make its share pictures.

## Add a project

Add one file to `src/work/projects`. It holds the project's colour, link, words in three languages, and a small demo. The demo gets `active`, which is true while it fills the screen. `useSequence` plays it step by step.

`pin` puts a project first. Everything else is sorted by date.

## Shared pieces

In `src/kit`:

| Piece | Use it to |
|---|---|
| `ScrollStory` | Put text on one side and a stage that stays in view on the other. `useStory().progress` drives any animation |
| `DataTable` | Show sortable data, and let a row control something else on the page |
| `Choice` | Switch between a few views of the same thing |
| `CountUp` | Count to a number when it is first seen |
| `LocaleSwitch` | Link to the same page in the other languages |

## Built with

TanStack [Start](https://tanstack.com/start), [Router](https://tanstack.com/router), [Table](https://tanstack.com/table), [Charts](https://tanstack.com/charts) and [Hotkeys](https://tanstack.com/hotkeys), React Three Fiber, and Motion.

Fonts: IBM Plex Sans Arabic, Sans JP and Mono, Lalezar, and Dela Gothic One, all under the SIL Open Font License. The post's colour themes come from [Omarchy](https://omarchy.org).
