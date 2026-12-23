import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isNodeUrl, parseOptions, UsageError } from './options.js';

describe('parseOptions', () => {
    it('should default to ./data, the local statenet and the local view server', () => {
        const options = parseOptions([], {});

        expect(options).toEqual({
            dataDir: resolve('./data'),
            statenet: 'ws://127.0.0.1:4200/sync',
            statenetCa: undefined,
            viewUrl: 'http://127.0.0.1:5180/',
            secretKeyFile: undefined,
            secretKey: undefined,
            toolLog: undefined,
            showcase: true,
            mcpPort: 4205,
            mcpHost: '127.0.0.1',
            kits: 'one',
            help: false
        });
    });

    it('should read the shared server port from the flag or the environment and refuse a bad one', () => {
        // Arrange
        const env = { STATEUI_MCP_PORT: '4300' };

        // Act
        const fromEnv = parseOptions([], env).mcpPort;
        const fromFlag = parseOptions(['--mcp-port', '4400'], env).mcpPort;

        // Assert
        expect(fromEnv).toBe(4300);
        expect(fromFlag).toBe(4400);
        expect(() => parseOptions(['--mcp-port', '0'], {})).toThrow(UsageError);
        expect(() => parseOptions(['--mcp-port=abc'], {})).toThrow('Invalid port: abc');
    });

    it('should read how the kits are listed from the flag or the environment and refuse another value', () => {
        // Arrange
        const env = { STATEUI_MCP_KITS: 'all' };

        // Act
        const fromEnv = parseOptions([], env).kits;
        const fromFlag = parseOptions(['--kits', 'one'], env).kits;

        // Assert
        expect(fromEnv).toBe('all');
        expect(fromFlag).toBe('one');
        expect(() => parseOptions(['--kits=some'], {})).toThrow('Invalid --kits: some (one or all)');
    });

    it('should read the secret key from flags or the environment', () => {
        expect(parseOptions(['--secret-key-file', 'key.bin'], {}).secretKeyFile).toBe(resolve('key.bin'));
        expect(parseOptions([], { STATEUI_MCP_SECRET_KEY_FILE: 'env.bin', STATEUI_MCP_SECRET_KEY: 'abc' })).toMatchObject({ secretKeyFile: resolve('env.bin'), secretKey: 'abc' });
    });

    it('should read the tool log from the flag or the environment, the flag winning, as an absolute path', () => {
        expect(parseOptions(['--tool-log', 'calls.jsonl'], {}).toolLog).toBe(resolve('calls.jsonl'));
        expect(parseOptions([], { STATEUI_MCP_TOOL_LOG: 'env.jsonl' }).toolLog).toBe(resolve('env.jsonl'));
        expect(parseOptions(['--tool-log=flag.jsonl'], { STATEUI_MCP_TOOL_LOG: 'env.jsonl' }).toolLog).toBe(resolve('flag.jsonl'));
        expect(parseOptions([], { STATEUI_MCP_TOOL_LOG: '' }).toolLog).toBeUndefined();
    });

    it('should read the environment and let a flag win over it', () => {
        const options = parseOptions(['--statenet', 'ws://127.0.0.1:4300/sync', '--data-dir=other'], {
            STATEUI_MCP_STATENET: 'ws://127.0.0.1:4400/sync',
            STATEUI_MCP_DATA_DIR: 'env-dir',
            STATEUI_MCP_VIEW_URL: 'https://cdn.example.com/stateui/'
        });

        expect(options.statenet).toBe('ws://127.0.0.1:4300/sync');
        expect(options.dataDir).toBe(resolve('other'));
        expect(options.viewUrl).toBe('https://cdn.example.com/stateui/');
        expect(parseOptions(['--view-url=http://localhost:6000'], {}).viewUrl).toBe('http://localhost:6000/');
    });

    it('should take a node to sign in to as the statenet, over https or on loopback, with its certificate authority', () => {
        // Act
        const node = parseOptions(['--statenet', 'https://192.168.1.20:4300', '--statenet-ca', 'authority.crt'], {});
        const local = parseOptions([], { STATEUI_MCP_STATENET: 'http://127.0.0.1:4300', STATEUI_MCP_STATENET_CA: 'env.crt' });

        // Assert
        expect(node).toMatchObject({ statenet: 'https://192.168.1.20:4300/', statenetCa: resolve('authority.crt') });
        expect(local).toMatchObject({ statenet: 'http://127.0.0.1:4300/', statenetCa: resolve('env.crt') });
        expect(isNodeUrl(node.statenet)).toBe(true);
        expect(isNodeUrl('ws://127.0.0.1:4200/sync')).toBe(false);
        expect(() => parseOptions(['--statenet', 'http://192.168.1.20:4300'], {})).toThrow('reached over https');
    });

    it('should refuse a statenet that is not a WebSocket or a node and a view that is not http', () => {
        expect(() => parseOptions(['--statenet', 'ftp://127.0.0.1:4200/sync'], {})).toThrow('Invalid statenet URL');
        expect(() => parseOptions(['--view-url', 'ws://127.0.0.1:5180'], {})).toThrow('Invalid view URL');
        expect(() => parseOptions([], { STATEUI_MCP_STATENET: 'nonsense' })).toThrow('Invalid statenet URL');
    });

    it('should say what replaced the options of the web server it no longer has', () => {
        for (const flag of ['--port', '--runtime-port', '--host', '--runtime-dir']) expect(() => parseOptions([flag, '1'], {})).toThrow('is gone');
    });

    it('should turn the component showcase off with the flag or the environment', () => {
        expect(parseOptions(['--no-showcase'], {}).showcase).toBe(false);
        expect(parseOptions([], { STATEUI_MCP_SHOWCASE: 'off' }).showcase).toBe(false);
        expect(parseOptions([], { STATEUI_MCP_SHOWCASE: 'FALSE' }).showcase).toBe(false);
        expect(parseOptions([], { STATEUI_MCP_SHOWCASE: 'on' }).showcase).toBe(true);
        expect(parseOptions([], { STATEUI_MCP_SHOWCASE: '' }).showcase).toBe(true);
    });

    it('should take --stdio, the only transport, and turn on help', () => {
        expect(parseOptions(['--stdio'], {}).help).toBe(false);
        expect(parseOptions(['-h'], {}).help).toBe(true);
        expect(parseOptions(['--help'], {}).help).toBe(true);
    });

    it('should refuse an unknown option and a missing value', () => {
        expect(() => parseOptions(['--nope'], {})).toThrow(UsageError);
        expect(() => parseOptions(['--statenet'], {})).toThrow('needs a value');
    });
});

