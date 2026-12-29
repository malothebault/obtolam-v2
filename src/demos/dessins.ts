import {
  BLANC,
  BLEU,
  CORAIL,
  CYAN,
  Doodle,
  ENCRE,
  JAUNE,
  courbe,
  ellipse,
  type Point,
} from './doodle'

export type Pose = 'debout' | 'flotte' | 'assis'
export type Humeur = 'content' | 'surpris' | 'neutre'

// Origine au centre du torse. Debout, les semelles sont à y = 50 et le casque monte à y = -57.
export function astronaute(
  d: Doodle,
  x: number,
  y: number,
  {
    s = 1,
    rot = 0,
    pose = 'debout' as Pose,
    humeur = 'content' as Humeur,
    tenue = CORAIL,
    graine = 1,
  } = {},
) {
  d.graine(graine)
  d.en(
    x,
    y,
    () => {
      const main = (px: number, py: number) =>
        d.rond(px, py, 6, { fill: JAUNE, w: 4, dx: 2, dy: 2 })
      const membres: Record<Pose, [Point[], Point[], Point[], Point[]]> = {
        debout: [
          [
            [-15, -6],
            [-27, 4],
            [-25, 17],
          ],
          [
            [15, -6],
            [27, 4],
            [25, 17],
          ],
          [
            [-8, 18],
            [-10, 32],
            [-10, 42],
          ],
          [
            [8, 18],
            [10, 32],
            [10, 42],
          ],
        ],
        flotte: [
          [
            [-15, -6],
            [-29, -12],
            [-36, -28],
          ],
          [
            [15, -6],
            [30, -8],
            [40, -20],
          ],
          [
            [-8, 18],
            [-18, 29],
            [-15, 42],
          ],
          [
            [8, 18],
            [21, 26],
            [27, 38],
          ],
        ],
        assis: [
          [
            [-15, -6],
            [2, 6],
            [30, -2],
          ],
          [
            [15, -6],
            [24, 4],
            [36, -4],
          ],
          [
            [-8, 18],
            [14, 20],
            [10, 40],
          ],
          [
            [8, 18],
            [28, 16],
            [26, 32],
          ],
        ],
      }
      const [brasG, brasD, jambeG, jambeD] = membres[pose]
      for (const membre of [jambeG, jambeD, brasG, brasD]) d.trait(courbe(membre), { w: 7 })
      for (const [px, py] of [jambeG[2], jambeD[2]]) {
        d.boite(px - 10, py - 3, 20, 11, { fill: BLEU, w: 4, dx: 2, dy: 2, r: 5 })
      }
      main(...brasG[2])
      main(...brasD[2])
      // Torse
      d.boite(-17, -15, 34, 36, { fill: tenue, r: 10, dx: 4, dy: 3 })
      d.boite(-8, -1, 16, 10, { fill: BLANC, w: 3.5, r: 3, dx: 0, dy: 0 })
      // Casque
      d.rond(0, -34, 23, { fill: BLANC, dx: 0, dy: 0 })
      d.forme(ellipse(2, -33, 16, 12.5), { fill: CYAN, w: 4, dx: 2, dy: 2 })
      d.rond(-3.5, -35, 2.6, { fill: ENCRE, nu: true, dx: 0, dy: 0 })
      d.rond(8.5, -35, 2.6, { fill: ENCRE, nu: true, dx: 0, dy: 0 })
      if (humeur === 'content')
        d.trait(
          courbe([
            [-3, -29],
            [2.5, -26],
            [8, -29],
          ]),
          { w: 3 },
        )
      if (humeur === 'neutre') d.ligne(-2, -28, 7, -28, { w: 3 })
      if (humeur === 'surpris') d.rond(2.5, -27, 3, { fill: ENCRE, nu: true, dx: 0, dy: 0 })
    },
    rot,
    s,
  )
}

// Pèse-personne vu de face, posé sur y
export function balance(
  d: Doodle,
  x: number,
  y: number,
  texte: string,
  { l = 92, graine = 2 } = {},
) {
  d.graine(graine)
  d.boite(x - l / 2, y - 31, l, 31, { fill: JAUNE, r: 8 })
  d.boite(x - l / 2 + 13, y - 26, l - 26, 21, { fill: BLANC, w: 3, r: 5, dx: 0, dy: 0 })
  d.texte(texte, x, y - 14.5, 18, 'center', ENCRE, false)
}

export function terre(d: Doodle, x: number, y: number, r: number, graine = 3) {
  d.graine(graine)
  const k = r / 100
  const ici = (points: Point[]) =>
    courbe(
      points.map(([a, b]): Point => [x + a * k, y + b * k]),
      true,
    )
  d.rond(x, y, r, { fill: CYAN, rayures: BLEU, dx: 6, dy: 5 })
  d.forme(
    ici([
      [-62, -40],
      [-30, -66],
      [2, -52],
      [-8, -22],
      [-34, -8],
      [-52, -14],
    ]),
    { fill: JAUNE, w: 4 },
  )
  d.forme(
    ici([
      [14, 6],
      [46, -10],
      [66, 10],
      [48, 44],
      [26, 58],
      [12, 34],
    ]),
    { fill: JAUNE, w: 4 },
  )
  d.forme(
    ici([
      [-52, 34],
      [-32, 28],
      [-24, 46],
      [-42, 54],
    ]),
    { fill: JAUNE, w: 4 },
  )
}

// Le bord de la Terre, vue de près, tout en bas du dessin
export function horizon(d: Doodle, y: number, graine = 4) {
  d.graine(graine)
  const cx = d.W / 2
  const r = 900
  const sol = ellipse(cx, y + r, r, r, -Math.PI / 2 - 0.45, -Math.PI / 2 + 0.45)
  d.forme([...sol, [cx + 400, y + 140], [cx - 400, y + 140]], { fill: CYAN, w: 6, dy: 6 })
  const tache = (x: number, l: number) =>
    d.forme(
      courbe(
        [
          [x - l, y + 30],
          [x - l * 0.5, y + 14],
          [x + l * 0.4, y + 17],
          [x + l, y + 34],
          [x, y + 60],
        ],
        true,
      ),
      { fill: JAUNE, w: 4 },
    )
  tache(cx - 120, 46)
  tache(cx + 96, 58)
}
