"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SafeJsonRpcProvider = void 0;
const tslib_1 = require("tslib");
const ethers_1 = require("ethers");
const transportCodes = new Set(['SERVER_ERROR', 'NETWORK_ERROR', 'TIMEOUT', 'CANCELLED', 'BAD_DATA', 'BUFFER_OVERRUN']);
class SafeJsonRpcProvider extends ethers_1.ethers.JsonRpcProvider {
    _send(payload) {
        const _super = Object.create(null, {
            _send: { get: () => super._send }
        });
        var _a;
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            try {
                return yield _super._send.call(this, payload);
            }
            catch (error) {
                // ethers transport errors can include the authenticated URL, headers, and body.
                const failure = error;
                const code = typeof (failure === null || failure === void 0 ? void 0 : failure.code) === 'string' && transportCodes.has(failure.code)
                    ? failure.code
                    : 'UNKNOWN_ERROR';
                const status = (_a = failure === null || failure === void 0 ? void 0 : failure.info) === null || _a === void 0 ? void 0 : _a.responseStatus;
                const statusCode = typeof status === 'string' ? status.match(/^([1-5]\d\d)(?:\s|$)/) : null;
                throw Object.assign(new Error('MegaFuel RPC request failed'), { code }, statusCode ? { statusCode: Number(statusCode[1]) } : {});
            }
        });
    }
}
exports.SafeJsonRpcProvider = SafeJsonRpcProvider;
//# sourceMappingURL=rpc-provider.js.map