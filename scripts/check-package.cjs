const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const {cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync} = require('node:fs')
const {tmpdir} = require('node:os')
const {join, resolve} = require('node:path')
const manifest = require('../package.json')

const checkout = resolve(__dirname, '..')
const staging = mkdtempSync(join(tmpdir(), 'megafuel-package-'))
try {
  for (const path of ['package.json', 'dist', '.npmignore']) {
    cpSync(join(checkout, path), join(staging, path), {recursive: true})
  }
  mkdirSync(join(staging, 'tests'))
  writeFileSync(join(staging, 'tests', '.env'), 'PACKAGE_FIXTURE=placeholder\n')
  const output = execFileSync(process.execPath, [
    process.env.npm_execpath, 'pack', '--dry-run', '--ignore-scripts', '--json',
  ], {cwd: staging, encoding: 'utf8'})
  const paths = JSON.parse(output)[0].files.map(({path}) => path)
  assert.ok(paths.includes(manifest.main.replace(/^\.\//, '')))
  assert.ok(paths.includes(manifest.types.replace(/^\.\//, '')))
  assert.ok(paths.includes('dist/tsc/rpc-provider.js'))
  assert.ok(paths.every((path) => path === 'package.json' || path.startsWith('dist/tsc/')))
  const entry = require(checkout)
  assert.equal(typeof entry.PaymasterClient.new, 'function')
  assert.equal(typeof entry.SponsorClient, 'function')
} finally {
  rmSync(staging, {recursive: true, force: true})
}
