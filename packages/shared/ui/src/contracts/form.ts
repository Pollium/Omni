import { IValidation } from 'typia';
import { FormEvent } from 'react';

export type Validator<T = unknown> = (input: T) => IValidation<unknown>;

export interface FormOptions<T>{
    validate: Validator<T>;
    initialValues: T;
    onSubmit: (values: T) => void | Promise<void>;
    submitErrorMessage: (error: Error) => string | null;
    submitErrorFields?: Readonly<Partial<Record<string, keyof T & string>>>;
}

export interface FieldBinding<V>{
    name: string;
    value: V;
    onChange: (value: V) => void;
    onBlur: () => void;
    isInvalid: boolean;
    errorMessage: string | undefined;
}

export interface FormApi<T>{
    values: T;
    submitting: boolean;
    submitError: string | null;
    field: <K extends keyof T>(name: K) => FieldBinding<T[K]>;
    handleSubmit: (event: FormEvent) => void;
    submit: () => void;
}

export type ErrorMap = Partial<Record<string, string>>;

export type TouchedMap = Partial<Record<string, boolean>>;
