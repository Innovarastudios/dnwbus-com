import {
  After as AfterBase,
  Before as BeforeBase,
  Given as GivenBase,
  Then as ThenBase,
  When as WhenBase,
} from '@cucumber/cucumber';
import { MyWorld } from '../support/world';

export function Before<
  TData extends Record<string, unknown> = Record<string, unknown>,
>(fn: (this: MyWorld<TData>) => void) {
  return BeforeBase(fn);
}

export function After<
  TData extends Record<string, unknown> = Record<string, unknown>,
>(fn: (this: MyWorld<TData>) => void) {
  return AfterBase(fn);
}

export function Given<
  TData extends Record<string, unknown> = Record<string, unknown>,
>(step: string, fn: (this: MyWorld<TData>, ...args: any[]) => void | Promise<void>) {
  return GivenBase(step, fn);
}

export function When<
  TData extends Record<string, unknown> = Record<string, unknown>,
>(step: string, fn: (this: MyWorld<TData>, ...args: any[]) => void | Promise<void>) {
  return WhenBase(step, fn);
}

export function Then<
  TData extends Record<string, unknown> = Record<string, unknown>,
>(step: string, fn: (this: MyWorld<TData>, ...args: any[]) => void | Promise<void>) {
  return ThenBase(step, fn);
}

export { BeforeAll, AfterAll } from '@cucumber/cucumber';
