import { saveAs } from 'file-saver'
import json2csv from 'json2csv/dist/json2csv.umd'
import type { ExportOptions } from './layer-service'

export async function exportLayerAttributes(layer, features, exportOptions: ExportOptions) {
  const { f } = exportOptions
  let { fileName } = exportOptions

  if (!fileName) {
    fileName = `${layer.title}_attributes_${Date.now()}.${f}`
  }

  const attributes = features.map(f => f.attributes)

  let blob
  if (f === 'json') {
    blob = new Blob([JSON.stringify({ data: attributes })])
  } else {
    const csv = json2csv.parse(attributes)
    blob = new Blob([`\uFEFF${csv}`], {
      type: 'text/plain;charset=utf-8;'
    })
  }
  await saveAs(blob, fileName)
}
