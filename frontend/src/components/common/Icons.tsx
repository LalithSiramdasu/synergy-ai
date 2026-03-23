import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const BaseIcon = ({ children, className = 'h-4 w-4', ...rest }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...rest}
  >
    {children}
  </svg>
);

export const HomeIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5.5 9.5V20h13V9.5" />
  </BaseIcon>
);

export const SparkIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <path d="m12 3 1.9 4.5L18 9.4l-4.1 1.8L12 16l-1.9-4.8L6 9.4l4.1-1.9L12 3Z" />
    <path d="m19 15 .8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" />
  </BaseIcon>
);

export const BatchIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <rect x="4" y="4" width="7" height="7" rx="1.2" />
    <rect x="13" y="4" width="7" height="7" rx="1.2" />
    <rect x="4" y="13" width="7" height="7" rx="1.2" />
    <rect x="13" y="13" width="7" height="7" rx="1.2" />
  </BaseIcon>
);

export const ChartIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <path d="M4 20h16" />
    <path d="M7 16v-5" />
    <path d="M12 16V8" />
    <path d="M17 16v-9" />
  </BaseIcon>
);

export const BrainIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <path d="M8.5 7a3 3 0 0 1 5.6-1.3A3.3 3.3 0 0 1 18 9v6a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3V9a3.3 3.3 0 0 1 3.9-3.2A3 3 0 0 1 8.5 7Z" />
    <path d="M12 9v6" />
    <path d="M9 12h6" />
  </BaseIcon>
);

export const DrugIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <path d="m8 7 9 9" />
    <path d="m7 8 2.5-2.5a2.2 2.2 0 0 1 3.1 0l5.9 5.9a2.2 2.2 0 0 1 0 3.1L16 17" />
    <path d="M4.5 13.5 7 16l3-3-2.5-2.5a2.1 2.1 0 0 0-3 0 2.1 2.1 0 0 0 0 3Z" />
  </BaseIcon>
);

export const DnaIcon = (props: IconProps) => (
  <BaseIcon {...props}>
    <path d="M6 3c3 2 9 2 12 0" />
    <path d="M6 21c3-2 9-2 12 0" />
    <path d="M8 6c4 4 4 8 0 12" />
    <path d="M16 6c-4 4-4 8 0 12" />
  </BaseIcon>
);
