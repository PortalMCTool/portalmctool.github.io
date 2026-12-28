---
title: Architecture
icon: lucide/blocks
---

# Architecture

## Modules

| Module | Artifact | What it holds |
|---|---|---|
| `shared` | `portal-shared` | Java pack records in `dev.portal.types`, `PortalGson` and the custom entity protocol in `dev.portal.protocol`. |
| `icon-render` | `portal-icon-render` | A software renderer that draws a model as a Java inventory slot would (`IconRenderer`). No window, deterministic, thread-safe. |
| `core` | `portal-core` | The converter: reading packs, vanilla assets, models and textures, building items, writing the Bedrock pack, fonts, languages, sounds, `.mcpack`. |
| `plugin-paper` | not published | The Paper plugin `Portal`: config, `/portal`, Geyser install, text rewriting with PacketEvents. Ships as `Portal-<version>.jar`. |
| `extension-geyser` | not published | Portal-Geyser verifies font pages and handles crossbow charge timing, elytra textures, [display entities](../plugin/displays.md) and [custom entities](../content/custom-entities.md). Ships as `Portal-Geyser-<version>.jar`. |

```mermaid
flowchart LR
    shared -- api --> icon-render
    shared -- api --> core
    shared -. ModelProtocol sources .-> extension-geyser
    icon-render -- implementation --> core
    core -- implementation --> plugin-paper
```

`icon-render` is internal to `core`: the plugin must not depend on it directly. `paper-api` and PacketEvents
are `compileOnly` in the plugin; Gson is provided by Paper at runtime and not bundled.

## `core` packages

| Package | Role |
|---|---|
| `dev.portal.core` | `Diagnostics`: every problem is recorded here instead of thrown. |
| `.pack` | `JavaPack` opens a zip or folder and merges overlays (`OverlayPackSource` reads several sources as one); `PackFormats` maps formats and versions both ways; `PackVersion` picks the version and format of a conversion (`pack_format`, or an override); `PackFetcher` downloads a pack from an https link. |
| `.config` | `ContentConfig` reads a `portal.json` (defaults, `modern` entries, `legacy` entries) and can consult another config below it (`withFallback`); `ContentConfigException` when a file cannot be used. |
| `.vanilla` | `MojangAssets` downloads, verifies and caches the client jar's assets; `VanillaAssets`. |
| `.assets` | `Assets`: pack first, vanilla second. |
| `.scan` | `PackScanner` finds definitions and legacy overrides, `ScanResult`. |
| `.build` | `ItemBuilder` turns sources into `ItemData` (`DefinitionFlattener`, `LegacyFlattener`); `VanillaItems` gives each item its vanilla item. |
| `.armor` | `EquipmentAsset` reads an equipment asset (`equipment/`, or `models/equipment/` for 1.21.2–1.21.3); `ArmorTexture` composes and tints its layers. |
| `.model` | `ModelResolver` follows parents; `ModelLoader` loads textures. |
| `.texture` | `TextureLoader`, atlases, layer composition, animation. |
| `.block` | `BlockScanner` finds the block states a pack shows differently from vanilla (`CustomBlocks`); `BlockStates` is the bundled list of every block state (`java_blocks.json`); `BlockTints` gives the colour of a tinted face. |
| `.font` | `FontConverter` builds glyph sheets and `FontRemap`. `HexSheets` allocates optional colour sets on free pages and `HexLayout` records their order. |
| `.lang` | `LangConverter`: `assets/<ns>/lang/*.json` to Geyser locale overrides (`locales/*.json`) and Bedrock `texts/*.lang`, with font remaps applied (`LangPack`). |
| `.sound` | `SoundConverter`: `sounds.json` to Bedrock sound definitions and audio files (`SoundPack`); `SoundTable` is the bundled copy of Geyser's sound table (`geyser_sounds.json`). |
| `.write` | `BedrockConverter` writes the pack and the item and block mappings; `McpackWriter` zips it. |
| `.write.nativeentity` | Reads Blockbench geometry and keyframes, builds the texture atlas and controls tint and bone visibility. |

## Principles

- **Bad input never aborts.** A broken file is a warning in `Diagnostics` and is skipped. Only a missing or
  invalid `pack.mcmeta` throws (`PackException`).
- **Follow the game, not the old converter.** Model merging, animation frames, atlas renames, icon placement
  and lighting follow the decompiled Java client. The old Furnace converter is a reference only.
- **Whole or nothing per variant.** A variant is converted in memory first and written only if every state
  converts.
- **Blocking calls stay off the server thread.** Downloads, image decoding and file writes block; the plugin
  runs them on its own thread.
- **Reproducible output.** The `.mcpack` has entries in name order with a fixed timestamp. Only the manifest
  UUIDs change per run, on purpose (Bedrock caches packs by UUID).

## The plugin

```text
dev.portal.plugin            PortalPlugin, PortalConfig (checked config.yml)
dev.portal.plugin.convert    ConvertRequest, ConvertService, ConvertReport, GeyserInstaller
dev.portal.plugin.provider   Providers, PackSourceProvider, ContentProvider, ItemsAdderProvider, NexoProvider, DatapackProvider, ModelProvider
dev.portal.plugin.font       FontRemapTable, ComponentRewriter, HexText
dev.portal.plugin.packet     PacketRewriteListener, ItemTextRewriter, SignTextRewriter, BedrockDetector, FontSessions
dev.portal.plugin.command    PortalCommand, ConvertArguments
dev.portal.plugin.entity     ModelBridge, ModelStream, ModelViewers, EntityModel
```

`ConvertArguments` parses `convert` and `export` into a `ConvertRequest` with a single source, optional
provider order, config name and version. `PortalPlugin` captures plugin data folders on the server thread.
On the `ConvertService` worker, `Providers` resolves the source and its fallback folders. Once the source
and vanilla assets are open, `ProviderInput` chains the selected metadata using `ContentConfig.withFallback`.
`DatapackProvider` resolves folders and exclusions. `DatapackScanner` uses the target Minecraft data
format for overlays and combines recipes, loot tables and literal stacks from `DatapackFunction`.
Both commands use the same resolution rules.
`convert` and `ConvertArguments` have no Bukkit types, so they are tested
without a server. The packet listener checks the packet
type and whether the player is on Bedrock (Floodgate, then Geyser, through reflection) before decoding
anything, so Java players cost one lookup per handled packet. Ordinary remapping uses a
65,536-bit set per font.

For [HEX and Vietnamese text](../content/hex.md), the `hex` section in `font_remap.json` binds
the alphabet, ordered colour sets and pages to the pack UUID. `FontPacks` indexes sheets at pack
load and checks for conflicting pages when Geyser selects packs for a session. Paper uses
`FontSessions` to check that session before `HexText` rewrites the default font. If a required
page is missing or shared, ordinary remapping still runs. Player chat keeps its signed body
and uses the unsigned component for display.

## Custom entity synchronization

1. `NativeModelWriter` converts the `.bbmodel` files of the selected model providers into the same pack. `NativeCatalog` writes a SHA-256 fingerprint
   for each model to `portal/custom-entities.json`. The fingerprint covers the model's assets and
   metadata. Manifest UUIDs can change without changing the fingerprint.
2. Paper loads the unpacked output. On startup, `NativeRegistry` registers model IDs and properties
   from the archives under Geyser's `packs/` folder. `NativePacks` then checks each viewer's required
   pack selection. Both sides compile the same `ModelProtocol` source. The extension leaves out
   converter data types and Gson.
3. The `entity.modelengine` and `entity.bettermodel` adapters read the engine's visible displays
   and animation state. Paper sends model snapshots and updates over `portal:models` for each
   Bedrock viewer. The client evaluates keyframes from the resource pack.
4. `ModelRuntime` matches the model fingerprint and the Java IDs and UUIDs of the tracked entities.
   Once it creates the Bedrock visual, it suppresses the corresponding item displays. Geyser keeps
   their Java state for later changes and [display fallback](../limitations.md#custom-entities).
   Hitboxes and interaction targets stay with the original entities.
