// Stardew Valley Helper - Main Application

// Season order and configuration
const SEASONS = ['spring', 'summer', 'fall', 'winter'];
const DAYS_PER_SEASON = 28;
const DAYS_PER_YEAR = DAYS_PER_SEASON * 4;

// App state
let appState = {
    currentSeason: 'spring',
    currentDay: 1,
    currentYear: 1,
    characters: null,
    events: null,
    crops: null,
    mining: null,
    activeTab: 'birthdays',
    cropFilter: 'all'
};

// DOM Elements
const elements = {
    seasonSelect: document.getElementById('season'),
    daySelect: document.getElementById('day'),
    yearSelect: document.getElementById('year'),
    dateDisplay: document.getElementById('current-date-display'),
    birthdayList: document.getElementById('birthday-list'),
    eventList: document.getElementById('event-list'),
    cropList: document.getElementById('crop-list'),
    oreList: document.getElementById('ore-list'),
    gemList: document.getElementById('gem-list'),
    monsterList: document.getElementById('monster-list'),
    locationList: document.getElementById('location-list'),
    xpStrategies: document.getElementById('xp-strategies')
};

// Initialize the application
async function init() {
    populateDaySelect();
    await loadAllData();
    setupEventListeners();
    updateDisplay();
}

// Populate day dropdown (1-28)
function populateDaySelect() {
    for (let i = 1; i <= DAYS_PER_SEASON; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = i;
        elements.daySelect.appendChild(option);
    }
}

// Load all JSON data files
async function loadAllData() {
    try {
        const [charactersRes, eventsRes, cropsRes, miningRes] = await Promise.all([
            fetch('data/characters.json'),
            fetch('data/events.json'),
            fetch('data/crops.json'),
            fetch('data/mining.json')
        ]);

        appState.characters = await charactersRes.json();
        appState.events = await eventsRes.json();
        appState.crops = await cropsRes.json();
        appState.mining = await miningRes.json();

        console.log('Data loaded successfully');
    } catch (error) {
        console.error('Error loading data:', error);
        showError('Failed to load game data. Please refresh the page.');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Date controls
    elements.seasonSelect.addEventListener('change', (e) => {
        appState.currentSeason = e.target.value;
        updateDisplay();
    });

    elements.daySelect.addEventListener('change', (e) => {
        appState.currentDay = parseInt(e.target.value);
        updateDisplay();
    });

    elements.yearSelect.addEventListener('change', (e) => {
        appState.currentYear = parseInt(e.target.value);
        updateDisplay();
    });

    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.dataset.tab);
        });
    });

    // Crop filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            appState.cropFilter = btn.dataset.filter;
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderCrops();
        });
    });
}

// Switch active tab
function switchTab(tabName) {
    appState.activeTab = tabName;

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === tabName);
    });
}

// Update all displays
function updateDisplay() {
    updateDateDisplay();
    renderBirthdays();
    renderEvents();
    renderCrops();
    renderMining();
}

// Update the current date display
function updateDateDisplay() {
    const seasonCapitalized = appState.currentSeason.charAt(0).toUpperCase() + appState.currentSeason.slice(1);
    elements.dateDisplay.textContent = `${seasonCapitalized} ${appState.currentDay}, Year ${appState.currentYear}`;
}

// Calculate days until a target date (within same year cycle for simplicity)
function daysUntil(targetSeason, targetDay) {
    const currentSeasonIndex = SEASONS.indexOf(appState.currentSeason);
    const targetSeasonIndex = SEASONS.indexOf(targetSeason);

    let currentAbsoluteDay = (currentSeasonIndex * DAYS_PER_SEASON) + appState.currentDay;
    let targetAbsoluteDay = (targetSeasonIndex * DAYS_PER_SEASON) + targetDay;

    // If target is before current, it's next year
    if (targetAbsoluteDay < currentAbsoluteDay) {
        targetAbsoluteDay += DAYS_PER_YEAR;
    }

    return targetAbsoluteDay - currentAbsoluteDay;
}

// Render birthdays
function renderBirthdays() {
    if (!appState.characters) {
        elements.birthdayList.innerHTML = '<div class="loading">Loading birthdays...</div>';
        return;
    }

    const villagers = appState.characters.villagers;

    // Calculate days until each birthday and sort
    const upcoming = villagers
        .filter(v => {
            // Filter out Kent in Year 1
            if (v.availableYear && appState.currentYear < v.availableYear) {
                return false;
            }
            return true;
        })
        .map(v => ({
            ...v,
            daysUntil: daysUntil(v.birthday.season, v.birthday.day)
        }))
        .filter(v => v.daysUntil <= 28) // Show next 28 days
        .sort((a, b) => a.daysUntil - b.daysUntil);

    if (upcoming.length === 0) {
        elements.birthdayList.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">🎂</div>
                <div class="no-results-text">No birthdays in the next 28 days</div>
            </div>
        `;
        return;
    }

    elements.birthdayList.innerHTML = upcoming.map(v => {
        const seasonCapitalized = v.birthday.season.charAt(0).toUpperCase() + v.birthday.season.slice(1);
        const isToday = v.daysUntil === 0;
        const isSoon = v.daysUntil <= 7;

        // Get top loved gifts (limit to 3)
        const topGifts = v.lovedGifts.slice(0, 3);

        return `
            <div class="birthday-card ${isToday ? 'today' : ''}">
                <img src="images/characters/${v.id}.png" alt="${v.name}" class="character-portrait"
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22><rect fill=%22%23e8d4a8%22 width=%2264%22 height=%2264%22/><text x=%2232%22 y=%2240%22 text-anchor=%22middle%22 font-size=%2224%22>👤</text></svg>'">
                <div class="birthday-info">
                    <div class="character-name">${v.name}</div>
                    <div class="birthday-date">${seasonCapitalized} ${v.birthday.day}</div>
                    <span class="days-until ${isToday ? 'today' : isSoon ? 'soon' : 'later'}">
                        ${isToday ? "🎉 TODAY!" : v.daysUntil === 1 ? "Tomorrow" : `In ${v.daysUntil} days`}
                    </span>
                    <div class="loved-gifts">
                        <div class="loved-gifts-label">Loved gifts:</div>
                        <div class="gift-list">
                            ${topGifts.map(g => `
                                <span class="gift-item">
                                    <img src="images/items/${g.name.toLowerCase().replace(/[' ]/g, '_').replace(/_+/g, '_')}.png"
                                         alt="${g.name}" class="gift-icon"
                                         onerror="this.style.display='none'">
                                    ${g.name}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Render events
function renderEvents() {
    if (!appState.events) {
        elements.eventList.innerHTML = '<div class="loading">Loading events...</div>';
        return;
    }

    const festivals = appState.events.festivals;

    // Calculate days until each event
    const upcoming = festivals
        .map(e => {
            const day = e.day || e.startDay;
            return {
                ...e,
                displayDay: day,
                daysUntil: daysUntil(e.season, day)
            };
        })
        .filter(e => e.daysUntil <= 35) // Show next ~5 weeks
        .sort((a, b) => a.daysUntil - b.daysUntil);

    if (upcoming.length === 0) {
        elements.eventList.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">🎪</div>
                <div class="no-results-text">No events in the next 35 days</div>
            </div>
        `;
        return;
    }

    elements.eventList.innerHTML = upcoming.map(e => {
        const seasonCapitalized = e.season.charAt(0).toUpperCase() + e.season.slice(1);
        const isToday = e.daysUntil === 0;
        const dateStr = e.multiDay
            ? `${seasonCapitalized} ${e.startDay}-${e.endDay}`
            : `${seasonCapitalized} ${e.day}`;

        const tips = e.tips || [];

        return `
            <div class="event-card ${e.season} ${isToday ? 'today' : ''}">
                <div class="event-header">
                    <div>
                        <div class="event-name">${e.name}</div>
                        <div class="event-location">📍 ${e.location}</div>
                    </div>
                    <span class="event-date ${e.season}">
                        ${dateStr}${e.time ? ` • ${e.time.start} - ${e.time.end}` : ''}
                    </span>
                </div>
                <div class="event-description">${e.description}</div>
                ${isToday ? '<div style="color: var(--color-accent); font-weight: bold; margin-bottom: 10px;">🎉 HAPPENING TODAY!</div>' :
                  e.daysUntil === 1 ? '<div style="color: var(--color-success); font-weight: bold; margin-bottom: 10px;">📅 Tomorrow!</div>' :
                  `<div style="color: var(--color-text-light); margin-bottom: 10px;">In ${e.daysUntil} days</div>`}
                ${tips.length > 0 ? `
                    <div class="event-tips">
                        <div class="event-tips-label">Tips:</div>
                        <ul>
                            ${tips.map(tip => `<li>${tip}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// Render crops
function renderCrops() {
    if (!appState.crops) {
        elements.cropList.innerHTML = '<div class="loading">Loading crops...</div>';
        return;
    }

    const currentSeasonCrops = appState.crops.crops[appState.currentSeason] || [];

    // Calculate days remaining for each crop
    let cropsWithDeadlines = currentSeasonCrops.map(c => {
        const daysRemaining = c.lastDayToPlant - appState.currentDay;
        return {
            ...c,
            daysRemaining,
            canPlant: daysRemaining >= 0
        };
    });

    // Apply filters
    if (appState.cropFilter === 'regrows') {
        cropsWithDeadlines = cropsWithDeadlines.filter(c => c.regrows);
    } else if (appState.cropFilter === 'urgent') {
        cropsWithDeadlines = cropsWithDeadlines.filter(c => c.daysRemaining >= 0 && c.daysRemaining < 5);
    }

    // Sort by deadline (most urgent first), expired at the end
    cropsWithDeadlines.sort((a, b) => {
        if (a.canPlant && !b.canPlant) return -1;
        if (!a.canPlant && b.canPlant) return 1;
        return a.daysRemaining - b.daysRemaining;
    });

    if (cropsWithDeadlines.length === 0) {
        const seasonCapitalized = appState.currentSeason.charAt(0).toUpperCase() + appState.currentSeason.slice(1);
        elements.cropList.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">🌱</div>
                <div class="no-results-text">No ${appState.cropFilter === 'all' ? '' : appState.cropFilter + ' '}crops available for ${seasonCapitalized}</div>
            </div>
        `;
        return;
    }

    elements.cropList.innerHTML = cropsWithDeadlines.map(c => {
        const isUrgent = c.canPlant && c.daysRemaining < 5;
        const isExpired = !c.canPlant;
        const cropId = c.id || c.name.toLowerCase().replace(/[' ]/g, '_');

        let deadlineText;
        if (isExpired) {
            deadlineText = 'Too late to plant';
        } else if (c.daysRemaining === 0) {
            deadlineText = 'LAST DAY!';
        } else if (c.daysRemaining === 1) {
            deadlineText = '1 day left';
        } else {
            deadlineText = `${c.daysRemaining} days left`;
        }

        return `
            <div class="crop-card ${isUrgent ? 'urgent' : ''} ${isExpired ? 'expired' : ''}">
                <img src="images/crops/${cropId}.png" alt="${c.name}" class="crop-icon"
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 48 48%22><rect fill=%22%23e8d4a8%22 width=%2248%22 height=%2248%22/><text x=%2224%22 y=%2232%22 text-anchor=%22middle%22 font-size=%2220%22>🌱</text></svg>'">
                <div class="crop-info">
                    <div class="crop-name">
                        ${c.name}
                        ${c.regrows ? '<span class="crop-badge">Regrows</span>' : ''}
                    </div>
                    <div class="crop-details">
                        ${c.growthDays} days to grow • Plant by Day ${c.lastDayToPlant}
                    </div>
                    <div class="crop-deadline ${isUrgent ? 'urgent' : 'ok'}">
                        ${isExpired ? '❌' : isUrgent ? '⚠️' : '✓'} ${deadlineText}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Show error message
function showError(message) {
    document.querySelector('.content').innerHTML = `
        <div class="no-results">
            <div class="no-results-icon">⚠️</div>
            <div class="no-results-text">${message}</div>
        </div>
    `;
}

// Render Mining Tab
function renderMining() {
    if (!appState.mining) {
        return;
    }

    renderOres();
    renderGems();
    renderMonsters();
    renderLocations();
    renderXPStrategies();
}

// Render Ores
function renderOres() {
    if (!appState.mining || !elements.oreList) {
        return;
    }

    const ores = appState.mining.ores;

    elements.oreList.innerHTML = ores.map(ore => {
        const locationsHTML = ore.locations.map(loc => `
            <div class="ore-location-item">
                <span class="ore-location-area">${loc.area}</span>
                <span class="ore-location-floors"> - ${loc.floors}</span>
                ${loc.note ? `<span class="ore-location-note">${loc.note}</span>` : ''}
            </div>
        `).join('');

        return `
            <div class="ore-card">
                <div class="ore-header">
                    <div class="ore-icons">
                        <img src="${ore.image}" alt="${ore.name}" class="ore-icon"
                             onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 48 48%22><rect fill=%22%23e8d4a8%22 width=%2248%22 height=%2248%22/><text x=%2224%22 y=%2232%22 text-anchor=%22middle%22 font-size=%2220%22>⛏️</text></svg>'">
                        <img src="${ore.barImage}" alt="${ore.name} Bar" class="ore-icon"
                             onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 48 48%22><rect fill=%22%23e8d4a8%22 width=%2248%22 height=%2248%22/><text x=%2224%22 y=%2232%22 text-anchor=%22middle%22 font-size=%2220%22>📊</text></svg>'">
                    </div>
                    <div class="ore-title">
                        <div class="ore-name">${ore.name}</div>
                        <div class="ore-xp">+${ore.xpPerNode} XP per node</div>
                    </div>
                </div>
                <div class="ore-stats">
                    <div class="ore-stat">
                        <div class="ore-stat-label">Ore Price</div>
                        <div class="ore-stat-value">${ore.sellPrice}g</div>
                    </div>
                    <div class="ore-stat">
                        <div class="ore-stat-label">Bar Price</div>
                        <div class="ore-stat-value">${ore.barSellPrice}g</div>
                    </div>
                    <div class="ore-stat">
                        <div class="ore-stat-label">Bar (Blacksmith)</div>
                        <div class="ore-stat-value">${ore.barSellPriceBlacksmith}g</div>
                    </div>
                    <div class="ore-stat">
                        <div class="ore-stat-label">Smelt Time</div>
                        <div class="ore-stat-value">${ore.smeltTime}</div>
                    </div>
                </div>
                <div class="ore-locations">
                    <div class="ore-locations-label">Best Locations:</div>
                    ${locationsHTML}
                </div>
            </div>
        `;
    }).join('');
}

// Render Gems
function renderGems() {
    if (!appState.mining || !elements.gemList) {
        return;
    }

    const gems = appState.mining.gems;

    elements.gemList.innerHTML = gems.map(gem => {
        const isPrismatic = gem.id === 'prismatic_shard';

        return `
            <div class="gem-card ${isPrismatic ? 'prismatic' : ''}">
                <img src="${gem.image}" alt="${gem.name}" class="gem-icon"
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 48 48%22><rect fill=%22%23e8d4a8%22 width=%2248%22 height=%2248%22/><text x=%2224%22 y=%2232%22 text-anchor=%22middle%22 font-size=%2220%22>💎</text></svg>'">
                <div class="gem-info">
                    <div class="gem-name">${gem.name}</div>
                    <div class="gem-price">${gem.sellPrice}g (${gem.sellPriceGemologist}g w/ Gemologist)</div>
                    <div class="gem-xp">+${gem.xpPerNode} XP per node</div>
                    ${gem.tip ? `<div class="gem-tip">${gem.tip}</div>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Render Monsters
function renderMonsters() {
    if (!appState.mining || !elements.monsterList) {
        return;
    }

    const monsters = appState.mining.monsters;

    elements.monsterList.innerHTML = monsters.map(monster => {
        const dropsHTML = monster.drops.map(drop => {
            const dropText = `${drop.item} (${drop.chance}${drop.quantity ? `, ${drop.quantity}` : ''})`;
            return `<div class="monster-drop-item">${dropText}</div>`;
        }).join('');

        return `
            <div class="monster-card">
                <div class="monster-header">
                    <img src="${monster.image}" alt="${monster.name}" class="monster-sprite"
                         onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22><rect fill=%22%23e8d4a8%22 width=%2264%22 height=%2264%22/><text x=%2232%22 y=%2240%22 text-anchor=%22middle%22 font-size=%2224%22>👾</text></svg>'">
                    <div class="monster-title">
                        <div class="monster-name">${monster.name}</div>
                        <div class="monster-location">${monster.location}</div>
                    </div>
                </div>
                <div class="monster-stats">
                    <span class="monster-stat">HP: ${monster.hp}</span>
                    <span class="monster-stat">XP: ${monster.combatXp}</span>
                </div>
                <div class="monster-drops">
                    <div class="monster-drops-label">Notable Drops:</div>
                    ${dropsHTML}
                </div>
                ${monster.tip ? `<div class="monster-tip">${monster.tip}</div>` : ''}
            </div>
        `;
    }).join('');
}

// Render Locations
function renderLocations() {
    if (!appState.mining || !elements.locationList) {
        return;
    }

    const locations = appState.mining.mineLocations;

    elements.locationList.innerHTML = locations.map(location => {
        let contentHTML = '';

        // The Mines has sections
        if (location.sections) {
            const sectionsHTML = location.sections.map(section => `
                <div class="location-section">
                    <div class="location-section-floors">Floors ${section.floors} - ${section.theme}</div>
                    <div class="location-section-details">
                        Ore: ${section.primaryOre} | Gems: ${section.gems.join(', ')} | Geode: ${section.geodes}
                    </div>
                </div>
            `).join('');

            contentHTML = `
                <div class="location-sections">
                    ${sectionsHTML}
                </div>
            `;
        }

        // Skull Cavern and Volcano have features
        if (location.features) {
            const featuresHTML = location.features.map(feature =>
                `<li>${feature}</li>`
            ).join('');

            contentHTML = `
                <div class="location-tips">
                    <div class="location-tips-label">Features:</div>
                    <ul>${featuresHTML}</ul>
                </div>
            `;
        }

        // Tips section
        let tipsHTML = '';
        if (location.tips) {
            const tipsListHTML = location.tips.map(tip => `<li>${tip}</li>`).join('');
            tipsHTML = `
                <div class="location-tips">
                    <div class="location-tips-label">Tips:</div>
                    <ul>${tipsListHTML}</ul>
                </div>
            `;
        }

        return `
            <div class="location-card">
                <div class="location-header">
                    <div class="location-name">${location.name}</div>
                    <span class="location-badge">${location.totalFloors} ${location.totalFloors === 'Infinite' ? '' : location.totalFloors === 1 ? 'Floor' : 'Floors'}</span>
                </div>
                ${contentHTML}
                ${tipsHTML}
            </div>
        `;
    }).join('');
}

// Render XP Strategies
function renderXPStrategies() {
    if (!appState.mining || !elements.xpStrategies) {
        return;
    }

    const strategies = appState.mining.xpStrategies;

    elements.xpStrategies.innerHTML = strategies.map(strategy => {
        const xpClass = strategy.xpPotential.toLowerCase().replace(/\s/g, '-');

        return `
            <div class="xp-strategy-card">
                <div class="xp-strategy-header">
                    <div class="xp-strategy-title">${strategy.title}</div>
                    <span class="xp-badge ${xpClass}">${strategy.xpPotential}</span>
                </div>
                <div class="xp-strategy-description">${strategy.description}</div>
                <span class="xp-difficulty">Difficulty: ${strategy.difficulty}</span>
            </div>
        `;
    }).join('');
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
