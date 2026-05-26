module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/tests/**/*.test.ts"],
  moduleNameMapper: {
    "^@repo/hello-world$": "<rootDir>/libs/hello-world/src/index.ts"
  },
  transformIgnorePatterns: ["/node_modules/(?!aws-cdk-lib)"]
};
