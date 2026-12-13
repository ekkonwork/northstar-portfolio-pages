# VYRA · Label revision

A reproducible, model-free ComfyUI API study from Mikhail’s product portfolio.
The two supplied plate inputs are lossless ComfyUI precomposites from the original Blender cans on the same neutral background. A second, narrower printed-sleeve mask admits changes only to the selected artwork region. Unselected reflections, metal and background stay at the cherry version. These are control composites, distinct from the physically relit studio product shots.

This is **not** a text-to-image run or generative inpainting. Two new Blender passes and a mask are the inputs. ComfyUI reads the red channel of the matte, blends the RGB samples at native size, and exports a master, a 480 px preview and a three-panel review strip. The strip reads left to right: base, matte, composite. This is a self-initiated study, not client data. No checkpoints, custom nodes, accounts or paid endpoints are used.

## Replay locally

1. Use a separate ComfyUI install. Tested with Python 3.12.16 on Linux, [upstream ComfyUI 0.48.0](https://github.com/Comfy-Org/ComfyUI/tree/6e6edc6617abd25c22ee730eee65404aa7dd7236), PyTorch 2.15.0+cpu, Pillow and NumPy. The recorded Python package versions are in `environment.txt`. This is a snapshot, not an installer. Use the official ComfyUI setup instructions and CPU PyTorch wheels for your operating system. There are no model downloads.
2. Start a local CPU instance. The command below uses ComfyUI’s built-in API and turns off external integrations, custom nodes, metadata and cross-run caching. Give it a dedicated input directory.

```sh
# In the ComfyUI checkout with its Python environment active:
python main.py --listen 127.0.0.1 --port 8188 --cpu --offline --disable-all-custom-nodes --disable-assets --cache-none --disable-metadata --disable-auto-launch
```

3. In a second terminal, activate the same Python environment. In the extracted replay folder with `replay.py`, set the path to **that instance’s existing input folder**. Choose a new output directory each time.

```sh
python replay.py --input-dir /path/to/ComfyUI/input --port 8188 --runs 3 --out ./run-01
```

The runner uses only loopback HTTP. It verifies source hashes, adds the three files to the input directory if absent, checks for supported nodes, sends `graph-api.json` to `/prompt`, waits on `/history`, reads the saved outputs with `/view` and compares decoded RGB. Existing different inputs are not overwritten. As with any ComfyUI run, copies also remain in your instance’s output folder. Inspect code and graph before executing any workflow. Keep the port local. To submit manually, copy the three PNGs from `inputs/` into that ComfyUI input folder and submit the bare API object as the value of `prompt`. This is API JSON, not a saved canvas layout.

## Verification method

- 14 native nodes. The first three load files, node 4 combines them at x=0, y=0 without resizing. Nodes 5, 7 and 14 save the three exports.
- The master is 1280 × 1600. In this run 1,544,986 pixels had mask 0. Each was compared directly to the base RGB: **0 changed**. Mask 255 was compared to the revision. The remaining 4,992 pixels are soft transitions, not counted as protected.
- Every channel is compared against `base × (1 − mask / 255) + revision × (mask / 255)`. A tolerance of one 8-bit code level covers the native SaveImage truncation. Exact black/white anchor checks allow no difference. This is a check on image samples, not a color-management, identity or AI-quality score.
- Three actual, uncached API executions yielded identical RGB checksums for all three outputs. File containers can differ between library versions; the checksums in `verified.json` are for the uncompressed RGB data in row-major order. `inputs.sha256` covers the PNG files themselves. Different image libraries can affect resampling; the runner flags any difference and rejects a different master. No latency or throughput claim is made.
- The editable graph and these checks apply to these inputs only. If you change the artwork or graph, create a new baseline. A mismatched example must not be presented as a verified run.

## По-русски

Две входные сцены заранее собраны в ComfyUI из отдельных рендеров Blender: банка и общий нейтральный фон. Узкая маска печатной поверхности допускает правку только внутри выбранной области. Остальные отражения, металл и фон сохраняются от вишнёвой версии. Это контрольные композиты, не исходные рендеры с физическим переотражением света. Исходники сделаны в Blender. Это композитинг двух подготовленных состояний, а не генерация нейросетью. Граф ComfyUI собирает полноразмерный кадр, превью шириной 480 пикселей и обзорную полосу: исходник, маска, результат.

Запустите локальный ComfyUI из отдельной установки первой командой выше. Во втором окне терминала откройте папку распакованного примера в том же окружении Python. Во второй команде замените `/path/to/ComfyUI/input` на существующую входную папку своего ComfyUI. Для каждого запуска используйте новый путь `--out`. Граф записан в формате API, а не в формате раскладки холста.

Скрипт проверяет контрольные суммы, копирует только три недостающих PNG и обращается только к локальному серверу. Проверьте код и граф перед запуском. Модели, токены и платные сервисы не нужны. В каждом из трёх запусков без кэша защищённые пиксели совпали с исходником, а контрольные суммы RGB трёх результатов совпали между запусками. Нулевая маска проверяется строго, полупрозрачные границы отдельно с допуском в один уровень по каждому каналу. Это не оценка качества генерации или скорости GPU.
