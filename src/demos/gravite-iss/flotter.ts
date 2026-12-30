import { BLEU, CORAIL, CYAN, JAUNE, courbe, type Doodle } from '../doodle'
import { astronaute, balance } from '../dessins'
import { animationsReduites, type Preparation } from '../runtime'

interface Objet {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vrot: number
  r: number
  dessin: (d: Doodle) => void
}

const pomme = (d: Doodle) => {
  d.graine(11)
  d.forme(
    courbe(
      [
        [0, -13],
        [15, -19],
        [23, -3],
        [13, 19],
        [0, 16],
        [-13, 19],
        [-23, -3],
        [-15, -19],
      ],
      true,
    ),
    { fill: CORAIL },
  )
  d.trait(
    courbe([
      [0, -13],
      [1, -22],
      [6, -29],
    ]),
    { w: 4 },
  )
  d.forme(
    courbe(
      [
        [6, -24],
        [15, -33],
        [24, -30],
        [16, -22],
      ],
      true,
    ),
    { fill: CYAN, w: 3.5, dx: 2, dy: 2 },
  )
}

const cle = (d: Doodle) => {
  d.graine(12)
  d.boite(-8, -20, 16, 52, { fill: BLEU, r: 7 })
  d.forme(
    [
      [-7, -40],
      [-7, -28],
      [7, -28],
      [7, -40],
      [19, -32],
      [17, -17],
      [6, -10],
      [-6, -10],
      [-17, -17],
      [-19, -32],
    ],
    { fill: BLEU },
  )
}

const preparation: Preparation = (ui) => {
  const lent = animationsReduites() ? 0 : 1
  const objet = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    rot: number,
    vrot: number,
    r: number,
    dessin: Objet['dessin'],
  ): Objet => ({
    x,
    y,
    vx: vx * lent,
    vy: vy * lent,
    rot,
    vrot: vrot * lent,
    r,
    dessin,
  })
  // x part du centre, pour convenir à toutes les largeurs
  const objets = [
    objet(-10, 200, 9, -7, -0.25, 0.1, 58, (d) => astronaute(d, 0, 4, { pose: 'flotte', s: 1.15 })),
    objet(-125, 100, 12, 9, 0.3, -0.35, 26, pomme),
    objet(125, 290, -11, -10, 0.7, 0.3, 36, cle),
    objet(115, 95, -8, 10, 0.25, -0.14, 42, (d) => balance(d, 0, 16, '0 kg')),
  ]
  let demi = 320
  let tenu: Objet | undefined
  let dx = 0
  let dy = 0

  ui.bouton('Secouer', () => {
    for (const o of objets) {
      const a = Math.random() * Math.PI * 2
      o.vx = 170 * Math.cos(a)
      o.vy = 170 * Math.sin(a)
      o.vrot = (Math.random() - 0.5) * 3
    }
  })

  function choc(a: Objet, b: Objet) {
    const [ex, ey] = [b.x - a.x, b.y - a.y]
    const e = Math.hypot(ex, ey) || 1
    const trop = a.r + b.r - e
    if (trop <= 0) return
    const [nx, ny] = [ex / e, ey / e]
    const [ma, mb] = [a.r ** 2, b.r ** 2]
    const pa = a === tenu ? 0 : b === tenu ? 1 : mb / (ma + mb)
    a.x -= nx * trop * pa
    a.y -= ny * trop * pa
    b.x += nx * trop * (1 - pa)
    b.y += ny * trop * (1 - pa)
    const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
    if (v <= 0) return
    const j = (1.85 * v) / (1 / ma + 1 / mb)
    a.vx -= (j / ma) * nx
    a.vy -= (j / ma) * ny
    b.vx += (j / mb) * nx
    b.vy += (j / mb) * ny
    a.vrot += (Math.random() - 0.5) * v * 0.006
    b.vrot += (Math.random() - 0.5) * v * 0.006
  }

  return {
    description:
      'Un astronaute, une pomme, une clé et un pèse-personne qui affiche zéro flottent dans une cabine. On peut les attraper et les lancer.',
    image(d, dt) {
      demi = d.W / 2
      const [bx, by] = [demi - 16, 184]
      for (const o of objets) {
        if (o !== tenu) {
          o.x += o.vx * dt
          o.y += o.vy * dt
          o.rot += o.vrot * dt
          // Au-delà d'une dérive tranquille, l'air de la cabine freine un peu
          const frein = Math.hypot(o.vx, o.vy) > 22 ? Math.exp(-0.35 * dt) : 1
          o.vx *= frein
          o.vy *= frein
          if (Math.abs(o.vrot) > 0.4) o.vrot *= Math.exp(-0.5 * dt)
        }
        if (Math.abs(o.x) > bx - o.r) {
          o.x = Math.sign(o.x) * (bx - o.r)
          if (o.x * o.vx > 0) o.vx *= -0.85
        }
        if (Math.abs(o.y - 200) > by - o.r) {
          const cote = Math.sign(o.y - 200)
          o.y = 200 + cote * (by - o.r)
          if (cote * o.vy > 0) o.vy *= -0.85
        }
      }
      objets.forEach((a, i) => objets.slice(i + 1).forEach((b) => choc(a, b)))

      // La cabine
      d.graine(13)
      d.boite(demi - bx, 200 - by, bx * 2, by * 2, { r: 38, w: 6 })
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        d.rond(demi + sx * (bx - 24), 200 + sy * (by - 24), 4, { fill: JAUNE, w: 3, dx: 1, dy: 1 })
      }
      for (const o of objets) {
        d.en(demi + o.x, o.y, () => o.dessin(d), o.rot)
        if (o === tenu) d.eclats(demi + o.x, o.y, o.r + 6, o.r + 18, 9, 0.2)
      }
      return !!tenu || objets.some((o) => Math.hypot(o.vx, o.vy) > 0.5)
    },
    attraper(x, y) {
      const proche = objets
        .map((o) => ({ o, e: Math.hypot(x - demi - o.x, y - o.y) - o.r }))
        .sort((a, b) => a.e - b.e)[0]
      if (proche.e > 8) return false
      tenu = proche.o
      dx = tenu.x - x
      dy = tenu.y - y
      tenu.vx = tenu.vy = 0
      return true
    },
    deplacer(x, y, dt) {
      if (!tenu) return
      const [nx, ny] = [x + dx, y + dy]
      const k = Math.min(1, dt * 18)
      tenu.vx += ((nx - tenu.x) / dt - tenu.vx) * k
      tenu.vy += ((ny - tenu.y) / dt - tenu.vy) * k
      tenu.x = nx
      tenu.y = ny
    },
    lacher(immobile) {
      if (!tenu) return
      const v = Math.hypot(tenu.vx, tenu.vy)
      const k = immobile ? 0 : Math.min(1, 420 / (v || 1))
      tenu.vx *= k
      tenu.vy *= k
      tenu = undefined
    },
  }
}

export default preparation
