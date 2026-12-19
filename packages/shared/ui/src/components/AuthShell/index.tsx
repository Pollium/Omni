import { ReactNode } from 'react';

interface AuthShellProps{
    children: ReactNode;
}

const AuthShell = ({ children }: AuthShellProps) => (
    <main className='flex min-h-dvh items-center justify-center bg-background p-4 max-sm:flex-col max-sm:items-stretch max-sm:justify-start max-sm:p-0 max-sm:px-5 max-sm:pt-[max(env(safe-area-inset-top),1rem)]'>
        <section className='w-full max-w-sm max-sm:flex max-sm:flex-1 max-sm:flex-col'>{children}</section>
    </main>
);

export default AuthShell;
