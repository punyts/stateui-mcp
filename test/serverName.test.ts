import { nodeServerName, STATEUI_MCP_SERVER_NAME } from '../src/infrastructure/mcp/StateUiMcpServer.js';

describe('the server names', () => {
    it('should name a node server by its host, and an address by its port', () => {
        // Act
        const hosted = nodeServerName('https://magnetic.ai-minion.com');
        const local = nodeServerName('http://127.0.0.1:4900');
        const named = nodeServerName('http://localhost');

        // Assert
        expect(STATEUI_MCP_SERVER_NAME).toBe('stateui-local');
        expect(hosted).toBe('stateui-magnetic');
        expect(local).toBe('stateui-node-4900');
        expect(named).toBe('stateui-node');
    });
});
