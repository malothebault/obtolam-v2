import { BLANC, BLEU, CORAIL, CYAN, JAUNE, ellipse, type Doodle } from '../doodle'
import { astronaute, balance, horizon } from '../dessins'
import { G_SOL, OMEGA, RAYON_ISS } from '../physique'
import { animationsReduites, nombre, type Preparation } from '../runtime'

const MASSE = 70
// Accélération par mètre d'écart au centre, dans une station qui garde la même face vers la Terre
const PAR_METRE = 3 * OMEGA ** 2
const CY = 176

const milligrammes = (mg: number) => `${nombre(mg).replace('-', '−')} mg`

function velo(d: Doodle, phase: number, pedale: boolean) {
  d.graine(300)
  d.trait(
    [
      [-22, 26],
      [-6, 74],
      [34, 66],
      [40, 0],
    ],
    { w: 7 },
  )
  d.ligne(26, -2, 50, -6, { w: 7 })
  d.boite(-40, 20, 34, 11, { fill: JAUNE, w: 5, r: 5 })
  d.rond(30, 74, 27, { fill: BLANC, rayures: CYAN, w: 6, dx: 3, dy: 3 })
  d.en(
    30,
    74,
    () => {
      for (let i = 0; i < 3; i++) {
        d.graine(301 + i)
        const a = (i * 2 * Math.PI) / 3
        d.ligne(0, 0, 21 * Math.cos(a), 21 * Math.sin(a), { w: 5 })
      }
    },
    phase,
  )
  astronaute(d, -18, pedale ? 2 * Math.sin(phase * 2) : 0, {
    pose: 'assis',
    humeur: pedale ? 'neutre' : 'content',
    tenue: JAUNE,
    graine: 304,
  })
}

const preparation: Preparation = (ui) => {
  const valeurMoyenne = ui.valeur('Moyenne des balances')
  const valeurPoids = ui.valeur('Poids retrouvé')
  const curseur = ui.curseur({
    titre: 'Distance au centre',
    min: 1,
    max: 10,
    pas: 0.5,
    depart: 2,
    format: (z) => `${nombre(z, z % 1 ? 1 : 0)} m`,
  })
  const fixe = animationsReduites()
  let pedale = false
  let phase = 0
  let attente = 0
  let secousse = 0
  const bouton = ui.bouton('Faire pédaler', () => {
    pedale = !pedale
    attente = secousse = 0
    bouton(pedale ? 'Pause' : 'Faire pédaler')
  })

  function panneau(d: Doodle, x: number, graine: number) {
    for (const y of [CY - 84, CY + 16]) {
      d.graine(graine)
      d.en(x, y, () => {
        d.boite(0, 0, 32, 68, { fill: BLEU, w: 4.5, r: 3 })
        for (const l of [17, 34, 51]) d.ligne(1, l, 31, l, { w: 3 })
      })
    }
  }

  return {
    description:
      'La Station spatiale internationale au-dessus de la Terre. Dans un module, un astronaute est sanglé sur une balance au plancher, un autre sur une balance au plafond. À côté, un troisième pédale et fait trembler la station.',
    image(d, dt) {
      const z = curseur.lire()
      const mg = (MASSE * PAR_METRE * z * 1e6) / G_SOL
      if (pedale) {
        if (!fixe) phase += dt * 6
        attente -= dt
        // Les écrans changent lentement, pour qu'on ait le temps de les lire
        if (attente <= 0) {
          attente = fixe ? 1.5 : 0.6
          const force = 150_000 + Math.random() * 550_000
          secousse = Math.round(secousse > 0 ? -force : force)
        }
      }
      // Une secousse vers le haut écrase l'astronaute du bas et soulage celui du plafond
      const lu = Math.round(mg)
      const tremble = pedale && !fixe ? 1.6 * Math.sin(phase * 7) : 0

      const mx = d.W / 2 + 22
      const demi = 124 + ((z - 1) / 9) * 34
      const [haut, bas] = [CY - demi, CY + demi]
      horizon(d, 368)

      d.en(0, tremble, () => {
        // La poutre et les panneaux solaires
        d.graine(310)
        d.boite(mx - 420, CY - 7, 840, 14, { fill: BLANC, w: 4.5, r: 3, dx: 0, dy: 0 })
        for (let i = 0; i < 4; i++) {
          panneau(d, mx + 96 + i * 44, 311)
          panneau(d, mx - 254 - i * 44, 311)
        }

        // Le module du vélo
        d.graine(312)
        d.boite(mx - 204, CY - 58, 118, 116, { fill: BLANC, w: 6, r: 22, dx: 0, dy: 0 })
        d.en(mx - 146, CY - 12, () => velo(d, phase, pedale), 0, 0.56)

        // Le module des balances
        d.graine(313)
        d.boite(mx - 80, haut, 160, demi * 2, { fill: BLANC, w: 7, r: 20, dx: 0, dy: 0 })
        d.boite(mx - 34, haut - 9, 68, 12, { fill: CORAIL, w: 4, r: 4 })
        d.boite(mx - 34, bas - 2, 68, 12, { fill: CORAIL, w: 4, r: 4 })
        d.graine(314)
        d.rond(mx - 54, CY, 12, { fill: CYAN, w: 4, dx: 2, dy: 2 })

        const s = 0.64
        const ecart = 36 + 50 * s
        for (const sens of [1, -1]) {
          const sol = CY + sens * demi
          const y = sol - sens * ecart
          d.graine(315 + sens)
          astronaute(d, mx, y, {
            s,
            rot: sens > 0 ? 0 : Math.PI,
            tenue: sens > 0 ? CORAIL : BLEU,
            graine: 320 + sens,
          })
          // Les sangles
          d.graine(330 + sens)
          for (const cote of [-1, 1]) {
            d.ligne(mx + cote * 11, y + sens * 7, mx + cote * 48, sol - sens * 36, {
              w: 3.5,
              color: JAUNE,
            })
          }
          balance(d, mx, sens > 0 ? bas - 5 : haut + 36, milligrammes(lu + sens * secousse), {
            l: 134,
            graine: 340 + sens,
          })
        }

        // Distance entre le centre de la station et l'astronaute
        d.graine(350)
        d.rond(mx, CY, 5, { fill: BLEU, w: 3.5, dx: 1, dy: 1 })
        const y = bas - ecart
        const milieu = (CY + y) / 2
        d.ligne(mx + 10, CY, mx + 62, CY, { w: 3 })
        d.ligne(mx + 56, CY, mx + 56, milieu - 12, { w: 3.5 })
        d.fleche(mx + 56, milieu + 12, mx + 56, y + 4, { w: 3.5, tete: 9 })
        d.texte(`${nombre(z, z % 1 ? 1 : 0)} m`, mx + 55, milieu, 18)
      })
      if (pedale) {
        d.graine(360)
        for (const r of [0, 9]) {
          d.trait(ellipse(mx - 145, CY, 74 + r, 74 + r, 1.25, 1.9), { w: 4 })
          d.trait(ellipse(mx - 145, CY, 74 + r, 74 + r, -1.9, -1.25), { w: 4 })
        }
      }

      valeurMoyenne(milligrammes(lu))
      valeurPoids(`${nombre((mg * 1e-6 * RAYON_ISS) / (3 * z))} kg`)
      return pedale
    },
  }
}

export default preparation
