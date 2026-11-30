// Dev points this import at the selected profile's generated Fumadocs index.
declare module '@/.source/server' {
  type Config = typeof import('../source.config');
  type Builder = import('fumadocs-mdx/runtime/server').ServerCreate<Config>;

  export const docs: Awaited<ReturnType<Builder['docs']>>;
}
