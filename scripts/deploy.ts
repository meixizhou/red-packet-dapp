// import { ethers } from "hardhat";

// async function main() {
//   const cap = Number(process.env.CAP || 6);
//   const RedPacket = await ethers.getContractFactory("RedPacket");
//   // Deploy with initial cap, optionally with initial ETH using --value
//   const contract = await RedPacket.deploy(cap);
//   await contract.waitForDeployment();
//   console.log("RedPacket deployed:", await contract.getAddress());
//   console.log("Participant cap:", cap);
// }

// main().catch((e) => {
//   console.error(e);
//   process.exit(1);
// });


import { ethers } from "hardhat"

async function main() {
  const [deployer] = await ethers.getSigners()
  console.log("部署合约账户:", deployer.address)

  const RedPacket = await ethers.getContractFactory("RedPacket")
  const contract = await RedPacket.deploy(
    10,   // 最多10人可领取
    { value: ethers.parseEther("0.01") } // 初始资金 0.01 ETH
  )

  await contract.waitForDeployment()
  console.log("RedPacket 合约已部署到:", await contract.getAddress())
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
