import {
  UseSelectReturnType as BaseUseSelectReturnType,
  useSelect as useSelectCore,
  type BaseOption,
  type BaseRecord,
  type HttpError,
  type Prettify,
  type UseSelectProps,
} from '@refinedev/core';
import type { SelectProps } from '@mantine/core';

export type UseSelectReturnType<
  TData extends BaseRecord = BaseRecord,
  TOption extends BaseOption = BaseOption,
> = BaseUseSelectReturnType<TData, HttpError, TOption> & {
  selectProps: Prettify<
    Omit<SelectProps, 'data'> & {
      data: TOption[];
    }
  >;
};

/**
 * `useSelect` hook is used to fetch data from the dataProvider and return the options for the select box.
 *
 * It uses `getList` method as query function from the dataProvider that is
 * passed to {@link https://refine.dev/docs/api-reference/core/components/refine-config `<Refine>`}.
 *
 * @see {@link https://refine.dev/docs/api-reference/mantine/hooks/useSelect} for more details.
 *
 * @typeParam TQueryFnData - Result data returned by the query function. Extends {@link https://refine.dev/docs/api-reference/core/interfaceReferences#baserecord `BaseRecord`}
 * @typeParam TError - Custom error object that extends {@link https://refine.dev/docs/api-reference/core/interfaceReferences#httperror `HttpError`}
 * @typeParam TData - Result data returned by the `select` function. Extends {@link https://refine.dev/docs/api-reference/core/interfaceReferences#baserecord `BaseRecord`}. Defaults to `TQueryFnData`
 *
 */
export const useSelect = <
  TQueryFnData extends BaseRecord = BaseRecord,
  TError extends HttpError = HttpError,
  TData extends BaseRecord = TQueryFnData,
  TOption extends BaseOption = BaseOption,
>(
  props: UseSelectProps<TQueryFnData, TError, TData>,
): UseSelectReturnType<TData, TOption> => {
  const baseRes = useSelectCore<TQueryFnData, TError, TData, TOption>(props);

  return {
    ...baseRes,
    selectProps: {
      data: baseRes.options,
      onSearchChange: baseRes.onSearch,
      searchable: true,
      clearable: true,
    },
  };
};
