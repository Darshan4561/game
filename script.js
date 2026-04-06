const grid = document.getElementById('grid');
const movesEl = document.getElementById('moves');
const timeEl = document.getElementById('time');
const winModal = document.getElementById('win-modal');
const finalMovesEl = document.getElementById('final-moves');
const finalScoreEl = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');
const scoreEl = document.getElementById('score');

// Emojis for the card faces
const icons = ['💾', '👽', '👁️', '⚡', '🔥', '☢️', '💎', '🚀'];
let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let moves = 0;
let matches = 0;
let score = 0;
let timer;
let seconds = 0;
let gameStarted = false;

function initGame() {
    // Reset state
    grid.innerHTML = '';
    hasFlippedCard = false;
    lockBoard = false;
    firstCard = null;
    secondCard = null;
    moves = 0;
    matches = 0;
    score = 0;
    seconds = 0;
    gameStarted = false;
    clearInterval(timer);
    
    movesEl.textContent = moves;
    timeEl.textContent = '0:00';
    scoreEl.textContent = score;
    winModal.classList.add('hidden');

    // Duplicate icons to make pairs
    let gameIcons = [...icons, ...icons];
    
    // Shuffle array (Durstenfeld shuffle)
    for (let i = gameIcons.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [gameIcons[i], gameIcons[j]] = [gameIcons[j], gameIcons[i]];
    }

    // Create cards
    gameIcons.forEach(icon => {
        const cardElement = document.createElement('div');
        cardElement.classList.add('card');
        cardElement.dataset.icon = icon;

        cardElement.innerHTML = `
            <div class="card-face card-front"></div>
            <div class="card-face card-back">${icon}</div>
        `;

        cardElement.addEventListener('click', flipCard);
        grid.appendChild(cardElement);
    });
}

function startTimer() {
    if (gameStarted) return;
    gameStarted = true;
    timer = setInterval(() => {
        seconds++;
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        timeEl.textContent = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }, 1000);
}

function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return; // double click same card ignore
    
    startTimer();
    this.classList.add('flipped');

    if (!hasFlippedCard) {
        // first click
        hasFlippedCard = true;
        firstCard = this;
        return;
    }

    // second click
    secondCard = this;
    moves++;
    movesEl.textContent = moves;
    checkForMatch();
}

function checkForMatch() {
    let isMatch = firstCard.dataset.icon === secondCard.dataset.icon;

    if (isMatch) {
        score += 100;
        scoreEl.textContent = score;
        disableCards();
        matches++;
        if (matches === icons.length) {
            winGame();
        }
    } else {
        score = Math.max(0, score - 10);
        scoreEl.textContent = score;
        unflipCards();
    }
}

function disableCards() {
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    
    // Mark as matched so they aren't swapped
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');
    
    // Add a satisfying lock effect (turn border blue)
    firstCard.querySelector('.card-back').style.borderColor = 'var(--primary)';
    firstCard.querySelector('.card-back').style.boxShadow = '0 0 20px rgba(0,243,255,0.4)';
    secondCard.querySelector('.card-back').style.borderColor = 'var(--primary)';
    secondCard.querySelector('.card-back').style.boxShadow = '0 0 20px rgba(0,243,255,0.4)';

    resetBoard();
}

function swapCardData(cardA, cardB) {
    let tempIcon = cardA.dataset.icon;
    cardA.dataset.icon = cardB.dataset.icon;
    cardA.querySelector('.card-back').innerHTML = cardB.dataset.icon;
    
    cardB.dataset.icon = tempIcon;
    cardB.querySelector('.card-back').innerHTML = tempIcon;
}

function unflipCards() {
    lockBoard = true;

    setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        
        // After they physically flip back, invisibly swap their icons with random unflipped cards!
        setTimeout(() => {
            const unflippedCards = Array.from(document.querySelectorAll('.card:not(.matched)'));
            
            // Only swap if there are enough unflipped cards to make it confusing
            if (unflippedCards.length > 2) {
                // Find random cards to swap with
                let randomA = unflippedCards[Math.floor(Math.random() * unflippedCards.length)];
                let randomB = unflippedCards[Math.floor(Math.random() * unflippedCards.length)];
                
                swapCardData(firstCard, randomA);
                swapCardData(secondCard, randomB);
            }
            
            resetBoard();
        }, 400); // Wait for the visual flip animation to finish
    }, 900); // Wait almost a second so user can memorize before flip
}

function resetBoard() {
    [hasFlippedCard, lockBoard] = [false, false];
    [firstCard, secondCard] = [null, null];
}

function winGame() {
    clearInterval(timer);
    setTimeout(() => {
        finalMovesEl.textContent = moves;
        finalScoreEl.textContent = score;
        winModal.classList.remove('hidden');
    }, 500);
}

restartBtn.addEventListener('click', initGame);

// Start game initially
initGame();
