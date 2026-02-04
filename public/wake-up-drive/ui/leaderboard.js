export function updateLeaderboard(room) {
  const leaderboardDiv = document.getElementById('leaderboard');
  const entries = getLeaderboardEntries(room);
  
  clearLeaderboard(leaderboardDiv);
  addLeaderboardTitle(leaderboardDiv);
  addLeaderboardEntries(leaderboardDiv, entries, room.clientId);
}

function getLeaderboardEntries(room) {
  return Object.entries(room.presence)
    .map(([clientId, data]) => ({
      clientId,
      username: room.peers[clientId]?.username || 'Player',
      maxHeight: data.maxHeight || 0,
      maxAirTime: data.maxAirTime || 0
    }))
    .sort((a, b) => b.maxHeight - a.maxHeight);
}

function clearLeaderboard(leaderboardDiv) {
  while(leaderboardDiv.firstChild) {
    leaderboardDiv.removeChild(leaderboardDiv.firstChild);
  }
}

function addLeaderboardTitle(leaderboardDiv) {
  const title = document.createElement('h2');
  title.textContent = 'Highest Jumps';
  leaderboardDiv.appendChild(title);
}

function addLeaderboardEntries(leaderboardDiv, entries, currentClientId) {
  entries.forEach(entry => {
    const div = document.createElement('div');
    div.className = 'leaderboard-entry';
    if(entry.clientId === currentClientId) {
      div.className += ' current-player';
    }
    div.innerHTML = `
      <span>${entry.username}</span>
      <span>${Math.round(entry.maxHeight * 10) / 10}m (${Math.round(entry.maxAirTime * 10) / 10}s)</span>
    `;
    leaderboardDiv.appendChild(div);
  });
}

