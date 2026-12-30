import { Doodle, POLICE } from './doodle'

const HAUTEUR = 400

export interface Illustration {
  // Description lue par les lecteurs d'écran
  description: string
  // Dessine une image. Renvoie true tant que quelque chose bouge.
  image(d: Doodle, dt: number, t: number): boolean | void
  // Attraper un objet : renvoie true si le point touche quelque chose
  attraper?(x: number, y: number): boolean
  // dt : secondes écoulées depuis le mouvement précédent
  deplacer?(x: number, y: number, dt: number): void
  // immobile : le doigt s'était arrêté avant de lâcher
  lacher?(immobile: boolean): void
}

export type Preparation = (ui: Interface) => Illustration

export const animationsReduites = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export const nombre = (valeur: number, decimales = 0) =>
  valeur.toLocaleString('fr-FR', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  })

function creer<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = '') {
  const el = document.createElement(balise)
  el.className = classe
  el.textContent = texte
  return el
}

// Curseurs, boutons et valeurs affichés sous le dessin
export class Interface {
  private valeurs?: HTMLElement
  private commandes?: HTMLElement
  private minuterie = 0
  // Lit les valeurs aux lecteurs d'écran une fois le réglage terminé
  private annonce = creer('p', 'sr-only')
  sale = true

  constructor(private racine: HTMLElement) {
    this.annonce.setAttribute('role', 'status')
    racine.replaceChildren(this.annonce)
  }

  private annoncer() {
    clearTimeout(this.minuterie)
    this.minuterie = window.setTimeout(() => {
      this.annonce.textContent = [...(this.valeurs?.children ?? [])]
        .map((bloc) => [...bloc.children].map((e) => e.textContent).join(' : '))
        .join(', ')
    }, 900)
  }

  private get rangee() {
    if (!this.commandes) this.racine.append((this.commandes = creer('div', 'demo-commandes')))
    return this.commandes
  }

  valeur(titre: string) {
    if (!this.valeurs) this.racine.prepend((this.valeurs = creer('div', 'demo-valeurs')))
    const bloc = creer('div', 'demo-valeur')
    const sortie = creer('span', 'demo-nombre')
    bloc.append(creer('span', 'demo-titre', titre), sortie)
    this.valeurs.append(bloc)
    return (texte: string) => {
      if (sortie.textContent !== texte) sortie.textContent = texte
    }
  }

  curseur(o: {
    titre: string
    min: number
    max: number
    pas: number
    depart: number
    format: (v: number) => string
    repere?: { valeur: number; texte: string }
    action?: (v: number) => void
  }) {
    const bloc = creer('label', 'demo-curseur')
    const entree = creer('input', '')
    Object.assign(entree, { type: 'range', min: o.min, max: o.max, step: o.pas })
    const texte = creer('span', 'demo-reglage')
    const tete = creer('span', 'demo-tete', o.titre)
    tete.append(texte)
    const piste = creer('span', 'demo-piste')
    piste.append(entree)
    if (o.repere) {
      const repere = creer('span', 'demo-repere', o.repere.texte)
      repere.style.setProperty('--x', String((o.repere.valeur - o.min) / (o.max - o.min)))
      piste.append(repere)
    }
    bloc.append(tete, piste)
    this.rangee.append(bloc)

    const ecrire = (v: number) => {
      entree.value = String(v)
      texte.textContent = o.format(v)
      entree.setAttribute('aria-valuetext', o.format(v))
      this.sale = true
    }
    ecrire(o.depart)
    entree.addEventListener('input', () => {
      ecrire(entree.valueAsNumber)
      o.action?.(entree.valueAsNumber)
      this.annoncer()
    })
    return { lire: () => entree.valueAsNumber, ecrire }
  }

  bouton(texte: string, action: () => void) {
    const bouton = creer('button', 'demo-bouton', texte)
    bouton.type = 'button'
    bouton.addEventListener('click', () => {
      action()
      this.sale = true
      this.annoncer()
    })
    this.rangee.append(bouton)
    return (t: string) => {
      if (bouton.textContent !== t) bouton.textContent = t
    }
  }
}

export function monter(hote: HTMLElement, preparation: Preparation) {
  const scene = hote.querySelector<HTMLElement>('.demo-scene')!
  const toile = creer('canvas', 'demo-toile')
  const d = new Doodle(toile.getContext('2d')!)
  const ui = new Interface(hote.querySelector<HTMLElement>('.demo-ui') ?? creer('div', ''))
  const illustration = preparation(ui)
  toile.setAttribute('role', 'img')
  toile.setAttribute('aria-label', illustration.description)
  scene.replaceChildren(toile)

  let largeur = 640
  let echelle = 1
  let boucle = 0
  let avant = 0
  let bouge = false
  let fremissement = 0
  const calme = animationsReduites()

  function dessiner(dt: number, maintenant: number) {
    ui.sale = false
    d.debut(largeur, HAUTEUR, echelle, fremissement)
    bouge = !!illustration.image(d, dt, maintenant / 1000)
  }

  function image(maintenant: number) {
    boucle = requestAnimationFrame(image)
    const dt = Math.max(0, Math.min((maintenant - avant) / 1000, 0.05))
    avant = maintenant
    const f = calme ? 0 : Math.floor(maintenant / 220) % 3
    // Rien ne bouge : on ne redessine que pour faire frémir le trait
    if (!bouge && !ui.sale && f === fremissement) return
    fremissement = f
    dessiner(dt, maintenant)
  }

  const taille = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio || 1, 2)
    toile.width = Math.round(scene.clientWidth * ratio)
    toile.height = Math.round(scene.clientHeight * ratio)
    if (!toile.height) return
    echelle = toile.height / HAUTEUR
    largeur = toile.width / echelle
    // Changer la taille efface la toile : on redessine aussitôt, sans attendre l'image suivante
    dessiner(0, performance.now())
  })
  taille.observe(scene)

  // L'animation s'arrête dès que le dessin sort de l'écran
  const visible = new IntersectionObserver((entrees) => {
    cancelAnimationFrame(boucle)
    // Sur un appareil lent, plusieurs changements arrivent d'un coup : seul le dernier compte
    if (!entrees[entrees.length - 1].isIntersecting) return
    avant = performance.now()
    ui.sale = true
    boucle = requestAnimationFrame(image)
  })
  visible.observe(scene)

  if (illustration.attraper) {
    const position = (e: { clientX: number; clientY: number }): [number, number] => {
      const r = toile.getBoundingClientRect()
      const k = HAUTEUR / r.height
      return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]
    }
    let tient = false
    let dernier = 0
    toile.addEventListener('pointerdown', (e) => {
      tient = illustration.attraper!(...position(e))
      dernier = e.timeStamp
      ui.sale = true
      if (tient) toile.setPointerCapture(e.pointerId)
    })
    toile.addEventListener('pointermove', (e) => {
      if (!tient) return
      illustration.deplacer?.(...position(e), Math.max(0.004, (e.timeStamp - dernier) / 1000))
      dernier = e.timeStamp
      ui.sale = true
    })
    const lacher = (e: PointerEvent) => {
      if (tient) illustration.lacher?.(e.timeStamp - dernier > 90)
      tient = false
      ui.sale = true
    }
    toile.addEventListener('pointerup', lacher)
    toile.addEventListener('pointercancel', lacher)
    // Au doigt, la page ne défile pas si on a attrapé un objet, et défile normalement sinon
    toile.addEventListener(
      'touchstart',
      (e) => {
        if (illustration.attraper!(...position(e.touches[0]))) e.preventDefault()
      },
      { passive: false },
    )
  }

  document.fonts.load(`20px ${POLICE}`).then(() => (ui.sale = true))

  return () => {
    cancelAnimationFrame(boucle)
    taille.disconnect()
    visible.disconnect()
  }
}
