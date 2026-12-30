// Constantes en unités du système international
export const GM = 3.986004e14
export const RAYON_TERRE = 6.371e6
export const RAYON_ISS = RAYON_TERRE + 4e5

export const gravite = (altitude: number) => GM / (RAYON_TERRE + altitude) ** 2
export const G_SOL = gravite(0)

// Vitesse angulaire de la station, en radians par seconde
export const OMEGA = Math.sqrt(GM / RAYON_ISS ** 3)
export const VITESSE_ISS = Math.sqrt(GM / RAYON_ISS)
