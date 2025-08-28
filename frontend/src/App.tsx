import React, { useEffect, useState } from "react"
import { ethers } from "ethers"
import { getProvider } from "./lib/eth"
import "./style.css"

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
  const [address, setAddress] = useState<string>("")
  const [info, setInfo] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS as string

  async function connectWallet() {
    if (!(window as any).ethereum) return alert("请安装 MetaMask")
    const provider = new ethers.BrowserProvider((window as any).ethereum)
    const signer = await provider.getSigner()
    setAddress(await signer.getAddress())
    loadInfo()
  }

  async function loadInfo() {
    try {
      const provider = getProvider()
      const network = await provider.getNetwork();
      console.log(network); // 确认 network.chainId === 11155111 (Sepolia)
      const code = await provider.getCode(contractAddress, "latest");
console.log(code);

      // 检查合约是否部署
      // const code = await provider.getCode(contractAddress);
      if (code === "0x") {
        console.error("合约地址错误或合约未部署在当前网络");
        return;
      }
      const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, provider)
      const data = await contract.viewInfo()
      console.log(data,  'data======')
      setInfo({
        total: ethers.formatEther(data[0]),
        distributed: ethers.formatEther(data[1]),
        balance: ethers.formatEther(data[2]),
        maxUsers: Number(data[3]),
        joined: Number(data[4]),
        owner: data[0],
      })
    } catch (err) {
      console.error(err)
    }
  }

  async function handleRecharge() {
    try {
      setLoading(true)
      const provider = getProvider()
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
      setLoading(true)
      const provider = getProvider()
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
    if (address) loadInfo()
  }, [address])

  return (
    <div className="container">
      {/* 顶部导航 */}
      <div className="topbar">
        <h1>智能合约红包系统</h1>
        {address ? (
          <span className="address">{address.slice(0, 6)}...{address.slice(-4)}</span>
        ) : (
          <button className="btn" onClick={connectWallet}>连接钱包</button>
        )}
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
              <button className="btn secondary" onClick={handleClaim} disabled={loading}>
                领取红包
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default App
