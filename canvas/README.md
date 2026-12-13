# Editable ComfyUI canvases

Each file here is a **visual companion** to a measured model-free API graph. The matching ZIP contains the Blender plates and the actual API request. These canvas JSON files contain node settings and links, not image data or executable scripts.

1. Choose a study in [the workflow page](../workflow.html) or the [motion study](../case-pli.html#motion-study). Download **both** its replay ZIP and its matching canvas JSON. Extract the ZIP, inspect the files and use a separate ComfyUI installation.
2. Copy the files inside the extracted `inputs/` directory directly to your local ComfyUI input folder. Keep the provided `northstar-…` file names intact. Do not copy the parent directory or replace existing files with different content.
3. Open the canvas JSON in ComfyUI. Check the three Load inputs, or four for the animation sample. Queue locally with the pinned CPU environment described in the ZIP README, no checkpoints or API keys. For the cloth study use the supplied full APNG files, not a resaved still. The ImageGrid node is experimental in this revision.
4. For numerical verification, use the separate API runner in the kit. The API form goes to `/prompt` and is **not** this canvas format. The supplied outputs, hashes and no-cache run counts were measured with the API runner.

The layouts use [ComfyUI workflow JSON 0.4](https://docs.comfy.org/specs/workflow_json_0.4). Canvas structure was checked with the official ComfyUI frontend schema and independently mapped back to the exact API node classes, socket indices, links, literal settings and titles. This checks the data rather than every version of the desktop interface. Future frontend revisions may change widget behavior or placement.

## Редактируемые схемы

Скачайте именно пару файлов для выбранного примера: ZIP с исходниками и соседний JSON для холста. Распакуйте архив и перенесите содержимое `inputs/` прямо в папку входных файлов отдельной локальной установки ComfyUI, не меняя названия. Откройте JSON холста, проверьте три входа или четыре для движения и запустите в окружении, указанном в README архива. Для анимации нужны исходные APNG, а не сохранённые вручную первые кадры.

Этот JSON задаёт схему, а не подменяет запрос `/prompt`. Результаты и контрольные суммы получены с помощью скрипта API из архива. Структура холста проверена по официальной схеме версии 0.4. Отдельно проверено, что связи и параметры восстанавливают тот же API-граф. Это не гарантия одинакового интерфейса в других версиях ComfyUI. Нейросеть в этих проверках не запускалась.
