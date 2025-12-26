module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/tests/**/*.test.ts"],
  moduleNameMapper: {
    "^@repo/hello-world-domain$": "<rootDir>/libs/hello-world-domain/src/index.ts",
    "^@repo/hello-world-application$": "<rootDir>/libs/hello-world-application/src/index.ts"
  }
};
