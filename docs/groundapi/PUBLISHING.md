# Listing GroundAPI in the MCP Registry

Only after the API (ground/mcp) is live.

1. Install the publisher: `brew install mcp-publisher` (or the release binary).
2. Prove useeri.com: `mcp-publisher login dns --domain useeri.com --private-key <hex>` after adding the TXT record the tool prints (`v=MCPv1; k=ed25519; p=...`) to useeri.com DNS. Keep the private key out of the repo.
3. From this folder: `mcp-publisher validate`, then `mcp-publisher publish`.
4. Check: `curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=com.useeri/groundapi"`.

Aggregators (GitHub MCP Registry and others) pull from the official registry, so one publish reaches them.
The API lives at api.useeri.com (geturgent2k.co still answers). If the address changes, update `remotes[0].url`, bump `version`, publish again.
