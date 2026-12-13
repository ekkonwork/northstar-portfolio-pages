# Pli / 02 · Revision across motion

Twenty-four sampled poses from a 120-frame Blender cloth animation. The cobalt and amber fabric are two **separately rendered** colorways on the same simulated garment. These inputs are controlled, self-initiated study material. No external footage, client uploads, model checkpoints, paid endpoints or generative inference.

## What this tests

The master film remains the original Blender animation. The graph demonstrates the separate compositing and quality-control step: take every fifth source frame (1, 6, 11, …, 116), apply a synchronized fabric matte, protect the non-satin elements and export the review set. This is a sampled audit, not a claim about all 120 frames or a certification of cloth fit, temporal consistency or performance.

- The four ordered inputs are lossless, full-frame RGB APNG sequences at 432 × 768. They carry the Blender beauty, alternate color, fabric matte and depth. Each sample covers 5/24 of a second. A viewer with no APNG support may only show the first frame.
- The four `LoadImage` nodes read these batches. `ImageToMask` takes the red channel; `ImageCompositeMasked` joins cobalt and amber over the satin area at x=0, y=0 without rescaling. `SaveImage` writes 24 native-size RGB composites. Four built-in `ImageGrid` nodes make the 6 × 4 review sheets: base, satin matte, result, depth. Depth is an inspection layer, not a generative control in this graph. The native `ImageGrid` implementation is experimental in this revision of ComfyUI.
- All 6,385,494 zero-mask pixel samples were compared exactly with the corresponding base samples: **0 changed**. Mask 255 was compared to the alternative. Gray edge samples follow `base × (1 − mask / 255) + alternative × (mask / 255)` with one 8-bit code value of rounding allowed only on these transitions. 1,575,031 samples differ from the base. Totals count (frame, pixel) pairs, not distinct screen coordinates.
- `clasp-points.json` is a sparse tracking probe, not the output of a detector. Each center is the projection of the modeled dark clasp stone in the original 720 × 1280 Blender camera, scaled by 0.6 to the sample grid and floored to the containing pixel. Every sampled center was held exactly. A point check cannot establish a full silhouette.
- Three uncached CPU runs matched byte-for-byte after decoding RGB for each master and review sheet. `verified.json` records checksums, graph revision and sample counts by original frame index. `inputs.sha256` covers the input files and clasp points. No unrelated machine logs are included.

## Reproduce

Download both ordinary ZIP files and **extract both into the same parent folder**. Merge the `northstar-pli-motion` directories, not the archives themselves. Part 1 contains the graph, runner, checks, cobalt, matte and depth. Part 2 contains the amber sequence. All four PNGs must be together in `northstar-pli-motion/inputs/`.

```sh
unzip replay-pli-motion-1.zip
unzip replay-pli-motion-2.zip
cd northstar-pli-motion
```

Use the CPU version of [ComfyUI 0.48.0](https://github.com/Comfy-Org/ComfyUI/tree/6e6edc6617abd25c22ee730eee65404aa7dd7236) with the official installation instructions. Tested in Python 3.12.16 on Linux with 2.15.0+cpu, Pillow and NumPy. `environment.txt` is an environment snapshot, not an installer. Use a separate input/output folder. No custom nodes, accounts or model downloads are necessary.

```sh
# In an isolated ComfyUI checkout with its Python environment active:
python main.py --listen 127.0.0.1 --port 8188 --cpu --offline --disable-all-custom-nodes --disable-assets --cache-none --disable-metadata --disable-auto-launch
```

```sh
# In the extracted replay folder, in a second terminal with that same environment:
python replay.py --input-dir /path/to/ComfyUI/input --port 8188 --runs 3 --out ./run-01
```

Point `--input-dir` to that server's **existing** input directory. Use a new `--out` location for each replay. Review the code and graph first. The runner checks fixed paths and hashes; it never replaces different existing inputs. It uses only loopback HTTP, sends `graph-api.json` to `/prompt`, checks `/history`, reads the saved results with `/view` and verifies them locally. Normal copies also stay in the ComfyUI output directory. The supplied JSON is an API object, not a UI canvas layout. Decoder support and resizing may vary in other releases. If the hashes disagree, match the pinned environment before drawing conclusions.

## По-русски

Скачайте оба ZIP и распакуйте их в одну папку, объединив каталоги `northstar-pli-motion`. В первом архиве находятся граф, скрипт, контрольные суммы, кобальтовый вариант, маска и глубина. Во втором архиве находится янтарный вариант. Перед запуском проверьте, что в `northstar-pli-motion/inputs/` лежат все четыре PNG. Команды для распаковки приведены выше.

Это выборочная проверка 24 поз из 120 кадров Blender Cloth. Две расцветки атласа отрендерены отдельно на одной геометрии. В комплекте четыре последовательности RGB APNG: исходный кадр, янтарная ткань, маска и карта глубины. Граф совмещает расцветки по маске и сохраняет 24 результата и четыре листа для проверки. Карта глубины здесь только для просмотра. Веса моделей, генерация и платные сервисы не используются.

Кадры 1, 6, 11, …, 116 проверены на уровне RGB. Вне маски не изменился ни один из 6,385,494 отсчётов. Для белых пикселей маски проверяется точное совпадение с заменой. Только на полупрозрачном крае допускается округление на один уровень из 255. Точка на камне застёжки рассчитана в Blender и сохранена во всех 24 образцах. Это не результат трекинга нейросетью и не проверка всех 120 кадров.

В отдельной установке ComfyUI запустите сервер первой командой. Во втором окне терминала откройте распакованную папку, активируйте то же окружение Python и выполните вторую команду. Замените путь к input на папку этого локального сервера. Для каждого запуска выбирайте новую папку результата. Используется формат API, а не раскладка холста. Скрипт проверяет контрольные суммы и не заменяет существующие файлы с другими данными. Указанная версия ComfyUI использует экспериментальный штатный узел ImageGrid.
