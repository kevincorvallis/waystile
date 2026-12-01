import { z } from "zod";

const NativeUrlSchema = z.instanceof(URL);
const RegexpSchema = z.instanceof(RegExp);

// ===== Process & URL Options =====
const ProcessInfoSchema = z
  .object({
    name: z.string(),
    bundleId: z.string(),
    path: z.string(),
    windowTitle: z.string().optional(),
  });

export type ProcessInfo = z.infer<typeof ProcessInfoSchema>;

const OpenUrlOptionsSchema = z
  .object({
    opener: ProcessInfoSchema.nullable(),
    originalUrl: NativeUrlSchema.optional(),
  });

export type OpenUrlOptions = z.infer<typeof OpenUrlOptionsSchema>;

// ===== URL Schemas =====

const UrlTransformerSchema = z.custom<(url: URL, options: OpenUrlOptions) => string | URL>(
  (value) => typeof value === "function",
  "Expected a URL transform function"
);

const UrlTransformSpecificationSchema = z
  .union([z.string(), NativeUrlSchema, UrlTransformerSchema]);

// ===== Matcher Schemas =====
const UrlMatcherFunctionSchema = z.custom<(url: URL, options: OpenUrlOptions) => boolean>(
  (value) => typeof value === "function",
  "Expected a URL matcher function"
);

const UrlMatcherSchema = z
  .union([z.string(), RegexpSchema, UrlMatcherFunctionSchema]);

const UrlMatcherPatternSchema = z.union([
  UrlMatcherSchema,
  z.array(UrlMatcherSchema),
]);

// ===== Browser Schemas =====

const appTypes = ["appName", "bundleId", "path", "none"] as const;

const ProfileDirectorySchema = z.string().refine(
  (value) => value === "" || (value.trim() !== "" && value !== "." && value !== ".." && !/[\\/\u0000\r\n]/.test(value)),
  "Profile directory must be a single folder name"
);

export type AppType = (typeof appTypes)[number];

const BrowserConfigSchema = z
  .object({
    name: z.string(),
    appType: z.enum(appTypes).optional(),
    openInBackground: z.boolean().optional(),
    profile: z.string().optional(),
    profileDirectory: ProfileDirectorySchema.optional(),
    args: z.array(z.string()).optional(),
    action: z.enum(["open", "prompt"]).optional(),
    private: z.boolean().optional(),
    newWindow: z.boolean().optional(),
  })
  .describe("A browser or app to open for urls");

export const BrowserConfigStrictSchema = z.object({
  name: z.string(),
  appType: z.enum(appTypes),
  openInBackground: z.boolean().optional(),
  profile: z.string(),
  profileDirectory: ProfileDirectorySchema.optional(),
  args: z.array(z.string()),
  action: z.enum(["open", "prompt"]).optional(),
  private: z.boolean().optional(),
  newWindow: z.boolean().optional(),
  matchedRule: z.number().optional(),
  url: z.string(),
});

const BrowserResolverSchema = z.custom<(url: URL, options: OpenUrlOptions) => string | BrowserConfig>(
  (value) => typeof value === "function",
  "Expected a browser resolver function"
);

export const BrowserSpecificationSchema = z
  .union([z.null(), z.string(), BrowserConfigSchema, BrowserResolverSchema]);

// ===== Rule Schemas =====
const RewriteRuleSchema = z
  .object({
    match: UrlMatcherPatternSchema,
    url: UrlTransformSpecificationSchema,
  })
  .describe(
    "A rewrite rule contains a matcher and a url. If the matcher matches when opening a url, the url will be rewritten to the returnedurl in the rewrite rule."
  );

const HandlerRuleSchema = z
  .object({
    match: UrlMatcherPatternSchema,
    browser: BrowserSpecificationSchema,
    sourceApps: z.array(z.string()).optional(),
    enabled: z.boolean().optional(),
    url: UrlTransformSpecificationSchema.optional(),
    transformScript: z.string().optional(),
    ruleIndex: z.number().int().nonnegative().optional(),
  })
  .describe(
    "A handler contains a matcher and a browser. If the matcher matches when opening a url, the browser in the handler will be opened."
  );

// ===== Configuration Schemas =====
const ConfigOptionsSchema = z
  .object({
    urlShorteners: z.array(z.string()).optional(),
    transformScript: z.string().optional(),
    logRequests: z.boolean().optional().describe("Log to file on disk"),
    checkForUpdates: z.boolean().optional().describe("Check for updates"),
    keepRunning: z.boolean().optional().describe("Keep the app running"),
    hideIcon: z.boolean().optional().describe("Hide the app icon")
  });

/**
 * @internal - don't export this schema as a type
 */
export const ConfigSchema = z
  .object({
    defaultBrowser: BrowserSpecificationSchema.describe(
      "The default browser or app to open for urls where no other handler"
    ),
    options: ConfigOptionsSchema.optional(),
    rewrite: z
      .array(RewriteRuleSchema)
      .optional()
      .describe(
        "An array of rewriter rules that can change the url being opened"
      ),
    handlers: z
      .array(HandlerRuleSchema)
      .optional()
      .describe(
        "An array of handlers to select which browser or app to open for urls"
      ),
  })
  .describe(
    `
  This represents the full \`~/.finicky.js\` configuration object

  Example usage:

  \`\`\`js
   export default = {
     defaultBrowser: "Google Chrome",
     options: {
       logRequests: false
     },
     handlers: [{
       match: "example.com*",
       browser: "Firefox"
     }]
   }
  \`\`\`
`
  );

export type UrlTransformSpecification = z.infer<
  typeof UrlTransformSpecificationSchema
>;
export type UrlTransformer = z.infer<typeof UrlTransformerSchema>;

export type UrlMatcherFunction = z.infer<typeof UrlMatcherFunctionSchema>;
export type UrlMatcher = z.infer<typeof UrlMatcherSchema>;
export type UrlMatcherPattern = z.infer<typeof UrlMatcherPatternSchema>;
export type BrowserConfigStrict = z.infer<typeof BrowserConfigStrictSchema>;

export type BrowserConfig = z.infer<typeof BrowserConfigSchema>;
export type BrowserResolver = z.infer<typeof BrowserResolverSchema>;
export type BrowserSpecification = z.infer<typeof BrowserSpecificationSchema>;

export type RewriteRule = z.infer<typeof RewriteRuleSchema>;
export type HandlerRule = z.infer<typeof HandlerRuleSchema>;

export type ConfigOptions = z.infer<typeof ConfigOptionsSchema>;
export type Config = z.infer<typeof ConfigSchema>;

// Type generation uses explicit overrides for native objects and callbacks.
export const typeSchemas = {
  NativeUrlSchema, RegexpSchema, UrlTransformerSchema, UrlMatcherFunctionSchema,
  BrowserResolverSchema, OpenUrlOptionsSchema, BrowserConfigSchema,
};
