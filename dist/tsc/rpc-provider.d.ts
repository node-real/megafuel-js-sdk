import { ethers, JsonRpcPayload, JsonRpcResult } from 'ethers';
export declare class SafeJsonRpcProvider extends ethers.JsonRpcProvider {
    _send(payload: JsonRpcPayload | JsonRpcPayload[]): Promise<JsonRpcResult[]>;
}
