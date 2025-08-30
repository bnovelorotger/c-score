// Game state
const gameState = {
  currentHand: 1,
  players: [],
  scores: {},
  hands: [
    { number: 1, description: 'Dos tríos' },
    { number: 2, description: 'Un trío y una escalera' },
    { number: 3, description: 'Dos escaleras' },
    { number: 4, description: 'Tres tríos' },
    { number: 5, description: 'Dos tríos y una escalera' },
    { number: 6, description: 'Dos escaleras y un trío' },
    { number: 7, description: 'Tres escaleras' }
  ]
};

// DOM Elements
const elements = {
  playersList: document.getElementById('playersList'),
  scoreTableBody: document.getElementById('scoreTableBody'),
  rankingList: document.getElementById('rankingList'),
  currentHandNumber: document.getElementById('currentHandNumber'),
  handDescription: document.getElementById('handDescription'),
  addPlayerBtn: document.getElementById('addPlayerBtn'),
  prevHandBtn: document.getElementById('prevHandBtn'),
  nextHandBtn: document.getElementById('nextHandBtn'),
  addPlayerModal: document.getElementById('addPlayerModal'),
  helpModal: document.getElementById('helpModal'),
  closeModals: document.querySelectorAll('.close-modal'),
  helpButton: document.getElementById('helpButton'),
  playerNameInput: document.getElementById('playerName'),
  confirmAddPlayer: document.getElementById('confirmAddPlayer')
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
  loadGameState();
  renderGame();
  setupEventListeners();
  
  // Add event delegation for dynamically created elements
  document.addEventListener('click', (e) => {
    // Handle player removal
    if (e.target.closest('.remove-player')) {
      e.preventDefault();
      const playerName = e.target.closest('.remove-player').dataset.player;
      if (playerName) {
        removePlayer(playerName);
      }
    }
    
    // Handle new game button
    if (e.target.closest('#resetGameBtn')) {
      e.preventDefault();
      resetGame();
    }
  });
});

// Event Listeners
function setupEventListeners() {
  // Add player button
  elements.addPlayerBtn.addEventListener('click', () => {
    elements.addPlayerModal.classList.add('active');
    elements.playerNameInput.focus();
  });

  // Confirm add player
  elements.confirmAddPlayer.addEventListener('click', addPlayer);
  elements.playerNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addPlayer();
  });

  // Navigation buttons
  elements.prevHandBtn.addEventListener('click', goToPreviousHand);
  elements.nextHandBtn.addEventListener('click', goToNextHand);

  // Help button
  elements.helpButton.addEventListener('click', () => {
    elements.helpModal.classList.add('active');
  });

  // Close modals
  elements.closeModals.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
      });
    });
  });

  // Close modals when clicking outside
  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
      e.target.classList.remove('active');
    }
  });
}

// Player Management
function addPlayer() {
  const playerName = elements.playerNameInput.value.trim();
  
  if (!playerName) {
    alert('Por favor ingresa un nombre de jugador');
    return;
  }

  if (gameState.players.includes(playerName)) {
    alert('Ya existe un jugador con ese nombre');
    return;
  }

  // Add player to game state
  gameState.players.push(playerName);
  
  // Initialize scores for the new player
  if (!gameState.scores[playerName]) {
    gameState.scores[playerName] = Array(7).fill(0);
  }

  // Reset input and close modal
  elements.playerNameInput.value = '';
  elements.addPlayerModal.classList.remove('active');
  
  // Save and render
  saveGameState();
  renderGame();
}

function removePlayer(playerName) {
  if (confirm(`¿Estás seguro de que quieres eliminar a ${playerName}?`)) {
    const playerIndex = gameState.players.indexOf(playerName);
    if (playerIndex > -1) {
      gameState.players.splice(playerIndex, 1);
      delete gameState.scores[playerName];
      saveGameState();
      renderGame();
    }
  }
  return false; // Prevent default action
}

// Score Management
function updateScore(playerName, handIndex, score) {
  if (!gameState.scores[playerName]) {
    gameState.scores[playerName] = Array(7).fill(0);
  }
  
  const scoreValue = parseInt(score, 10) || 0;
  gameState.scores[playerName][handIndex] = scoreValue;
  saveGameState();
  renderGame();
}

// Navigation
function goToNextHand() {
  if (gameState.currentHand < 7) {
    gameState.currentHand++;
    saveGameState();
    renderGame();
  }
}

function goToPreviousHand() {
  if (gameState.currentHand > 1) {
    gameState.currentHand--;
    saveGameState();
    renderGame();
  }
}

// Rendering
function renderGame() {
  renderPlayers();
  renderHandNavigation();
  renderScoreTable();
  renderRanking();
  updateUIState();
}

function renderPlayers() {
  elements.playersList.innerHTML = '';
  
  gameState.players.forEach(player => {
    const playerChip = document.createElement('div');
    playerChip.className = 'player-chip';
    playerChip.innerHTML = `
      ${player}
      <button class="remove-player" data-player="${player.replace(/"/g, '&quot;')}" aria-label="Eliminar jugador">
        <i class="fas fa-times"></i>
      </button>
    `;
    elements.playersList.appendChild(playerChip);
  });
}

function renderScoreTable() {
  elements.scoreTableBody.innerHTML = '';
  
  if (gameState.players.length === 0) {
    const emptyRow = document.createElement('tr');
    emptyRow.innerHTML = '<td colspan="3" style="text-align: center; padding: 2rem; color: var(--text-muted);">Añade jugadores para comenzar</td>';
    elements.scoreTableBody.appendChild(emptyRow);
    return;
  }
  
  gameState.players.forEach((player, index) => {
    const row = document.createElement('tr');
    const handIndex = gameState.currentHand - 1;
    const playerScore = gameState.scores[player]?.[handIndex] ?? 0;
    const totalScore = calculateTotalScore(player);
    
    row.innerHTML = `
      <td>${player}</td>
      <td>
        <div class="input-group">
          <input 
            type="number" 
            class="input-number" 
            value="${playerScore}" 
            min="0"
            data-player="${player}"
            data-hand="${handIndex}"
          >
          <div class="button-group">
            <button class="button button-sm secondary" onclick="adjustScore('${player}', ${handIndex}, 5)">+5</button>
            <button class="button button-sm secondary" onclick="adjustScore('${player}', ${handIndex}, -5)">-5</button>
            <button class="button button-sm success" onclick="setScoreToZero('${player}', ${handIndex})">Cerró</button>
          </div>
        </div>
      </td>
      <td class="text-right">${totalScore}</td>
    `;
    
    // Add input event listener
    const input = row.querySelector('input');
    input.addEventListener('change', (e) => {
      updateScore(player, handIndex, e.target.value);
    });
    
    elements.scoreTableBody.appendChild(row);
  });
}

function renderRanking() {
  elements.rankingList.innerHTML = '';
  
  if (gameState.players.length === 0) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = 'Añade jugadores para ver la clasificación';
    elements.rankingList.appendChild(emptyMessage);
    return;
  }
  
  // Calculate total scores for ranking
  const playersWithScores = gameState.players.map(player => ({
    name: player,
    total: calculateTotalScore(player)
  }));
  
  // Sort by total score (ascending)
  playersWithScores.sort((a, b) => a.total - b.total);
  
  // Render ranking items
  playersWithScores.forEach((player, index) => {
    const position = index + 1;
    const positionClass = position === 1 ? 'ranking-position-1' : 
                         position === 2 ? 'ranking-position-2' :
                         position === 3 ? 'ranking-position-3' : 'ranking-position-other';
    
    const rankingItem = document.createElement('div');
    rankingItem.className = 'ranking-item fade-in';
    rankingItem.style.animationDelay = `${index * 0.05}s`;
    rankingItem.innerHTML = `
      <div class="ranking-position ${positionClass}">${position}</div>
      <div class="ranking-player">${player.name}</div>
      <div class="ranking-score">${player.total}</div>
    `;
    
    elements.rankingList.appendChild(rankingItem);
  });
}

function updateUIState() {
  // Update hand info
  const currentHand = gameState.hands[gameState.currentHand - 1];
  elements.currentHandNumber.textContent = currentHand.number;
  elements.handDescription.textContent = currentHand.description;
  
  // Update navigation buttons
  elements.prevHandBtn.disabled = gameState.currentHand === 1;
  elements.nextHandBtn.disabled = gameState.currentHand === 7;
  
  // Update active hand in navigation
  document.querySelectorAll('.hand-bubble').forEach((bubble, index) => {
    const handNumber = index + 1;
    bubble.classList.toggle('active', handNumber === gameState.currentHand);
    bubble.classList.toggle('completed', handNumber < gameState.currentHand);
  });
}

function goToHand(handNumber) {
  if (handNumber >= 1 && handNumber <= 7) {
    gameState.currentHand = handNumber;
    saveGameState();
    renderGame();
  }
}

function renderHandNavigation() {
  const container = document.createElement('div');
  container.className = 'hand-navigation';
  
  gameState.hands.forEach((hand, index) => {
    const handNumber = index + 1;
    const isCurrentHand = handNumber === gameState.currentHand;
    const isCompleted = handNumber < gameState.currentHand;
    
    const bubble = document.createElement('button');
    bubble.className = `hand-bubble ${isCurrentHand ? 'active' : ''} ${isCompleted ? 'completed' : ''}`;
    bubble.textContent = handNumber;
    bubble.title = hand.description;
    bubble.setAttribute('data-hand', handNumber);
    bubble.onclick = () => goToHand(handNumber);
    container.appendChild(bubble);
  });
  
  const existingNav = document.querySelector('.hand-navigation');
  if (existingNav) {
    existingNav.replaceWith(container);
  } else {
    const handSection = document.querySelector('.current-hand .section-header');
    if (handSection) {
      handSection.appendChild(container);
    }
  }
}

// Helper Functions
function calculateTotalScore(player) {
  if (!gameState.scores[player]) return 0;
  return gameState.scores[player].reduce((sum, score) => sum + (parseInt(score, 10) || 0), 0);
}

function adjustScore(player, handIndex, amount) {
  const currentScore = gameState.scores[player]?.[handIndex] || 0;
  const newScore = Math.max(0, currentScore + amount);
  updateScore(player, handIndex, newScore);
}

function setScoreToZero(player, handIndex) {
  updateScore(player, handIndex, 0);
}

// Save/Load Game State
function saveGameState() {
  localStorage.setItem('continentalGameState', JSON.stringify(gameState));
}

function loadGameState() {
  const savedState = localStorage.getItem('continentalGameState');
  if (savedState) {
    try {
      const parsedState = JSON.parse(savedState);
      Object.assign(gameState, parsedState);
    } catch (e) {
      console.error('Error loading game state:', e);
    }
  }
}

// Reset game function
function resetGame() {
  const confirmed = confirm('¿Estás seguro de que quieres empezar una nueva partida? Se perderán todos los datos actuales.');
  if (!confirmed) return false;
  
  gameState.players = [];
  gameState.scores = {};
  gameState.currentHand = 1;
  saveGameState();
  renderGame();
  return false; // Prevent default action
}

// Make functions available globally for inline event handlers
window.adjustScore = adjustScore;
window.setScoreToZero = setScoreToZero;
window.resetGame = resetGame;
