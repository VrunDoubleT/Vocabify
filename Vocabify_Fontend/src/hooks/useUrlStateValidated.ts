import {useLocation, useNavigate} from 'react-router-dom'
import {useMemo, useCallback} from 'react'

type Validator<T> = (value: string | null) => T

interface UrlParamConfig<T> {
    default: T
    validator?: Validator<T>
}

type UrlConfig<T extends Record<string, any>> = {
    [K in keyof T]: UrlParamConfig<T[K]>
}

export const useUrlStateValidated = <T extends Record<string, any>>(config: UrlConfig<T>) => {
    const location = useLocation()
    const navigate = useNavigate()

    const urlState: T = useMemo(() => {
        const params = new URLSearchParams(location.search)
        const result = {} as T

        for (const key in config) {
            const paramValue = params.get(key)
            const {default: defaultValue, validator} = config[key]
            try {
                if (validator) {
                    result[key] = validator(paramValue)
                } else {
                    result[key] = paramValue !== null ? (paramValue as any) : defaultValue
                }
            } catch {
                result[key] = defaultValue
            }
        }

        return result
    }, [location.search, config])

    const setUrlState = useCallback(
        (updates: Partial<T>, options?: {replace?: boolean}) => {
            const params = new URLSearchParams(location.search)

            Object.entries(updates).forEach(([key, value]) => {
                if (value !== undefined && value !== '') {
                    params.set(key, String(value))
                } else {
                    params.delete(key)
                }
            })

            navigate(
                {pathname: location.pathname, search: params.toString()},
                {replace: options?.replace ?? true}
            )
        },
        [location.pathname, location.search, navigate]
    )

    return [urlState, setUrlState] as const
}
