/*
 * levels.js: the levels of the game.
 *
 * Each level is drawn as text, one string per row of the board:
 *   "."  an empty cell
 *   "X"  the red car, always horizontal; the exit is at the right end of
 *        its row
 *   any other letter: a car (2 cells) or a truck (3 cells)
 *
 * "target" is the minimum number of moves needed to solve the level. It is
 * shown to the player as the score to beat.
 */

const LEVELS = [
    {
        name: "Driveway",
        difficulty: "Easy",
        target: 6,
        layout: [
            "....AB",
            "....AB",
            ".XX.AC",
            ".DEEEC",
            ".D....",
            ".D....",
        ],
    },
    {
        name: "Side street",
        difficulty: "Easy",
        target: 7,
        layout: [
            "......",
            ".AAAB.",
            "..XXB.",
            "...CB.",
            ".DDCEE",
            "......",
        ],
    },
    {
        name: "Car wash",
        difficulty: "Easy",
        target: 8,
        layout: [
            ".....A",
            ".BBB.A",
            "..XX.A",
            "...CDD",
            "...CEE",
            "...C..",
        ],
    },
    {
        name: "School run",
        difficulty: "Intermediate",
        target: 11,
        layout: [
            ".A..BC",
            ".A.DBC",
            ".XXDEF",
            "GGH.EF",
            "I.HJJF",
            "IKKKLL",
        ],
    },
    {
        name: "Market day",
        difficulty: "Intermediate",
        target: 12,
        layout: [
            ".ABBCC",
            ".A.DDD",
            ".XX.EF",
            "GGG.EF",
            "HIIIEJ",
            "HKKLLJ",
        ],
    },
    {
        name: "Roadworks",
        difficulty: "Intermediate",
        target: 13,
        layout: [
            ".A.BBB",
            "CA.DE.",
            "CXXDE.",
            "CFFFGG",
            ".HHIIJ",
            "KKKLLJ",
        ],
    },
    {
        name: "Ring road",
        difficulty: "Advanced",
        target: 16,
        layout: [
            ".AAB..",
            ".C.BDD",
            "ECXX.F",
            "EGGG.F",
            ".....H",
            "II.JJH",
        ],
    },
    {
        name: "Match night",
        difficulty: "Advanced",
        target: 17,
        layout: [
            "..A...",
            "..A..B",
            "XXC.DB",
            "EEC.D.",
            ".FGGDH",
            ".FIIIH",
        ],
    },
    {
        name: "Friday, 6 pm",
        difficulty: "Advanced",
        target: 18,
        layout: [
            "A.B.CC",
            "A.B..D",
            "XXB.ED",
            ".FFFED",
            "..GGG.",
            ".HH.II",
        ],
    },
    {
        name: "Gridlock",
        difficulty: "Expert",
        target: 20,
        layout: [
            "..AAA.",
            "..BCC.",
            "XXB...",
            ".DBEE.",
            ".DFFG.",
            "HHIIG.",
        ],
    },
    {
        name: "Long weekend",
        difficulty: "Expert",
        target: 21,
        layout: [
            "..A...",
            "BCADD.",
            "BCXXE.",
            "B...E.",
            "FFF.G.",
            "HH..G.",
        ],
    },
    {
        name: "Standstill",
        difficulty: "Expert",
        target: 22,
        layout: [
            ".A....",
            "BA..C.",
            "BAXXC.",
            "DDEFC.",
            "..EFGG",
            ".HHII.",
        ],
    },
];
