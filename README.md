# AWS Codespace Sharing

A web app to create and share **AWS Cloud9** development environments (AWS's cloud IDE) in seconds.

## Features

- **Create** a Cloud9 environment — pick name, description, and instance size
- **Share** it instantly — add another AWS user by their IAM ARN and set read-write or read-only access
- **List** all your environments with direct "Open IDE" links
- Auto-fills the Share form after creating an environment

## Quick Start

### 1. Prerequisites

- Node.js 18+
- An AWS account with permissions for Cloud9 (`cloud9:*`) and IAM read access

### 2. Configure AWS credentials

```bash
cp .env.example .env
# Edit .env and fill in your AWS credentials
```

`.env` variables:

| Variable | Description |
|---|---|
| `AWS_ACCESS_KEY_ID` | Your AWS access key |
| `AWS_SECRET_ACCESS_KEY` | Your AWS secret key |
| `AWS_REGION` | Region to create environments in (default: `us-east-1`) |
| `PORT` | Local port (default: `3000`) |

### 3. Install & run

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## How sharing works

AWS Cloud9 membership is managed via IAM ARNs. To share an environment:

1. Create an environment (or paste an existing Environment ID)
2. Enter the recipient's IAM ARN, e.g. `arn:aws:iam::123456789012:user/alice`
3. Choose **read-write** or **read-only**
4. Click **Share Environment** — the recipient gets access immediately

Send the generated **Console URL** to your collaborator. They sign in to their own AWS account and the environment appears in their Cloud9 dashboard.

## API

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/environments` | Create a new environment |
| `GET` | `/api/environments` | List all environments |
| `GET` | `/api/environments/:id` | Get environment status |
| `POST` | `/api/environments/:id/share` | Share with another user |

## Required IAM permissions

```json
{
  "Effect": "Allow",
  "Action": [
    "cloud9:CreateEnvironmentEC2",
    "cloud9:DescribeEnvironments",
    "cloud9:ListEnvironments",
    "cloud9:CreateEnvironmentMembership"
  ],
  "Resource": "*"
}
```
