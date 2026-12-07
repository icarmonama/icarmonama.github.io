/*
 * game.js: the code of the game.
 *
 * It is organised like the Model View Controller pattern:
 *   MODEL       the cars of the level and the rules of the game
 *   VIEW        draws the menu, the board and the texts on the page
 *   CONTROLLER  reacts to the mouse and to the buttons
 */

const BOARD_SIZE = 6;   // the board has 6x6 cells
const CELL_SIZE = 60;   // size of a cell in pixels (the same as in style.css)
const CAR_MARGIN = 4;   // space in pixels between a car and the edge of its cells

const MAIN_CAR_COLOR = "#d92d27";
const CAR_COLORS = ["#2f6fde", "#f2c230", "#2e9e5b", "#f08a24", "#8f56d6", "#19a7a7", "#ea6fa9",
                    "#9a6a44", "#444444", "#a6ce39", "#7cc4f0", "#607d8b", "#1f3a5f"];


/* ===================== MODEL ===================== */

let levelIndex = 0;     // level being played (position in LEVELS)
let cars = [];          // cars of the level being played
let mainCar = null;     // the red car
let pastMoves = [];     // moves made so far: used by Undo and to count the moves

// Reads the drawing of a level and fills the "cars" array. Each car is an
// object with the row and the column of its top-left cell, its length in
// cells and its direction.
function loadCars(layout) {
    cars = [];
    const lettersFound = [];

    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const letter = layout[row].charAt(col);

            if (letter !== "." && lettersFound.indexOf(letter) === -1) {
                lettersFound.push(letter);

                // We read from left to right and from top to bottom, so the
                // first cell we find of a car is its top-left one. If the
                // same letter is also on its right, the car is horizontal.
                const horizontal = layout[row].charAt(col + 1) === letter;
                let length = 1;
                if (horizontal) {
                    while (layout[row].charAt(col + length) === letter) {
                        length++;
                    }
                } else {
                    while (row + length < BOARD_SIZE && layout[row + length].charAt(col) === letter) {
                        length++;
                    }
                }

                const car = { row: row, col: col, length: length, horizontal: horizontal };
                cars.push(car);
                if (letter === "X") {
                    mainCar = car;
                }
            }
        }
    }
}

// Returns true if there is no car on the cell (row, col)
function isFree(row, col) {
    for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        if (car.horizontal) {
            if (row === car.row && col >= car.col && col < car.col + car.length) {
                return false;
            }
        } else {
            if (col === car.col && row >= car.row && row < car.row + car.length) {
                return false;
            }
        }
    }
    return true;
}

// Returns how far a car can slide: the lowest and the highest column
// (horizontal cars) or row (vertical cars) its first cell can reach. Cars
// cannot jump, so we walk away from the car in both directions and stop at
// the first cell that is not free or at the edge of the board.
function getRange(car) {
    let min;
    let max;
    if (car.horizontal) {
        min = car.col;
        max = car.col;
        while (min > 0 && isFree(car.row, min - 1)) {
            min--;
        }
        while (max + car.length < BOARD_SIZE && isFree(car.row, max + car.length)) {
            max++;
        }
    } else {
        min = car.row;
        max = car.row;
        while (min > 0 && isFree(min - 1, car.col)) {
            min--;
        }
        while (max + car.length < BOARD_SIZE && isFree(max + car.length, car.col)) {
            max++;
        }
    }
    return { min: min, max: max };
}

// The level is solved when the red car touches the right side of the board
function isSolved() {
    return mainCar.col + mainCar.length === BOARD_SIZE;
}


/* ===================== VIEW ===================== */

// Adds one row per level to the table of the menu. Called once, when the
// page has been loaded.
function buildMenu() {
    const table = document.getElementById("levels");

    for (let i = 0; i < LEVELS.length; i++) {
        const row = table.insertRow(i + 1);   // row 0 is the heading
        row.insertCell(0).innerText = i + 1;
        row.insertCell(1).innerText = LEVELS[i].name;
        row.insertCell(2).innerText = LEVELS[i].difficulty;
        row.insertCell(3).innerText = LEVELS[i].target;

        const button = document.createElement("button");
        button.innerText = "Play";
        button.addEventListener("click", () => {
            startLevel(i);
        });
        row.insertCell(4).appendChild(button);
    }
}

function showMenu() {
    document.getElementById("game").style.display = "none";
    document.getElementById("menu").style.display = "block";
}

function showGame() {
    document.getElementById("menu").style.display = "none";
    document.getElementById("game").style.display = "block";
}

// Draws the board of the current level: the 36 cells, the exit and the cars
function drawBoard() {
    const board = document.getElementById("board");
    board.innerHTML = "";   // removes what was drawn before

    for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
        const cell = document.createElement("div");
        cell.setAttribute("class", "cell");
        board.appendChild(cell);
    }

    // The exit is on the right side, in the row of the red car
    const exit = document.createElement("div");
    exit.setAttribute("class", "exit");
    exit.innerText = ">";
    exit.style.top = (mainCar.row * CELL_SIZE) + "px";
    board.appendChild(exit);

    for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        const carElement = document.createElement("div");
        carElement.setAttribute("class", "car");

        if (car.horizontal) {
            carElement.style.width = (car.length * CELL_SIZE - 2 * CAR_MARGIN) + "px";
            carElement.style.height = (CELL_SIZE - 2 * CAR_MARGIN) + "px";
        } else {
            carElement.style.width = (CELL_SIZE - 2 * CAR_MARGIN) + "px";
            carElement.style.height = (car.length * CELL_SIZE - 2 * CAR_MARGIN) + "px";
        }

        if (car === mainCar) {
            carElement.style.backgroundColor = MAIN_CAR_COLOR;
        } else {
            carElement.style.backgroundColor = CAR_COLORS[i % CAR_COLORS.length];
        }

        // Returning false cancels what the browser does by default when the
        // mouse is dragged (selecting the text of the page), in the same way
        // that returning false in onsubmit cancels the submission of a form.
        carElement.onmousedown = function (e) {
            startDrag(e, car);
            return false;
        };

        // The element is saved in the car object to be able to move it later
        car.element = carElement;
        board.appendChild(carElement);
        placeCar(car);
    }
}

// Puts the element of a car where its row and column say. They do not need
// to be whole numbers: while a car is dragged it is between two cells.
function placeCar(car) {
    car.element.style.left = (car.col * CELL_SIZE + CAR_MARGIN) + "px";
    car.element.style.top = (car.row * CELL_SIZE + CAR_MARGIN) + "px";
}

// Shows the number of moves and the message above the board. When the level
// is solved the message gives the result and the "Next level" button appears.
function showStatus() {
    const moves = pastMoves.length;
    const message = document.getElementById("message");
    const nextButton = document.getElementById("next-button");

    document.getElementById("moves").innerText = moves;

    if (isSolved()) {
        message.innerText = "You are out! Level solved in " + moves + " moves.";
        message.style.color = "green";
        message.style.fontWeight = "bold";
        // There is no next level after the last one
        if (levelIndex < LEVELS.length - 1) {
            nextButton.style.display = "inline-block";
        }
    } else {
        message.innerText = "Take the red car to the exit on the right.";
        message.style.color = "black";
        message.style.fontWeight = "normal";
        nextButton.style.display = "none";
    }
}


/* ===================== CONTROLLER ===================== */

function startLevel(index) {
    levelIndex = index;
    loadCars(LEVELS[index].layout);
    pastMoves = [];

    document.getElementById("level-title").innerText = "Level " + (index + 1) + ": " + LEVELS[index].name;
    document.getElementById("target").innerText = LEVELS[index].target;
    drawBoard();
    showStatus();
    showGame();
}

function restartLevel() {
    startLevel(levelIndex);
}

function nextLevel() {
    startLevel(levelIndex + 1);
}

// Takes back the last move: the car returns to the cell it was in
function undoMove() {
    if (pastMoves.length > 0) {
        const last = pastMoves.pop();
        last.car.row = last.row;
        last.car.col = last.col;
        placeCar(last.car);
        showStatus();
    }
}

// --- Dragging a car ---
// When the mouse button goes down on a car we remember where the mouse and
// the car were. While the mouse moves, the distance it has travelled,
// measured in cells, is added to the position of the car, without leaving the
// range the car can reach. So the car follows the mouse but stops at the
// other cars and at the walls. When the button is released, the car goes to
// the nearest cell.

let draggedCar = null;  // car being dragged
let dragRange;          // range the car can reach
let dragStartX;         // where the mouse was when the drag started
let dragStartY;
let dragStartRow;       // where the car was when the drag started
let dragStartCol;

function startDrag(e, car) {
    // When the level is solved the cars cannot be moved
    if (isSolved()) {
        return;
    }

    draggedCar = car;
    dragRange = getRange(car);
    dragStartX = e.pageX;
    dragStartY = e.pageY;
    dragStartRow = car.row;
    dragStartCol = car.col;

    // The mousemove event uses a lot of CPU, so it is only listened to
    // during a drag. The events are added to the whole document because the
    // mouse can leave the car while it is dragged.
    document.addEventListener("mousemove", moveDrag);
    document.addEventListener("mouseup", endDrag);
}

function moveDrag(e) {
    if (draggedCar.horizontal) {
        draggedCar.col = dragStartCol + (e.pageX - dragStartX) / CELL_SIZE;
        if (draggedCar.col < dragRange.min) {
            draggedCar.col = dragRange.min;
        }
        if (draggedCar.col > dragRange.max) {
            draggedCar.col = dragRange.max;
        }
    } else {
        draggedCar.row = dragStartRow + (e.pageY - dragStartY) / CELL_SIZE;
        if (draggedCar.row < dragRange.min) {
            draggedCar.row = dragRange.min;
        }
        if (draggedCar.row > dragRange.max) {
            draggedCar.row = dragRange.max;
        }
    }
    placeCar(draggedCar);
}

function endDrag() {
    document.removeEventListener("mousemove", moveDrag);
    document.removeEventListener("mouseup", endDrag);

    // Nearest cell: adding 0.5 and removing the decimals rounds the number
    draggedCar.row = Math.floor(draggedCar.row + 0.5);
    draggedCar.col = Math.floor(draggedCar.col + 0.5);
    placeCar(draggedCar);

    // It only counts as a move if the car has changed cell
    if (draggedCar.row !== dragStartRow || draggedCar.col !== dragStartCol) {
        pastMoves.push({ car: draggedCar, row: dragStartRow, col: dragStartCol });
        showStatus();
    }
}
