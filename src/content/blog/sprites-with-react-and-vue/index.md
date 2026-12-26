---

title: Type-Safe SVG Sprites with React and Vue.js
description: Reference individual icons from one svgforge-ng sprite in React and Vue.js with one Icon component that renders the whole <svg> tag — type-safe via the generated icons.d.ts of the svgforge-ng types plugin.
pubDate: 2026-12-25
updatedDate: 2026-12-25
heroImage: ./sprites-react-vue.svg
tags:

- tutorial
- svg
- react
- vue

---

An svgforge-ng sprite holds every icon in a single SVG file. In React and
Vue.js you therefore reference an individual icon not by importing it,
but by the sprite URL plus a fragment carrying the shape id:

```text
/sprites/sprite.symbol.svg#weather-clear
```

The sprite file lives under `public/sprites/`, for example, and is served
by the dev server at `/sprites/`. The part before `#` is the sprite file,
the part after it the id of the icon you want.

On top of the component itself, the article shows the svgforge-ng `types`
plugin (new in 0.9.4): it generates an `icons.d.ts` with the union of all
icon names, so the `name` prop can be typed instead of `string` — with
autocomplete and a compile-time error on a typo.

## Render with React

The component returns the whole `<svg>`/`<use>` tag; the caller only passes
the icon name:

```tsx
export function Icon({ name }: { name: string }) {
	return (
		<svg aria-hidden="true" className={`icon icon-${name}`}>
			<use href={`/sprites/sprite.symbol.svg#${name}`} />
		</svg>
	);
}
```

```tsx
<Icon name="weather-clear" />;
```

The sprite URL sits inside the component; change that one line if you
serve the sprite from another location or use another sprite mode.

Control the size through CSS, for example:

```css
.icon {
	width: 1.5rem;
	height: 1.5rem;
}
```

## Render with Astro

In Astro the same helper is a component file that renders to static HTML at
build time — no hydration, no client-side JavaScript:

```astro
---
interface Props {
	name: string;
	class?: string;
}

const { name, class: className } = Astro.props;
---
<svg
	aria-hidden="true"
	focusable="false"
	class:list={["icon", `icon-${name}`, className]}
>
	<use href={`/sprites/sprite.symbol.svg#${name}`} />
</svg>
```

Astro has no global component registry, so it is imported once per file:

```astro
---
import Icon from "../components/Icon.astro";
---

<Icon name="weather-clear" />
```

`class:list` merges the optional class, so the rendered markup carries the
same `icon icon-weather-clear` classes as the React version.

## Vue.js

In Vue.js the same component is a single-file component whose template
is the whole `<svg>` tag and carries the same `icon icon-<name>` classes
as the React version. `href` is computed from the name; `class` is
optional. The icon is always decorative (`aria-hidden`): an accessible
name belongs to the surrounding text or control, not to the `<svg>` —
in particular, an icon-only button carries the label itself:

```vue
<script setup lang="ts">
import { computed } from "vue";

interface Props {
	name: string;
	class?: string;
}

const props = defineProps<Props>();

const href = computed(() => `/sprites/sprite.symbol.svg#${props.name}`);
</script>

<template>
  <svg
    :class="['icon', `icon-${props.name}`, props.class]"
    aria-hidden="true"
    focusable="false"
  >
    <use :href="href" />
  </svg>
</template>
```

Usage is `<Icon name="weather-clear" />` (with an extra class:
`<Icon name="weather-clear" class="large" />`). In an icon-only button
the button gets the label, the icon stays unlabelled:

```vue
<button type="button" aria-label="Search">
  <Icon name="search" />
</button>
```

## `stack` and `view` sprites

With `stack` and `view` sprites the fragment selects a whole picture
instead of a `<symbol>`. The component then returns an `<img>` tag
instead of an `<svg>` tag — in React:

```tsx
export function Icon({ name }: { name: string }) {
	return (
		<img
			src={`/sprites/sprite.stack.svg#${name}`}
			alt=""
			width="24"
			height="24"
		/>
	);
}
```

and in Vue.js `<img :src="`/sprites/sprite.stack.svg#${name}`" alt=""
width="24" height="24" />` in the template.

Point the sprite URL at the matching file, for example
`/sprites/sprite.stack.svg` instead of `/sprites/sprite.symbol.svg`.

## Icon names

Pass the shape id as the argument — the name svgforge-ng stored the icon
under in the sprite, such as `weather-clear` or, for nested paths,
`actions--new`. The ids are listed on the sprite's preview page
(`sprite.symbol.html`).

### Autocomplete with a generated `icons.d.ts`

The names are plain strings, so mistyping one only fails at runtime.
A svgforge-ng plugin can generate an `icons.d.ts` file that lists every icon
name as a TypeScript literal union, giving you IDE autocomplete and
compile-time checking.

**New in svgforge-ng 0.9.4** — the built-in `types` plugin is off by
default; it is enabled per config, as below.

### Enabling the types plugin

Add the plugin to your sprite config and run the CLI with `--config`:

```json
{
	"$schema": "https://raw.githubusercontent.com/svgforge/svgforge-ng/refs/heads/main/schema/svgforge-config.schema.json",
	"inputDir": "assets/icons",
	"dest": "public/sprites",
	"mode": {
		"symbol": {
			"sprite": "sprite.symbol.svg",
			"example": true
		}
	},
	"plugins": { "types": { "file": "../../src/types/icons.d.ts" } }
}
```

```bash
npx svgforge-ng --config sprite.config.json
```

`inputDir` anchors the icon ids: `assets/icons/weather-clear.svg` becomes
`weather-clear`, not `assets--icons--weather-clear`.

The `types` plugin scans every shape id in the sprite and writes a literal
union type to `src/types/icons.d.ts`. The `file` path is resolved below
`dest`, so the `../../` walks out of `public/` — the declaration is only
needed for type checking and should not be deployed. Re-run the build
whenever you add or remove icons so the type stays in sync.

The generated file looks like this:

```ts
// src/types/icons.d.ts — generated by the svgforge-ng types plugin
export type IconId =
	"weather-clear" | "weather-rain" | "actions--new" | "search";
```

Wire it into the components above — only the `name` prop type changes, from
`string` to `IconId`. In React:

```tsx
import type { IconId } from "../types/icons";

// only the prop type changes, the body stays as above
export function Icon({ name }: { name: IconId }) {
```

in Vue.js and in Astro.js the same applies to the prop:

```ts
import type { IconId } from "../types/icons";

interface Props {
	name: IconId;
	class?: string;
}
```

Autocomplete then suggests the icon names, and a typo becomes a compile-time
error:

```tsx
// Autocomplete suggests "weather-clear", "weather-rain", ...
<Icon name="weather-clear" />;
// Type error: Argument of type '"weather-clea"' is not assignable to
// parameter of type 'IconId'.
<Icon name="weather-clea" />;
```

One sprite, one component per framework, one name per icon — that is
all it takes to use the same icon set in React and Vue.js apps.
