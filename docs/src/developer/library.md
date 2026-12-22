---
title: Library
icon: lucide/package
---

# Using the converter as a library

The artifacts are not on a public Maven repository yet. Publish them to your local Maven repository from
a checkout of the [Portal repository](https://github.com/PortalMCTool/Portal):

```powershell
.\gradlew.bat publishToMavenLocal
```

```kotlin title="build.gradle.kts"
repositories {
    mavenLocal()
    mavenCentral()
}

dependencies {
    implementation("dev.portal:portal-core:0.1.0-SNAPSHOT")
}
```

The jars target Java 21. `core` brings `shared` and Gson with it.

## Convert a pack

This is what the plugin and `convertPack` do:

```java
Diagnostics diagnostics = new Diagnostics();
Path source = Path.of("pack.zip");

PackVersion version = PackVersion.resolve( // (1)!
        JavaPack.peekMeta(source, PackOptions.defaults()), null, null, diagnostics);

try (JavaPack pack = JavaPack.open(source, PackOptions.defaults().withTargetFormat(version.format()), diagnostics);
     VanillaAssets vanilla = new MojangAssets(Path.of("cache")).open(version.minecraftVersion(), diagnostics)) { // (2)!
    Assets assets = Assets.of(pack, vanilla);
    ContentConfig content = ContentConfig.ofPack(pack, diagnostics); // (3)!

    ScanResult scan = PackScanner.scan(pack, content::isExcluded); // (4)!
    List<ItemData> items = VanillaItems.assign(
            new ItemBuilder(assets, content).build(scan),
            content, vanilla, diagnostics); // (5)!

    ConversionResult result = BedrockConverter.convert(assets, items, content, Path.of("output"),
            BedrockOptions.defaults().withClean(true));
    if (!result.isEmpty()) { // (6)!
        McpackWriter.write(result.pack(), Path.of("output", "portal_pack.mcpack"));
    }
}
diagnostics.all().forEach(System.out::println); // (7)!
```

1. Reads only `pack.mcmeta` and picks the Minecraft version and the format to read overlays for: from
   `pack_format`, or the release you pass as the second argument (`"1.21.4"`), or a format as the third.
   `version.describe()` says which, for a report. A release that is not a version number throws
   `IllegalArgumentException`.
2. `null` (the `LATEST` case) takes the latest release. The client jar is downloaded once and cached as
   `cache/<version>.zip`.
3. The `portal.json` of the pack, or `ContentConfig.EMPTY`. Use `ContentConfig.ofFile(path, diagnostics)` for
   a file the user names instead (never both), and `ContentConfig.pathOf(folder, name)` to turn a name into a
   path safely. `withFallback(other)` consults another config (a provider's) when this one has no entry. A
   file that is not a JSON object throws `ContentConfigException`; bad values are only reported.
4. The predicate is `content::isExcluded`: modern ids are tested while scanning, legacy overrides one at a
   time while they are built. `PackScanner.scan(pack)` excludes nothing.
5. Gives each item its vanilla item: the `base_item` of its `items.modern` entry, else the item's own, else
   `items.base_item`, else the default you pass (`"paper"` here). An item left without one is skipped by the
   writer.
6. When nothing converts, nothing is written and `McpackWriter` would refuse the folder.
7. Messages look like `[WARNING] location: message`.

All of these calls block (network, image decoding, file writes). Run them off a server's main thread.
`PackFetcher` (in `dev.portal.core.pack`) downloads a pack from an https link, with the same share-link
handling as the plugin. `JavaPack.open(path, extraRoots, options, diagnostics)` reads extra pack folders
below the pack (what the plugin does with the `contents` of ItemsAdder); `OverlayPackSource` combines
several sources into one.

## Convert Blockbench models

`BedrockConverter.nativePack` builds a [custom entity pack](../content/custom-entities.md) from a
local folder. It replaces the `pack/` subfolder of the chosen output directory. The engine and
Portal plugins handle spawning and animation state on a live server.

```java
Diagnostics diagnostics = new Diagnostics();
Path output = Path.of("output-entity", "modelengine");
var source = new NativeModelWriter.Source(NativeModelWriter.Engine.MODEL_ENGINE,
        Path.of("plugins", "ModelEngine", "blueprints"), Map.of(), 1.0);
ConversionResult result = BedrockConverter.nativePack(output, BedrockOptions.defaults(),
        List.of(source), diagnostics);
if (result.hasPack()) {
    McpackWriter.write(result, output.resolve("portal_pack_modelengine.mcpack"));
}
diagnostics.all().forEach(System.out::println);
```

Use `NativeModelWriter.Engine.BETTER_MODEL` and the corresponding model folder for BetterModel.
`NativeModelWriter`, `BedrockConverter` and `McpackWriter` are in `dev.portal.core.write`.

## Output

```text
output/
├── pack/                # the Bedrock resource pack (sounds in pack/sounds/)
├── items_mapping.json   # Geyser item mapping, format 2
├── blocks_mapping.json  # Geyser block mapping, format 1 (only when the pack has custom blocks)
├── locales/             # Geyser <locale>.json overrides (only when the pack has language files)
├── font_remap.json      # glyph changes and named tooltip markers
└── portal_pack.mcpack
```

## Options

`BedrockOptions` (immutable, `with...` methods):

| Option | Default | |
|---|---|---|
| `packName` | `Portal Pack` | Name in the manifest. |
| `iconSize` | `128` | 16 to 1024. |
| `clean` | `false` | Delete the previous `pack/` and mapping first. |
| `fonts` | `FontOptions.defaults()` | `FontOptions.disabled()` skips fonts; `withRemap`, `withScaling`, `withMaxSheet`. |
| `sounds` | `SoundOptions.defaults()` | Converts the pack's `sounds.json` with the bundled Geyser sound table. `SoundOptions.disabled()` skips sounds. |
| `playerAnimations` | `true` | Write the first-person swing with its player entity and the animation controllers for custom bows, crossbows, shields and tridents. |
| `blocks` | `true` | Turn the block states the pack shows differently from vanilla into Geyser custom blocks. |
| `tooltips` | `true` | Convert [tooltip sprites](../content/tooltips.md) and allocate private-use markers for named styles. |
| `languages` | `LangOptions.defaults()` | Convert `lang/*.json` into Geyser `locales/*.json` and Bedrock `texts/*.lang`. `LangOptions.disabled()` skips languages. |
| `uuids` | random | Supplier of manifest UUIDs; inject a fixed one in tests. |

Use `content.withDisplayMode("full")` before conversion to request display resources even for
a vanilla-only pack. `result.displayResources()` indicates that a Portal display table was written.
For an overlay, the player also needs a compatible full pack. See [Display modes](../plugin/displays.md#choose-a-mode).

`ConversionResult` counts what was written: `items`, `variants` and the skipped ones, `files`, `fontPages`,
`fontGlyphs`, `fontRemapped`, `tooltipStyles` (including the default), `soundEvents` (sound definitions), `soundFiles` (audio files copied),
`soundBytes` (their size), `playerFiles` (the swing fix with its player entity and, for tagged items,
the animation controllers), `armorItems` (items also drawn on the body), `blocks` and `blockStates` (custom
blocks and their states in `blocks_mapping.json`, at `blockMapping()`), `langLocales` and `langEntries` (Java
locales and entries in `locales/`, at `localesDir()`) and `customEntities` (converted models).
`hasPack()` reports whether the conversion produced resource pack assets. A conversion with
only biome mappings can have `hasPack() == false` and `isEmpty() == false`.

`PackOptions.withTargetFormat(n)` picks the overlays for a resource pack format. `PackFormats.versionOf(n)`
gives the last Minecraft release of a format, `PackFormats.formatOf(version)` the format of a release, and
`PackFormats.declaredFormat(meta)` the format a `pack.mcmeta` declares.
