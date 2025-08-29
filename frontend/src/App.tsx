import React, { useEffect, useState, useCallback } from "react"
import { ethers } from "ethers"
import { getProvider } from "./lib/eth"
import "./style.css"
import WalletConnection from './components/WalletConnection';
import { useWallet } from './hooks/useWallet';

const CONTRACT_ABI = [
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_cap",
          "type": "uint256"
        }
      ],
      "stateMutability": "payable",
      "type": "constructor"
    },
    {
      "inputs": [],
      "name": "AlreadyClaimed",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "CapReached",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NotOwner",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NothingToClaim",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NothingToWithdraw",
      "type": "error"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "to",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "remaining",
          "type": "uint256"
        }
      ],
      "name": "Claimed",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "from",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "remaining",
          "type": "uint256"
        }
      ],
      "name": "Deposit",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "to",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        }
      ],
      "name": "Withdrawn",
      "type": "event"
    },
    {
      "inputs": [],
      "name": "claim",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "claimed",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "claimedCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "distributedAmount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "owner",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "participantCap",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "recharge",
      "outputs": [],
      "stateMutability": "payable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "remainingAmount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "totalAmount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "viewInfo",
      "outputs": [
        {
          "internalType": "address",
          "name": "_owner",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "_totalAmount",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "_distributedAmount",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "_remainingAmount",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "_participantCap",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "_claimedCount",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address payable",
          "name": "to",
          "type": "address"
        }
      ],
      "name": "withdrawLeftovers",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ]

const App: React.FC = () => {
  const { 
    account, 
    provider, 
    isConnecting, 
    isDisconnecting, 
    authorizedAccounts,
    connectWallet, 
    disconnectWallet, 
    setAccount 
  } = useWallet();
  const [claimed, setClaimed] = useState(false)
  const [info, setInfo] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS as string

  const handleAccountChange = useCallback((newAccount: string): boolean => {
    console.log('🔄 App层处理账户切换:', newAccount);
    console.log('📝 当前已授权账户:', authorizedAccounts);
    
    // 检查是否为已授权账户
    const isAuthorized = authorizedAccounts.some(
      addr => addr.toLowerCase() === newAccount.toLowerCase()
    );
    
    if (isAuthorized) {
      console.log('✅ 验证通过，执行账户切换');
      // 调用useWallet的setAccount方法进行切换
      const success = setAccount(newAccount);
      if (success !== false) {
        // 立即触发数据重新加载
        console.log('📊 触发数据重新加载');
        // setLastUpdateTime(Date.now());
        return true;
      }
      return false;
    } else {
      console.warn('⚠️ 账户未授权，拒绝切换:', newAccount);
      console.warn('已授权账户列表:', authorizedAccounts);
      return false;
    }
  }, [authorizedAccounts, setAccount]);

  // async function connectWallet() {
  //   if (!(window as any).ethereum) return alert("请安装 MetaMask")
  //   const provider = new ethers.BrowserProvider((window as any).ethereum)
  //   const signer = await provider.getSigner()
  //   setAccount(await signer.getAddress())
  //   loadInfo()
  // }

  // async function loadInfo() {
  //   try {
  //     const provider = getProvider()
  //     const network = await provider.getNetwork();
  //     console.log(network); // 确认 network.chainId === 11155111 (Sepolia)
  //     const code = await provider.getCode(contractAddress, "latest");

  //     // 检查合约是否部署
  //     // const code = await provider.getCode(contractAddress);
  //     if (code === "0x") {
  //       console.error("合约地址错误或合约未部署在当前网络");
  //       return;
  //     }
  //     const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, provider)
  //     const hasClaimed = await contract.claimed(account)
  //     setClaimed(hasClaimed)
  //     const data = await contract.viewInfo()
  //     console.log(data,  'data======')
  //     setInfo({
  //       total: ethers.formatEther(data[1]),
  //       distributed: ethers.formatEther(data[2]),
  //       balance: ethers.formatEther(data[3]),
  //       maxUsers: Number(data[4]),
  //       joined: Number(data[5]),
  //       owner: data[0],
  //     })
  //   } catch (err) {
  //     console.error(err)
  //   }
  // }

  const isRpcHealthy = async (provider: ethers.BrowserProvider) => {
    try {
      const block = await provider.getBlockNumber();
      return typeof block === "number";
    } catch {
      return false;
    }
  };

  async function loadInfo() {
    if (!provider) return;
    const healthy = await isRpcHealthy(provider);
    if (!healthy) {
      console.warn("⚠️ RPC 不可用，稍后再试");
      return;
    }

    try {
      const network = await provider.getNetwork();
      console.log("当前链:", network);

      const code = await provider.getCode(contractAddress, "latest");
      if (code === "0x") {
        console.error("合约地址错误或未部署在当前网络");
        return;
      }

      const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, provider);
      const hasClaimed = await contract.claimed(account);
      setClaimed(hasClaimed);

      const data = await contract.viewInfo();
      setInfo({
        total: ethers.formatEther(data[1]),
        distributed: ethers.formatEther(data[2]),
        balance: ethers.formatEther(data[3]),
        maxUsers: Number(data[4]),
        joined: Number(data[5]),
        owner: data[0],
      });
    } catch (err: any) {
      if (err.code === "CALL_EXCEPTION") {
        console.error("❌ 合约执行异常:", err.reason);
      } else if (err.code === "NETWORK_ERROR") {
        console.error("🌐 网络错误，请检查 RPC");
      } else {
        console.error("未知错误:", err);
      }
    }
  }


  async function handleRecharge() {
    try {
      if (!provider || !account) return
      setLoading(true)
      // const provider = getProvider()
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, signer)
      const tx = await contract.recharge({ value: ethers.parseEther("0.0005") })
      await tx.wait()
      await loadInfo()
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function handleClaim() {
    try {
      if (!provider || !account) return
      setLoading(true)
      // const provider = getProvider()
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, signer)
      const tx = await contract.claim()
      await tx.wait()
      await loadInfo()
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (account && provider) loadInfo()
  }, [account, provider])

  return (
    <div className="container">
      {/* 顶部导航 */}
      <div className="topbar">
        <h1>智能合约红包系统</h1>
         <WalletConnection
            account={account}
            isConnecting={isConnecting}
            isDisconnecting={isDisconnecting}
            onConnect={connectWallet}
            onDisconnect={disconnectWallet}
            onAccountChange={handleAccountChange}
          />
        {/* {account ? (
          <span className="address">{account.slice(0, 6)}...{account.slice(-4)}</span>
        ) : (
          <button className="btn" onClick={connectWallet}>连接钱包</button>
        )} */}
      </div>

      {/* 红包总览 */}
      {info && (
        <>
          <div className="section">
            <h2>🎁 红包总览</h2>
            <div className="stats">
              <div className="stat"><span>初始总额</span><strong>{info.total} ETH</strong></div>
              <div className="stat"><span>已分金额</span><strong>{info.distributed} ETH</strong></div>
              <div className="stat"><span>剩余金额</span><strong>{info.balance} ETH</strong></div>
              <div className="stat"><span>参与人数</span><strong>{info.joined}/{info.maxUsers}</strong></div>
            </div>
          </div>

          {/* 分配进度 */}
          <div className="section">
            <h2>📊 分配进度</h2>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${(Number(info.distributed) / Number(info.total)) * 100}%`,
                }}
              />
            </div>
            <p>{info.distributed} / {info.total} ETH 已分配</p>
          </div>

          {/* 合约信息 */}
          <div className="section">
            <h2>📜 合约信息</h2>
            <ul className="contract-info">
              <li><strong>合约地址：</strong> {contractAddress}</li>
              <li><strong>合约拥有者：</strong> {info.owner}</li>
            </ul>
          </div>

          {/* 操作区 */}
          <div className="section">
            <h2>⚡ 操作</h2>
            <div className="actions">
              <button className="btn primary" onClick={handleRecharge} disabled={loading}>
                充值红包 0.0005 ETH
              </button>
              <button className="btn secondary" onClick={handleClaim} disabled={(loading || claimed)}>
                🧧 {claimed ? '已领取' : '领取红包'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default App
