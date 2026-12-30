import { CORAIL, ellipse, rectangle, JAUNE } from '../doodle'
import { astronaute, balance, terre } from '../dessins'
import { G_SOL, RAYON_TERRE, gravite } from '../physique'
import { nombre, type Preparation } from '../runtime'

const MASSE = 70
const R = 84
const ECHELLE = R / RAYON_TERRE

// Le curseur est plus précis près du sol : l'ISS serait invisible sinon
const altitude = (c: number) => Math.round(10_000 * c * c) * 1000

const preparation: Preparation = (ui) => {
  const alt = ui.valeur('Altitude')
  const g = ui.valeur('Gravité')
  const pese = ui.valeur('La balance affiche')
  const curseur = ui.curseur({
    titre: 'Hauteur de la tour',
    min: 0,
    max: 1,
    pas: 0.01,
    depart: 0,
    format: (c) => `${nombre(altitude(c) / 1000)} km`,
    repere: { valeur: 0.2, texte: 'ISS' },
  })
  let h = 0

  return {
    description:
      "Un astronaute debout sur un pèse-personne, au sommet d'une tour plantée sur la Terre. Plus la tour est haute, moins la balance affiche.",
    image(d, dt) {
      const cible = altitude(curseur.lire())
      h += (cible - h) * Math.min(1, dt * 12)
      if (Math.abs(cible - h) < 500) h = cible
      const cx = d.W / 2
      const cy = 314
      const sommet = cy - R - h * ECHELLE
      const kilos = nombre((MASSE * gravite(cible)) / G_SOL)

      terre(d, cx, cy, R)
      // Orbite de la station, à l'échelle
      d.graine(20)
      const orbite = R + 4e5 * ECHELLE
      d.pointilles(ellipse(cx, cy, orbite + 3, orbite + 3, -1.35, -1.79 + Math.PI * 2), {
        w: 2.5,
        color: CORAIL,
        tiret: 7,
        vide: 7,
      })
      d.graine(21)
      d.trait(
        [
          [cx - 142, cy - 62],
          [cx - 118, cy - 58],
          [cx - 92, cy - 38],
        ],
        { w: 3 },
      )
      d.texte("orbite de l'ISS", cx - 148, cy - 80, 19)

      // La tour
      if (h > 0) {
        d.graine(22)
        const pied = cy - R + 3
        d.forme(rectangle(cx - 13, sommet, 26, Math.max(4, pied - sommet), 1), {
          fill: JAUNE,
          w: 4,
          dx: 3,
        })
        for (let y = pied - 16; y > sommet + 6; y -= 16)
          d.ligne(cx - 12, y, cx + 12, y - 9, { w: 3 })
      }
      balance(d, cx, sommet - 1, `${kilos} kg`)
      astronaute(d, cx, sommet - 77, { s: 0.86, humeur: h > 3e6 ? 'surpris' : 'content' })

      // La flèche de la gravité rétrécit avec l'altitude
      d.graine(23)
      const l = 96 * (gravite(h) / G_SOL)
      const fx = cx + 78
      d.fleche(fx, sommet - 108, fx, sommet - 108 + l, { w: 8, color: CORAIL, tete: 15 })
      d.texte(`${nombre(gravite(cible), 1)} m/s²`, fx + 20, sommet - 104 + l / 2, 21, 'left')

      alt(`${nombre(cible / 1000)} km`)
      g(`${nombre(gravite(cible), 1)} m/s²`)
      pese(`${kilos} kg`)
      return h !== cible
    },
  }
}

export default preparation
