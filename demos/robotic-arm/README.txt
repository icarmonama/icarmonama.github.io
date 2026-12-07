BRAÇ ROBÒTIC — INFORMÀTICA GRÀFICA, PRÀCTICA 2

Obre index.html amb Chrome, Firefox o Safari actualitzat.
No cal instal·lar res ni tenir connexió a Internet.

FUNCIONAMENT
El braç agafa un cub de la taula, l'aixeca i el llança.
Té 5 articulacions: base, espatlla, colze, canell i pinça.

CONTROLS
- Espai: pausa / reproducció
- R: reiniciar
- 1 a 5: seleccionar articulació
- Fletxes amunt/avall: moure l'articulació
- W / A / S / D: moure càmera FPS
- Clic a l'escena + ratolí: girar càmera (ESC per sortir)
- Z / X / C: sòlid / wireframe / normals
- També hi ha botons i lliscadors a la dreta.

ARXIUS
index.html: pàgina principal i controls
css/style.css: estils senzills
js/app.js: WebGL2, figura, animació, càmera i interacció
js/geometry.js: malles de cub, esfera, cilindre i con
js/gl-matrix-local.js: subconjunt de les funcions de glMatrix (offline)

El model jeràrquic utilitza transformacions successives:
base > espatlla > colze > canell > pinça.
Els moviments automàtics interpolen posicions definides al codi.
El cub segueix el canell mentre està agafat; en llançar-lo,
se li assigna una velocitat i s'aplica gravetat fins que toca el terra.
