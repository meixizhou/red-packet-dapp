# 智能合约红包系统（Hardhat + React Vite）

预览图风格与你给的设计一致：顶部账户、四个统计卡片、进度条、合约信息、充值与领取区块。

## 快速开始

### 1) 安装依赖
```bash
cd red-packet-dapp
npm i
```

### 2) 本地起链（任选）
```bash
npm run node
```
另开一个终端部署：
```bash
npx hardhat compile
npm run deploy:local
```
复制部署地址到 `frontend/.env` 的 `VITE_CONTRACT_ADDRESS=`。

### 3) 部署到 Sepolia（可选）
设置环境变量：
```bash
export SEPOLIA_RPC=https://sepolia.infura.io/v3/<YOUR_KEY>
export PRIVATE_KEY=0x<YOUR_PRIVATE_KEY>
npx hardhat compile
npm run deploy:sepolia
```
把部署出来的地址填到 `frontend/.env`。

### 4) 前端启动
```bash
cd frontend
npm i
npm run dev
```

## 使用说明
- 右上角可连接/显示账号。
- 「充值红包」只能由合约拥有者执行（部署者）。
- 「领取红包」每个地址仅可领取一次，份额=剩余金额/剩余名额（最后一人拿走余数）。
- 「合约信息」区块展示合约地址、拥有者、总额/剩余/份额进度等。

## 注意
- 该项目仅用于演示，请在测试网使用。
