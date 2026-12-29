import { BLANC, BLEU, CORAIL, CYAN, JAUNE, type Point } from '../doodle'
import { terre } from '../dessins'
import { GM, RAYON_ISS, RAYON_TERRE, VITESSE_ISS } from '../physique'
import { nombre, type Preparation } from '../runtime'

const R = 88
const ECHELLE = R / RAYON_TERRE
// Hauteur de la montagne à l'écran. À l'échelle, elle disparaîtrait dans l'épaisseur du trait :
// sous 400 km, les altitudes sont donc étirées.
const MONTAGNE = 34
const ALTITUDE = RAYON_ISS - RAYON_TERRE
const hauteur = (altitude: number) =>
  altitude < ALTITUDE
    ? (altitude / ALTITUDE) * MONTAGNE
    : MONTAGNE + (altitude - ALTITUDE) * ECHELLE
// Une seconde d'animation représente un quart d'heure
const ACCELERE = 900
const COULEURS = [CORAIL, BLEU, CYAN, JAUNE]

// Curseur resserré autour de la vitesse de la station : un écart de vitesse y prend une place
// logarithmique, donc le réglage est très fin près de 7,67 km/s et plus grossier loin de là.
const V_ISS = VITESSE_ISS / 1000
const V_MAX = 9
const PLACE_ISS = 0.6
const FINESSE = 0.3
const etaler = (part: number, etendue: number) => FINESSE * ((etendue / FINESSE + 1) ** part - 1)
const vitesseEn = (position: number) => {
  const v =
    position < PLACE_ISS
      ? V_ISS - etaler(1 - position / PLACE_ISS, V_ISS)
      : V_ISS + etaler((position - PLACE_ISS) / (1 - PLACE_ISS), V_MAX - V_ISS)
  // Tout près de la vitesse de la station, le curseur s'aimante sur l'orbite circulaire
  return Math.abs(v - V_ISS) < 0.03 ? V_ISS : Math.abs(Math.round(v * 100) / 100)
}

interface Tir {
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  temps: number
  trace: Point[]
  color: string
  etat: 'vol' | 'tombe' | 'orbite'
}

const preparation: Preparation = (ui) => {
  const vitesse = ui.valeur('Vitesse de départ')
  const resultat = ui.valeur('Résultat')
  const curseur = ui.curseur({
    titre: 'Vitesse du boulet',
    min: 0,
    max: 1,
    pas: 0.005,
    depart: 0.18,
    format: (p) => `${nombre(vitesseEn(p), 2)} km/s`,
    repere: { valeur: PLACE_ISS, texte: 'ISS' },
  })
  const lire = () => vitesseEn(curseur.lire()) * 1000
  let tirs: Tir[] = []
  let compte = 0
  let feu = 0

  ui.bouton('Feu !', () => {
    tirs = tirs.filter((t) => t.etat === 'tombe').slice(-3)
    tirs.push({
      x: 0,
      y: RAYON_ISS,
      vx: lire(),
      vy: 0,
      angle: 0,
      temps: 0,
      trace: [[0, RAYON_ISS]],
      color: COULEURS[compte++ % COULEURS.length],
      etat: 'vol',
    })
    feu = 0.35
  })

  function avancer(t: Tir, duree: number) {
    const pas = 3
    const pousser = () => {
      const k = (-GM / Math.hypot(t.x, t.y) ** 3) * (pas / 2)
      t.vx += k * t.x
      t.vy += k * t.y
    }
    for (let s = 0; s < duree && t.etat !== 'tombe'; s += pas) {
      pousser()
      const avant = Math.atan2(t.x, t.y)
      t.x += t.vx * pas
      t.y += t.vy * pas
      pousser()
      const apres = Math.atan2(t.x, t.y)
      t.angle += apres - avant + (apres < avant - 3 ? 2 * Math.PI : 0)
      t.temps += pas
      if (Math.hypot(t.x, t.y) <= RAYON_TERRE) t.etat = 'tombe'
      if (t.etat === 'vol' && t.angle >= 2 * Math.PI) t.etat = 'orbite'
      const [px, py] = t.trace[t.trace.length - 1]
      if (t.etat !== 'orbite' && Math.hypot(t.x - px, t.y - py) * ECHELLE > 3)
        t.trace.push([t.x, t.y])
    }
    if (t.etat === 'tombe') t.trace.push([t.x, t.y])
  }

  return {
    description:
      "Un canon tire un boulet à l'horizontale, à 400 km au-dessus de la Terre. Lent, le boulet retombe. À 7,7 km/s, il tourne autour de la Terre sans jamais la toucher.",
    image(d, dt) {
      const cx = d.W / 2
      const cy = 150
      const ecran = ([x, y]: Point): Point => {
        const r = Math.hypot(x, y)
        const k = (R + hauteur(Math.max(0, r - RAYON_TERRE))) / r
        return [cx + x * k, cy - y * k]
      }
      feu = Math.max(0, feu - dt)

      terre(d, cx, cy, R)
      tirs.forEach((t, i) => {
        if (t.etat !== 'tombe') avancer(t, dt * ACCELERE)
        d.graine(50 + i)
        if (t.trace.length > 2) d.trait(t.trace.map(ecran), { w: 4.5, color: t.color })
      })
      for (const t of tirs) {
        const [x, y] = ecran([t.x, t.y])
        d.graine(60)
        if (t.etat === 'tombe') {
          const a = Math.atan2(y - cy, x - cx)
          d.eclats(x, y, 5, 15, 5, a - 1.2, a + 1.2, { w: 3.5 })
        }
        d.rond(x, y, 5.5, { fill: t.color, w: 4, dx: 1, dy: 1 })
      }

      // La montagne et le canon, bien plus grands que nature
      d.graine(61)
      const y = cy - R - MONTAGNE
      d.forme(
        [
          [cx - 34, cy - R + 7],
          [cx - 22, y + 14],
          [cx - 14, y + 3],
          [cx - 2, y + 3],
          [cx + 5, y + 16],
          [cx + 14, cy - R + 1],
        ],
        { fill: JAUNE, w: 4.5, dx: 3, dy: 1 },
      )
      d.en(cx - 10, y - 7, () => {
        d.boite(-20 - (feu > 0 ? 5 : 0), -8, 38, 16, { fill: CORAIL, r: 6, w: 4.5 })
        d.rond(-9, 8, 7, { fill: BLANC, w: 4, dx: 0, dy: 0 })
      })
      if (feu > 0) d.eclats(cx + 14, y - 6, 8, 24, 5, -1, 1)

      const dernier = tirs[tirs.length - 1]
      vitesse(`${nombre(lire() / 1000, 2)} km/s`)
      resultat(
        !dernier
          ? '…'
          : dernier.etat === 'tombe'
            ? `tombe à ${nombre(Math.round((dernier.angle * RAYON_TERRE) / 1e4) * 10)} km`
            : dernier.etat === 'orbite'
              ? 'en orbite !'
              : 'en chute…',
      )
      return feu > 0 || tirs.some((t) => t.etat !== 'tombe')
    },
  }
}

export default preparation
