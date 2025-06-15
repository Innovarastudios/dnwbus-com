import type {
  RefineLayoutThemedTitleProps,
  RefineThemedLayoutV2HeaderProps,
  RefineThemedLayoutV2Props,
  RefineThemedLayoutV2SiderProps,
} from '@refinedev/ui-types';

export type AdminSiderProps = RefineThemedLayoutV2SiderProps & {
  collapsed?: boolean;
};

export type {
  RefineThemedLayoutV2HeaderProps,
  RefineThemedLayoutV2Props,
  RefineLayoutThemedTitleProps,
};
