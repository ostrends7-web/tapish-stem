import {readFileSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const data = name => JSON.parse(read(name))
const fonts = data('fonts.json')
const audio = data('bundle.json')
const lines = data('lines.json')
for (const [key, [url,seconds]] of Object.entries(audio)) {
  if (!url.startsWith('data:audio/mpeg;base64,') || !(seconds > 0)) {
    throw new Error('Invalid sound ' + key)
  }
}
for (const id of lines.keys()) {
  if (!(id in audio)) throw new Error('Missing voice ' + id)
}
const result = await build({
  entryPoints: ['game.js'], bundle: true, minify: true, write: false,
  legalComments: 'inline'
})
const output = result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
let html = read('shell.html')
for (const id of ['FONT1','FONT2']) {
  if (!fonts[id]) throw new Error('Missing ' + id)
  html = html.replace(id, () => fonts[id])
}
const credits = read('CREDITS.txt').slice(read('CREDITS.txt').indexOf("TAPISH / ТӘПІШ")).replaceAll('--','- -')
html = html.replace('<html lang="kk">', () => '<!--\n' + credits + '\n--><html lang="kk">')
           .replace('PROGRAM', () => output)
writeFileSync(new URL('season.html',import.meta.url), html)
console.log('Built season.html with',lines.length,'lines of dialogue and',Object.keys(audio).length,'tracks.')
