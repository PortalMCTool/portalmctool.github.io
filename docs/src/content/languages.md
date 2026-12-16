---
title: Languages
icon: lucide/languages
---

# Languages

Packs define custom names and messages in `assets/<namespace>/lang/<locale>.json` (such as `en_us.json` or
`vi_vn.json`). Portal converts them into two outputs: **Geyser Java locale overrides** (`locales/<locale>.json`)
and **Bedrock resource pack text files** (`texts/languages.json` and `texts/<Locale>.lang`). It is on by
default; turn it off with `convert.languages: false` in
[`config.yml`](../plugin/configuration.md#convert) or `--no-languages` on the
[command line](../manual/command-line.md#options).

## How translations reach a Bedrock player

Bedrock and Geyser resolve text in two places, so Portal writes both:

| Output | Where it goes | What it covers |
|---|---|---|
| `locales/<locale>.json` | Geyser's `locales/overrides/` | Every Java `TranslatableComponent` sent by the server (chat, item names, lore, titles, boss bars, scoreboards, container titles), translated by Geyser in each player's locale — including locales Bedrock does not ship, such as `vi_vn`. |
| `pack/texts/languages.json` and `pack/texts/<Locale>.lang` | Inside the `.mcpack` | Bedrock client-side strings and translation keys referenced by Bedrock items or blocks, for the 29 locales Bedrock supports. |

When [fonts](fonts.md) are also converted with remapping on, Portal applies the `minecraft:default` font remap
to every translated value before writing it. Custom emoji or icons embedded inside `lang/*.json` therefore
render on Bedrock even after Geyser resolves a `TranslatableComponent`.

## Merging and Bedrock locale rules

- **Namespaces**: for the same locale, `minecraft` is read first and every other namespace follows in
  alphabetical order. When two namespaces define the same key with different values, the later one wins and a
  warning is recorded. `deprecated.json` is ignored.
- **Invalid entries**: malformed JSON files, non-object files, empty keys and non-string values (`null`,
  numbers, objects, arrays) are skipped with a warning so Geyser never fails to parse an override file.
- **Bedrock locales**: Java locale codes are mapped to Bedrock's 29 built-in locales (for example `en_us` →
  `en_US`, `zh_cn` → `zh_CN`, `no_no` → `nb_NO`). Locales Bedrock does not ship (such as `vi_vn`) are still
  written to `locales/<locale>.json` for Geyser. Whenever `pack/texts/` is written, `en_US` is always included
  in `texts/languages.json` as Bedrock's required fallback.
- **`.lang` formatting**: line breaks are escaped as literal `\n`, and comment sequences (`\t#`, `##`) are
  neutralized so Bedrock does not truncate values. Keys containing `=`, line breaks or a leading `#` cannot be
  written to Bedrock `.lang` and are skipped with a warning (they stay in Geyser's JSON overrides).

## Safe installation in Geyser

Unlike item and block mappings, Geyser reads Java locale overrides from one file per locale
(`locales/overrides/<locale>.json`), which may already contain entries an administrator added by hand.

When `geyser.install: true`, Portal tracks the keys it owns in `plugins/Portal/managed_locales.json`:

- Existing keys that Portal did not add are preserved across conversions.
- Keys that a pack removes (or all Portal keys when `convert.languages: false`) are cleaned up without
  touching manual entries.
- If a file ends up empty after removing Portal's keys, Portal deletes it.

Geyser loads `locales/overrides/` when it starts, so **restart the server or proxy running Geyser** after a
conversion that changed languages. See [Geyser](../plugin/geyser.md).
