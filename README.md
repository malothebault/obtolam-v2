# Obtolam

Le code source d'[Obtolam](https://obtolam.vercel.app), un blog perso en français. Certains articles contiennent des illustrations interactives, dessinées à la main et à manipuler.

Le site est construit avec Astro et React, à partir du modèle [Gyoza](https://github.com/lxchapu/astro-gyoza).

![Version d'Astro](https://img.shields.io/badge/astro-7.2-red)
![Version de Node.js](https://img.shields.io/badge/node-22.12%2B-green)

![Un article du blog, avec une illustration interactive : un astronaute flotte entre une pomme, une balance et une clé](.github/capture.webp)

## Démarrer

Il faut [Node.js](https://nodejs.org/) 22.12 ou plus récent, et [pnpm](https://pnpm.io/).

```sh
pnpm install
pnpm dev
```

Le site est alors visible sur `http://localhost:4321`.

| Commande           | Action                                                       |
| :----------------- | :----------------------------------------------------------- |
| `pnpm dev`         | Lance le serveur de développement                            |
| `pnpm build`       | Vérifie les types, construit le site et l'index de recherche |
| `pnpm preview`     | Affiche le site construit dans `dist/`                       |
| `pnpm lint`        | Met en forme tout le code avec Prettier                      |
| `pnpm new-post`    | Crée un article                                              |
| `pnpm new-project` | Ajoute un projet à la page « Apps »                          |
| `pnpm new-friend`  | Ajoute un site à la page « Amis »                            |

La recherche ne fonctionne pas avec `pnpm dev`. Pour l'essayer, lancez `pnpm build` puis `pnpm preview`.

## Organisation du code

```text
├── public/              Polices, icônes et images
├── scripts/             Commandes new-post, new-project et new-friend
├── src/
│   ├── components/      Composants Astro et React
│   ├── content/         Articles, pages, projets et amis
│   ├── demos/           Illustrations interactives
│   ├── layouts/         Mises en page
│   ├── pages/           Routes du site, flux RSS et robots.txt
│   ├── plugins/         Extensions Markdown (remark et rehype)
│   ├── store/           État partagé (Jotai)
│   ├── styles/          Feuilles de style
│   ├── config.json      Titre, menus, couleurs et statistiques
│   └── content.config.ts
└── astro.config.js
```

## Écrire un article

Les articles sont des fichiers Markdown dans `src/content/posts/`. Le nom du fichier donne l'adresse de la page : `gravite-iss.md` devient `/posts/gravite-iss`.

| Champ      | Rôle                                                              |
| :--------- | :---------------------------------------------------------------- |
| `title`    | Titre (obligatoire)                                               |
| `date`     | Date de publication (obligatoire)                                 |
| `lastMod`  | Date de dernière modification                                     |
| `summary`  | Résumé, affiché dans la liste des articles et le flux RSS         |
| `cover`    | Image de couverture                                               |
| `category` | Catégorie                                                         |
| `tags`     | Liste de tags                                                     |
| `sticky`   | Épingle l'article : le plus grand nombre passe en premier         |
| `draft`    | `true` pour un brouillon, visible avec `pnpm dev` mais pas publié |

`pnpm new-post` crée l'article avec `draft: false`. Passez-le à `true` tant qu'il n'est pas prêt. Un fichier dont le nom commence par `_` est toujours ignoré.

### Syntaxe en plus du Markdown

```md
Une formule dans le texte, $E = mc^2$, ou seule sur sa ligne :

$$
g = \frac{GM}{r^2}
$$

Un texte masqué : ||c'était le majordome||.

::youtube{id="IDENTIFIANT"}

::bilibili{id="IDENTIFIANT"}

::codepen{author="AUTEUR" id="IDENTIFIANT"}
```

### Illustrations interactives

La directive `:::demo` affiche une illustration, avec une légende facultative :

```md
:::demo{nom="mon-article/ballon"}
Gonflez le ballon.
:::
```

Le code correspondant est dans `src/demos/mon-article/ballon.ts` :

```ts
import { CORAIL } from '../doodle'
import type { Preparation } from '../runtime'

const preparation: Preparation = (ui) => {
  const taille = ui.curseur({
    titre: 'Taille du ballon',
    min: 20,
    max: 120,
    pas: 1,
    depart: 60,
    format: (v) => `${v} cm`,
  })

  return {
    description: 'Un ballon rouge qui grossit quand on déplace le curseur.',
    image(d) {
      d.rond(d.W / 2, d.H / 2, taille.lire(), { fill: CORAIL })
    },
  }
}

export default preparation
```

- `image` dessine une image. Elle renvoie `true` tant que quelque chose bouge.
- `description` est lue par les lecteurs d'écran.
- L'attribut `sans-valeurs` de la directive réserve moins de place sous le dessin, quand il n'y a que des boutons.
- Le code n'est chargé qu'à l'approche de l'illustration, et l'animation s'arrête quand elle sort de l'écran.

| Fichier       | Contenu                                                     |
| :------------ | :---------------------------------------------------------- |
| `doodle.ts`   | Le trait de feutre, les formes, les flèches et les couleurs |
| `dessins.ts`  | Les dessins réutilisables : astronaute, balance, Terre      |
| `runtime.ts`  | L'animation, les curseurs, les boutons et les valeurs       |
| `physique.ts` | Les constantes et les formules                              |

Les six illustrations de `src/demos/gravite-iss/` servent d'exemples.

## Contribuer

Chaque commit passe par deux vérifications automatiques : Prettier met en forme les fichiers modifiés, et commitlint contrôle le message, qui doit suivre les [Conventional Commits](https://www.conventionalcommits.org/fr/) (`feat: …`, `fix: …`).

## Crédits et licence

- Le modèle [Gyoza](https://github.com/lxchapu/astro-gyoza), de lxchapu
- [Astro](https://astro.build/), [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Framer Motion](https://motion.dev/), [Jotai](https://jotai.org/), [Swup](https://swup.js.org/), [KaTeX](https://katex.org/) et [Pagefind](https://pagefind.app/)
- La police [Patrick Hand](src/demos/patrick-hand-LICENSE.txt), de Patrick Wagesreiter, sous licence SIL Open Font 1.1

Le code est distribué sous [licence MIT](LICENSE).
