 // Данные игроков 
 const players = ['Сеня', 'Саша', 'Леша', 'Дима', 'Джангар'];
        
 // Расписание матчей на 13 слотов (91 минута)
 let schedule = [
     // Раунд 1: каждый с каждым (слоты 1-5)
     { slot: 1, time: '0:00-0:07', court1: ['Сеня', 'Саша'], court2: ['Леша', 'Дима'], resting: ['Джангар'], round: 'Раунд 1' },
     { slot: 2, time: '0:07-0:14', court1: ['Сеня', 'Леша'], court2: ['Саша', 'Джангар'], resting: ['Дима'] },
     { slot: 3, time: '0:14-0:21', court1: ['Сеня', 'Дима'], court2: ['Леша', 'Джангар'], resting: ['Саша'] },
     { slot: 4, time: '0:21-0:28', court1: ['Сеня', 'Джангар'], court2: ['Саша', 'Дима'], resting: ['Леша'] },
     { slot: 5, time: '0:28-0:35', court1: ['Саша', 'Леша'], court2: ['Дима', 'Джангар'], resting: ['Сеня'] },
     
     // Раунд 2: повторные матчи (слоты 6-10)  
     { slot: 6, time: '0:35-0:42', court1: ['Сеня', 'Саша'], court2: ['Леша', 'Дима'], resting: ['Джангар'], round: 'Раунд 2' },
     { slot: 7, time: '0:42-0:49', court1: ['Сеня', 'Леша'], court2: ['Саша', 'Джангар'], resting: ['Дима'] },
     { slot: 8, time: '0:49-0:56', court1: ['Сеня', 'Дима'], court2: ['Леша', 'Джангар'], resting: ['Саша'] },
     { slot: 9, time: '0:56-1:03', court1: ['Сеня', 'Джангар'], court2: ['Саша', 'Дима'], resting: ['Леша'] },
     { slot: 10, time: '1:03-1:10', court1: ['Саша', 'Леша'], court2: ['Дима', 'Джангар'], resting: ['Сеня'] },
     
     // Раунд 3: дополнительные матчи (слоты 11-13)
     { slot: 11, time: '1:10-1:17', court1: ['Сеня', 'Саша'], court2: ['Леша', 'Дима'], resting: ['Джангар'], round: 'Раунд 3' },
     { slot: 12, time: '1:17-1:24', court1: ['Сеня', 'Леша'], court2: ['Саша', 'Джангар'], resting: ['Дима'] },
     { slot: 13, time: '1:24-1:31', court1: ['Сеня', 'Дима'], court2: ['Леша', 'Джангар'], resting: ['Саша'] }
 ];

 let randomMatches = []; // Массив для рандомных матчей

 let matchResults = {};

 // Инициализация
 document.addEventListener('DOMContentLoaded', function() {
     renderSchedule();
     updateAllTables();
 });

 // Переключение табов
 function switchTab(tabName) {
     document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
     document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
     
     event.target.classList.add('active');
     document.getElementById(tabName).classList.add('active');
 }

 // Генерация уникального ID для матча
 function getMatchId(court, slot) {
     return `${court}-${slot}`;
 }

 // Отрисовка расписания
 function renderSchedule() {
     const tbody = document.getElementById('schedule-body');
     tbody.innerHTML = '';

     const allMatches = [...schedule, ...randomMatches];

     allMatches.forEach(match => {
         const row = document.createElement('tr');
         
         // Отметка раунда или сбалансированного матча
         const roundClass = match.round ? 'round-marker' : (match.balanced ? 'random-match' : '');
         const roundText = match.round || (match.balanced ? 'Баланс' : '');
         
         row.innerHTML = `
             <td class="${roundClass}">${match.slot}${roundText ? `<br><small>${roundText}</small>` : ''}</td>
             <td class="time-display">${match.time}</td>
             <td class="court1">${match.court1[0]} vs ${match.court1[1]}</td>
             <td>
                 <div class="score-input-container">
                     <input type="text" 
                            class="score-input" 
                            id="score1-court1-${match.slot}" 
                            placeholder="0"
                            oninput="validateScore('court1', ${match.slot})">
                     <span>:</span>
                     <input type="text" 
                            class="score-input" 
                            id="score2-court1-${match.slot}" 
                            placeholder="0"
                            oninput="validateScore('court1', ${match.slot})">
                 </div>
                 <div class="match-status" id="status-court1-${match.slot}"></div>
             </td>
             <td class="court2">${match.court2[0]} vs ${match.court2[1]}</td>
             <td>
                 <div class="score-input-container">
                     <input type="text" 
                            class="score-input" 
                            id="score1-court2-${match.slot}" 
                            placeholder="0"
                            oninput="validateScore('court2', ${match.slot})">
                     <span>:</span>
                     <input type="text" 
                            class="score-input" 
                            id="score2-court2-${match.slot}" 
                            placeholder="0"
                            oninput="validateScore('court2', ${match.slot})">
                 </div>
                 <div class="match-status" id="status-court2-${match.slot}"></div>
             </td>
             <td class="resting">${match.resting.join(', ')}</td>
         `;
         
         tbody.appendChild(row);
     });
 }

 // Валидация счета по правилам сквоша
 function validateScore(court, slot) {
     const score1Input = document.getElementById(`score1-${court}-${slot}`);
     const score2Input = document.getElementById(`score2-${court}-${slot}`);
     const statusDiv = document.getElementById(`status-${court}-${slot}`);
     
     const score1 = parseInt(score1Input.value) || 0;
     const score2 = parseInt(score2Input.value) || 0;
     
     // Сброс классов
     score1Input.classList.remove('valid', 'invalid');
     score2Input.classList.remove('valid', 'invalid');
     
     if (score1 === 0 && score2 === 0) {
         statusDiv.textContent = '';
         statusDiv.className = 'match-status';
         delete matchResults[getMatchId(court, slot)];
         updateAllTables();
         return;
     }

     let isValid = false;
     let winner = null;
     let statusText = '';

     // Правила сквоша: до 11, но с преимуществом в 2 очка
     if (score1 >= 11 || score2 >= 11) {
         const diff = Math.abs(score1 - score2);
         const maxScore = Math.max(score1, score2);
         
         if (diff >= 2) {
             // Валидная победа
             isValid = true;
             const matchData = schedule[slot - 1];
             const players = court === 'court1' ? matchData.court1 : matchData.court2;
             winner = score1 > score2 ? players[0] : players[1];
             statusText = `Победа ${winner}`;
         } else if (maxScore >= 11) {
             // Игра должна продолжаться
             statusText = 'Нужен отрыв в 2 очка!';
         }
     } else {
         statusText = 'Игра до 11 очков';
     }

     if (isValid) {
         score1Input.classList.add('valid');
         score2Input.classList.add('valid');
         statusDiv.classList.add('valid');
         
         // Сохраняем результат
         const matchData = schedule[slot - 1];
         const players = court === 'court1' ? matchData.court1 : matchData.court2;
         matchResults[getMatchId(court, slot)] = {
             player1: players[0],
             player2: players[1],
             score1: score1,
             score2: score2,
             winner: winner,
             slot: slot,
             court: court
         };
     } else {
         if (score1 > 0 || score2 > 0) {
             score1Input.classList.add('invalid');
             score2Input.classList.add('invalid');
             statusDiv.classList.add('invalid');
         }
         delete matchResults[getMatchId(court, slot)];
     }

     statusDiv.textContent = statusText;
     updateAllTables();
 }

 // Обновление всех таблиц
 function updateAllTables() {
     updateStandings();
     updateMatrix();
     updateStats();
 }

 // Подсчет статистики игрока
 function getPlayerStats(player) {
     let wins = 0, losses = 0, ballsFor = 0, ballsAgainst = 0, matches = 0;
     
     Object.values(matchResults).forEach(result => {
         if (result.player1 === player) {
             matches++;
             ballsFor += result.score1;
             ballsAgainst += result.score2;
             if (result.winner === player) wins++;
             else losses++;
         } else if (result.player2 === player) {
             matches++;
             ballsFor += result.score2;
             ballsAgainst += result.score1;
             if (result.winner === player) wins++;
             else losses++;
         }
     });
     
     return {
         matches,
         wins,
         losses,
         ballsFor,
         ballsAgainst,
         difference: ballsFor - ballsAgainst,
         winRate: matches > 0 ? ((wins / matches) * 100).toFixed(1) : '0.0'
     };
 }

 // Обновление турнирной таблицы
 function updateStandings() {
     const tbody = document.getElementById('standings-body');
     tbody.innerHTML = '';

     const standings = players.map(player => ({
         player,
         ...getPlayerStats(player)
     }));

     // Сортировка: победы, разность мячей, личные встречи
     standings.sort((a, b) => {
         if (a.wins !== b.wins) return b.wins - a.wins;
         if (a.difference !== b.difference) return b.difference - a.difference;
         return a.player.localeCompare(b.player);
     });

     standings.forEach((player, index) => {
         const row = document.createElement('tr');
         const ranking = index + 1;
         
         row.innerHTML = `
             <td class="ranking">${ranking}</td>
             <td><strong>${player.player}</strong></td>
             <td>${player.matches}</td>
             <td>${player.wins}</td>
             <td>${player.losses}</td>
             <td>${player.ballsFor}</td>
             <td>${player.ballsAgainst}</td>
             <td>${player.difference >= 0 ? '+' : ''}${player.difference}</td>
             <td>${player.winRate}%</td>
         `;
         
         tbody.appendChild(row);
     });
 }

 // Обновление матрицы встреч
 function updateMatrix() {
     const table = document.getElementById('matrix-table');
     table.innerHTML = '';

     // Заголовок
     const headerRow = document.createElement('tr');
     headerRow.innerHTML = `<th></th>${players.map(p => `<th>${p}</th>`).join('')}`;
     table.appendChild(headerRow);

     // Строки матрицы
     players.forEach(player1 => {
         const row = document.createElement('tr');
         let cells = `<td><strong>${player1}</strong></td>`;
         
         players.forEach(player2 => {
             if (player1 === player2) {
                 cells += '<td class="matrix-cell">-</td>';
             } else {
                 const results = Object.values(matchResults).filter(r => 
                     (r.player1 === player1 && r.player2 === player2) ||
                     (r.player1 === player2 && r.player2 === player1)
                 );
                 
                 if (results.length === 0) {
                     cells += '<td class="matrix-cell">Не играли</td>';
                 } else {
                     const wins = results.filter(r => r.winner === player1).length;
                     const total = results.length;
                     const scores = results.map(r => {
                         if (r.player1 === player1) {
                             return `${r.score1}:${r.score2}`;
                         } else {
                             return `${r.score2}:${r.score1}`;
                         }
                     }).join(', ');
                     cells += `<td class="matrix-cell">${wins}/${total}<br><small>${scores}</small></td>`;
                 }
             }
         });
         
         row.innerHTML = cells;
         table.appendChild(row);
     });
 }

 // Подсчет количества матчей для игрока
 function getPlayerMatchCount(player) {
     const allMatches = [...schedule, ...randomMatches];
     return allMatches.filter(match => 
         match.court1.includes(player) || match.court2.includes(player)
     ).length;
 }

 // Генерация сбалансированного матча
 function addBalancedMatch() {
     const infoDiv = document.getElementById('balanced-match-info');
     
     // Подсчитываем количество матчей для каждого игрока
     const playerMatchCounts = players.map(player => ({
         player: player,
         count: getPlayerMatchCount(player)
     }));

     // Сортируем по количеству матчей (меньше всего сыгравшие первыми)
     playerMatchCounts.sort((a, b) => a.count - b.count);

     // Находим игроков с минимальным количеством матчей
     const minMatches = playerMatchCounts[0].count;
     const playersWithMinMatches = playerMatchCounts.filter(p => p.count === minMatches);
     const playersWithMinPlusOne = playerMatchCounts.filter(p => p.count === minMatches + 1);

     let selectedPlayers = [];

     // Логика выбора 4 игроков для матча
     if (playersWithMinMatches.length >= 4) {
         // Если есть 4+ игроков с минимальным количеством матчей, берем первых 4
         selectedPlayers = playersWithMinMatches.slice(0, 4).map(p => p.player);
     } else if (playersWithMinMatches.length === 3) {
         // 3 игрока с минимумом + 1 с минимум+1
         selectedPlayers = [
             ...playersWithMinMatches.map(p => p.player),
             playersWithMinPlusOne[0].player
         ];
     } else if (playersWithMinMatches.length === 2) {
         // 2 игрока с минимумом + 2 с минимум+1
         selectedPlayers = [
             ...playersWithMinMatches.map(p => p.player),
             ...playersWithMinPlusOne.slice(0, 2).map(p => p.player)
         ];
     } else {
         // 1 игрок с минимумом + 3 с минимум+1
         selectedPlayers = [
             playersWithMinMatches[0].player,
             ...playersWithMinPlusOne.slice(0, 3).map(p => p.player)
         ];
     }

     // Перемешиваем выбранных игроков для создания пар
     const shuffledSelected = [...selectedPlayers].sort(() => Math.random() - 0.5);
     const court1 = [shuffledSelected[0], shuffledSelected[1]];
     const court2 = [shuffledSelected[2], shuffledSelected[3]];
     
     // Остальной игрок отдыхает
     const restingPlayer = players.find(p => !selectedPlayers.includes(p));

     // Вычисляем время для нового слота
     const currentSlots = schedule.length + randomMatches.length;
     const newSlot = currentSlots + 1;
     const startMinutes = (newSlot - 1) * 7;
     const endMinutes = newSlot * 7;
     const startTime = `${Math.floor(startMinutes / 60)}:${(startMinutes % 60).toString().padStart(2, '0')}`;
     const endTime = `${Math.floor(endMinutes / 60)}:${(endMinutes % 60).toString().padStart(2, '0')}`;

     // Добавляем сбалансированный матч
     const balancedMatch = {
         slot: newSlot,
         time: `${startTime}-${endTime}`,
         court1: court1,
         court2: court2,
         resting: [restingPlayer],
         balanced: true
     };

     randomMatches.push(balancedMatch);
     
     // Обновляем отображение
     renderSchedule();
     updateAllTables();
     
     // Показываем информацию о балансировке
     const minCount = Math.min(...playerMatchCounts.map(p => p.count));
     const maxCount = Math.max(...playerMatchCounts.map(p => p.count));
     
     infoDiv.textContent = `✅ Добавлен матч в слот ${newSlot}. Разброс матчей: ${minCount}-${maxCount}`;
     infoDiv.style.color = '#4caf50';
     
     // Очищаем сообщение через 4 секунды
     setTimeout(() => {
         infoDiv.textContent = '';
     }, 4000);
 }

 // Обновление детальной статистики
 function updateStats() {
     const container = document.getElementById('stats-grid');
     container.innerHTML = '';

     // Подсчитываем статистику по количеству матчей
     const playerMatchCounts = players.map(player => ({
         player: player,
         count: getPlayerMatchCount(player)
     }));

     const minMatches = Math.min(...playerMatchCounts.map(p => p.count));
     const maxMatches = Math.max(...playerMatchCounts.map(p => p.count));
     const isBalanced = (maxMatches - minMatches) <= 1;

     players.forEach(player => {
         const stats = getPlayerStats(player);
         const totalScheduledMatches = getPlayerMatchCount(player);
         
         const card = document.createElement('div');
         card.className = 'player-card';
         
         const restTime = Math.max(0, 91 - (stats.matches * 7));
         const balancedMatches = randomMatches.filter(m => 
             (m.balanced && (m.court1.includes(player) || m.court2.includes(player)))
         ).length;
         
         card.innerHTML = `
             <div class="player-name">${player}</div>
             <div class="player-stats">
                 <div><strong>Запланировано матчей:</strong> ${totalScheduledMatches}</div>
                 <div><strong>Сыграно:</strong> ${stats.matches}/${totalScheduledMatches}</div>
                 <div><strong>Победы:</strong> ${stats.wins}</div>
                 <div><strong>Поражения:</strong> ${stats.losses}</div>
                 <div><strong>Процент побед:</strong> ${stats.winRate}%</div>
                 <div><strong>Мячи за:</strong> ${stats.ballsFor}</div>
                 <div><strong>Мячи против:</strong> ${stats.ballsAgainst}</div>
                 <div><strong>Разность:</strong> ${stats.difference >= 0 ? '+' : ''}${stats.difference}</div>
                 <div><strong>Время отдыха:</strong> ~${restTime} мин</div>
                 ${balancedMatches > 0 ? `<div style="color: #4caf50;"><strong>Доп. матчей:</strong> ${balancedMatches}</div>` : ''}
             </div>
         `;
         
         container.appendChild(card);
     });

     // Добавляем информацию о балансе
     const infoCard = document.createElement('div');
     infoCard.className = 'player-card';
     infoCard.style.gridColumn = '1 / -1';
     infoCard.style.background = isBalanced ? 
         'rgba(76, 175, 80, 0.2)' : 'rgba(255, 193, 7, 0.2)';
     
     infoCard.innerHTML = `
         <div class="player-name">⚖️ Баланс турнира</div>
         <div class="player-stats" style="text-align: center;">
             <div><strong>Разброс матчей:</strong> ${minMatches} - ${maxMatches}</div>
             <div><strong>Статус:</strong> ${isBalanced ? '✅ Сбалансирован' : '⚠️ Можно улучшить'}</div>
             <div><strong>Общее количество слотов:</strong> ${schedule.length + randomMatches.length}</div>
             ${!isBalanced ? '<div style="margin-top: 10px; font-style: italic;">Нажмите "Добавить сбалансированный матч" для выравнивания</div>' : ''}
         </div>
     `;
     
     container.appendChild(infoCard);
 }