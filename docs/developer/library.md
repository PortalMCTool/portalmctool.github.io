---
title: Library
icon: lucide/package
---

# Using the converter as a library

The artifacts are not on a public Maven repository yet. Publish them to your local Maven repository from
a checkout of the [converter repository](https://github.com/PortalMCTool/converter):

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

```java
Diagnostics diagnostics = new Diagnostics();
try (JavaPack pack = JavaPack.open(Path.of("pack.zip"), PackOptions.defaults(), diagnostics);
     VanillaAssets vanilla = new MojangAssets(Path.of("cache")).open(null, diagnostics)) { // (1)!
    Assets assets = Assets.of(pack, vanilla);

    ScanResult scan = PackScanner.scan(pack, PackScanner.DEFAULT_EXCLUDED_NAMESPACES); // (2)!
    List<ItemData> items = NamespaceFilter
            .apply(new ItemBuilder(assets).build(scan), PackScanner.DEFAULT_EXCLUDED_NAMESPACES, diagnostics)
            .items();

    items = items.stream() // (3)!
            .map(item -> item.vanillaItem() == null ? item.withVanillaItem("paper") : item)
            .toList();

    ConversionResult result = BedrockConverter.convert(assets, items, Path.of("output"),
            BedrockOptions.defaults().withClean(true));
    if (!result.isEmpty()) { // (4)!
        McpackWriter.write(result.pack(), Path.of("output", "portal_pack.mcpack"));
    }
}
diagnostics.all().forEach(System.out::println); // (5)!
```

1. `null` takes the latest release. Pass a version such as `"1.21.11"` to match your server. The client jar is
   downloaded once and cached as `cache/<version>.zip`.
2. Leaving out a namespace takes two calls: the scan skips its definitions, the filter drops variants whose
   model is in it. `PackScanner.scan(pack)` excludes nothing.
3. Items outside the `minecraft` namespace have no vanilla item and are skipped by the writer unless you set
   one.
4. When nothing converts, nothing is written and `McpackWriter` would refuse the folder.
5. Messages look like `[WARNING] location: message`.

All of these calls block (network, image decoding, file writes). Run them off a server's main thread.

## Output

```text
output/
├── pack/                # the Bedrock resource pack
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
| `uuids` | random | Supplier of manifest UUIDs; inject a fixed one in tests. |

`PackOptions.withTargetFormat(n)` picks the overlays for a resource pack format; `PackFormats.versionOf(n)`
gives the matching Minecraft version.
