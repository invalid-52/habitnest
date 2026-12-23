// Build a double-clickable companion to the editable source, including local assets and notices.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync(path, 'utf8')
const inline = (path, type) => 'data:' + type + ';base64,' + readFileSync(path).toString('base64')
const files = readdirSync('dist/assets')
let js = read('dist/assets/' + files.find((f) => f.endsWith('.js')))
let css = read('dist/assets/' + files.find((f) => f.endsWith('.css')))
let html = read('dist/index.html')
const assets = {}
for (const name of readdirSync('dist/art')) {
  if (!js.includes('"./art/' + name + '"') && !html.includes('./art/' + name)) continue
  const mime = name.endsWith('.svg')
    ? 'image/svg+xml'
    : name.endsWith('.png')
      ? 'image/png'
      : 'image/webp'
  assets[name] = inline('dist/art/' + name, mime)
  js = js.replaceAll('"./art/' + name + '"', '__habitnestArt["' + name + '"]')
}
for (const font of readdirSync('dist/fonts').filter((f) => f.endsWith('.ttf'))) {
  css = css.replaceAll('../fonts/' + font, inline('dist/fonts/' + font, 'font/ttf'))
}
let notices = []
for (const folder of ['dist/licenses', 'dist/fonts']) {
  notices.push(
    ...readdirSync(folder)
      .filter((f) => f.endsWith('.txt'))
      .map((f) => f + '\n' + read(folder + '/' + f)),
  )
}
html = html
  .replace('./art/mark.svg', assets['mark.svg'])
  .replace(/<link rel="manifest"[^>]*>\s*/, '')
  .replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(
    '</body>',
    () =>
      '<script type="module">\nconst __habitnestArt=' +
      JSON.stringify(assets) +
      ';\n' +
      js +
      '\n</script>\n<!--\n' +
      notices.join('\n\n').replaceAll('--', '—') +
      '\n-->\n</body>',
  )
if (html.includes('../fonts/') || html.includes('"./art/')) throw Error('An external file remains.')
writeFileSync('habitnest-Preview.html', html)
