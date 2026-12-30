import { visit } from 'unist-util-visit'

const element = (hName, hProperties, children = []) => ({
  type: 'demo',
  data: { hName, hProperties },
  children,
})

// Illustration interactive, dont le code est dans src/demos/<nom>.ts :
//
// :::demo{nom="gravite-iss/tour"}
// Légende facultative
// :::
//
// L'attribut `sans-valeurs` réserve moins de place sous le dessin, quand il n'y a que des boutons.
export function remarkDemo() {
  return function (tree) {
    visit(tree, 'containerDirective', (node) => {
      if (node.name !== 'demo') return

      const { nom, 'sans-valeurs': sansValeurs } = node.attributes || {}
      if (!nom) return

      const legende = node.children
      node.data = { hName: 'figure', hProperties: { class: 'demo' } }
      node.children = [
        element('doodle-demo', { nom }, [
          element('div', { class: 'demo-scene' }, [
            element('noscript', {}, [
              { type: 'text', value: 'Activez JavaScript pour manipuler cette illustration.' },
            ]),
          ]),
          element('div', {
            class: sansValeurs === undefined ? 'demo-ui' : 'demo-ui demo-ui-courte',
          }),
        ]),
        ...(legende.length ? [element('figcaption', {}, legende)] : []),
      ]
    })
  }
}
