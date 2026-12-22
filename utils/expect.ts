import { expect as baseExpect } from '@playwright/test';
import { config } from './config';

/** expect with the environment's assertion timeout applied. */
export const expect = baseExpect.configure({ timeout: config.timeouts.expect });
