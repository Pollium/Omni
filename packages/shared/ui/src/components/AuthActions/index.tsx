import { ReactNode } from 'react';

interface AuthActionsProps{
    children: ReactNode;
    className?: string;
}

export const authActionClassName = 'max-sm:mt-0 max-sm:h-[3.375rem] max-sm:rounded-full max-sm:text-base max-sm:font-semibold';

const AuthActions = ({ children, className = '' }: AuthActionsProps) => (
    <div className={`${className} sm:contents max-sm:mt-auto max-sm:flex max-sm:flex-col max-sm:gap-3 max-sm:pt-3 max-sm:pb-[max(env(safe-area-inset-bottom),1rem)]`}>
        {children}
    </div>
);

export default AuthActions;
