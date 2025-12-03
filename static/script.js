// 全局变量
let currentStocks = [];
let currentPortfolio = null;
let selectedStock = null;
let tradeAction = 'buy';
let autoRefreshInterval = null;

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // 加载数据
    loadStocks();
    loadPortfolio();

    // 设置自动刷新
    const autoRefreshCheckbox = document.getElementById('auto-refresh');
    if (autoRefreshCheckbox.checked) {
        startAutoRefresh();
    }

    // 事件监听器
    document.getElementById('refresh-btn').addEventListener('click', () => {
        loadStocks();
        loadPortfolio();
    });

    document.getElementById('auto-refresh').addEventListener('change', function(e) {
        if (e.target.checked) {
            startAutoRefresh();
        } else {
            stopAutoRefresh();
        }
    });

    document.getElementById('reset-btn').addEventListener('click', resetPortfolio);

    // 模态框控制
    const modal = document.getElementById('trade-modal');
    const closeBtn = document.querySelector('.close');

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    // 交易按钮
    document.querySelectorAll('.btn-buy, .btn-sell').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.btn-buy, .btn-sell').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            tradeAction = this.dataset.action;
            updateTradeAmount();
        });
    });

    document.getElementById('shares-input').addEventListener('input', updateTradeAmount);
    document.getElementById('execute-trade-btn').addEventListener('click', executeTrade);
}

// 自动刷新
function startAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
    }
    autoRefreshInterval = setInterval(() => {
        loadStocks();
        loadPortfolio();
    }, 10000); // 每10秒刷新
}

function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
    }
}

// 加载股票数据
async function loadStocks() {
    try {
        const response = await fetch('/api/stocks');
        currentStocks = await response.json();
        renderStocks(currentStocks);
        updateLastUpdateTime();
    } catch (error) {
        console.error('Error loading stocks:', error);
    }
}

// 渲染股票列表
function renderStocks(stocks) {
    const grid = document.getElementById('stocks-grid');
    grid.innerHTML = stocks.map(stock => {
        const changeClass = parseFloat(stock.change) >= 0 ? 'change-positive' : 'change-negative';
        const changeSymbol = parseFloat(stock.change) >= 0 ? '▲' : '▼';
        const demoTag = stock.demo_data ? '<span class="demo-badge">DEMO</span>' : '';

        return `
            <div class="stock-card" onclick="openTradeModal('${stock.symbol}')">
                <div class="stock-header">
                    <div class="stock-symbol">${stock.symbol}</div>
                    <div class="stock-name">${stock.name}</div>
                    ${demoTag}
                </div>
                <div class="stock-price">£${stock.price.toFixed(2)}</div>
                <div class="stock-change ${changeClass}">
                    ${changeSymbol} £${Math.abs(stock.change).toFixed(2)} (${stock.change_percent})
                </div>
                <div class="stock-volume">成交量: ${formatNumber(stock.volume)}</div>
            </div>
        `;
    }).join('');
}

// 加载投资组合
async function loadPortfolio() {
    try {
        const response = await fetch('/api/portfolio');
        currentPortfolio = await response.json();
        renderPortfolio(currentPortfolio);
    } catch (error) {
        console.error('Error loading portfolio:', error);
    }
}

// 渲染投资组合
function renderPortfolio(portfolio) {
    // 更新统计卡片
    document.getElementById('total-value').textContent = `£${formatNumber(portfolio.total_value)}`;
    document.getElementById('cash-balance').textContent = `£${formatNumber(portfolio.cash)}`;
    document.getElementById('holdings-value').textContent = `£${formatNumber(portfolio.holdings_value)}`;

    // 计算总盈亏
    const totalPL = portfolio.holdings.reduce((sum, h) => sum + h.profit_loss, 0);
    const plElement = document.getElementById('profit-loss');
    plElement.textContent = `£${formatNumber(totalPL)}`;
    plElement.style.color = totalPL >= 0 ? '#27ae60' : '#e74c3c';

    // 渲染持仓
    renderHoldings(portfolio.holdings);

    // 渲染交易历史
    renderTransactions(portfolio.transactions);
}

// 渲染持仓列表
function renderHoldings(holdings) {
    const container = document.getElementById('holdings-list');

    if (holdings.length === 0) {
        container.innerHTML = '<p class="empty-message">暂无持仓</p>';
        return;
    }

    const table = `
        <div class="holdings-table">
            <table>
                <thead>
                    <tr>
                        <th>股票代码</th>
                        <th>名称</th>
                        <th>股数</th>
                        <th>平均成本</th>
                        <th>当前价格</th>
                        <th>市值</th>
                        <th>盈亏</th>
                        <th>盈亏%</th>
                    </tr>
                </thead>
                <tbody>
                    ${holdings.map(h => {
                        const plClass = h.profit_loss >= 0 ? 'change-positive' : 'change-negative';
                        return `
                            <tr>
                                <td><strong>${h.symbol}</strong></td>
                                <td>${h.name}</td>
                                <td>${h.shares}</td>
                                <td>£${h.avg_price.toFixed(2)}</td>
                                <td>£${h.current_price.toFixed(2)}</td>
                                <td>£${formatNumber(h.value)}</td>
                                <td class="${plClass}">£${h.profit_loss.toFixed(2)}</td>
                                <td class="${plClass}">${h.profit_loss_pct.toFixed(2)}%</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = table;
}

// 渲染交易历史
function renderTransactions(transactions) {
    const container = document.getElementById('transactions-list');

    if (transactions.length === 0) {
        container.innerHTML = '<p class="empty-message">暂无交易记录</p>';
        return;
    }

    const table = `
        <div class="transactions-table">
            <table>
                <thead>
                    <tr>
                        <th>时间</th>
                        <th>股票代码</th>
                        <th>操作</th>
                        <th>股数</th>
                        <th>价格</th>
                        <th>金额</th>
                    </tr>
                </thead>
                <tbody>
                    ${transactions.reverse().map(t => {
                        const date = new Date(t.timestamp);
                        const actionClass = t.action === 'buy' ? 'transaction-buy' : 'transaction-sell';
                        const actionText = t.action === 'buy' ? '买入' : '卖出';
                        return `
                            <tr>
                                <td>${date.toLocaleString('zh-CN')}</td>
                                <td><strong>${t.symbol}</strong></td>
                                <td class="${actionClass}">${actionText}</td>
                                <td>${t.shares}</td>
                                <td>£${t.price.toFixed(2)}</td>
                                <td>£${formatNumber(t.total)}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = table;
}

// 打开交易模态框
function openTradeModal(symbol) {
    const stock = currentStocks.find(s => s.symbol === symbol);
    if (!stock) return;

    selectedStock = stock;

    document.getElementById('modal-stock-name').textContent = stock.name;
    document.getElementById('modal-stock-symbol').textContent = stock.symbol;
    document.getElementById('modal-stock-price').textContent = `£${stock.price.toFixed(2)}`;
    document.getElementById('available-cash').textContent = `£${formatNumber(currentPortfolio.cash)}`;

    // 重置表单
    document.getElementById('shares-input').value = '100';
    document.querySelectorAll('.btn-buy, .btn-sell').forEach(b => b.classList.remove('active'));
    document.querySelector('.btn-buy').classList.add('active');
    tradeAction = 'buy';

    updateTradeAmount();

    // 清除之前的消息
    const messageDiv = document.getElementById('trade-message');
    messageDiv.style.display = 'none';
    messageDiv.className = 'trade-message';

    document.getElementById('trade-modal').style.display = 'block';
}

// 更新交易金额
function updateTradeAmount() {
    if (!selectedStock) return;

    const shares = parseInt(document.getElementById('shares-input').value) || 0;
    const amount = selectedStock.price * shares;

    document.getElementById('trade-amount').textContent = `£${formatNumber(amount)}`;
}

// 执行交易
async function executeTrade() {
    const shares = parseInt(document.getElementById('shares-input').value);

    if (!shares || shares <= 0) {
        showTradeMessage('请输入有效的股数', 'error');
        return;
    }

    const tradeData = {
        symbol: selectedStock.symbol,
        action: tradeAction,
        shares: shares
    };

    try {
        const response = await fetch('/api/trade', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(tradeData)
        });

        const result = await response.json();

        if (response.ok) {
            const actionText = tradeAction === 'buy' ? '买入' : '卖出';
            showTradeMessage(`成功${actionText} ${shares} 股 ${selectedStock.symbol}`, 'success');

            // 刷新数据
            await loadPortfolio();

            // 3秒后关闭模态框
            setTimeout(() => {
                document.getElementById('trade-modal').style.display = 'none';
            }, 2000);
        } else {
            showTradeMessage(result.error || '交易失败', 'error');
        }
    } catch (error) {
        console.error('Trade error:', error);
        showTradeMessage('交易失败，请重试', 'error');
    }
}

// 显示交易消息
function showTradeMessage(message, type) {
    const messageDiv = document.getElementById('trade-message');
    messageDiv.textContent = message;
    messageDiv.className = `trade-message ${type}`;
    messageDiv.style.display = 'block';
}

// 重置投资组合
async function resetPortfolio() {
    if (!confirm('确定要重置投资组合吗？所有持仓和交易记录将被清除，账户将重置为£100,000。')) {
        return;
    }

    try {
        const response = await fetch('/api/reset', {
            method: 'POST'
        });

        if (response.ok) {
            alert('投资组合已重置！');
            await loadPortfolio();
        }
    } catch (error) {
        console.error('Reset error:', error);
        alert('重置失败，请重试');
    }
}

// 更新最后更新时间
function updateLastUpdateTime() {
    const now = new Date();
    document.getElementById('update-time').textContent = now.toLocaleString('zh-CN');
}

// 格式化数字
function formatNumber(num) {
    return num.toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}
