// Petit moteur de dessin « au feutre » : traits épais irréguliers, aplats décalés, rayures.

export const ENCRE = '#060505'
export const JAUNE = '#fcc23b'
export const CORAIL = '#fa3a51'
export const BLEU = '#3b5bf6'
export const CYAN = '#3cc4fd'
export const BLANC = '#ffffff'

export const POLICE = "'Patrick Hand', 'Comic Sans MS', cursive"

export type Point = [number, number]

interface StyleTrait {
  w?: number
  color?: string
}

interface StyleForme extends StyleTrait {
  fill?: string
  // Décalage de l'aplat par rapport au contour
  dx?: number
  dy?: number
  rayures?: string
  // Sans contour
  nu?: boolean
}

// Bruit 1D lissé et déterministe : un trait garde la même allure d'une image à l'autre
function hasard(n: number) {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

function bruit(x: number, graine: number) {
  const i = Math.floor(x)
  const f = x - i
  const u = f * f * (3 - 2 * f)
  const k = graine * 57.31
  return (hasard(i + k) * (1 - u) + hasard(i + 1 + k) * u) * 2 - 1
}

// Points régulièrement espacés le long d'un tracé
function echantillonner(points: Point[], pas: number) {
  const sortie: Point[] = [points[0]]
  let reste = pas
  for (let i = 1; i < points.length; i++) {
    let [x, y] = points[i - 1]
    const [x2, y2] = points[i]
    let d = Math.hypot(x2 - x, y2 - y)
    while (d >= reste) {
      x += ((x2 - x) * reste) / d
      y += ((y2 - y) * reste) / d
      sortie.push([x, y])
      d -= reste
      reste = pas
    }
    reste -= d
  }
  const fin = points[points.length - 1]
  const [dx, dy] = sortie[sortie.length - 1]
  if (Math.hypot(fin[0] - dx, fin[1] - dy) > pas * 0.3) sortie.push(fin)
  return sortie
}

// Courbe lisse passant par tous les points (Catmull-Rom)
export function courbe(points: Point[], ferme = false): Point[] {
  const n = points.length
  const p = (i: number) => (ferme ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))])
  const sortie: Point[] = []
  for (let i = 0; i < (ferme ? n : n - 1); i++) {
    const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    for (let t = 0; t < 1; t += 0.125) {
      const f = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
      sortie.push([f(0), f(1)])
    }
  }
  if (!ferme) sortie.push(points[n - 1])
  return sortie
}

export function ellipse(x: number, y: number, rx: number, ry = rx, de = -2, a = de + Math.PI * 2) {
  const n = Math.max(24, Math.ceil((Math.abs(a - de) * Math.max(rx, ry)) / 7))
  return Array.from({ length: n + 1 }, (_, i): Point => {
    const t = de + ((a - de) * i) / n
    return [x + rx * Math.cos(t), y + ry * Math.sin(t)]
  })
}

export function rectangle(x: number, y: number, w: number, h: number, r = 6): Point[] {
  const q = Math.PI / 2
  return [
    ...ellipse(x + w - r, y + r, r, r, -q, 0),
    ...ellipse(x + w - r, y + h - r, r, r, 0, q),
    ...ellipse(x + r, y + h - r, r, r, q, 2 * q),
    ...ellipse(x + r, y + r, r, r, 2 * q, 3 * q),
    [x + w - r, y],
  ]
}

export class Doodle {
  W = 640
  H = 400
  private numero = 0
  private fremissement = 0
  private formes = new Map<string, Path2D>()

  constructor(readonly ctx: CanvasRenderingContext2D) {}

  debut(W: number, H: number, echelle: number, fremissement: number) {
    this.W = W
    this.H = H
    this.numero = 0
    this.fremissement = fremissement
    this.ctx.setTransform(echelle, 0, 0, echelle, 0, 0)
    this.ctx.clearRect(0, 0, W, H)
  }

  // Fixe l'allure des traits suivants, quand le nombre de traits précédents varie
  graine(n: number) {
    this.numero = n * 1000
  }

  // Dessine dans un repère déplacé, tourné ou agrandi
  en(x: number, y: number, dessin: () => void, rot = 0, s = 1) {
    this.ctx.save()
    this.ctx.translate(x, y)
    this.ctx.rotate(rot)
    this.ctx.scale(s, s)
    dessin()
    this.ctx.restore()
  }

  trait(points: Point[], { w = 5, color = ENCRE }: StyleTrait = {}) {
    const g = ++this.numero
    // La plupart des traits ne changent pas d'une image à l'autre : on garde leur forme
    let empreinte = 0
    for (const [x, y] of points) empreinte = (empreinte * 31 + x * 7.13 + y * 3.77) % 1e9
    const cle = `${g}/${this.fremissement}/${w}/${points.length}/${empreinte}`
    let forme = this.formes.get(cle)
    if (!forme) {
      if (this.formes.size > 1500) this.formes.clear()
      this.formes.set(cle, (forme = this.ruban(points, w, g)))
    }
    const { ctx } = this
    ctx.fillStyle = ctx.strokeStyle = color
    ctx.lineJoin = 'round'
    // Un léger contour arrondit les bouts
    ctx.lineWidth = w * 0.3
    ctx.fill(forme)
    ctx.stroke(forme)
  }

  // Trait de feutre : un ruban dont l'axe et la largeur varient doucement
  private ruban(points: Point[], w: number, g: number) {
    const forme = new Path2D()
    // Pas plus fin sur les petites formes, qui paraîtraient anguleuses sinon
    const longueur = points.reduce(
      (l, [x, y], i) => (i ? l + Math.hypot(x - points[i - 1][0], y - points[i - 1][1]) : 0),
      0,
    )
    const pas = Math.max(1.5, Math.min(6, longueur / 26))
    const pts = echantillonner(points, pas)
    if (pts.length < 2) return forme
    const droite: Point[] = []
    const fin = (pts.length - 1) * pas
    pts.forEach(([x, y], i) => {
      const [ax, ay] = pts[Math.max(0, i - 1)]
      const [bx, by] = pts[Math.min(pts.length - 1, i + 1)]
      const l = Math.hypot(bx - ax, by - ay) || 1
      const nx = -(by - ay) / l
      const ny = (bx - ax) / l
      const s = i * pas
      const ecart =
        bruit(s / 52, g) * w * 0.32 + bruit(s / 30, g + 400 + this.fremissement * 31) * w * 0.09
      const bout = Math.min(1, 0.62 + Math.min(s, fin - s) / (w * 2.2))
      const demi = (w / 2) * bout * (1 + 0.26 * bruit(s / 27, g + 90))
      forme.lineTo(x + nx * (ecart + demi), y + ny * (ecart + demi))
      droite.push([x + nx * (ecart - demi), y + ny * (ecart - demi)])
    })
    droite.reverse().forEach(([x, y]) => forme.lineTo(x, y))
    forme.closePath()
    return forme
  }

  ligne(x1: number, y1: number, x2: number, y2: number, style?: StyleTrait) {
    this.trait(
      [
        [x1, y1],
        [x2, y2],
      ],
      style,
    )
  }

  private chemin(points: Point[], dx: number, dy: number) {
    this.ctx.beginPath()
    points.forEach(([x, y]) => this.ctx.lineTo(x + dx, y + dy))
    this.ctx.closePath()
  }

  // Contour fermé avec un aplat légèrement décalé
  forme(points: Point[], style: StyleForme = {}) {
    const { fill, rayures, dx = 5, dy = 4, nu, w = 5, color } = style
    if (fill) {
      this.chemin(points, dx, dy)
      this.ctx.fillStyle = fill
      this.ctx.fill()
    }
    if (rayures) this.rayer(points, rayures, dx, dy)
    if (nu) return
    // Le feutre dépasse un peu son point de départ
    this.trait([...points, points[0], points[1], points[2] ?? points[0]], { w, color })
  }

  private rayer(points: Point[], color: string, dx: number, dy: number) {
    const xs = points.map((p) => p[0])
    const ys = points.map((p) => p[1])
    const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const h = y2 - y1
    this.ctx.save()
    this.chemin(points, dx, dy)
    this.ctx.clip()
    for (let x = x1 - h * 0.7; x < x2 + 10; x += 15) {
      this.ligne(x, y2 + 8, x + h * 0.8, y1 - 4, { w: 5.5, color })
    }
    this.ctx.restore()
  }

  rond(x: number, y: number, r: number, style?: StyleForme) {
    this.en(x, y, () => this.forme(ellipse(0, 0, r), style))
  }

  boite(x: number, y: number, w: number, h: number, style?: StyleForme & { r?: number }) {
    this.forme(rectangle(x, y, w, h, style?.r), style)
  }

  pointilles(points: Point[], style: StyleTrait & { tiret?: number; vide?: number } = {}) {
    const { tiret = 11, vide = 10, ...reste } = style
    const pts = echantillonner(points, tiret + vide)
    for (let i = 0; i < pts.length - 1; i++) {
      const [x, y] = pts[i]
      const [x2, y2] = pts[i + 1]
      const k = tiret / (tiret + vide)
      this.ligne(x, y, x + (x2 - x) * k, y + (y2 - y) * k, { w: 4, ...reste })
    }
  }

  fleche(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    style: StyleTrait & { tete?: number } = {},
  ) {
    const { tete = 13, ...reste } = style
    const a = Math.atan2(y2 - y1, x2 - x1)
    this.ligne(x1, y1, x2, y2, reste)
    const pointe = (da: number): Point => [
      x2 - tete * Math.cos(a + da),
      y2 - tete * Math.sin(a + da),
    ]
    this.trait([pointe(0.6), [x2, y2], pointe(-0.6)], reste)
  }

  // Petits traits expressifs autour d'un point
  eclats(
    x: number,
    y: number,
    r1: number,
    r2: number,
    n: number,
    de = 0,
    a = Math.PI * 2,
    style?: StyleTrait,
  ) {
    for (let i = 0; i < n; i++) {
      const t = de + ((a - de) * i) / (Math.abs(a - de) > 6.2 ? n : n - 1)
      this.ligne(
        x + r1 * Math.cos(t),
        y + r1 * Math.sin(t),
        x + r2 * Math.cos(t),
        y + r2 * Math.sin(t),
        { w: 4, ...style },
      )
    }
  }

  texte(
    t: string,
    x: number,
    y: number,
    taille = 22,
    align: CanvasTextAlign = 'center',
    color = ENCRE,
    lisere = true,
  ) {
    const { ctx } = this
    ctx.font = `${taille}px ${POLICE}`
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    if (lisere) {
      // Le texte reste lisible par-dessus un dessin
      ctx.lineJoin = 'round'
      ctx.lineWidth = 6
      ctx.strokeStyle = BLANC
      ctx.strokeText(t, x, y)
    }
    ctx.fillStyle = color
    ctx.fillText(t, x, y)
  }
}
