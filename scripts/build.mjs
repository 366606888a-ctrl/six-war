// 生成一个无需服务器即可运行的离线网页。
import { readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const dataURL = (path, type = 'image/webp') =>
  'data:' + type + ';base64,' + readFileSync(new URL(path, root), 'base64')

const portraits = ['wang', 'liu', 'jia', 'yu', 'meng', 'tao']
const scripts = ['roster', 'battle', 'pieces', 'map', 'ui']
const content = new Map([
  ['/*FONT*/', read('assets/fonts/OFL.txt')],
  ['_BRUSH_', dataURL('assets/fonts/brush.woff2', 'font/woff2')],
  ['_LAND_', dataURL('assets/tower-wide.webp')],
  ['_FACES_', '[' + portraits.map(id => JSON.stringify(dataURL('assets/portraits/' + id + '.webp'))).join(', ') + ']'],
  ...scripts.map(name => ['/*' + name + '.js*/', read('src/' + name + '.js')])
])

let html = read('src/game.html')
for (const [marker, value] of content) {
  if (html.split(marker).length !== 2) {
    throw new Error('模板中需要且只能有一个占位符 ' + marker)
  }
  html = html.replace(marker, () => value)
}

if (process.argv.includes('--check')) {
  if (html !== read('index.html')) {
    throw new Error('index.html 与源码不一致，请运行 node scripts/build.mjs 后一并提交。')
  }
  console.log('已核对离线网页、源码和内嵌素材。')
} else {
  writeFileSync(new URL('index.html', root), html)
  console.log('已生成 index.html')
}
