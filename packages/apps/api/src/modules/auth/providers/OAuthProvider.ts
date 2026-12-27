import { OAuthError } from '../contracts/domain/errors';
import { OAuthProfile, OAuthProviderName, OAuthProviderSettings } from '../contracts/domain/oauth';
import { config } from '@/shared/config';

export default class OAuthProvider{
    readonly #settings: OAuthProviderSettings;

    constructor(settings: OAuthProviderSettings){
        this.#settings = settings;
    }

    get name(): OAuthProviderName{
        return this.#settings.name;
    }

    get configured(): boolean{
        const { clientId, clientSecret } = config.oauth[this.name];

        return clientId !== '' && clientSecret !== '';
    }

    async getAuthorizationUrl(state: string, codeVerifier: string): Promise<string>{
        this.#assertConfigured();
        const url = await this.#settings.client.createAuthorizationURL({ state, ...this.#grant(codeVerifier) });

        return url.toString();
    }

    async exchangeCode(code: string, codeVerifier: string): Promise<OAuthProfile>{
        this.#assertConfigured();
        const { user, subject } = await this.#identify(code, codeVerifier);
        if(!user.email) throw OAuthError.EmailNotProvided();
        if(this.#settings.refusesUnverified && !user.emailVerified) throw OAuthError.EmailNotVerified();

        return {
            provider: this.name,
            providerAccountId: subject,
            email: user.email,
            emailVerified: user.emailVerified,
            name: user.name ?? '',
            avatarUrl: user.image ?? null
        };
    }

    async #identify(code: string, codeVerifier: string){
        const { client } = this.#settings;
        try{
            const tokens = await client.validateAuthorizationCode({ code, ...this.#grant(codeVerifier) });
            const info = tokens === null ? null : await client.getUserInfo(tokens);
            if(tokens === null || info === null) throw OAuthError.ExchangeFailed();

            return {
                user: info.user,
                subject: String(await client.accountSubject({ tokens, profile: info.data }))
            };
        }catch{
            throw OAuthError.ExchangeFailed();
        }
    }

    #grant(codeVerifier: string){
        return {
            codeVerifier: this.#settings.pkce ? codeVerifier : '',
            redirectURI: `${config.webUrl}/auth/oauth/${this.name}/callback`
        };
    }

    #assertConfigured(){
        if(!this.configured) throw OAuthError.NotConfigured();
    }
}
