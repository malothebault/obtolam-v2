import type { Preparation } from './runtime'

const demos = import.meta.glob<{ default: Preparation }>('./*/*.ts')

// Le navigateur appelle connectedCallback au premier chargement comme après une navigation Swup
class DoodleDemo extends HTMLElement {
  private arreter?: () => void
  private approche?: IntersectionObserver

  connectedCallback() {
    this.approche = new IntersectionObserver(
      (entrees) => {
        if (!entrees.some((entree) => entree.isIntersecting)) return
        this.approche?.disconnect()
        this.charger()
      },
      { rootMargin: '600px' },
    )
    this.approche.observe(this)
  }

  disconnectedCallback() {
    this.approche?.disconnect()
    this.arreter?.()
    this.arreter = undefined
  }

  private async charger() {
    const demo = demos[`./${this.getAttribute('nom')}.ts`]
    if (!demo) return console.error(`Illustration introuvable : ${this.getAttribute('nom')}`)
    const [{ monter }, { default: preparation }] = await Promise.all([import('./runtime'), demo()])
    if (this.isConnected && !this.arreter) this.arreter = monter(this, preparation)
  }
}

if (!customElements.get('doodle-demo')) customElements.define('doodle-demo', DoodleDemo)
