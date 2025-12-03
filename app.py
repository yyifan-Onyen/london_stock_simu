from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
import requests
from datetime import datetime
import json
import os
import yfinance as yf

app = Flask(__name__)
CORS(app)

# 虚拟账户数据存储
portfolio = {
    'cash': 100000.0,  # 初始资金 £100,000
    'holdings': {},     # {symbol: {'shares': int, 'avg_price': float}}
    'transactions': []  # 交易历史
}

# 伦敦股市热门股票列表
# 格式: 'Display Symbol': ('Yahoo Symbol', 'Company Name')
LSE_STOCKS = {
    'HSBA.LON': ('HSBA.L', 'HSBC Holdings'),
    'BP.LON': ('BP.L', 'BP'),
    'SHEL.LON': ('SHEL.L', 'Shell'),
    'AZN.LON': ('AZN.L', 'AstraZeneca'),
    'ULVR.LON': ('ULVR.L', 'Unilever'),
    'DGE.LON': ('DGE.L', 'Diageo'),
    'GSK.LON': ('GSK.L', 'GlaxoSmithKline'),
    'RIO.LON': ('RIO.L', 'Rio Tinto'),
    'VOD.LON': ('VOD.L', 'Vodafone'),
    'LLOY.LON': ('LLOY.L', 'Lloyds Banking Group')
}

def get_stock_price(symbol):
    """获取股票实时价格 - 使用 Yahoo Finance"""
    try:
        # 获取Yahoo Finance股票代码
        if symbol in LSE_STOCKS:
            yahoo_symbol, _ = LSE_STOCKS[symbol]
        else:
            yahoo_symbol = symbol.replace('.LON', '.L')

        # 使用 yfinance 获取股票数据
        stock = yf.Ticker(yahoo_symbol)
        info = stock.info
        hist = stock.history(period='2d')

        if hist.empty or len(hist) == 0:
            raise ValueError(f"No data available for {yahoo_symbol}")

        # 获取最新价格
        current_price = hist['Close'].iloc[-1]

        # 计算涨跌
        if len(hist) >= 2:
            prev_close = hist['Close'].iloc[-2]
            change = current_price - prev_close
            change_percent = (change / prev_close * 100) if prev_close > 0 else 0
        else:
            change = 0
            change_percent = 0

        # 获取成交量
        volume = int(hist['Volume'].iloc[-1]) if 'Volume' in hist.columns else 0

        return {
            'symbol': symbol,
            'price': round(float(current_price), 2),
            'change': round(float(change), 2),
            'change_percent': f'{change_percent:.2f}%',
            'volume': volume,
            'timestamp': datetime.now().isoformat(),
            'source': 'Yahoo Finance'
        }

    except Exception as e:
        print(f"Yahoo Finance error for {symbol}: {e}")

        # 如果失败，返回模拟数据
        import random
        base_prices = {
            'HSBA.LON': 6.50,
            'BP.LON': 5.20,
            'SHEL.LON': 25.50,
            'AZN.LON': 110.50,
            'ULVR.LON': 42.50,
            'DGE.LON': 35.80,
            'GSK.LON': 15.50,
            'RIO.LON': 52.00,
            'VOD.LON': 0.75,
            'LLOY.LON': 0.52
        }

        base_price = base_prices.get(symbol, 10.0)
        change_pct = random.uniform(-3, 3)
        price = base_price * (1 + change_pct/100)

        return {
            'symbol': symbol,
            'price': round(price, 2),
            'change': round(price - base_price, 2),
            'change_percent': f'{change_pct:.2f}%',
            'volume': random.randint(1000000, 50000000),
            'timestamp': datetime.now().isoformat(),
            'demo_data': True
        }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/stocks')
def get_stocks():
    """获取股票列表和价格"""
    stocks = []
    for symbol, (yahoo_symbol, name) in LSE_STOCKS.items():
        price_data = get_stock_price(symbol)
        price_data['name'] = name
        stocks.append(price_data)
    return jsonify(stocks)

@app.route('/api/stock/<symbol>')
def get_stock(symbol):
    """获取单个股票详情"""
    price_data = get_stock_price(symbol)
    if symbol in LSE_STOCKS:
        _, name = LSE_STOCKS[symbol]
        price_data['name'] = name
    return jsonify(price_data)

@app.route('/api/portfolio')
def get_portfolio():
    """获取投资组合"""
    # 计算持仓市值
    holdings_value = 0
    holdings_detail = []

    for symbol, holding in portfolio['holdings'].items():
        current_price_data = get_stock_price(symbol)
        current_price = current_price_data['price']
        shares = holding['shares']
        value = current_price * shares
        holdings_value += value

        profit_loss = (current_price - holding['avg_price']) * shares
        profit_loss_pct = ((current_price - holding['avg_price']) / holding['avg_price'] * 100) if holding['avg_price'] > 0 else 0

        holdings_detail.append({
            'symbol': symbol,
            'name': LSE_STOCKS.get(symbol, symbol),
            'shares': shares,
            'avg_price': holding['avg_price'],
            'current_price': current_price,
            'value': round(value, 2),
            'profit_loss': round(profit_loss, 2),
            'profit_loss_pct': round(profit_loss_pct, 2)
        })

    total_value = portfolio['cash'] + holdings_value

    return jsonify({
        'cash': round(portfolio['cash'], 2),
        'holdings_value': round(holdings_value, 2),
        'total_value': round(total_value, 2),
        'holdings': holdings_detail,
        'transactions': portfolio['transactions'][-20:]  # 最近20笔交易
    })

@app.route('/api/trade', methods=['POST'])
def trade():
    """执行交易"""
    data = request.json
    symbol = data.get('symbol')
    action = data.get('action')  # 'buy' or 'sell'
    shares = int(data.get('shares', 0))

    if not symbol or not action or shares <= 0:
        return jsonify({'error': 'Invalid trade parameters'}), 400

    # 获取当前价格
    price_data = get_stock_price(symbol)
    current_price = price_data['price']

    if action == 'buy':
        total_cost = current_price * shares

        if portfolio['cash'] < total_cost:
            return jsonify({'error': 'Insufficient funds'}), 400

        # 扣除现金
        portfolio['cash'] -= total_cost

        # 更新持仓
        if symbol in portfolio['holdings']:
            holding = portfolio['holdings'][symbol]
            total_shares = holding['shares'] + shares
            total_cost_basis = holding['avg_price'] * holding['shares'] + current_price * shares
            holding['shares'] = total_shares
            holding['avg_price'] = total_cost_basis / total_shares
        else:
            portfolio['holdings'][symbol] = {
                'shares': shares,
                'avg_price': current_price
            }

    elif action == 'sell':
        if symbol not in portfolio['holdings']:
            return jsonify({'error': 'No holdings to sell'}), 400

        holding = portfolio['holdings'][symbol]
        if holding['shares'] < shares:
            return jsonify({'error': f'Insufficient shares. You only have {holding["shares"]} shares'}), 400

        # 增加现金
        total_proceeds = current_price * shares
        portfolio['cash'] += total_proceeds

        # 更新持仓
        holding['shares'] -= shares
        if holding['shares'] == 0:
            del portfolio['holdings'][symbol]

    # 记录交易
    transaction = {
        'timestamp': datetime.now().isoformat(),
        'symbol': symbol,
        'action': action,
        'shares': shares,
        'price': current_price,
        'total': round(current_price * shares, 2)
    }
    portfolio['transactions'].append(transaction)

    return jsonify({
        'success': True,
        'transaction': transaction,
        'new_cash_balance': round(portfolio['cash'], 2)
    })

@app.route('/api/reset', methods=['POST'])
def reset_portfolio():
    """重置投资组合"""
    portfolio['cash'] = 100000.0
    portfolio['holdings'] = {}
    portfolio['transactions'] = []
    return jsonify({'success': True, 'message': 'Portfolio reset to £100,000'})

if __name__ == '__main__':
    print("=" * 60)
    print("London Stock Exchange Virtual Trading Platform")
    print("=" * 60)
    print("Starting server at http://localhost:5001")
    print("\nData Source: Yahoo Finance (yfinance)")
    print("Features:")
    print("  ✓ Real-time stock prices (15-20 min delay)")
    print("  ✓ No API key required")
    print("  ✓ Unlimited requests")
    print("  ✓ 10 London Stock Exchange stocks")
    print("=" * 60)
    app.run(debug=True, host='0.0.0.0', port=5001)
