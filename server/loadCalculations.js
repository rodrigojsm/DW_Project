// const fs = require('fs')
// const path = require('path')
// const Module = require('module')

// function loadCalculations() {
//     const file = path.join(__dirname, 'calculations.js')
//     let src = fs.readFileSync(file, 'utf8')
//     src = src.replace(/^export\s+function/gm, 'function')   // drop "export"
//     src += '\nmodule.exports = { calculateAll, handContains }\n'

//     const m = new Module(file, module)
//     m.filename = file
//     m.paths = Module._nodeModulePaths(path.dirname(file))
//     m._compile(src, file)
//     return m.exports
// }

// module.exports = loadCalculations()

import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { Module, _nodeModulePaths } from 'module'

export function loadCalculations() {
    const file = join(__dirname, 'calculations.js')
    let src = readFileSync(file, 'utf8')
    src = src.replace(/^export\s+function/gm, 'function')   // drop "export"
    src += '\nmodule.exports = { calculateAll, handContains }\n'

    const m = new Module(file, module)
    m.filename = file
    m.paths = _nodeModulePaths(dirname(file))
    m._compile(src, file)
    return m.exports
}

// module.exports = loadCalculations()