import {ethers, JsonRpcPayload} from 'ethers'
import {PaymasterClient, SponsorClient, WhitelistType} from '../src'
import {loadTestWallet} from './wallet'

const fixtureUrl = 'https://rpc.invalid/example-credential/sponsor'
const transportFailure = Object.assign(new Error(fixtureUrl), {
  code: 'SERVER_ERROR',
  info: {requestUrl: fixtureUrl, responseStatus: '503 Unavailable'},
})

afterEach(() => jest.restoreAllMocks())

test('Sponsor RPC transport errors retain their code and status without request details', async () => {
  jest.spyOn(ethers.JsonRpcProvider.prototype, '_send').mockImplementation(async (payload) => {
    const calls = Array.isArray(payload) ? payload : [payload]
    if (calls.every(({method}) => method === 'eth_chainId')) {
      return calls.map(({id}) => ({id, result: '0x61'}))
    }
    throw transportFailure
  })
  const client = new SponsorClient(fixtureUrl)
  try {
    const result = client.getWhitelist({
      PolicyUUID: '00000000-0000-4000-8000-000000000001',
      WhitelistType: WhitelistType.FromAccountWhitelist,
      Offset: 0,
      Limit: 10,
    })
    await expect(result).rejects.toMatchObject({
      message: 'MegaFuel RPC request failed',
      code: 'SERVER_ERROR',
      statusCode: 503,
    })
    const error = await result.catch((error) => error)
    expect(String(error)).not.toContain(fixtureUrl)
    expect(error).not.toHaveProperty('info')
    expect(error).not.toHaveProperty('cause')
  } finally {
    client.destroy()
  }
})

test('private Paymaster uses the same safe transport and sends the policy header', async () => {
  const policy = '00000000-0000-4000-8000-000000000001'
  const headers: string[] = []
  jest.spyOn(ethers.JsonRpcProvider.prototype, '_send').mockImplementation(async function (
    this: ethers.JsonRpcProvider,
    payload: JsonRpcPayload | JsonRpcPayload[],
  ) {
    const calls = Array.isArray(payload) ? payload : [payload]
    if (calls.every(({method}) => method === 'eth_chainId')) {
      return calls.map(({id}) => ({id, result: '0x61'}))
    }
    headers.push(this._getConnection().getHeader('X-MegaFuel-Policy-Uuid'))
    throw transportFailure
  })
  const client = PaymasterClient.newPrivatePaymaster(fixtureUrl, policy)
  try {
    await expect(client.chainID()).resolves.toBe('0x61')
    await expect(client.isSponsorable({})).rejects.toThrow('MegaFuel RPC request failed')
    expect(headers).toEqual([policy])
  } finally {
    client.destroy()
  }
})

test('wallet initialization rejects malformed and invalid input without echoing it', () => {
  const wallet = ethers.Wallet.createRandom()
  expect(() => loadTestWallet(wallet.privateKey + ' ')).toThrow(/^PRIVATE_KEY is missing or invalid$/)
  expect(() => loadTestWallet()).toThrow(/^PRIVATE_KEY is missing or invalid$/)
  expect(loadTestWallet(wallet.privateKey).address).toBe(wallet.address)
})
