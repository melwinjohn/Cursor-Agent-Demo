const { Cloud9Client, CreateEnvironmentEC2Command, DescribeEnvironmentsCommand, CreateEnvironmentMembershipCommand, ListEnvironmentsCommand } = require("@aws-sdk/client-cloud9");

const client = new Cloud9Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function createEnvironment({ name, description, instanceType, ownerArn }) {
  const command = new CreateEnvironmentEC2Command({
    name,
    description: description || `Cloud9 environment: ${name}`,
    instanceType: instanceType || "t3.small",
    automaticStopTimeMinutes: 30,
    ownerArn,
    connectionType: "CONNECT_SSM",
  });

  const response = await client.send(command);
  return response.environmentId;
}

async function getEnvironment(environmentId) {
  const command = new DescribeEnvironmentsCommand({
    environmentIds: [environmentId],
  });

  const response = await client.send(command);
  return response.environments?.[0] || null;
}

async function listEnvironments() {
  const listCmd = new ListEnvironmentsCommand({});
  const listRes = await client.send(listCmd);

  if (!listRes.environmentIds?.length) return [];

  const describeCmd = new DescribeEnvironmentsCommand({
    environmentIds: listRes.environmentIds,
  });
  const describeRes = await client.send(describeCmd);
  return describeRes.environments || [];
}

async function sharEnvironment(environmentId, userArn, permissions = "read-write") {
  const command = new CreateEnvironmentMembershipCommand({
    environmentId,
    userArn,
    permissions,
  });

  const response = await client.send(command);
  return response.membership;
}

function buildConsoleUrl(environmentId, region) {
  const r = region || process.env.AWS_REGION || "us-east-1";
  return `https://${r}.console.aws.amazon.com/cloud9/ide/${environmentId}`;
}

module.exports = { createEnvironment, getEnvironment, listEnvironments, sharEnvironment, buildConsoleUrl };
