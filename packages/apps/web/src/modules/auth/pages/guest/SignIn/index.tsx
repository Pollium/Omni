import typia from 'typia';
import AuthShell from '@omni/ui/components/AuthShell';
import AuthActions, { authActionClassName } from '@omni/ui/components/AuthActions';
import Field from '@omni/ui/components/Field';
import Form from '@omni/ui/components/Form';
import OAuthButtons from '@omni/ui/components/OAuthButtons';
import Reveal from '@omni/ui/components/Reveal';
import AuthHeading from '@/modules/auth/components/AuthHeading';
import SignInPassword from '@/modules/auth/components/SignInPassword';
import TermsNotice from '@/modules/auth/components/TermsNotice';
import { OAuthProvider } from '@omni/contracts/auth/domain';
import { CheckEmailInput, SignInInput } from '@omni/contracts/auth/http';
import { Validator } from '@omni/ui/contracts/form';
import { useForm } from '@omni/ui/hooks/forms/use-form';
import { beginHandoff } from '@omni/ui/utils/session/handoff';
import { authApi } from '@/modules/auth/api/api';
import { useAuthFlow } from '@/modules/auth/hooks/use-auth-flow';
import { useSignInStart } from '@/modules/auth/hooks/use-sign-in-start';
import { appSignUpUrl, authHref, finishAuth } from '@/modules/auth/utils/app';
import { authErrorMessage } from '@/modules/auth/utils/error-messages';
import { useLingui } from '@lingui/react/macro';
import { msg } from '@lingui/core/macro';
import { Button } from '@heroui/react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

type SignInStep = 'email' | 'password';

const validators: Record<SignInStep, Validator> = {
    email: typia.createValidate<CheckEmailInput>(),
    password: typia.createValidate<SignInInput>()
};

const SignIn = () => {
    const { t } = useLingui();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const flow = useAuthFlow();
    const requestedEmail = params.get('email') ?? '';
    const requestedProvider = params.get('provider');
    const [step, setStep] = useState<SignInStep>('email');
    const form = useForm<SignInInput>({
        validate: validators[step],
        submitErrorMessage: authErrorMessage(msg`Could not sign in. Try again.`),
        submitErrorFields: { 'Auth::InvalidCredentials': 'password' },
        initialValues: {
            email: requestedEmail,
            password: ''
        },
        onSubmit: async (values) => {
            if(step === 'email'){
                await checkEmail(values.email);
                return;
            }

            finishAuth(await authApi.signIn(values), flow.app, flow.next);
        }
    });

    const checkEmail = async (email: string) => {
        const { exists } = await authApi.checkEmail({ email });
        if(exists){
            setStep('password');
            return;
        }

        if(flow.app.signUpUrl){
            window.location.assign(appSignUpUrl(flow.app.signUpUrl, flow.next, email));
            return;
        }

        await navigate(authHref('/sign-up', flow, email));
    };

    const continueWith = async (provider: OAuthProvider) => {
        window.location.href = authApi.oauthStartUrl(provider, flow.app, await beginHandoff(flow.next));
    };

    useSignInStart({
        email: requestedEmail,
        provider: requestedProvider,
        providers: flow.instance.providers,
        onEmail: () => {
            form.submit();
        },
        onProvider: (provider) => {
            void continueWith(provider);
        }
    });

    return (
        <AuthShell>
            <AuthHeading
                className='hidden max-sm:block'
                title={step === 'email' ? flow.instance.name : t`Welcome back`}
                logoUrl={step === 'email' ? flow.instance.logoUrl : undefined}
                chip={step === 'password' ? form.values.email : undefined}
                onChipPress={step === 'password' ? () => setStep('email') : undefined}
            />

            <div className={step === 'password' ? 'max-sm:hidden' : undefined}>
                <OAuthButtons
                    providers={flow.instance.providers}
                    onContinue={(provider) => {
                        void continueWith(provider);
                    }}
                    or={t`or`}
                    labels={{
                        google: t`Continue with Google`,
                        github: t`Continue with GitHub`,
                        microsoft: t`Continue with Microsoft`
                    }}
                />
            </div>

            <Form form={form} className='flex flex-col max-sm:flex-1'>
                <div className={step === 'password' ? 'max-sm:hidden' : undefined}>
                    <Field form={form} name='email' label={t`Email`} type='email' placeholder={t`Email`} autoComplete='email' />
                </div>

                <Reveal show={step === 'password'}>
                    <SignInPassword form={form} />
                </Reveal>

                <div className='hidden max-sm:block max-sm:flex-1' />

                <AuthActions>
                    <Button type='submit' fullWidth className={`mt-4 ${authActionClassName}`} isPending={form.submitting}>
                        {step === 'email' ? t`Continue` : t`Sign in`}
                    </Button>
                    {step === 'email' ? (
                        <div className='sm:hidden'>
                            <TermsNotice instance={flow.instance} />
                        </div>
                    ) : null}
                </AuthActions>
            </Form>

            <div className='max-sm:hidden'>
                <TermsNotice instance={flow.instance} />
            </div>
        </AuthShell>
    );
};

export default SignIn;
