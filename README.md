# ReMe Studio · Memory → Tags

This demo opens the mobile and desktop Workbench side by side with 101 sample Markdown files tagged `work`. The first page contains 100 files. The last file is `2026-12-10.md`.

## Try it locally

Use Node 22.13+ and npm. The two builds use the same dependencies and data. Each HTML file works offline once built.

```sh
git clone --depth 1 --branch demo/studio-tag-pagination https://github.com/yunfeizhu/ReMe.git tag-demo
cd tag-demo
git clone --depth 2 --branch fix/studio-tag-file-pagination https://github.com/yunfeizhu/ReMe.git source
git -C source switch --detach 02256ff185ab60c0c04fa9a37a33b758ff2ce606
npm ci --prefix source/reme_studio
node build.mjs before
git -C source switch --detach 1f935ed363a645a1278405dd8d59000a69c174fa
node build.mjs after
```

Open `before.local.html` and `after.local.html` in Chrome.

- **Mobile** opens at the bottom of the first page. Try to reach and open `2026-12-10.md`. With the fix, the Next page button appears below the list.
- **Desktop** opens on page 2. Click **Remove the last tag and refresh**. The tag count drops to 100. Before the fix the list is empty. With the fix all 100 remaining matches appear on page 1.
- **Reset both** restarts the demo. The tag change only switches the fixture used for the desktop pane.

## What runs

The demo renders Studio's actual `MobileKnowledge` and `DesktopKnowledge` components and calls `requestWorkspace`. The local client replays responses captured from ReMe steps with synthetic documents. [make_fixtures.py](make_fixtures.py) shows how the sample data was generated. The demo is limited to browsing these lists and opening sample files. It runs without a server, credentials or access to a personal workspace.

To check both pages automatically with Chrome installed, run the following in the demo directory.

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1
node check.mjs
```

## Screenshots

| Mobile before | Mobile after | Last file on page 2 |
| --- | --- | --- |
| ![No button below file 100](android-before-page1.png) | ![Next page button](android-after-page1.png) | ![File 101](android-after-page2.png) |

| Desktop after removing the tag, before the fix | Desktop with the fix |
| --- | --- |
| ![100 matches but zero documents](desktop-before-refresh.png) | ![100 matches and 100 documents](desktop-after-refresh.png) |
