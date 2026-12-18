import { User } from '../user/domain';

export type OAuthProvider = 'google' | 'microsoft' | 'github';

export interface AuthSession{
    token: string;
    user: User;
}

export interface EmailAvailability{
    exists: boolean;
}

export interface UsernameAvailability{
    exists: boolean;
}

export interface ClientRegion{
    country: string | null;
}
