---
title: Peut-on mesurer la gravité dans l'ISS ?
date: 2026-12-28T10:00:00.000Z
summary: Dans la Station spatiale internationale, la gravité est presque aussi forte qu'au sol, et pourtant une balance y affiche zéro. Six illustrations à manipuler pour comprendre pourquoi, et pour trouver l'astuce qui permet de la mesurer quand même.
category: Physique
tags: [Espace, Gravité]
---

Un astronaute lâche une pomme. Elle ne tombe pas. Elle reste là, devant son casque, et tourne lentement sur elle-même.

:::demo{nom="gravite-iss/flotter" sans-valeurs}
Attrapez l'astronaute, la pomme, la clé ou la balance, puis lancez-les.
:::

La conclusion semble évidente : il n'y a pas de gravité dans la Station spatiale internationale, l'<abbr title="International Space Station">ISS</abbr>. La balance qui flotte à côté est d'accord, elle affiche 0 kg.

C'est pourtant faux. À bord de l'ISS, la gravité est **presque aussi forte que sous vos pieds**. Alors pourquoi la balance ne voit-elle rien ? Et peut-on fabriquer un instrument qui, lui, la verrait ?

## Une tour de 400 kilomètres

L'ISS vole à environ 400 km d'altitude. Cela paraît loin, mais le rayon de la Terre est de 6 371 km. Si la Terre était une orange, la station passerait à deux ou trois millimètres de la peau.

Imaginons une tour de cette hauteur, bien plantée dans le sol. Vous montez au sommet avec votre pèse-personne. Combien affiche-t-il ?

:::demo{nom="gravite-iss/tour"}
Faites grandir la tour. La Terre, la tour et l'orbite sont à la même échelle. L'astronaute, pas du tout.
:::

À 400 km, une personne de 70 kg voit encore s'afficher 62 kg. La gravité est passée de 9,8 à 8,7 m/s², soit 89 % de sa valeur au sol[^1]. Pour la diviser par deux, il faudrait grimper à 2 600 km.

C'est Newton qui a trouvé la règle :

$$
g = \frac{GM}{r^2}
$$

$M$ est la masse de la Terre, $G$ une constante, et $r$ la distance jusqu'au **centre** de la Terre, pas jusqu'au sol. Tout est là : quand on se trouve déjà à 6 371 km du centre, monter de 400 km ne change pas grand-chose.

Au sommet de la tour, vous ne flotteriez donc pas. Vous marcheriez presque normalement, et une pomme lâchée tomberait à vos pieds. Pendant ce temps, l'ISS passerait devant vous, à la même altitude, avec des astronautes qui flottent. Même endroit, même gravité. Il se passe autre chose.

## Ce que mesure vraiment une balance

Une balance ne mesure pas la gravité. Elle mesure **à quel point vous appuyez dessus**. Au sol, la nuance passe inaperçue. Dans un ascenseur, elle saute aux yeux.

:::demo{nom="gravite-iss/ascenseur"}
Réglez l'accélération de la cabine, puis coupez le câble.
:::

| La cabine…                 |  Gravité | Balance |
| :------------------------- | -------: | ------: |
| est à l'arrêt              | 9,8 m/s² |   70 kg |
| monte de plus en plus vite | 9,8 m/s² |  105 kg |
| monte à vitesse constante  | 9,8 m/s² |   70 kg |
| tombe, câble coupé         | 9,8 m/s² |    0 kg |

La gravité n'a pas changé une seule fois. Mais une fois le câble coupé, la cabine, la balance et son passager tombent tous exactement de la même façon. Le passager n'appuie plus sur rien, alors il flotte.

> Flotter ne veut pas dire « être sans gravité ». Flotter veut dire « tomber en même temps que tout ce qui nous entoure ».

Un accéléromètre, comme celui de votre téléphone, a le même défaut. C'est une balance miniature : une petite masse retenue par des ressorts. Posé sur une table, il indique 9,8 m/s². Pendant une chute, il indique zéro. (Si vous vérifiez, visez un canapé.)

En 1907, Einstein en tire ce qu'il appellera « l'idée la plus heureuse de ma vie »[^2]. Enfermé dans une petite cabine sans hublot, vous ne pouvez pas savoir si vous tombez en chute libre ou si vous êtes au milieu de nulle part, loin de toute planète. Localement, les deux situations sont identiques. C'est le **principe d'équivalence**.

## Tomber sans jamais toucher le sol

L'ISS serait donc en train de tomber ? Oui, en permanence, depuis 1998. Reste à comprendre pourquoi elle ne s'écrase pas.

Newton, encore lui, avait imaginé un canon posé au sommet d'une montagne si haute qu'elle dépasse l'atmosphère.

:::demo{nom="gravite-iss/canon"}
Choisissez une vitesse et tirez. À partir de quand le boulet ne retombe-t-il plus ? (L'altitude est exagérée.)
:::

Tiré lentement, le boulet retombe tout près. Plus vite, il retombe plus loin : à 7,50 km/s, il s'écrase après 12 300 km, presque un tiers du tour de la Terre. Et à peine plus vite, vers 7,56 km/s, il se produit quelque chose de merveilleux : la Terre est ronde, et sa surface se dérobe sous le boulet aussi vite qu'il tombe. Il tombe toujours, mais il rate le sol. Il est en orbite.

À **7,67 km/s**, soit 27 600 km/h, son orbite est un cercle parfait. C'est la vitesse de l'ISS.

L'ISS est donc ce boulet. Elle fait le tour de la Terre en 92 minutes, et tout ce qu'elle contient tombe avec elle. C'est l'ascenseur au câble coupé, avec une grande vitesse sur le côté.

Une balance y affiche donc zéro, alors que la gravité vaut 8,7 m/s². La réponse à notre question serait-elle non ?

Pas tout à fait. Il y a une faille dans le raisonnement, et elle se cache dans le mot « localement ».

## L'astuce : comparer deux endroits

La gravité diminue quand on s'éloigne de la Terre. Au même endroit, tout tombe donc de la même façon. Mais à deux endroits différents ?

Reprenons notre ascenseur, câble coupé. Cette fois, un astronaute se tient au plancher et un autre au plafond, chacun sur sa balance. Dans une cabine ordinaire, ils flottent tous les deux. Maintenant, étirons la cabine.

:::demo{nom="gravite-iss/ascenseur-geant"}
Étirez la cabine. Quand les balances se réveillent-elles ? (Les astronautes ne sont pas à l'échelle.)
:::

La cabine tombe toujours, et pourtant les balances affichent un poids : environ 700 g dans une cabine de 100 km, et jusqu'à 8 kg dans une cabine de 1 000 km[^3].

- **En bas**, l'astronaute est plus près de la Terre. Plus attiré que la cabine, il tombe plus vite qu'elle et se retrouve plaqué au plancher.
- **En haut**, c'est l'inverse. Moins attiré, il traîne, et le plafond vient appuyer contre ses pieds.

Ce phénomène a un nom que vous connaissez : c'est un **effet de marée**. La Lune étire les océans comme la Terre étire notre cabine.

Et cette fois, impossible de confondre. Loin de toute planète, les deux balances resteraient à zéro, même dans une cabine géante. Si elles se réveillent, c'est que la gravité est là.

Et dans la petite cabine de 3 m ? Le poids n'y est pas vraiment nul : il vaut 0,02 g. Nos balances ne sont simplement pas assez fines pour le voir.

## Peser un astronaute dans l'ISS

Retournons dans la station, avec deux balances extraordinairement précises. Un astronaute est sanglé sur l'une, au plancher, et son jumeau sur l'autre, au plafond. Chacun pèse 70 kg sur Terre.

:::demo{nom="gravite-iss/peser"}
Écartez les astronautes du centre de la station, puis faites pédaler leur collègue. Que devient le poids retrouvé ?
:::

À 2 m du centre de la station, chaque balance affiche **55 milligrammes**, à peu près le poids de deux grains de riz. C'est ridicule, mais ce n'est pas zéro.

Reste un problème. Les pompes, les ventilateurs et les sportifs font vibrer la station, et chaque balance peut alors se tromper de plusieurs centaines de grammes, dix mille fois plus que le poids recherché[^4]. Le jumeau sert à cela : une secousse vers le haut écrase l'astronaute du plancher sur sa balance, et soulage d'autant celui du plafond. En faisant **la moyenne des deux**, les secousses s'annulent. Les 55 mg restent.

De ce poids minuscule $p$, on remonte au vrai poids $P$, celui que la balance afficherait si la station cessait de tomber[^5] :

$$
P = p \times \frac{r}{3d}
$$

$d$ est la distance entre l'astronaute et le centre de la station, et $r$ la distance jusqu'au centre de la Terre. Avec 55 mg, soit 0,000055 kg :

$$
P = 0{,}000055 \times \frac{6\,771\,000}{3 \times 2} \approx 62 \text{ kg}
$$

**62 kg.** C'est exactement ce qu'affichait la balance au sommet de la tour de 400 km. Le poids était là depuis le début, caché par la chute.

Un détail compte : il a fallu connaître $r$. Les balances seules révèlent comment la gravité **varie** d'un endroit à l'autre. Pour obtenir sa valeur, il leur faut une information venue de l'extérieur.

Ce n'est pas qu'une expérience de pensée. De 2009 à 2013, le satellite européen GOCE a cartographié la gravité terrestre avec ce principe, en comparant des accéléromètres espacés de 50 cm seulement[^6].

## Ou regarder par le hublot

Si l'on a le droit de regarder dehors, une montre suffit. On repère un point de l'orbite, on chronomètre un tour complet, et on obtient $T$ = 5 545 secondes. La gravité est ce qui courbe la trajectoire de la station, donc :

$$
g = \frac{4\pi^2 r}{T^2} = \frac{4\pi^2 \times 6\,771\,000}{5\,545^2} \approx 8{,}7 \text{ m/s}^2
$$

Même résultat, sans aucune balance.

## Alors, peut-on ?

1. **Avec une seule balance : non.** Elle tombe avec la station et affiche zéro, ou presque. Le reste est noyé dans les vibrations.
2. **Avec deux balances éloignées : oui, à moitié.** Elles mesurent la variation de la gravité. En ajoutant la distance au centre de la Terre, on retrouve le vrai poids de l'astronaute.
3. **Avec une montre et un hublot : oui.** C'est l'orbite elle-même qui sert d'instrument.

La prochaine fois que vous verrez un astronaute flotter, pensez à la tour et à l'ascenseur. La gravité est bien là, presque entière. Il ne lui échappe pas : il tombe, avec sa pomme, sa clé et sa balance, et il rate le sol depuis des mois.

[^1]: Calcul avec $GM$ = 3,986 × 10¹⁴ m³/s² et une orbite à 400 km. L'Open University détaille [le même calcul](https://www.open.edu/openlearn/mod/oucontent/view.php?id=77544&section=6) et trouve 8,69 m/s².

[^2]: « Der glücklichste Gedanke meines Lebens », écrit-il vers 1920 dans un manuscrit resté inédit de son vivant (_Collected Papers of Albert Einstein_, volume 7, document 31).

[^3]: Calcul pour un astronaute de 70 kg, dans une cabine dont le centre tombe à 1 000 km d'altitude. Celle du haut affiche un peu moins (6,4 kg contre 7,9 kg), car la gravité diminue de moins en moins vite avec la distance.

[^4]: La NASA indique des vibrations de plus de 10 millièmes de $g$ à haute fréquence, dans [_Acceleration Environment of the International Space Station_](https://www.nasa.gov/wp-content/uploads/2016/06/acceleration-environment-iss-mini-book_detail-508c.pdf). Le même guide explique que l'effet mesuré dépend de la distance au centre de masse de la station.

[^5]: Le 3 se décompose en 2 + 1. La variation de la gravité compte pour 2, comme dans l'ascenseur géant. Le dernier 1 est un effet centrifuge : pour garder la même face vers la Terre, la station tourne sur elle-même une fois par orbite.

[^6]: Agence spatiale européenne, [les instruments de GOCE](https://www.esa.int/Applications/Observing_the_Earth/FutureEO/GOCE/Instruments).
