require("dotenv").config();

const express = require("express");
const path = require("path");
const { createEnvironment, getEnvironment, listEnvironments, sharEnvironment, buildConsoleUrl } = require("./awsClient");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Create a new Cloud9 environment
app.post("/api/environments", async (req, res) => {
  const { name, description, instanceType, ownerArn } = req.body;

  if (!name) return res.status(400).json({ error: "Environment name is required" });

  try {
    const environmentId = await createEnvironment({ name, description, instanceType, ownerArn });
    const consoleUrl = buildConsoleUrl(environmentId);

    res.json({
      environmentId,
      consoleUrl,
      message: `Environment "${name}" is being created. It will be ready in ~1-2 minutes.`,
    });
  } catch (err) {
    console.error("Create environment error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get status of a specific environment
app.get("/api/environments/:id", async (req, res) => {
  try {
    const env = await getEnvironment(req.params.id);
    if (!env) return res.status(404).json({ error: "Environment not found" });

    const consoleUrl = buildConsoleUrl(env.id);
    res.json({ ...env, consoleUrl });
  } catch (err) {
    console.error("Get environment error:", err);
    res.status(500).json({ error: err.message });
  }
});

// List all environments
app.get("/api/environments", async (req, res) => {
  try {
    const environments = await listEnvironments();
    const result = environments.map((env) => ({
      ...env,
      consoleUrl: buildConsoleUrl(env.id),
    }));
    res.json(result);
  } catch (err) {
    console.error("List environments error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Share an environment with another AWS user
app.post("/api/environments/:id/share", async (req, res) => {
  const { userArn, permissions } = req.body;
  const { id } = req.params;

  if (!userArn) return res.status(400).json({ error: "userArn is required (e.g. arn:aws:iam::123456789012:user/alice)" });

  try {
    const membership = await sharEnvironment(id, userArn, permissions || "read-write");
    const consoleUrl = buildConsoleUrl(id);

    res.json({
      membership,
      consoleUrl,
      message: `Environment shared with ${userArn}. They can access it at the console URL.`,
      shareLink: consoleUrl,
    });
  } catch (err) {
    console.error("Share environment error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`AWS Codespace Sharing app running at http://localhost:${PORT}`);
});
