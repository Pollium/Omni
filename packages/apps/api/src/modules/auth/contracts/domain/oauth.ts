import { OAuthProvider as SocialClient } from 'better-auth/oauth2';

export enum OAuthProviderName{
    Google = 'google',
    Microsoft = 'microsoft',
    GitHub = 'github'
}

export interface OAuthProviderSettings{
    name: OAuthProviderName;
    client: SocialClient;
    pkce: boolean;
    refusesUnverified: boolean;
}

export interface OAuthProfile{
    provider: OAuthProviderName;
    providerAccountId: string;
    email: string;
    emailVerified: boolean;
    name: string;
    avatarUrl: string | null;
}

export interface OAuthStartResult{
    url: string;
}

export interface OAuthStateIssue{
    state: string;
    codeVerifier: string;
}

export interface OAuthStateRecord{
    codeVerifier: string;
    handoffChallenge: string;
    app: string;
    source: string | null;
    campaign: string | null;
}

export interface OAuthAttribution{
    source: string | null;
    campaign: string | null;
}

export interface OAuthHandoff{
    code: string;
    app: string;
}

export interface GitHubEmail{
    email: string;
    primary: boolean;
    verified: boolean;
}
