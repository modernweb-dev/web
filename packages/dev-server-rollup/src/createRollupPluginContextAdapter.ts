import {
  Context,
  DevServerCoreConfig,
  FSWatcher,
  ResolveOptions,
  Plugin as WdsPlugin,
} from '@web/dev-server-core';
import path from 'path';
import {
  CustomPluginOptions,
  MinimalPluginContext,
  ModuleInfo,
  PluginContext,
  TransformPluginContext,
} from 'rollup';

import { isOutsideRootDir } from './utils.js';

export function createRollupPluginContextAdapter<
  T extends PluginContext | MinimalPluginContext | TransformPluginContext,
>(
  pluginContext: T,
  wdsPlugin: WdsPlugin,
  config: DevServerCoreConfig,
  fileWatcher: FSWatcher,
  context: Context,
  pluginMetaPerModule: Map<string, CustomPluginOptions>,
) {
  return {
    ...pluginContext,

    getModuleInfo(id: string): Partial<ModuleInfo> {
      return {
        id,
        code: context.body as string,
        ast: null,
        dynamicallyImportedIds: [],
        dynamicallyImportedIdResolutions: [],
        dynamicImporters: [],
        hasDefaultExport: false,
        implicitlyLoadedBefore: [],
        implicitlyLoadedAfterOneOf: [],
        importedIds: [],
        importedIdResolutions: [],
        importers: [],
        isEntry: false,
        isExternal: false,
        isIncluded: false,
        moduleSideEffects: false,
        syntheticNamedExports: false,
        meta: pluginMetaPerModule.get(id) ?? {},
      };
    },

    addWatchFile(id: string) {
      const filePath = path.join(process.cwd(), id);
      fileWatcher.add(filePath);
    },

    emitAsset() {
      throw new Error('Emitting files is not yet supported');
    },

    emitFile() {
      throw new Error('Emitting files is not yet supported');
    },

    getAssetFileName() {
      throw new Error('Emitting files is not yet supported');
    },

    getFileName() {
      throw new Error('Emitting files is not yet supported');
    },

    setAssetSource() {
      throw new Error('Emitting files is not yet supported');
    },

    async resolve(source: string, importer: string, options: ResolveOptions) {
      if (!context) throw new Error('Context is required.');

      const { skipSelf, ...resolveOptions } = options;

      if (skipSelf) wdsPlugin.resolveImportSkip?.(context, source, importer);

      for (const pl of config.plugins ?? []) {
        if (pl.resolveImport && (!skipSelf || pl !== wdsPlugin)) {
          const result = await pl.resolveImport({
            source,
            context,
            resolveOptions,
          });
          let resolvedId: string | undefined;
          if (typeof result === 'string') {
            resolvedId = result;
          } else if (typeof result === 'object') {
            resolvedId = result?.id;
          }

          if (resolvedId) {
            if (path.isAbsolute(resolvedId)) {
              return { id: resolvedId };
            }

            // a relative id is relative to the URL of the importer. For importers outside the root dir
            // that URL does not match the file path, so an id pointing back inside the root dir
            // must be resolved from the root dir
            if (isOutsideRootDir(context.path)) {
              const browserPath = path.posix.join(path.posix.dirname(context.path), resolvedId);
              if (!isOutsideRootDir(browserPath)) {
                return { id: path.join(config.rootDir, browserPath) };
              }
            }

            return { id: path.join(path.dirname(importer), resolvedId) };
          }
        }
      }
    },

    async resolveId(
      source: string,
      importer: string,
      options: { isEntry: boolean; skipSelf: boolean; custom: Record<string, unknown> },
    ) {
      const resolveResult = await this.resolve(source, importer, options);
      if (typeof resolveResult === 'string') {
        return resolveResult;
      }
      if (typeof resolveResult === 'object') {
        return resolveResult?.id;
      }
      return resolveResult;
    },
  };
}
