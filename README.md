# Skyreach Kingdoms server

Production server for the shared island game. Deploys to the existing Colyseus application; Cloudflare hosts the browser build separately.

Run npm ci, npm run build, npm start. The process binds HOST (0.0.0.0 in production) and PORT (2567 default). GET /health identifies the running build. One server process owns the shared world.

SKYREACH_DATA_DIR can override storage. In production saves default to ~/.skyreach-data outside the replaceable code checkout. This survives code redeploys on the same instance, but is not a managed database or an off-machine backup. Local player data and deployment credentials are never committed.

The original game is retained on the prior repository branches.
