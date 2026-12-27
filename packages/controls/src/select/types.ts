import type { FilterConfig, FilterFn, JigItem } from '@awdlab/jig/api';

type _SelectFilterOptions = {
  clearFilterOnClose?: boolean;
};
export type SelectFilterOptions<T extends object> = _SelectFilterOptions & FilterConfig<T>;

export type SelectFilterFn<T extends object> = FilterFn<JigItem<T>>;
