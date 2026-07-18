# Contributing to EcoBite

First off, thank you for considering contributing to EcoBite! It's people like you that make EcoBite such a great tool for sustainability.

## Getting Started

1. **Fork the repository** on GitHub.
2. **Clone your fork** locally.
3. **Install dependencies** using `pnpm install` at the monorepo root.
4. **Create a branch** for your feature or bug fix (`git checkout -b feature/my-new-feature`).

## Pull Request Process

1. Ensure any install or build dependencies are removed before the end of the layer when doing a build.
2. Update the README.md with details of changes to the interface, if applicable.
3. Ensure all tests pass (`pnpm test`).
4. You may merge the Pull Request in once you have the sign-off of at least one core maintainer.

## Development Guidelines
* We use **TypeScript** strictly. Please avoid using `any`.
* We follow **Clean Architecture** principles. Keep the `carbon-engine` purely functional and decoupled from React/Express.
* Run `pnpm lint` before committing to ensure code style compliance.
