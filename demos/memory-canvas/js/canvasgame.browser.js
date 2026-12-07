/* Generated classic-script build. */
(() => {
const $ = window.MemoryJQuery;
const {clickCard,selectCards,startGame,initCard,saveGame}=window.MemoryGame;

let game = $('#game');
let canvas = game[0].getContext('2d');
let resources = {};
let cards = {};
const e_click = {click: false, x: -1, y: -1}
let key = null;
if (new URLSearchParams(location.search).has('new')) {
    ['load', 'level', 'totalScore', 'saveId', 'saveDate'].forEach(key => sessionStorage.removeItem(key));
    sessionStorage.mode = '1';
}
const c_w = 96;
const c_h = 128;
let idxSel = -1;

if (canvas){
    game.attr("width", 800);
    game.attr("height", 600);
    start();
    update();
}

function start(){
    selectCards();
    cards = window.MemoryGame.gameItems.map((c)=>{return {texture:c}});
    loadCardResource("../resources/back.svg");
    cards.forEach((card, indx) => {
        loadCardResource(card.texture);
        initCard(val => card.texture = val);
        let cols = 8;
	let col = indx % cols;
	let row = Math.floor(indx / cols);
 	card.position = {
	    xMin: 2 + 100 * col,
    	    xMax: 2 + 100 * col + c_w,
    	    yMin: 10 + 140 * row,
    	    yMax: 10 + 140 * row + c_h
        }
        card.onClick = function(x, y){
            return x >= this.position.xMin && x <= this.position.xMax &&
                    y >= this.position.yMin && y <= this.position.yMax;
        }
    });
    // Vincular events
    game.on('click', function(e){
        e_click.click = true;
        const bounds = this.getBoundingClientRect();
        e_click.x = (e.clientX - bounds.left) * this.width / bounds.width;
        e_click.y = (e.clientY - bounds.top) * this.height / bounds.height;
    });
    $(document).keydown(e=>key = e.key);
    startGame();
}

function update(){
    checkInput();
    draw();
    requestAnimationFrame(update);
}

function loadCardResource(src){
    if (!resources[src]){
        let res = {image: null, ready: false}
        res.image = new Image();
        res.image.onload = () => { res.ready = true; };
        res.image.onerror = () => {
            document.getElementById('game-status').textContent = 'A card image could not load. Please reload the game.';
        };
        res.image.src = src;
        resources[src] = res;
    }
}

function draw(){
    canvas.clearRect(0, 0, game[0].width, game[0].height);
    cards.forEach((card, indx) => {
        let res = resources[card.texture];
        if (res && res.ready){
            if (idxSel === indx)
                canvas.drawImage(res.image, card.position.xMin, 
                                card.position.yMin, c_w + 4, c_h + 4);
            else
                canvas.drawImage(res.image, card.position.xMin, 
                                    card.position.yMin, c_w, c_h);
        }
    });
}

function checkInput(){
    if (e_click.click){
        cards.some((card, indx)=>{
            let click = card.onClick(e_click.x, e_click.y);
            if (click) clickCard(indx);
            return click;
        });
    }
    if (key){
        let prevIndx = idxSel;
        switch(key){
            case "Escape":
                saveGame();
                break;
            case "ArrowRight":
                idxSel = (idxSel + 1)%cards.length;
                break;
            case "ArrowLeft":
                idxSel = (idxSel - 1 + cards.length)%cards.length;
                break;
            case "Enter":
                if (idxSel >= 0) clickCard(idxSel);
                break;
            default:
                console.warn("Tecla "+key+" no reconeguda.");
        }
        if (idxSel != prevIndx){
            if (prevIndx >= 0) {
                cards[prevIndx].position.xMin += 2;
            }
            cards[idxSel].position.xMin -= 2;
        }
    }
    e_click.click = key = false;
}


})();
