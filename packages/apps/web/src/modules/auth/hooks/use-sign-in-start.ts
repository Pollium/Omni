import { OAuthProvider } from '@omni/contracts/auth/domain';
import { useEffect, useEffectEvent, useRef } from 'react';

interface SignInStart{
    email: string;
    provider: string | null;
    providers: OAuthProvider[];
    onEmail: () => void;
    onProvider: (provider: OAuthProvider) => void;
}

export const useSignInStart = ({ email, provider, providers, onEmail, onProvider }: SignInStart) => {
    const started = useRef(false);
    const startEmail = useEffectEvent(onEmail);
    const startProvider = useEffectEvent(onProvider);

    useEffect(() => {
        if(started.current) return;
        started.current = true;

        const oauthProvider = providers.find((candidate) => candidate === provider);
        if(oauthProvider !== undefined){
            startProvider(oauthProvider);
            return;
        }

        if(email === '') return;
        startEmail();
    }, [email, provider, providers]);
};
