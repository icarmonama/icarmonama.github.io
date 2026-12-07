/* Generated classic-script build. */
(() => {
const $ = window.MemoryJQuery;
const {clickCard,selectCards,startGame,initCard,saveGame}=window.MemoryGame;

var game = $('#game');

selectCards();
window.MemoryGame.gameItems.forEach(function (value, idx)
{
    game.append(`<img id="${idx}" title="card">`);  // Add element
    let card = $(`#${idx}`);                       // Obtain element
    card.on('click', function(){
        clickCard(idx);
    });
    card.attr('src', value);                  // Modify values   
    initCard(val => card.attr('src', val));        
});
startGame();

$('#save').on('click', ()=>saveGame());
})();
