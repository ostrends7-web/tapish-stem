# Тәпіштің Ай зертханасы · Tapish Gravity Lab

**OTYRAR TECH · Children in STEM · 19 December 2026**

[Қазақша ойнау](https://ostrends7-web.github.io/tapish-stem/?lang=kk) · [Play in English](https://ostrends7-web.github.io/tapish-stem/?lang=en) · [Earlier episodes](https://ostrends7-web.github.io/tapish-stem/season.html)

Can you make two capsules land at the same instant on Earth and the Moon? First predict which will touch down sooner. Then find the height that gives a three-second fall on Earth. Finally use what you learned to delay the faster capsule. Tapish, a little robot who speaks Kazakh, guides the experiment. Switch between Kazakh and English text at any time.

![Tapish with two capsules over a mountain valley and lunar craters. Both height scales start at 30 m.](lab/preview.jpg)

## Бір минутта ойнап көр

1. **Болжа.** Биіктікті 30 метрге қой. Қай капсула бірінші қонады? Өз жауабыңды таңдап, **Жіберу** түймесін бас. Екі сағатты салыстыр. Тәпішті түртсең, ол қазақша сөйлейді.
2. **Тәжірибе жаса.** Биіктікті өзгертіп, Жердегі құлау уақытын үш секундқа жуықтат. Әр әрекеттен соң **График** бөлімін аш. Тәжірибені қайталау үшін дөңгелек жебені бас.
3. **Қатар қондыр.** Екеуінің де биіктігі 20 метр. Бір рет кідіріссіз жібер. Құлау уақыттарының айырмасын тап та, Жердегі капсуланы сонша уақыт кеш жіберіп көр.

**Зерттеу сұрағы.** Бірінші тапсырмада 10 метр мен 40 метрден құлату нәтижелерін салыстыр. Биіктік төрт есе артқанда уақыт неше есе өзгереді? Графикте ұзын жолақ көбірек уақыт өткенін көрсетеді.

## Controls and experiment

- **On a phone** tap a world or a prediction button. Use the slider or **− / +**, then **Release**. The main button pauses, resumes and advances. The circular arrow resets this mission. After the third star, choose **Results → Play again**.
- **On a keyboard** use 1, 2 or 3 for Earth, Moon or Together. Adjust the focused slider with arrow keys. Space activates the focused control. Escape pauses a drop or dismisses the open dialog.
- **Help** explains the model and lets you restart from a later mission. **Chart** compares up to 12 completed trials, newest first, on a common linear time scale. A taller starting point takes longer. At a given height, a larger gravitational acceleration gives a shorter fall.
- The first two missions release both capsules simultaneously from rest. Height ranges from 5 to 60 m. Mission 2 accepts 3.00 ± 0.08 s on Earth. In mission 3, the Moon capsule starts at once. The Earth delay is adjustable from 0 to 5 s in 0.1 s steps. Aim for a landing gap of at most 0.12 s.
- Both clocks start together and stop on the respective landings. In mission 3 the Earth clock includes the wait. The chart compares **free-fall durations only** and labels the delay and landing gap separately. The screen scale adjusts to the height. Capsule sizes and scenery are illustrative.

### Why it works

[Physics code](lab/physics.mjs) uses a constant local acceleration of 9.81 m/s² for Earth and 1.62 m/s² for the Moon, with no drag or thrust. Each capsule starts with zero vertical velocity. Given height `h` in metres and time `t` in seconds since that capsule was released, its remaining height is `max(0, h − g t² / 2)`. Solving for the moment it reaches the ground gives `t = √(2h/g)`. During a delay, the capsule stays at its starting height. The simulation calculates positions from elapsed time and compares unrounded results.

| Starting height | Earth fall | Moon fall |
| --- | ---: | ---: |
| 10 m | 1.43 s | 3.51 s |
| 30 m | 2.47 s | 6.09 s |
| 40 m | 2.86 s | 7.03 s |

At 20 m, the difference is about 2.95 s. A delay of 3.0 s brings the two landings about 0.05 s apart. The Moon capsule still spends longer in free fall. Try doubling the drop height, then quadrupling it to see the square-root relationship.

References · [NASA Glenn on free fall](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/free-fall-without-air-resistance/) · [NASA reference on surface gravity](https://ntrs.nasa.gov/api/citations/19900016029/downloads/19900016029.pdf#page=85)

## What was built and when

**19 December, hackathon work.** The entry is the new, separately playable Gravity Lab at the site root. It adds three connected missions, two new 3D capsules and landing platforms, Earth and Moon scenery, a free-fall simulation, live timers, adjustable release delay, feedback and a trial history chart. The lab has a bilingual responsive interface, 15 new synthetic Kazakh voice clips, a WebGL 2 renderer and a fallback using still renders of the same models animated by the same simulation. The build and physics tests are included.

**18 December, prior work.** [The baseline commit](https://github.com/ostrends7-web/tapish-stem/commit/edcf15b02f5927565befdaea37b872596b7d2538) already contained the five episodes, source code, characters, soundtrack, voices and preview below. The idea for a gravity experiment was planned before the event. The lab reuses Tapish’s robot model, two fonts, the space music and selected effects. The original playable HTML is preserved byte for byte as [season.html](season.html). Those episodes require WebGL 2 and are accessible via the grid icon on supported devices.

**People and AI.** Bagdaulet / OTYRAR TECH directed the Kazakh cartoon concept and specified the learning goals, interaction, language, device support and publication requirements. OpenAI ChatGPT generated the lab implementation, procedural art, dialogue and automated tests, ran the build and browser checks, prepared documentation and assisted with GitHub publication. AI assistance was substantial on both the prototype and the new work. Kazakh audio was synthesized with Piper using the ISSAI KazakhTTS-based voice and edited for the character. See [credits, sources and third-party licence notices](CREDITS.txt).

**Қатысу туралы.** Алдыңғы бес серия 18 желтоқсанда дайын болған. 19 желтоқсанда жарыс кезінде Жер мен Айдағы еркін түсуге арналған жеке ойын жасалды. Тәпіштің моделі, музыка, дыбыстар мен қаріптер бастапқы жобадан алынды. Бағдаулет ойынның бағыты мен талаптарын белгіледі. Кодты, көріністерді, мәтінді, синтезделген дауысты және сынақтарды дайындауда ChatGPT кеңінен қолданылды.

## Run, test and rebuild

The [main HTML file](index.html) includes the lab, fonts, audio, models and fallback graphics. Download and open it in a modern browser or serve the repository root as a static site. Keep `season.html` beside it for the episode menu. There is no backend, external runtime library download or login.

With Node.js 20+ and npm, run from the repository root.

```sh
npm ci
npm test
npm run build
```

- [build.mjs](build.mjs) bundles [the lab](lab/main.js) and runs [season-build.mjs](season-build.mjs) for the original game. Both outputs are committed for GitHub Pages.
- [Tests](lab/physics.test.mjs) cover both gravities, every selectable height, timing, trajectories, delays, scoring and landing clamps. [Models](lab/models.js), [environments](lab/sky.js), [voice text and audio](lab/speech.json), [fallback renders](lab/fallback.json), [layout](lab/index.tpl) and [styles](lab/style.css) are included.
- To check the fallback, open the lab in a browser with WebGL disabled and run a trial. To check the chart, compare 10 m with 40 m. The second bar for each body should be twice the length of its corresponding first bar.
- The lab stores language, sound settings, progress and the last 12 trials locally where available. It uses no microphone, analytics or in-game chat. The original second episode has an optional local microphone control and an alternative button. Normal requests go to the hosting provider.

## Earlier season · 1–5 сериялар

![The five pre-event episodes](preview.jpg)


| Серия | Ойыншының әрекеті | Байқайтын құбылыс |
| --- | --- | --- |
| 1. Аспандағы сиырлар | Арбаға дәлде. «Тарту» түймесін басып, қонардың алдында жібер. | Үдеу, жылдамдық және тежеу |
| 2. Дауыстар ауысып кетті | Дыбыс үлгісін тыңда. Қысқа және ұзын дыбыстарды қайтала. | Дыбыстың ұзақтығы мен ырғақ |
| 3. Түстерді жеп қойған құбыжық | Екі бояуды араластырып, Астананың түсін қайтар. | Бояу түстерінің араласуы |
| 4. Бұлттың іші ауырып қалды | Ағаштарды суар. Бұлт босаса, күннің жылуын пайдалан. | Булану мен жауын-шашын |
| 5. Ғаламшарлар қашып кетті | Орбитаны таңдап, ғаламшарды орнына қайтар. | Күннен бастап санағандағы реттілік |

The motion, paint mixtures and water cycle are simplified teaching models. The orbital distances, speeds and object sizes are illustrative. The landing speed limit is a game rule.

Original sources · [Game](game.js) · [Interface](shell.html) · [Dialogue](lines.json) · [Roles](roles.json) · [Audio](bundle.json) · [Fonts](fonts.json)
