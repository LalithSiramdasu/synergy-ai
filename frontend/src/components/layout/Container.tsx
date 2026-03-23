import type { PropsWithChildren } from 'react';

export const Container = ({ children }: PropsWithChildren) => {
  return <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>;
};
