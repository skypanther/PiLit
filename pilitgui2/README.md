# PiLit GUI v2

A web app for creating light show sequences for the PiLit system. It saves show files that `pilit_player` can run. Built with Vue 3, Nuxt UI, Pinia and Vite.

## Running the app

You will need Node.js 22.18 or later (or 24.12 or later).

```sh
npm install
npm run dev
```

Then open `http://localhost:1234`.

| Command              | Purpose                                                                  |
| -------------------- | ------------------------------------------------------------------------ |
| `npm run dev`        | Run the app for development                                              |
| `npm test`           | Run the unit tests                                                       |
| `npm run type-check` | Check the TypeScript types                                               |
| `npm run build`      | Create a production build in `dist`, which must be run from a web server |

## Creating a show

- Click **+** to start a show and add its first channel. Each channel controls one node, and its MQTT subscriber must match the topic that the node listens to.
- Click the **+** at the end of a channel to add an animation. Click an animation to edit it.
- Click a channel's title to edit it, or right-click it to duplicate or delete it.
- Click the show's name or times to change them. The player treats stop times up to 12:59 as being on the next day.
- Click **Export** to download the show file for the player.

Your show is saved in the browser (in Local Storage, under `PiLit`) after every change. The browser holds only one show, so export it before you clear it or import another.

## Adding audio clips

Put sound files (`.wav`, `.mp3` or `.ogg`) in `src/assets/audio_clips`, then restart or rebuild the app. The same files must also be on your music player node. Git ignores this folder, so you will need to add your clips again after cloning the repo.

You have to enter each clip's duration yourself. Tip: put the duration in the file name.

New audio channels use the topic `musicplayer`, to match `nodes/music_player/config.py`. If yours is different, change `AUDIO_MQTT_NAME` in `src/constants/nodeTypes.ts`.

## Adding a node type

1. Add its name to `NodeType` in `src/types/show.ts`.
2. Add a picture of it to `src/assets/images`.
3. Add an entry to `nodeTypes` in `src/constants/nodeTypes.ts`, with its label, picture, row colors, animations, settings and starting values. If it has new animations, add them to `src/constants/animations.ts`.
4. Add its expected settings to `src/constants/__tests__/nodeTypes.spec.ts`.

You might also need to update `make_animation_command()` in `pilit_player.py`. And, of course, you'll need to create the code for the node itself. See the `/nodes` folder for examples.

## How the code is organized

| Folder in `src` | Contents                                                       |
| --------------- | -------------------------------------------------------------- |
| `pages`         | The show editor page                                           |
| `components`    | The parts of the editor, and its dialogs                       |
| `shared/ui`     | General-purpose components                                     |
| `stores`        | The show being edited, and every change that can be made to it |
| `composables`   | Saving, importing and exporting                                |
| `constants`     | Node types, animations, colors and audio clips                 |
| `types`         | The structure of a show file                                   |
| `utils`         | Small helper functions                                         |
