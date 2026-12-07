# Rush Hour

Hypermedia Project, Part 2. A web version of the sliding puzzle
[Rush Hour](https://en.wikipedia.org/wiki/Rush_Hour_%28puzzle%29), written in
HTML, CSS and JavaScript with no frameworks, libraries or image files.

**Authors:** *Iker Carmona* and *Pau Martínez*

## How to run it

Open `index.html` in a browser. Nothing has to be installed and no web server
is needed.

## Files

|File|What it contains|
|-|-|
|`index.html`|The structure of the page: the menu and the game screen.|
|`css/style.css`|The styles, including the board and the cars, which are drawn with CSS.|
|`js/levels.js`|The 12 levels, written as text drawings of the board.|
|`js/game.js`|The code of the game: the rules, the drawing of the page and the mouse and button events.|

## The game

The rules are the original ones. The board is 6x6, cars are 2 cells long and
trucks are 3, every vehicle only slides along its own axis, and the level is
solved when the red car reaches the exit on the right side.

What the game has:

* **12 levels** in four difficulties (Easy, Intermediate, Advanced, Expert),
listed in a table in the menu.
* **Move counter and minimum.** Every level shows the minimum number of moves
it can be solved in, next to the moves of the player, as the score to beat.
* **Undo** (as many moves as you want) and **Restart**.
* **Victory message** with the result, and a button to go to the next level.

A move is sliding one car, however many cells it travels, which is the usual
way of counting in Rush Hour. Picking a car up and leaving it in the same cell
is not a move.

## How it is built

**Model, view and controller.** `game.js` is divided into three parts, like the
MVC pattern. The *model* is the list of cars of the level and the rules
(`loadCars`, `isFree`, `getRange`, `isSolved`). The *view* creates the
elements of the page with the DOM (`buildMenu`, `drawBoard`, `placeCar`,
`showStatus`). The *controller* is the functions called by the events: the
buttons and the dragging of the cars.

**Levels are text.** Each level is six strings such as `"XXB..."`, where every
letter is a vehicle and `X` is the red car. `loadCars()` reads the size and
the direction of each vehicle from the drawing, so adding a level only needs a
new drawing in `levels.js`. The exit is always on the right of the row of the
red car.

**The board is drawn with the DOM and CSS.** The board is a `<div>` with
`position: relative`. `drawBoard()` adds 36 small `<div>` for the cells, which
float one after the other, and one `<div>` for each car with
`position: absolute`. The place of a car is its `left` and `top` styles,
computed from its row and column. No images are used.

**Dragging** uses the mouse events. `mousedown` on a car starts the drag: we
ask the model for the range the car can reach and we remember where the mouse
was. During the drag, `mousemove` moves the car with the mouse inside that
range. On `mouseup` the car goes to the nearest cell. The `mousemove` listener
is only added during the drag and removed at the end, because it is an event
that uses a lot of CPU.

**Undo** is an array used as a stack: every move pushes the car and the cell
it was in, and Undo pops the last one. The length of the array is the number
of moves.

**Minimum of each level.** The minimum number of moves is part of the level
data. It was computed beforehand with a breadth-first search program, which is
not included because the game does not need it.

## UI and interaction design

* **A plain page.** White background, black text and thin grey lines. The
only colours on the screen are the cars, which are what the player has to
look at, and the red car is the only red thing on the board.
* **The instructions are in the menu**, in three short sentences above the
levels, instead of being hidden in a "Help" page. The game screen repeats
the goal in one line above the board.
* **One click starts a level.** The example in the statement selects a level
and then presses "Play"; here every row of the table has its own "Play"
button, so the first step is not needed. The table also shows the difficulty
and the minimum of each level before playing it.
* **Direct manipulation.** A car is moved by dragging it, and it follows the
mouse continuously. It stops against the other cars and the walls, like a
real piece, so an illegal move is not an error that needs a message: it
simply cannot be made.
* **The exit can be seen.** It is a gap in the frame of the board with a red
arrow, in the row of the red car.
* **The player can always go back.** Undo, Restart and "Back to menu" are
always on screen, and none of them asks for confirmation: a game is short,
and a question every time would be more annoying than losing a few moves.
* **Victory without leaving the board.** The example in the statement uses
`alert()`. Here the line above the board changes to the result, in green,
and a "Next level" button appears next to Undo and Restart. The board stays
in view with the red car at the exit, so the player sees why the level is
over, and Undo still works if they want to try a shorter ending.

## Testing and limitations

* Every level was checked with the search program: all of them can be solved
and the minimum shown is the real one.
* The game was tested in Chrome on a desktop screen. *(Add here the other
browsers you try.)*
* The game is played with the mouse. It does not support touch screens or the
keyboard.
* The board has a fixed size (cells of 60 pixels). The sizes in `style.css`
and `CELL\_SIZE` in `game.js` must agree.
* The exit is always on the right side and the board is always 6x6.

