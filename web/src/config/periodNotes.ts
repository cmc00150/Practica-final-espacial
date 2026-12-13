/**
 * Explanation shown under the variable-importance chart.
 * Text copied from informe.typ, "Comparación de los mapas por periodo"
 * ("Lo que los diferencia" and "Por qué unas zonas están más marcadas que otras").
 */

export interface Note {
  title: string;
  text: string;
}

const BRONCE_HIERRO: Note = {
  title: "Bronce y Hierro",
  text: "Prefieren los puntos altos del relieve: en el Hierro las celdas elevadas valen 0,54, frente a 0,35 en los valles. A la vez necesitan el agua cerca: lejos de ella la idoneidad cae por debajo de 0,08. El mapa del Hierro se ve como un dibujo fino de cerros y laderas junto a los ríos, que recuerda a los castros.",
};

const MEDIEVAL_MODERNO: Note = {
  title: "Altomedieval, Medieval cristiano y Moderno",
  text: "Sus mapas son muy parecidos: la correlación entre ellos va de 0,73 a 0,86, donde 1 sería idénticos. Prefieren las tierras bajas junto a los ríos y las pendientes suaves, un patrón parecido al romano pero sin las líneas de las calzadas tan marcadas.",
};

/** "Lo que los diferencia": one note per period (some periods share it). */
export const PERIOD_NOTES: Record<string, Note> = {
  paleolitico: {
    title: "Paleolítico",
    text: "Es el mapa más distinto del resto (su correlación con los demás no pasa de 0,43). Depende sobre todo de la altitud: las tierras bajas del Duero valen 0,46 y las de más de 1.200 m casi nada (0,06). El agua importa menos que en otros periodos. Tiene pocos yacimientos (849), así que el mapa marca grandes manchas y no detalles.",
  },
  neolitico_calcolitico: {
    title: "Neolítico-Calcolítico",
    text: "Es el que más prefiere la media montaña (900–1.200 m) y los lugares elevados. Por eso destacan Soria y el este de Burgos (Soria tiene la media más alta, 0,50), mientras el centro del Duero, en Valladolid, sale bajo.",
  },
  bronce: BRONCE_HIERRO,
  hierro: BRONCE_HIERRO,
  romano: {
    title: "Romano",
    text: "Es el más ligado al agua (0,52 junto a un río y 0,07 lejos) y a las calzadas. En el mapa se ven con claridad las líneas rectas de las calzadas y la red de ríos, y las tierras bajas.",
  },
  altomedieval: MEDIEVAL_MODERNO,
  medieval_cristiano: MEDIEVAL_MODERNO,
  moderno: MEDIEVAL_MODERNO,
};

/** "Por qué unas zonas están más marcadas que otras": common to every period. */
export const GENERAL_NOTES: Note[] = [
  {
    title: "Las variables que cambian rápido dibujan formas finas",
    text: "La distancia a un río o a una calzada cambia en pocos cientos de metros, y por eso los mapas romano y del Hierro se ven como redes de líneas. La altitud cambia despacio, y el mapa del Paleolítico, que depende de ella, se ve en grandes manchas.",
  },
  {
    title: "Donde el terreno es uniforme, el mapa también lo es",
    text: "En la alta montaña o en los páramos llanos todas las celdas se parecen, y el mapa sale de un color parejo.",
  },
  {
    title: "Cuantos más yacimientos, más detalle",
    text: "Los periodos con muchos yacimientos, como el romano o los medievales, permiten al modelo aprender matices. Con pocos, como el Paleolítico, solo aprende las tendencias generales.",
  },
  {
    title: "Lo que se sabe influye en lo que se predice",
    text: "Parte del trazado de las calzadas está reconstruido, y es probable que en esa reconstrucción se usaran los propios yacimientos romanos, así que es de esperar que el modelo romano las marque mucho. Del mismo modo, las zonas más prospectadas tienen más yacimientos y pueden salir más marcadas que otras igual de favorables pero menos estudiadas.",
  },
];
