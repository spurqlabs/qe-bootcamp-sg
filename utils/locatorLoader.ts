import { Locator, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

export interface LocatorDef {
  strategy: 'role' | 'css' | 'text' | 'testId' | 'label' | 'placeholder';
  role?: string;
  name?: string;
  exact?: boolean;
  value?: string;
}

export type LocatorMap = Record<string, LocatorDef>;

export function loadLocators(pageName: string): LocatorMap {
  const file = path.resolve(__dirname, '..', 'locators', `${pageName}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

const fill = (text: string | undefined, params: Record<string, string>) =>
  text?.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? `{${k}}`);

export function resolveLocator(page: Page, def: LocatorDef, params: Record<string, string> = {}): Locator {
  const value = fill(def.value, params) ?? '';
  switch (def.strategy) {
    case 'role':
      return page.getByRole(def.role as any, { name: fill(def.name, params), exact: def.exact });
    case 'css':
      return page.locator(value);
    case 'text':
      return page.getByText(value, { exact: def.exact });
    case 'testId':
      return page.getByTestId(value);
    case 'label':
      return page.getByLabel(value, { exact: def.exact });
    case 'placeholder':
      return page.getByPlaceholder(value, { exact: def.exact });
  }
}
