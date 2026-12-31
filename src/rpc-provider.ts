import {ethers, JsonRpcPayload, JsonRpcResult} from 'ethers'

const transportCodes = new Set(['SERVER_ERROR', 'NETWORK_ERROR', 'TIMEOUT', 'CANCELLED', 'BAD_DATA', 'BUFFER_OVERRUN'])

export class SafeJsonRpcProvider extends ethers.JsonRpcProvider {
  override async _send(payload: JsonRpcPayload | JsonRpcPayload[]): Promise<JsonRpcResult[]> {
    try {
      return await super._send(payload)
    } catch (error) {
      // ethers transport errors can include the authenticated URL, headers, and body.
      const failure = error as {code?: unknown, info?: {responseStatus?: unknown}} | null
      const code = typeof failure?.code === 'string' && transportCodes.has(failure.code)
        ? failure.code
        : 'UNKNOWN_ERROR'
      const status = failure?.info?.responseStatus
      const statusCode = typeof status === 'string' ? status.match(/^([1-5]\d\d)(?:\s|$)/) : null
      throw Object.assign(
        new Error('MegaFuel RPC request failed'),
        {code},
        statusCode ? {statusCode: Number(statusCode[1])} : {},
      )
    }
  }
}
