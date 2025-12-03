# 伦敦股市虚拟交易平台 | London Stock Exchange Virtual Trading Platform

一个功能完整的伦敦证券交易所虚拟交易平台，支持实时股票数据、模拟交易、投资组合管理等功能。

## 功能特性

### 核心功能
- ✅ **实时股票数据**: 支持伦敦股市10大热门股票实时价格
- ✅ **虚拟交易**: 模拟买入/卖出股票，零风险学习投资
- ✅ **投资组合管理**: 追踪持仓、盈亏、现金余额
- ✅ **交易历史**: 完整的交易记录和历史查询
- ✅ **自动刷新**: 每10秒自动更新市场数据
- ✅ **响应式UI**: 精美的现代化界面，支持移动端

### 支持的股票
- HSBA.LON - HSBC Holdings (汇丰控股)
- BP.LON - BP (英国石油)
- SHEL.LON - Shell (壳牌)
- AZN.LON - AstraZeneca (阿斯利康)
- ULVR.LON - Unilever (联合利华)
- DGE.LON - Diageo (帝亚吉欧)
- GSK.LON - GlaxoSmithKline (葛兰素史克)
- RIO.LON - Rio Tinto (力拓)
- VOD.LON - Vodafone (沃达丰)
- LLOY.LON - Lloyds Banking Group (劳埃德银行集团)

## 安装步骤

### 1. 环境要求
- Python 3.8 或更高版本
- pip (Python包管理器)

### 2. 安装依赖
```bash
# 进入项目目录
cd London_Stock

# 安装Python依赖
pip install -r requirements.txt
```

### 3. 运行应用

**方法1: 使用启动脚本（推荐）**
```bash
# macOS/Linux
./start.sh

# Windows
start.bat
```

**方法2: 直接运行**
```bash
python3 app.py  # macOS/Linux
python app.py   # Windows
```

### 4. 访问应用
在浏览器中打开: `http://localhost:5001`

## 📊 数据来源

### 当前使用：Yahoo Finance (yfinance)

系统现在使用 **Yahoo Finance** 免费API获取真实股票数据！

**优点**：
- ✅ **完全免费** - 无需API密钥
- ✅ **无请求限制** - 随意使用
- ✅ **真实市场数据** - 延迟15-20分钟
- ✅ **稳定可靠** - Yahoo官方数据源
- ✅ **开箱即用** - 零配置

**数据更新**：
- 股票价格：实时（15-20分钟延迟）
- 成交量：真实市场数据
- 涨跌幅：自动计算
- 历史数据：支持

## 使用说明

### 初始设置
- 初始账户资金: £100,000
- 可以随时点击"重置账户"按钮恢复初始状态

### 交易流程
1. 在"市场行情"区域浏览股票信息
2. 点击任意股票卡片打开交易窗口
3. 选择"买入"或"卖出"
4. 输入股数
5. 确认交易金额
6. 点击"确认交易"执行

### 投资组合追踪
- **总资产**: 现金 + 持仓市值
- **现金**: 可用于交易的现金余额
- **持仓市值**: 所有持仓的当前总价值
- **盈亏**: 总盈亏金额（绿色为盈利，红色为亏损）

### 持仓管理
- 查看每只股票的持仓详情
- 追踪平均成本、当前价格、盈亏
- 实时更新市值

### 交易历史
- 查看所有交易记录
- 包括时间、股票、操作、价格、金额等详细信息

## 技术架构

### 后端
- **框架**: Flask 3.0
- **语言**: Python 3.8+
- **API**: RESTful API设计
- **数据源**: Alpha Vantage / Financial Modeling Prep

### 前端
- **HTML5 + CSS3**: 响应式布局
- **JavaScript (原生)**: 动态交互，无需框架
- **实时更新**: 自动刷新机制

### API 端点

#### GET /api/stocks
获取所有股票的当前价格

**响应示例**:
```json
[
  {
    "symbol": "HSBA.LON",
    "name": "HSBC Holdings",
    "price": 6.50,
    "change": 0.15,
    "change_percent": "2.36%",
    "volume": 25000000,
    "timestamp": "2025-12-03T15:30:00"
  }
]
```

#### GET /api/stock/{symbol}
获取单个股票详情

#### GET /api/portfolio
获取当前投资组合

**响应示例**:
```json
{
  "cash": 95000.00,
  "holdings_value": 5200.00,
  "total_value": 100200.00,
  "holdings": [...],
  "transactions": [...]
}
```

#### POST /api/trade
执行交易

**请求体**:
```json
{
  "symbol": "HSBA.LON",
  "action": "buy",
  "shares": 100
}
```

#### POST /api/reset
重置投资组合

## 项目结构

```
London_Stock/
├── app.py              # Flask后端主程序
├── requirements.txt    # Python依赖
├── README.md          # 说明文档
├── templates/
│   └── index.html     # 主页面HTML
└── static/
    ├── style.css      # 样式表
    └── script.js      # 前端JavaScript
```

## 常见问题

### Q: 为什么显示"DEMO"标签？
A: 这表示当前使用的是演示数据。请按照上述"获取实时数据"步骤配置API密钥。

### Q: 交易失败怎么办？
A: 检查以下事项：
- 买入时现金是否足够
- 卖出时是否持有该股票
- 卖出股数是否超过持仓数量

### Q: 如何更改初始资金？
A: 在 `app.py` 中修改 `portfolio['cash']` 的初始值。

### Q: 支持其他股票市场吗？
A: 可以！修改 `LSE_STOCKS` 字典添加其他市场的股票代码。

## 免责声明

⚠️ **重要提示**:
- 本平台仅用于教育和学习目的
- 所有交易均为虚拟模拟，不涉及真实资金
- 历史数据不代表未来表现
- 投资有风险，入市需谨慎

## 许可证

MIT License - 自由使用、修改和分发

## 支持与反馈

如有问题或建议，欢迎通过以下方式联系：
- 提交 Issue
- 发送邮件
- 贡献代码

---

**祝您交易愉快！Happy Trading! 📈**
