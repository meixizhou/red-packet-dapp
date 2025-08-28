
import { BrowserProvider, Contract, formatEther, parseEther } from 'ethers'
import abi from '../abi/RedPacket.json'

export function getProvider() {
  if (!(window as any).ethereum) throw new Error('No wallet')
  return new BrowserProvider((window as any).ethereum)
}

export async function getSigner(address?: string) {
  const provider = getProvider()
  return address ? await provider.getSigner(address) : await provider.getSigner()
}

export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS

export function getContract(signerOrProvider?: any) {
  if (!CONTRACT_ADDRESS) throw new Error('Missing VITE_CONTRACT_ADDRESS in .env')
  if (!signerOrProvider) signerOrProvider = getProvider()
  return new Contract(CONTRACT_ADDRESS, (abi as any).abi || (abi as any), signerOrProvider)
}

export { formatEther, parseEther }
