/**
 * Pictures of the advantages as cross-stitch patterns.
 *
 * Every pattern has the same number of rows and columns. The letter X marks a cross of the main
 * color, the letter o marks a cross of the outline, and a dot marks an empty cell.
 */
export const ILLUSTRATIONS = {
  /** Command sign from the keyboard. */
  keyboard: [
    ".ooo.....ooo.",
    "o...o...o...o",
    "o...o...o...o",
    "o...o...o...o",
    ".ooooooooooo.",
    "....oXXXo....",
    "....oX.Xo....",
    "....oXXXo....",
    ".ooooooooooo.",
    "o...o...o...o",
    "o...o...o...o",
    "o...o...o...o",
    ".ooo.....ooo.",
  ],
  /** Two people next to each other. */
  teams: [
    ".............",
    "..XX.....oo..",
    ".XXXX...o..o.",
    ".XXXX...o..o.",
    "..XX.....oo..",
    ".............",
    ".XXXX...oooo.",
    "XXXXXX.o....o",
    "XXXXXX.o....o",
    "XXXXXX.o....o",
    "XXXXXX.o....o",
    "XXXXXX.oooooo",
    ".............",
  ],
  /** Three columns of a board with tasks. */
  columns: [
    "ooooooooooooo",
    "o...o...o...o",
    "oXXXoXXXoXXXo",
    "oXXXoXXXoXXXo",
    "o...o...o...o",
    "oXXXo...oXXXo",
    "oXXXo...oXXXo",
    "o...o...o...o",
    "o...o...oXXXo",
    "o...o...oXXXo",
    "o...o...o...o",
    "o...o...o...o",
    "ooooooooooooo",
  ],
  /** Document with lines of text. */
  document: [
    ".ooooooo.....",
    ".o.....oo....",
    ".o.....o.o...",
    ".o.....o..o..",
    ".o.....ooooo.",
    ".o.........o.",
    ".o.XXXXXXX.o.",
    ".o.........o.",
    ".o.XXXXX...o.",
    ".o.........o.",
    ".o.XXXXXXX.o.",
    ".o.........o.",
    ".ooooooooooo.",
  ],
  /** Pencil that writes a line. */
  quick: [
    "..........oo.",
    ".........o..o",
    "........o..oo",
    ".......o..o.o",
    "......o..o.o.",
    ".....o..o.o..",
    "....o..o.o...",
    "...o..o.o....",
    "..oo.o.o.....",
    "..o.oooo.....",
    "..Xoo........",
    ".............",
    "XXXXXXXXXXXXX",
  ],
  /** Brackets of a program. */
  code: [
    ".............",
    ".............",
    ".......X.....",
    "..oo...X.oo..",
    ".oo....X..oo.",
    "oo....X....oo",
    "o.....X.....o",
    "oo....X....oo",
    ".oo..X....oo.",
    "..oo.X...oo..",
    ".....X.......",
    ".............",
    ".............",
  ],
  /** Feather. */
  light: [
    ".........ooo.",
    ".......oo..oo",
    "......o...o.o",
    ".....o...o..o",
    "....o...X..o.",
    "...o...X...o.",
    "...o..X..oo..",
    "...o.X..o....",
    "...oX.oo.....",
    "...Xoo.......",
    "..X..........",
    ".X...........",
    "X............",
  ],
  /** Lightning bolt with traces of speed. */
  fast: [
    ".......XXXX..",
    "......XXXX...",
    "oooo..XXX....",
    ".....XXX.....",
    "....XXXX.....",
    "oo..XXXXXXX..",
    "....XXXXXX...",
    "......XXX....",
    "ooo...XX.....",
    ".....XX......",
    ".....X.......",
    "....X........",
    ".............",
  ],
};

/** Name of a picture. */
export type IllustrationName = keyof typeof ILLUSTRATIONS;

/** Number of rows and columns of every pattern. */
export const GRID = 13;
