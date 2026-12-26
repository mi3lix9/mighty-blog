<img src="public/icon.svg" width="64" height="64" alt="">

# Mighty Blog

A blog where posts are built, not written. Each post is its own small world of 3D, charts, tables and motion, in English, Arabic and Japanese.

**First post:** [One server. One system.](src/posts/homelab) How [my homelab](https://github.com/mi3lix9/meteor-homelab) went from a stack of virtual machines to a single NixOS server.

## Run it

```sh
bun install
bun dev        # http://localhost:3000
bun check      # types and tests
bun run build  # plain HTML in dist/client, for any static host
```

## Add a post

```sh
bun new-post my-post
```

This makes a small working post. A post is a folder in `src/posts`, and adding the folder is enough:

| File | What it holds |
|---|---|
| `meta.ts` | Title, date, and the colours of its band on the home page |
| `Cover.tsx` | A live cover, instead of a photo |
| `Post.tsx` | The post. It can look and behave however it likes |
| `post.css` | Its styles |
| `copy/en.ts`, `ar.ts`, `ja.ts` | Its words. All three share one type, so a missing translation is a type error |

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
