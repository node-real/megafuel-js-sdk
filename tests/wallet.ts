import {ethers, Provider} from 'ethers'

export function loadTestWallet(privateKey?: string, provider?: Provider): ethers.Wallet {
  if (!privateKey || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(privateKey)) {
    throw new Error('PRIVATE_KEY is missing or invalid')
  }
  try {
    return new ethers.Wallet(privateKey, provider)
  } catch {
    throw new Error('PRIVATE_KEY is missing or invalid')
  }
}
