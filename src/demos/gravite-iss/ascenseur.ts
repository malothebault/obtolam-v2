import { BLANC, BLEU, CORAIL, CYAN, JAUNE, type Point } from '../doodle'
import { astronaute, balance } from '../dessins'
import { animationsReduites, nombre, type Preparation } from '../runtime'

const MASSE = 70
const G = 9.8

const preparation: Preparation = (ui) => {
  const gravite = ui.valeur('Gravité')
  const accel = ui.valeur('Accélération')
  const pese = ui.valeur('La balance affiche')
  const fixe = animationsReduites()
  let coupe = false
  let v = 0
  let defile = 0
  let flotte = 0

  const signe = (a: number) =>
    a === 0 ? '0 m/s²' : `${nombre(Math.abs(a), 1)} m/s² ${a > 0 ? '↑' : '↓'}`

  const curseur = ui.curseur({
    titre: 'Moteur',
    min: -G,
    max: G / 2,
    pas: 0.1,
    depart: 0,
    format: signe,
    action: () => {
      coupe = false
      bouton('Couper le câble')
    },
  })
  const bouton = ui.bouton('Couper le câble', () => {
    coupe = !coupe
    curseur.ecrire(coupe ? -G : 0)
    if (!coupe) v = 0
    bouton(coupe ? 'Réparer le câble' : 'Couper le câble')
  })

  return {
    description:
      "Un astronaute sur un pèse-personne dans une cabine d'ascenseur. Quand la cabine tombe en chute libre, la balance affiche zéro et l'astronaute flotte.",
    image(d, dt, t) {
      const a = curseur.lire()
      const chute = a <= -G + 0.05
      v = Math.max(-60, Math.min(60, v + a * dt * 3))
      defile += v * dt * 11
      flotte += ((chute ? 1 : 0) - flotte) * Math.min(1, dt * 3)
      const affiche = `${nombre(chute ? 0 : (MASSE * (G + a)) / G)} kg`

      const cx = d.W / 2
      const [l, haut, bas] = [176, 92, 338]

      // Les étages défilent en sens inverse de la cabine
      const pas = 130
      const decalage = fixe ? 0 : ((defile % pas) + pas) % pas
      for (const cote of [-1, 1]) {
        const mur = cx + cote * 142
        d.graine(30 + cote)
        d.ligne(mur, -10, mur, 410, { w: 5 })
        for (let i = -1; i < 4; i++) {
          d.graine(35 + cote)
          d.en(mur, i * pas + decalage, () => {
            d.ligne(0, 0, cote * 42, 0, { w: 5 })
            d.boite(cote > 0 ? 14 : -40, 34, 26, 40, { fill: cote > 0 ? CYAN : JAUNE, w: 4 })
          })
        }
      }

      // Le câble
      d.graine(40)
      if (coupe) {
        const effiloche = (x: number, y: number, s: number) =>
          (
            [
              [-7, 13],
              [0, 17],
              [8, 12],
            ] as Point[]
          ).forEach(([ex, ey]) => d.ligne(x, y, x + ex, y + ey * s, { w: 3.5 }))
        d.ligne(cx, -10, cx, 14, { w: 6 })
        effiloche(cx, 14, 1)
        d.ligne(cx, haut, cx, haut - 24, { w: 6 })
        effiloche(cx, haut - 24, -1)
      } else d.ligne(cx, -10, cx, haut, { w: 6 })

      // La cabine
      d.graine(41)
      d.boite(cx - l / 2, haut, l, bas - haut, { fill: BLANC, w: 7, r: 8, dx: 0, dy: 0 })
      d.boite(cx - 24, haut - 10, 48, 12, { fill: CORAIL, w: 4, r: 4 })
      const pesant = 1 - flotte
      balance(d, cx, bas - 6 - flotte * 14, affiche, { graine: 42 })
      astronaute(d, cx, bas - 37 - 50 - flotte * (36 + (fixe ? 0 : 5 * Math.sin(t * 1.6))), {
        pose: flotte > 0.35 ? 'flotte' : 'debout',
        humeur: flotte > 0.35 ? 'surpris' : a > 2 ? 'neutre' : 'content',
        rot: flotte * (fixe ? 0.1 : 0.12 * Math.sin(t * 0.9)),
        s: 1 - 0.02 * Math.max(0, a) * pesant,
        graine: 43,
      })

      // L'accélération de la cabine
      if (Math.abs(a) > 0.05) {
        d.graine(44)
        const x = cx + l / 2 + 26
        const y = (haut + bas) / 2
        d.fleche(x, y + a * 5, x, y - a * 5, { w: 8, color: BLEU, tete: 15 })
      }

      gravite('9,8 m/s²')
      accel(signe(a))
      pese(affiche)
      return !fixe && (Math.abs(v) > 0.01 || flotte > 0.01)
        ? true
        : Math.abs((chute ? 1 : 0) - flotte) > 0.01
    },
  }
}

export default preparation
