# 项目总结 | Project Summary

## 伦敦股市虚拟交易平台

**版本**: 1.0.0
**状态**: ✅ 已完成并测试
**服务器地址**: http://localhost:5001

---

## 项目概述

这是一个功能完整的虚拟股票交易平台，专注于伦敦证券交易所（LSE）的股票。用户可以在零风险的环境中学习股票交易、测试投资策略、追踪投资组合表现。

## 核心功能

### ✅ 已实现功能

1. **实时股票数据**
   - 10只伦敦股市热门股票
   - 每10秒自动刷新（可配置）
   - 显示价格、涨跌、成交量
   - 支持真实API接入

2. **虚拟交易系统**
   - 买入/卖出股票
   - 实时计算交易金额
   - 验证资金充足性
   - 验证持仓数量

3. **投资组合管理**
   - 初始资金 £100,000
   - 实时追踪总资产、现金、持仓
   - 自动计算每只股票的盈亏
   - 显示盈亏百分比

4. **交易历史**
   - 完整的交易记录
   - 时间、股票、操作、价格、金额
   - 最近20笔交易展示

5. **用户界面**
   - 现代化响应式设计
   - 紫色渐变主题
   - 平滑动画和交互效果
   - 移动端适配

6. **数据持久化**
   - 运行期间数据保留
   - 支持账户重置
   - 交易历史记录

## 技术栈

### 后端
- **语言**: Python 3.8+
- **框架**: Flask 3.0
- **库**:
  - flask-cors: CORS支持
  - requests: HTTP请求
- **API**: Alpha Vantage / Financial Modeling Prep

### 前端
- **HTML5**: 语义化标记
- **CSS3**: 现代布局（Grid, Flexbox）
- **JavaScript (ES6+)**: 原生实现，无依赖
- **特性**:
  - 响应式设计
  - 模态框交互
  - 异步数据加载
  - 自动刷新机制

## 项目结构

```
London_Stock/
├── app.py                  # Flask后端主程序
│   ├── 股票数据API
│   ├── 投资组合管理
│   ├── 交易执行逻辑
│   └── RESTful API端点
│
├── templates/
│   └── index.html         # 主页面
│       ├── 投资组合概览
│       ├── 市场行情展示
│       ├── 持仓列表
│       ├── 交易历史
│       └── 交易模态框
│
├── static/
│   ├── style.css          # 样式表
│   │   ├── 响应式布局
│   │   ├── 动画效果
│   │   └── 主题配色
│   │
│   └── script.js          # 前端逻辑
│       ├── 数据加载
│       ├── UI渲染
│       ├── 交易处理
│       └── 自动刷新
│
├── requirements.txt       # Python依赖
├── .gitignore            # Git忽略规则
│
├── README.md             # 完整文档
├── QUICKSTART.md         # 快速入门
├── PROJECT_SUMMARY.md    # 本文件
│
├── start.sh              # macOS/Linux启动脚本
└── start.bat             # Windows启动脚本
```

## API 端点文档

### 1. GET /api/stocks
获取所有股票信息

**响应**:
```json
[
  {
    "symbol": "HSBA.LON",
    "name": "HSBC Holdings",
    "price": 6.50,
    "change": 0.15,
    "change_percent": "2.36%",
    "volume": 25000000,
    "timestamp": "2025-12-03T15:30:00",
    "demo_data": true
  }
]
```

### 2. GET /api/stock/{symbol}
获取单个股票详情

**参数**: `symbol` - 股票代码（如 HSBA.LON）

### 3. GET /api/portfolio
获取投资组合

**响应**:
```json
{
  "cash": 95000.00,
  "holdings_value": 5200.00,
  "total_value": 100200.00,
  "holdings": [
    {
      "symbol": "HSBA.LON",
      "name": "HSBC Holdings",
      "shares": 100,
      "avg_price": 6.35,
      "current_price": 6.50,
      "value": 650.00,
      "profit_loss": 15.00,
      "profit_loss_pct": 2.36
    }
  ],
  "transactions": [...]
}
```

### 4. POST /api/trade
执行交易

**请求体**:
```json
{
  "symbol": "HSBA.LON",
  "action": "buy",  // or "sell"
  "shares": 100
}
```

**响应**:
```json
{
  "success": true,
  "transaction": {
    "timestamp": "2025-12-03T15:30:00",
    "symbol": "HSBA.LON",
    "action": "buy",
    "shares": 100,
    "price": 6.50,
    "total": 650.00
  },
  "new_cash_balance": 94350.00
}
```

### 5. POST /api/reset
重置投资组合

**响应**:
```json
{
  "success": true,
  "message": "Portfolio reset to £100,000"
}
```

## 支持的股票

| 代码 | 公司名称 | 行业 |
|------|---------|------|
| HSBA.LON | HSBC Holdings | 金融 |
| BP.LON | BP | 能源 |
| SHEL.LON | Shell | 能源 |
| AZN.LON | AstraZeneca | 医药 |
| ULVR.LON | Unilever | 消费品 |
| DGE.LON | Diageo | 消费品 |
| GSK.LON | GlaxoSmithKline | 医药 |
| RIO.LON | Rio Tinto | 工业 |
| VOD.LON | Vodafone | 通信 |
| LLOY.LON | Lloyds Banking Group | 金融 |

## 配置选项

### 修改初始资金
在 `app.py` 中：
```python
portfolio = {
    'cash': 100000.0,  # 修改这里
    'holdings': {},
    'transactions': []
}
```

### 修改自动刷新间隔
在 `static/script.js` 中：
```javascript
autoRefreshInterval = setInterval(() => {
    loadStocks();
    loadPortfolio();
}, 10000); // 修改这里（毫秒）
```

### 添加新股票
在 `app.py` 中：
```python
LSE_STOCKS = {
    'HSBA.LON': 'HSBC Holdings',
    'NEW.LON': 'New Company',  # 添加新股票
    # ...
}
```

### 修改端口
在 `app.py` 的最后一行：
```python
app.run(debug=True, host='0.0.0.0', port=5001)  # 修改端口
```

## 数据源配置

### Alpha Vantage（推荐）
1. 免费注册: https://www.alphavantage.co/support/#api-key
2. 每分钟5次请求，每天500次
3. 支持全球股票市场

修改 `app.py`:
```python
ALPHA_VANTAGE_KEY = '你的API密钥'
```

### Financial Modeling Prep（备用）
1. 注册: https://financialmodelingprep.com/developer/docs/
2. 免费层：每天250次请求

修改 `app.py`:
```python
FMP_API_KEY = '你的API密钥'
```

## 运行环境

### 系统要求
- Python 3.8 或更高
- 现代浏览器（Chrome, Firefox, Safari, Edge）
- 网络连接（用于获取实时数据）

### 依赖包
```
Flask==3.0.0
flask-cors==4.0.0
requests==2.31.0
```

## 测试清单

- [x] 服务器启动正常
- [x] 首页加载成功
- [x] 股票数据显示
- [x] 买入交易功能
- [x] 卖出交易功能
- [x] 资金验证
- [x] 持仓验证
- [x] 投资组合更新
- [x] 交易历史记录
- [x] 账户重置
- [x] 自动刷新
- [x] 响应式设计
- [x] API端点测试

## 已知限制

1. **数据持久化**: 重启服务器后数据丢失（可扩展添加数据库）
2. **用户系统**: 单用户模式（可扩展多用户）
3. **实时数据**: 使用演示数据或需要API密钥
4. **高级功能**: 无图表、无技术指标（可扩展）

## 未来扩展建议

### 短期（易实现）
- [ ] 添加数据库支持（SQLite）
- [ ] 添加价格图表（Chart.js）
- [ ] 添加更多股票
- [ ] 添加搜索功能
- [ ] 导出交易记录（CSV）

### 中期（中等难度）
- [ ] 用户登录系统
- [ ] 多个投资组合
- [ ] 股票筛选器
- [ ] 技术指标（MA, RSI等）
- [ ] 价格提醒

### 长期（复杂）
- [ ] 实时推送通知
- [ ] 社区功能
- [ ] 策略回测
- [ ] AI推荐
- [ ] 移动应用

## 性能优化

当前实现已包含：
- 异步数据加载
- 自动刷新机制
- 响应式缓存
- 最小化API调用

## 安全考虑

- ✅ API密钥不暴露给前端
- ✅ 输入验证和清理
- ✅ CORS配置
- ⚠️ 生产环境需添加认证
- ⚠️ 使用HTTPS

## 部署建议

### 开发环境
使用内置Flask服务器（当前配置）

### 生产环境
1. 使用Gunicorn或uWSGI
2. 配置Nginx反向代理
3. 启用HTTPS
4. 添加数据库
5. 实现用户认证

## 联系与支持

如需帮助或有建议：
1. 查看 README.md
2. 查看 QUICKSTART.md
3. 检查错误日志

## 许可证

MIT License - 自由使用、修改和分发

---

**项目完成时间**: 2025-12-03
**开发者**: Claude Code
**状态**: ✅ 生产就绪（开发环境）

祝您使用愉快！Happy Trading! 🚀
