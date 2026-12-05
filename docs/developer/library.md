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
    implementation("dev.portal:pack-converter-core:0.1.0-SNAPSHOT")
}
```

The jars target Java 21. `core` brings `types` (and Gson) with it.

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

    ScanResult scan = PackScanner.scan(pack, content.exclude()); // (4)!
    List<ItemData> built = NamespaceFilter
            .apply(new ItemBuilder(assets).build(scan), content.exclude(), diagnostics)
            .items();
    List<ItemData> items = VanillaItems.assign(built, content, VanillaItems.FALLBACK, vanilla, diagnostics); // (5)!

    ConversionResult result = BedrockConverter.convert(assets, items, Path.of("output"),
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
   path safely. A file that is not a JSON object throws `ContentConfigException`; bad values are only
   reported.
4. Leaving out a namespace takes two calls: the scan skips its definitions, the filter drops variants whose
   model is in it. `PackScanner.scan(pack)` excludes nothing.
5. Gives each item its vanilla item: the config's `items.map` entry (`ContentConfig.items()`), else the item's own, else the default you pass
   (`"paper"` here). An item left without one is skipped by the writer.
6. When nothing converts, nothing is written and `McpackWriter` would refuse the folder.
7. Messages look like `[WARNING] location: message`.

All of these calls block (network, image decoding, file writes). Run them off a server's main thread.
`PackFetcher` (in `dev.portal.core.pack`) downloads a pack from an https link, with the same share-link
handling as the plugin.

## Output

```text
output/
├── pack/                # the Bedrock resource pack (sounds in pack/sounds/)
├── items_mapping.json   # Geyser mapping, format 2
├── font_remap.json      # only when glyphs were moved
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
| `uuids` | random | Supplier of manifest UUIDs; inject a fixed one in tests. |

`ConversionResult` counts what was written: `items`, `variants` and the skipped ones, `files`, `fontPages`,
`fontGlyphs`, `fontRemapped`, and `soundEvents` (sound definitions), `soundFiles` (audio files copied) and
`soundBytes` (their size). `isEmpty()` is `true` only when there is no variant, glyph or sound.

`PackOptions.withTargetFormat(n)` picks the overlays for a resource pack format. `PackFormats.versionOf(n)`
gives the last Minecraft release of a format, `PackFormats.formatOf(version)` the format of a release, and
`PackFormats.declaredFormat(meta)` the format a `pack.mcmeta` declares.
