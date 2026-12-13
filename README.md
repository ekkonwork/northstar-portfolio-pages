# Mikhail · Product imagery, motion & ComfyUI workflows

A static English/Russian portfolio for GitHub Pages. **Open `index.html`**, or serve this folder from a local static server. No framework, package installation, external font service or build step is needed to view the committed site. Keep the subfolders and filenames together.

## Viewing paths

- `index.html` starts with a scroll-led exhibition. A traveling WebGL camera passes through a three-dimensional gallery and actual geometry from the watch, zipper pull, can and chair comes into view on the route. The architecture is browser-rendered. The works use new Blender renders; the browser previews use lighter mesh exports with simplified materials and lighting. Each chapter can also be selected with tabs. During a mesh interlude the brief switches to that product. **Rotate in 3D** opens the matching inspector directly, and the play link opens its native Blender film. Ordinary case links do not load a model automatically. A 2D perspective projection stands in for the architecture if WebGL is unavailable. Mobile, short viewports and reduced motion use a stationary presentation.
- `campaigns.html` is the creative director index: ten self-initiated case studies, filterable by deliverable. `jewelry.html`, `vton.html`, `food.html` and `furniture.html` are the four full sector galleries. The viewer supports source, result, side-by-side comparison, previous/next, arrow keys and Escape with focus restoration.
- `motion.html` contains original H.264 films, native frame bookmarks and a six-clip introduction. Sequences start only when requested. A selected clip plays once. The café campaign includes a synthesized score, nonverbal audio descriptions in VTT caption tracks and EN/RU versions of the on-screen artwork. It starts muted during sequence playback. Other films are silent. Language cuts are not counted as separate creative ideas. After choosing a frame, use **Copy frame link** to send a paused moment for review. The URL uses one-based frame numbers and the current language, for example `motion.html?lang=ru&frame=31#cut-accessories`, without attribution or recipient data.
- `workflow.html` is the technical route. It presents nine model-free compositing experiments using one repeatable, 14-node API pattern. Select an example to inspect actual inputs, its editable mask, the final image and a review sheet. On HTTPS or localhost the browser can audit local RGB values and hashes. The node inspector in `#wiring` reads the submitted API graph. No server, API key, external inference service or data upload is needed to browse these examples.
- `case-pli.html#motion-study` adds a separate 15-node motion experiment. It checks every fifth pose in a 120-frame clip: 24 registered samples at 432 × 768. Four lossless APNG inputs, the shot-specific clasp probes, recorded hashes and the replay script are included in the downloadable kit. This sample test is not a full-resolution or every-frame claim.
- `process.html` describes the ComfyUI service, inputs, checks and scope of a small paid pilot. These are service descriptions. The new portfolio examples are **self-initiated Blender studies**, not paid engagements, photographs, measured sales results or claims that a generative model produced them. The separately identified ComfyUI outputs are model-free CPU composites. They demonstrate reproducibility, not inference quality.
- `contact.html` and `privacy.html` retain the original form, direct email, payment note and privacy paths. Legacy `work.html` and `case.html` redirect to `index.html#work`. The previous visual selection is not part of this edition; old deep links to a removed image or series do not identify a new work.

## Cases

| Area | Case | What to inspect |
| --- | --- | --- |
| Accessories | [Meridian](case-watch-detail.html) | Matched lighting comparison, exploded dial animation and a 3D watch. A visual breakdown, not a mechanical schematic. |
| Beauty | [Orelle](case-orelle.html) | A cap twisting clear of the pump, a liquid color revision and campaign formats. |
| Fashion | [AIR / 04](case-fashion-images.html) | A quilted gilet on an animated 3D mannequin, close-up hardware revision and 3D zipper pull. This is not a size prediction. |
| Fashion | [PLI / 02](case-pli.html) | A simulated pleated skirt, a clasp revision, textile-only color alternatives and a sampled motion audit. |
| Hospitality | [Lunetta](case-food-campaign.html) | Coffee and pastry stills, toasted meringue material study and original product clips. |
| Print | [Lunetta editions](case-cafe-editions.html) | English and Russian A5 menus and folded A6 brochures for a fictional café. |
| Campaign | [Tart o’clock](case-tart-oclock.html) | A scored vertical ad, headline alternatives, feed, story, display and A3 poster. |
| Beverage | [VYRA](case-vyra.html) | Pull-tab and droplet animation, two flavor labels, registered control plates and a 3D flavor switch. |
| Furniture | [Arc 01](case-furniture-scenes.html) | A studio-to-room comparison, assembly and an interactive chair. |
| Lighting | [Vela 02](case-vela.html) | A moving dimmer, catalog angle and finish matrix, day/night view and lighting controls. |

Six EN/RU print PDFs include 3 mm bleed; confirm production requirements with the printer. For the ComfyUI replays, choose one of the checked kits in `evidence/` or `sequence/pli/`. Read its README and inspect the Python source before using your own local ComfyUI installation. The tested contracts are native API JSON; optional editable UI layouts in `canvas/` are separate. Changing the inputs invalidates the supplied pixel checksums.

## Preview and authoring

For a local HTTP preview, run this from the site root:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. The default content is English. The language switch remembers the choice; `?lang=ru` and `?lang=en` select a language explicitly. Ordinary links, the four galleries, native video players, media files, PDFs and the HTML form work without JavaScript. The carousel, custom media viewer, live 3D, language switch and aligned sliders enhance the static pages. On `file:` origins, each model can load from an on-demand local script containing exactly the same bytes as its GLB. The public HTTP version loads the binary file only when requested. A file preview does not need network access for the artwork; form submission and email delivery are external actions.

Edit `scripts/catalog.mjs` and `scripts/campaigns.mjs` for media lists and bilingual captions. The former also holds the origin and shared resource version. Edit `scripts/build_category_pages.mjs` and `scripts/templates/` for page shells, service copy and inquiry markup. `scripts/actions.mjs` records zero-based source frame bookmarks. `scripts/new-cases.mjs`, `scripts/director.mjs`, `scripts/lab.mjs` and `scripts/cloth-study.mjs` generate the specialized views. `css/editorial.css` controls the typography and main layout; Manrope and Cormorant are local, with their OFL notices in `fonts/`. `js/spatial.js` runs the scroll scene, `js/editorial.js` handles media interactions, `js/mesh.js` and `js/arc.js` handle the model previews, and `js/conversion.js` handles localization and selected work. Keep `media/`, `subtitles/`, `canvas/`, `sequence/` and `evidence/` intact.

After editing source, artwork, CSS or JS, bump `edition` in the catalogue and run:

```bash
node scripts/build_category_pages.mjs
node scripts/build_category_pages.mjs --check
```

On `campaigns.html`, add up to four examples in the order you want, then open the selection. Its share button emits a canonical URL containing only a language and public study IDs. For example, `campaigns.html?lang=ru#set=arc,air,meridian,print` is an ordered, printable treatment with three films. Invalid or repeated IDs fall back to the full gallery. Nothing is sent; on the inquiry page visitors may explicitly insert the project names with an editable draft. The link's fragment does not pass the analytics allowlist. The QR button and print layout also encode the clean selection link directly in the browser. The fixed version 6-L byte-mode encoder is local: no external QR server or marketing pixel. If you change the canonical host or study IDs, update the URL check in `js/set-code.js` and the matching test vectors.

On `workflow.html`, select Changes to inspect the two indicated points or move the reticle over any pixel. Arrow keys move one pixel, Shift + arrow moves ten. RGB readings are from the decoded lossless source files; the colored map is a diagnostic display, not an edited deliverable. Only a single selected plate set is inspected at a time. The offline API replay is independent of this browser check.

The 3D controls move actual vertices before camera projection, including the corresponding normals. `scripts/part-data.mjs` stores compact group maps and motion data, not duplicate geometry. The maps are tied to the exact GLB byte stream and its primitive order. The watch separates its visible layers; the chair follows staggered assembly timing; the zipper and can use 48 sampled hinge poses each; the lamp dial turns through 125°. The can preview uses a plain dark disc under the opening. The baked lighting, materials and interior detail are simplified in all interactive previews. Re-export and verify the corresponding part map if replacing a model. `tests/rigs.mjs` verifies the model and group hashes, each triangle, pivot behavior, calibrated motion samples, and preset framing.

The generator reads actual WebP sizes, checks the planned assets, and writes all 21 static pages, `sitemap.xml`, `js/curated.js`, the canvas companions, `js/part-data.js` and six file-preview model scripts. Do not edit the generated copies. The PowerShell wrapper `scripts/build_category_pages.ps1` forwards arguments to the same generator. `--preview` targets a sibling staging folder; `--partial` is exclusively for work in progress when shots are still being prepared. Neither is a release mode. Always regenerate normally and run all checks before release.

## Contact, privacy and campaign links

- `js/site-config.js` retains the public Formspree endpoint, contact email, site origin, GA4 and Clarity identifiers. No API credentials belong here. The HTML form retains normal submission as a fallback; never submit a real form in routine QA.
- Commercial links open `contact.html`. The selected still or film stays attached to an inquiry via a catalogue-validated ID. `js/contact.js` and `js/analytics.js` allowlist attribution and event fields. The editable brief, name, email and product URLs are not copied into analytics. No provider script loads before consent. Advertising features and ad personalization stay disabled. Visitors may decline and reopen settings in the footer. The browser remembers the choice.
- An optional brief example on `contact.html` adapts to a selected work. It is not a new field: only an explicit click can insert it into an empty message. No autosave or automatic submission is added.
- Only a confirmed positive form response emits `brief_submit_success`, the configured GA4 key event. A contact click is not an inquiry. A visit can be generated by a link scanner; neither a visit nor a submit demonstrates a reply, sale or paid conversion.
- Generate a campaign link to a current route or series with the existing allowlist:

```bash
node scripts/campaign_link.mjs --page food.html#series-1 --source outreach --medium email --campaign brand_oct26
```

The script generates a fresh opaque 128-bit reference and never writes a lead mapping. Store any association only in a private, encrypted CRM. Do not put a name, company, email or other personal data in a campaign URL. Valid campaign fields propagate through internal links including dynamically selected work; they are not added to media or PDF downloads.

The separate source map at `workflow.html#code-map` links individual nodes in three public ComfyUI template adaptations to a pinned Colab Pack revision. It uses audited structural metadata only. It is not a GPU benchmark, inference result or dependency compatibility test. The totals count JSON records on the top canvas and all subgraphs, including notes, bypassed nodes and boundary links. To compare the three JSON hashes, every recorded endpoint and the selected paths against a local checkout of revision `9efd4c8ca7e3e845f6b74b2a2553f8f21ab4f756`, run `node tests/public-code.mjs /path/to/free-comfyui-colab-pack`. The usual offline test checks the committed digest and links with no checkout required.

## Verification and release

For verification use Node.js, Python 3 with Pillow and NumPy, FFmpeg (including `ffprobe`) and Poppler's `pdfinfo` on the path. Tests are offline and form/analytics outcomes use controlled fixtures.

```bash
node scripts/build_category_pages.mjs --check
node tests/content.mjs
node tests/canvas.mjs
node tests/spatial-motion.mjs
node tests/rigs.mjs
node tests/probe.mjs
node tests/mobile-code.mjs
node tests/public-code.mjs
node tests/viewer.mjs
node tests/analytics.mjs
node tests/contact.mjs
node tests/campaign-link.mjs
python tests/media-metadata.py
python scripts/check_media_metadata.py
python tests/evidence.py
python tests/sequence.py
python tests/production-media.py
```

Checks cover page reachability, static galleries, references, full-size dimensions, media completeness, resource versions, camera motion, idle behavior, input, reduced motion, fallback rendering, consent and inquiry attribution. The production media check decodes every film, checks frame count and uniqueness, inspects model textures and validates PDF page counts and bleed. The evidence checks independently reproduce the sample math and recorded hashes, check the archived inputs and verify all ten editable graph mappings without running any code from the ZIPs. These checks complement browser inspection; they do not replace it. Inspect the home fly-through, both languages, narrow screens, gallery and detail controls, all five model viewers, the film queue and caption tracks, the graph and pose inspectors, the inquiry preselection and privacy settings before releasing.

Publish the verified static tree to the configured publishing branch only after the release is approved. Keep shooting files, generation logs, private production records, test reports, review boards and history backups outside the public repository. Never restore an old binary asset or diagnostic sheet without checking its metadata and visible annotations. Do not mix the former approved selection with this edition.
