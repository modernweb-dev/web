import * as playwright from 'playwright';
import { LaunchOptions, devices } from 'playwright';
import {
  ConnectBrowserFn,
  CreateBrowserContextFn,
  CreatePageFn,
  PlaywrightLauncher,
  ProductType,
} from './PlaywrightLauncher.js';

const validProductTypes: ProductType[] = ['chromium', 'firefox', 'webkit'];

export { PlaywrightLauncher, devices, playwright, type ProductType };

export interface PlaywrightLauncherArgs {
  product?: ProductType;
  launchOptions?: LaunchOptions;
  /** Supplies a connection to an existing browser for regular test sessions. */
  connectBrowser?: ConnectBrowserFn;
  createBrowserContext?: CreateBrowserContextFn;
  createPage?: CreatePageFn;
  __experimentalWindowFocus__?: boolean;
  concurrency?: number;
}

export function playwrightLauncher(args: PlaywrightLauncherArgs = {}) {
  const {
    product = 'chromium',
    launchOptions = {},
    connectBrowser,
    createBrowserContext = ({ browser }) => browser.newContext(),
    createPage = ({ context }) => context.newPage(),
    __experimentalWindowFocus__ = false,
    concurrency,
  } = args;

  if (!validProductTypes.includes(product)) {
    throw new Error(
      `Invalid product: ${product}. Valid product types: ${validProductTypes.join(', ')}`,
    );
  }

  return new PlaywrightLauncher(
    product,
    launchOptions,
    createBrowserContext,
    createPage,
    __experimentalWindowFocus__,
    concurrency,
    connectBrowser,
  );
}
