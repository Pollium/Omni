import { Trans } from '@lingui/react/macro';
import { ReactNode } from 'react';

interface AuthHeadingProps{
    title: string;
    logoUrl?: string;
    children?: ReactNode;
    chip?: string;
    onChipPress?: () => void;
    className?: string;
}

const AuthHeading = ({ title, logoUrl = '', children, chip, onChipPress, className = '' }: AuthHeadingProps) => (
    <header className={`${className} mb-8 text-center max-sm:mb-6`}>
        <h1 className='text-xl font-semibold tracking-tight text-foreground max-sm:text-3xl max-sm:font-bold max-sm:leading-10'>
            {logoUrl === '' ? title : <img src={logoUrl} alt={title} className='mx-auto size-12' />}
        </h1>
        {chip === undefined || onChipPress === undefined ? null : (
            <p className='mt-3'>
                <span className='inline-flex items-center gap-2 rounded-full bg-foreground/10 py-1 pl-4 pr-1 text-sm text-foreground'>
                    {chip}
                    <button
                        type='button'
                        onClick={onChipPress}
                        className='rounded-full bg-background px-3 py-1 text-xs font-semibold text-foreground'
                    >
                        <Trans>Change</Trans>
                    </button>
                </span>
            </p>
        )}
        {children === undefined ? null : <p className='mt-1.5 text-sm text-muted max-sm:mt-2 max-sm:text-base max-sm:leading-6'>{children}</p>}
    </header>
);

export default AuthHeading;
