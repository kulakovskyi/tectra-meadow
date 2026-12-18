# Third-party licenses

Meadow is MIT licensed (see [LICENSE](LICENSE)). It ships or builds on the following third-party work.

## 3D models

| Model                                        | Source                                                                                                | Authors                                                                                       | License                                                 | Notice                                                                                     |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Fox (`models/fox.glb`)                       | [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox) | Model: PixelMannen · Rigging & animation: tomkranis · glTF conversion: @AsoboStudio, @scurest | CC0 1.0 (model), CC BY 4.0 (rig, animation, conversion) | [licenses/fox-CC-BY-4.0.txt](licenses/fox-CC-BY-4.0.txt)                                   |
| Boulder (`models/boulder.glb`)               | [Poly Haven — Boulder 01](https://polyhaven.com/a/boulder_01)                                         | Poly Haven                                                                                    | CC0 1.0                                                 | [licenses/poly-haven-CC0.txt](licenses/poly-haven-CC0.txt)                                 |
| Grass tufts and flowers (`models/kit/*.glb`) | [Quaternius — Stylized Nature MegaKit](https://quaternius.com/packs/stylizednaturemegakit.html)       | Quaternius                                                                                    | CC0 1.0                                                 | [licenses/quaternius-stylized-nature-CC0.txt](licenses/quaternius-stylized-nature-CC0.txt) |
| Fallen trunk (`models/log.glb`)              | [Poly Haven — Dead Tree Trunk](https://polyhaven.com/a/dead_tree_trunk)                               | Poly Haven                                                                                    | CC0 1.0                                                 | [licenses/poly-haven-CC0.txt](licenses/poly-haven-CC0.txt)                                 |

The models were re-encoded with glTF-Transform (meshopt compression, WebP textures); the boulder and trunk were also decimated. The CC BY 4.0 attribution is shown in the app under **Credits**.

## Bundled into the site

| Project                                                                            | Version | License                   | Notice                                                                                         |
| ---------------------------------------------------------------------------------- | ------- | ------------------------- | ---------------------------------------------------------------------------------------------- |
| [three.js](https://threejs.org)                                                    | 0.187   | MIT                       | [licenses/three-MIT.txt](licenses/three-MIT.txt)                                               |
| [Fraunces](https://github.com/undercasetype/Fraunces) (via `@fontsource/fraunces`) | 5.x     | SIL Open Font License 1.1 | [licenses/fraunces-OFL.txt](licenses/fraunces-OFL.txt)                                         |
| [Inter](https://rsms.me/inter/) (via `@fontsource-variable/inter`)                 | 5.x     | SIL Open Font License 1.1 | [licenses/inter-OFL.txt](licenses/inter-OFL.txt)                                               |
| [tectra](https://tectra-ng.com) (`@tectra-ng/*`)                                   | 0.4     | MIT                       | [github.com/kulakovskyi/tectra-ng](https://github.com/kulakovskyi/tectra-ng/blob/main/LICENSE) |
| [Angular](https://angular.dev) (`@angular/*`)                                      | 22      | MIT                       | [angular.dev/license](https://angular.dev/license)                                             |
| [RxJS](https://rxjs.dev)                                                           | 7.8     | Apache 2.0                | [github.com/ReactiveX/rxjs](https://github.com/ReactiveX/rxjs/blob/master/LICENSE.txt)         |
| [tslib](https://github.com/microsoft/tslib)                                        | 2       | 0BSD                      | [github.com/microsoft/tslib](https://github.com/microsoft/tslib/blob/main/LICENSE.txt)         |

The fonts are used unmodified. Under the OFL they may be bundled and redistributed with software, but not sold on their own, and their reserved font names stay with their authors.

`npm run build` also writes `3rdpartylicenses.txt` with the license text of every JavaScript package in the bundle. It and the files in `licenses/` are published with the site, at `/3rdpartylicenses.txt` and `/licenses/`.

## Development tools

Nx, ESLint, Prettier, TypeScript, glTF-Transform and the other `devDependencies` build and check the project and are not shipped to visitors. Their licenses are in their packages under `node_modules`.
