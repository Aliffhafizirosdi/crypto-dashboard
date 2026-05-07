document.addEventListener('DOMContentLoaded', () => {
    const cardsContainer = document.getElementById('crypto-cards');
    const moversList = document.getElementById('movers-list');
    
    // Coins to track
    const coins = [
        { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', icon: 'fa-bitcoin', color: '#f7931a' },
        { id: 'ethereum', name: 'Ethereum', symbol: 'ETH', icon: 'fa-ethereum', color: '#627eea' },
        { id: 'solana', name: 'Solana', symbol: 'SOL', icon: 'fa-coins', color: '#14f195' },
        { id: 'cardano', name: 'Cardano', symbol: 'ADA', icon: 'fa-circle-nodes', color: '#0033ad' }
    ];

    async function fetchCryptoData() {
        try {
            const ids = coins.map(c => c.id).join(',');
            const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`);
            const data = await response.json();
            renderCards(data);
            renderMovers(data);
        } catch (error) {
            console.error("Error fetching data:", error);
            cardsContainer.innerHTML = `
                <div class="loading" style="color: var(--red)">
                    <i class="fas fa-exclamation-triangle" style="font-size: 30px;"></i>
                    <p>Failed to load API data. Please try again later.</p>
                </div>`;
        }
    }

    function renderCards(data) {
        cardsContainer.innerHTML = ''; 
        
        coins.forEach(coin => {
            const coinData = data[coin.id];
            if(!coinData) return;

            const price = coinData.usd;
            const change = coinData.usd_24h_change;
            const isPositive = change >= 0;
            const changeStr = Math.abs(change).toFixed(2);

            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="card-header">
                    <h3 style="color: ${coin.color}"><i class="fa-brands ${coin.icon}"></i> <span style="color: var(--text-primary)">${coin.name}</span></h3>
                    <span>${coin.symbol}</span>
                </div>
                <div class="price">$${price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 6})}</div>
                <div class="change ${isPositive ? 'positive' : 'negative'}">
                    <i class="fas fa-${isPositive ? 'arrow-trend-up' : 'arrow-trend-down'}"></i>
                    ${changeStr}%
                </div>
            `;
            cardsContainer.appendChild(card);
        });
    }

    function renderMovers(data) {
        moversList.innerHTML = '';
        
        // Sort coins by absolute change percentage
        const sortedCoins = [...coins].sort((a, b) => {
            const changeA = Math.abs(data[a.id]?.usd_24h_change || 0);
            const changeB = Math.abs(data[b.id]?.usd_24h_change || 0);
            return changeB - changeA;
        });

        // Take top 3
        sortedCoins.slice(0, 3).forEach(coin => {
            const coinData = data[coin.id];
            if(!coinData) return;
            
            const change = coinData.usd_24h_change;
            const isPositive = change >= 0;

            const li = document.createElement('li');
            li.className = 'mover-item';
            li.innerHTML = `
                <div class="mover-info">
                    <i class="fa-brands ${coin.icon}" style="color: ${coin.color}; font-size: 24px;"></i>
                    <div>
                        <div style="font-weight: 600">${coin.name}</div>
                        <div style="font-size: 12px; color: var(--text-secondary)">${coin.symbol}</div>
                    </div>
                </div>
                <div class="change ${isPositive ? 'positive' : 'negative'}" style="padding: 4px 8px; font-size: 12px;">
                    ${isPositive ? '+' : ''}${change.toFixed(2)}%
                </div>
            `;
            moversList.appendChild(li);
        });
    }

    fetchCryptoData();
    setInterval(fetchCryptoData, 60000); // refresh every minute
});
