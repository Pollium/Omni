import OAuthProvider from './OAuthProvider';
import { GitHubEmail, OAuthProviderName } from '../contracts/domain/oauth';
import { OAuthError } from '../contracts/domain/errors';
import { config } from '@/shared/config';
import { OAuth2Tokens, OAuthAccountKeyContext } from 'better-auth/oauth2';
import { github, GithubProfile, google, microsoft, MicrosoftEntraIDProfile } from 'better-auth/social-providers';

const GITHUB_API = 'https://api.github.com';
const VERIFIED_FLAGS = new Set<unknown>([true, 'true', '1']);

const fromGitHub = async <T>(path: string, accessToken: string | undefined): Promise<T> => {
    const response = await fetch(`${GITHUB_API}${path}`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'omni'
        }
    });
    if(!response.ok) throw OAuthError.ExchangeFailed();

    return response.json() as Promise<T>;
};

const gitHubUser = async ({ accessToken }: OAuth2Tokens) => {
    const profile = await fromGitHub<GithubProfile>('/user', accessToken);
    const emails = await fromGitHub<GitHubEmail[]>('/user/emails', accessToken);
    const verified = emails.find((entry) => entry.primary && entry.verified) ?? emails.find((entry) => entry.verified);

    return {
        user: {
            name: profile.name ?? profile.login,
            email: verified?.email,
            image: profile.avatar_url,
            emailVerified: true
        },
        data: profile
    };
};

const providers = [
    new OAuthProvider({
        name: OAuthProviderName.Google,
        pkce: true,
        refusesUnverified: false,
        client: google({
            ...config.oauth.google,
            disableDefaultScope: true,
            scope: ['openid', 'email', 'profile'],
            includeGrantedScopes: false,
            mapProfileToUser: (profile) => ({ emailVerified: String(profile.email_verified) === 'true' })
        })
    }),
    new OAuthProvider({
        name: OAuthProviderName.Microsoft,
        pkce: true,
        refusesUnverified: true,
        client: {
            ...microsoft({
                ...config.oauth.microsoft,
                tenantId: config.oauth.microsoft.tenant,
                disableDefaultScope: true,
                scope: ['openid', 'profile', 'email'],
                disableProfilePhoto: true,
                mapProfileToUser: (profile) => ({
                    image: undefined,
                    emailVerified: VERIFIED_FLAGS.has(profile.email_verified) || VERIFIED_FLAGS.has(profile.xms_edov)
                })
            }),
            accountSubject: ({ profile }: OAuthAccountKeyContext<MicrosoftEntraIDProfile>) => profile.sub
        }
    }),
    new OAuthProvider({
        name: OAuthProviderName.GitHub,
        pkce: false,
        refusesUnverified: false,
        client: github({ ...config.oauth.github, getUserInfo: gitHubUser })
    })
];

export const resolveProvider = (name: string): OAuthProvider => {
    const provider = providers.find((candidate) => candidate.name === name);
    if(!provider) throw OAuthError.UnknownProvider();

    return provider;
};

export const configuredProviders = (): OAuthProviderName[] =>
    providers
        .filter((provider) => provider.configured)
        .map((provider) => provider.name);
