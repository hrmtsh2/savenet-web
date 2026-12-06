import {
  AdminDeleteUserCommand,
  AdminUserGlobalSignOutCommand,
  CognitoIdentityProviderClient,
} from "@aws-sdk/client-cognito-identity-provider"
import { awsCredentialsProvider } from "@vercel/functions/oidc"
import { awsRoleArn } from "@/lib/aws"

const issuer = process.env.COGNITO_ISSUER
if (!issuer) throw new Error("COGNITO_ISSUER must be configured")

const issuerUrl = new URL(issuer)
const regionMatch = issuerUrl.hostname.match(/^cognito-idp\.([^.]+)\.amazonaws\.com$/)
const userPoolId = issuerUrl.pathname.replace(/^\/|\/$/g, "")
if (!regionMatch || !userPoolId) throw new Error("COGNITO_ISSUER is not a valid Cognito user-pool issuer")

const region = regionMatch[1]
const client = new CognitoIdentityProviderClient({
  region,
  credentials: awsCredentialsProvider({ roleArn: awsRoleArn, clientConfig: { region } }),
})

export async function deleteCognitoAccount(username: string) {
  try {
    await client.send(new AdminUserGlobalSignOutCommand({ UserPoolId: userPoolId, Username: username }))
  } catch (error) {
    if ((error as { name?: string }).name !== "UserNotFoundException") throw error
  }

  try {
    await client.send(new AdminDeleteUserCommand({ UserPoolId: userPoolId, Username: username }))
  } catch (error) {
    if ((error as { name?: string }).name !== "UserNotFoundException") throw error
  }
}
