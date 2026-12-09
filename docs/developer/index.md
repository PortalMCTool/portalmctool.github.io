---
title: Developer
icon: lucide/code
---

# Developer

Portal is a Gradle project in Java. The converter is a plain library with no server dependency; the Paper
plugin is a thin layer on top of it.

- [Architecture](architecture.md): the modules, what each one does and how they depend on each other.
- [Using the converter as a library](library.md): convert a pack from your own code.
- [Building and testing](building.md): toolchain, Gradle tasks, CI and conventions.

The [Portal repository](https://github.com/PortalMCTool/Portal) also keeps two internal references:

- [`AGENTS.md`](https://github.com/PortalMCTool/Portal/blob/main/AGENTS.md): a dense, up-to-date summary of every module and decision, written for contributors and coding
  agents.
- [`docs/conversion.md`](https://github.com/PortalMCTool/Portal/blob/main/docs/conversion.md): how the conversion differs from the older Furnace converter it replaces, with the
  Java and Bedrock facts behind each choice.

Portal is licensed under the GPL-3.0-or-later. New source files carry
`SPDX-License-Identifier: GPL-3.0-or-later`. The first-person swing animation is ofunny's fix
(GPL-3.0); see `NOTICE-ofunny.txt` in the jar.
