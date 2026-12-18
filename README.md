# Тәпіш · Tapish

**OTYRAR TECH** · Қазақ тіліндегі 3D мультфильм-ойын · 5 episodes, 15 missions

A little robot has to land a flying cow on a hay cart. The player can pull faster, release to brake and try again if the landing is too hard. In the next four stories, children experiment with sound, paint, water and planetary order. The characters speak Kazakh, with on-screen text.

> **Pre-event prototype · 18 December 2026.** All five episodes, their gameplay, 3D scenes, synthetic voices, music and preview images existed before Children in STEM. This snapshot documents the starting point. It does not claim any work completed during the event.

![Tapish and a kitten, a rhythm pattern, paint mixing in Astana, rain over a tree and the Solar System](preview.jpg)

## Try the game

Download [index.html](./index.html) and open the downloaded file in a WebGL 2 browser. A published GitHub Pages copy can be played directly. Select **1–5** and press **Ойнау** (Play). **Өткізу** skips a scene. A phone works in portrait or landscape. Press **Esc** on a keyboard to pause.

**A quick experiment.** Pick **2**, press **Ойнау**, then **Өткізу**. Press **Тыңдау** to hear the first pattern. Tap **Дыбыс** briefly and then hold it for about half a second. Reverse the order and listen to the feedback. The game checks the duration of each sound. You can use the button for the entire episode.

## Ойын ережесі

Ойынды браузерде ашып, серияның нөмірін таңда. «Ойнау» түймесін басқанда дыбыс қосылады. «Қалай ойнаймын?» бөлімінен нұсқаулықты оқи аласың.

| Серия | Ойыншының әрекеті | Байқайтын құбылыс |
| --- | --- | --- |
| 1. Аспандағы сиырлар | Арбаға дәлде. «Тарту» түймесін басып, қонардың алдында жібер. | Үдеу, жылдамдық және тежеу |
| 2. Дауыстар ауысып кетті | Дыбыс үлгісін тыңда. Қысқа және ұзын дыбыстарды қайтала. | Дыбыстың ұзақтығы мен ырғақ |
| 3. Түстерді жеп қойған құбыжық | Екі бояуды араластырып, Астананың түсін қайтар. | Бояу түстерінің араласуы |
| 4. Бұлттың іші ауырып қалды | Ағаштарды суар. Бұлт босаса, күннің жылуын пайдалан. | Булану мен жауын-шашын |
| 5. Ғаламшарлар қашып кетті | Орбитаны таңдап, ғаламшарды орнына қайтар. | Күннен бастап санағандағы реттілік |

The motion, paint mixtures and water cycle are simplified teaching models. The orbital distances, speeds and object sizes are illustrative. The landing speed limit is a game rule.

## Privacy and controls

The game has no account, analytics or in-game chat. It stores completed episode numbers in local storage if available. Episode 2 has an optional microphone button. It analyses amplitude locally without recording or uploading the audio. It stops the microphone on pause. With microphone access disabled, use **Дыбыс**. The static hosting provider may receive normal web requests.

## Rebuild from source

With Node.js 20 or newer, run the following in this directory.

```sh
npm ci
npm run build
```

- [game.js](game.js) implements the Three.js scenes, dialogue queue, controls and five games. The functions `play`, `pulseOff`, `applyInk`, `waterStep` and `sendPlanet` handle the five main interactions.
- [shell.html](shell.html) provides the responsive interface. [build.mjs](build.mjs) bundles the game into one self-contained HTML file.
- [lines.json](lines.json) and [roles.json](roles.json) pair Kazakh text with speaker IDs. The prepared media are in `bundle.json` (112 audio clips including 95 spoken lines) and `fonts.json` (two fonts).

## Credits and participation

The participant directed the Kazakh cartoon concept and gameplay requirements. OpenAI ChatGPT provided substantial assistance with the scripts, source code, procedural 3D modelling, audio-generation code, packaging and testing. The voices are synthesized with Piper using ISSAI KazakhTTS. Third-party software includes Three.js (MIT), esbuild (build tool), Nunito and Montserrat (SIL OFL 1.1). [Credits, source links and notices](CREDITS.txt).

Бес серия хакатон басталғанға дейін жасалды. Кодты, диалогтарды, үш өлшемді көріністерді және дыбысты дайындауда жасанды интеллект кеңінен қолданылды. Қазақша дауыстар синтезделді.
