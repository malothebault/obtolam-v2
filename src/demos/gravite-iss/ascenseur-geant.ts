import { BLANC, BLEU, CORAIL, type Point } from '../doodle'
import { astronaute, balance, horizon } from '../dessins'
import { G_SOL, gravite } from '../physique'
import { animationsReduites, nombre, type Preparation } from '../runtime'

const MASSE = 70
// Le centre de la cabine tombe à 1 000 km d'altitude
const CENTRE = 1e6
const [PETITE, GEANTE] = [3, 1e6]

// Chaque pas du curseur multiplie la hauteur de la cabine
const hauteur = (c: number) => Number((PETITE * (GEANTE / PETITE) ** c).toPrecision(2))
const position = (h: number) => Math.log(h / PETITE) / Math.log(GEANTE / PETITE)

const distance = (m: number) => (m < 1000 ? `${nombre(m)} m` : `${nombre(m / 1000)} km`)
const poids = (kg: number) =>
  kg < 0.0005 ? '0 kg' : kg < 1 ? `${nombre(kg * 1000)} g` : `${nombre(kg, 1)} kg`

const preparation: Preparation = (ui) => {
  const valeurHaut = ui.valeur('Balance du haut')
  const valeurBas = ui.valeur('Balance du bas')
  const curseur = ui.curseur({
    titre: 'Hauteur de la cabine',
    min: 0,
    max: 1,
    pas: 0.01,
    depart: 0,
    format: (c) => distance(hauteur(c)),
    repere: { valeur: position(330), texte: 'tour Eiffel' },
  })
  const fixe = animationsReduites()
  let etire = 0
  let defile = 0

  return {
    description:
      "Une cabine d'ascenseur en chute libre, avec un astronaute sur une balance au plancher et un autre au plafond. Plus la cabine est haute, plus les deux balances affichent un poids.",
    image(d, dt, t) {
      const c = curseur.lire()
      etire += (c - etire) * Math.min(1, dt * 12)
      if (Math.abs(c - etire) < 0.002) etire = c
      defile = (defile + dt * 260) % 90

      const h = hauteur(c)
      const gCentre = gravite(CENTRE)
      const gHaut = gravite(CENTRE + h / 2)
      const gBas = gravite(CENTRE - h / 2)
      // Chaque balance mesure l'écart entre la chute de l'astronaute et celle de la cabine
      const kgHaut = (MASSE * (gCentre - gHaut)) / G_SOL
      const kgBas = (MASSE * (gBas - gCentre)) / G_SOL

      const cx = d.W / 2
      const demi = 70 + 80 * etire
      const [haut, bas] = [176 - demi, 176 + demi]
      horizon(d, 366)

      // La chute, sur les côtés
      if (d.W > 560) {
        for (const cote of [-1, 1]) {
          for (let i = 0; i < 5; i++) {
            d.graine(200 + i)
            const y = 330 - ((i * 90 + (fixe ? 0 : defile)) % 450)
            d.en(cx + cote * (232 + (i % 2) * 34), y, () => d.ligne(0, 0, 0, 34, { w: 4 }))
          }
        }
      }

      // Le câble coupé
      d.graine(210)
      d.ligne(cx, haut, cx, haut - 18, { w: 6 })
      for (const [ex, ey] of [
        [-8, 12],
        [0, 16],
        [8, 11],
      ] as Point[]) {
        d.ligne(cx, haut - 18, cx + ex, haut - 18 - ey, { w: 3.5 })
      }
      d.graine(211)
      d.boite(cx - 98, haut, 196, demi * 2, { fill: BLANC, w: 7, r: 8, dx: 0, dy: 0 })
      d.boite(cx - 24, haut - 9, 48, 12, { fill: CORAIL, w: 4, r: 4 })

      // Au repos les astronautes flottent, puis leur balance les retient
      const appui = Math.max(0, Math.min(1, (Math.log10(kgBas + 1e-9) + 3.4) / 2.2))
      const flotte = 1 - appui
      const onde = fixe ? 0 : 3 * Math.sin(t * 1.7) * flotte
      const pose = flotte > 0.5 ? 'flotte' : 'debout'
      const humeur = flotte > 0.5 ? 'content' : 'surpris'
      const s = 0.64
      const ecart = 31 + 50 * s + 13 * flotte + onde
      balance(d, cx - 47, bas - 5, poids(kgBas), { l: 84, graine: 212 })
      astronaute(d, cx - 47, bas - 5 - ecart, { s, pose, humeur, graine: 213 })
      balance(d, cx + 47, haut + 36, poids(kgHaut), { l: 84, graine: 214 })
      astronaute(d, cx + 47, haut + 5 + ecart, {
        s,
        pose,
        humeur,
        rot: Math.PI,
        tenue: BLEU,
        graine: 215,
      })

      // Hauteur de la cabine
      const xh = cx - 142
      d.graine(220)
      d.fleche(xh, 162, xh, haut + 4, { w: 4 })
      d.fleche(xh, 190, xh, bas - 4, { w: 4 })
      d.texte(distance(h), xh, 176, 21)

      // La gravité, au plafond et au plancher
      const xg = cx + 146
      const fleche = (y: number, g: number, graine: number) => {
        d.graine(graine)
        const l = g * 5.4
        d.fleche(xg, y, xg, y + l, { w: 7, color: CORAIL, tete: 13 })
        d.texte(`${nombre(g, 1)} m/s²`, xg, y + l + 15, 19)
      }
      fleche(haut + 2, gHaut, 230)
      fleche(bas - 62, gBas, 231)

      valeurHaut(poids(kgHaut))
      valeurBas(poids(kgBas))
      return !fixe || etire !== c
    },
  }
}

export default preparation
