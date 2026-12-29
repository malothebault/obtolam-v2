import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { imageMetadata } from 'astro/assets/utils'
import { h } from 'hastscript'
import { visit } from 'unist-util-visit'

export function rehypeImage() {
  return async function (tree) {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName === 'p' && node.children.length === 1) {
        const child = node.children[0]
        if (child.tagName === 'img') {
          parent.children[index] = buildFigure(child)
        }
      } else if (node.tagName === 'img') {
        parent.children[index] = buildImage(node)
      }
    })

    const images = []
    visit(tree, { tagName: 'img' }, (node) => {
      images.push(node)
    })
    await Promise.all(images.map(addSize))
  }
}

// Inscrit la taille de l'image pour que le navigateur réserve sa place avant de la charger.
// Sinon le texte se décale, et les liens du sommaire arrivent au mauvais endroit.
async function addSize(node) {
  const { src, width, height } = node.properties
  if (!src || width || height) return

  try {
    const size = await getSize(src)
    if (size) {
      node.properties.width = size.width
      node.properties.height = size.height
    }
  } catch (error) {
    console.warn(`[rehypeImage] Taille introuvable pour ${src} : ${error.message}`)
  }
}

const sizeCache = new Map()

function getSize(src) {
  if (!sizeCache.has(src)) {
    const size = readSize(src)
    sizeCache.set(src, size)
    // Oublier les échecs, pour réessayer au prochain rendu en dev
    size.catch(() => sizeCache.delete(src))
  }
  return sizeCache.get(src)
}

async function readSize(src) {
  if (/^https?:/.test(src)) {
    // Délai large : la coloration du code peut bloquer le build plusieurs secondes
    const response = await fetch(src, { signal: AbortSignal.timeout(60000) })
    if (!response.ok) throw new Error(`réponse ${response.status}`)
    return imageMetadata(new Uint8Array(await response.arrayBuffer()), src)
  }
  // Images du dossier public. Astro gère déjà les chemins relatifs.
  if (src.startsWith('/') && !src.startsWith('//')) {
    return imageMetadata(await readFile(path.join('public', decodeURIComponent(src))), src)
  }
}

function buildImage(node) {
  const imgProps = node.properties

  return h('img', { ...imgProps, loading: 'lazy' })
}

function buildFigure(node) {
  let imgTitle = node.properties.title
  if (imgTitle) {
    imgTitle = imgTitle.trim()
  }

  return h('figure', null, [buildImage(node), imgTitle ? h('figcaption', imgTitle) : null])
}
