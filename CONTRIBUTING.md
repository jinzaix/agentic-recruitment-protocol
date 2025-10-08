# Contributing to ARP

Thank you for your interest in contributing to the Agentic Recruitment Protocol (ARP)! This document provides guidelines for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Process](#development-process)
- [Pull Request Guidelines](#pull-request-guidelines)
- [Specification Changes](#specification-changes)
- [Testing Requirements](#testing-requirements)
- [Documentation Requirements](#documentation-requirements)
- [Release Process](#release-process)

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](https://www.contributor-covenant.org/version/2/1/code_of_conduct.html). By participating, you agree to uphold this code.

## Getting Started

### Prerequisites

- Git
- Node.js (v18 or later)
- npm or yarn
- Basic understanding of OpenAPI specifications
- Familiarity with JSON Schema

### Setting Up the Development Environment

1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/your-username/agentic-recruitment-protocol.git
   cd agentic-recruitment-protocol
   ```
3. Install dependencies for the mock server:
   ```bash
   cd mock_server
   npm install
   ```
4. Run the mock server to test your changes:
   ```bash
   npm start
   ```

## How to Contribute

### Types of Contributions

We welcome several types of contributions:

- **Bug Reports**: Report issues with the protocol or mock server
- **Feature Requests**: Propose new features or improvements
- **Documentation**: Improve or add documentation
- **Code**: Fix bugs or implement features
- **Specifications**: Enhance OpenAPI specs or JSON schemas
- **Examples**: Add or improve example requests/responses

### Reporting Issues

Before creating an issue, please:

1. Check if the issue already exists
2. Use the appropriate issue template
3. Provide clear reproduction steps
4. Include relevant logs or error messages

### Proposing Changes

For significant changes:

1. **Create an RFC** (Request for Comments) in the `rfcs/` directory
2. **Discuss** the proposal in GitHub Discussions
3. **Get feedback** from maintainers and community
4. **Implement** the change after approval

## Development Process

### Branching Model

We use a simple branching model:

- `main`: Production-ready code
- `develop`: Integration branch for features
- `feature/*`: Feature branches
- `bugfix/*`: Bug fix branches
- `hotfix/*`: Critical fixes

### Commit Conventions

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(api): add interview scheduling endpoint
fix(mock): resolve schema validation error
docs: update OpenAPI specification
```

### Workflow

1. **Create a branch** from `main` or `develop`
2. **Make your changes** following our guidelines
3. **Test your changes** thoroughly
4. **Update documentation** as needed
5. **Commit** with conventional commit messages
6. **Push** your branch to your fork
7. **Create a pull request**

## Pull Request Guidelines

### Before Submitting

- [ ] Code follows the project's style guidelines
- [ ] All tests pass
- [ ] Documentation is updated
- [ ] Examples are updated (if applicable)
- [ ] Changelog entry is added
- [ ] Commit messages follow conventional format

### PR Template

Use the following template for pull requests:

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update
- [ ] Specification update

## Testing
- [ ] Mock server tests pass
- [ ] OpenAPI spec validates
- [ ] Examples work correctly

## Documentation
- [ ] README updated (if needed)
- [ ] OpenAPI spec updated (if needed)
- [ ] Examples updated (if needed)
- [ ] Changelog updated

## Breaking Changes
List any breaking changes and migration path

## Related Issues
Closes #(issue number)
```

### Review Process

- All PRs require review from at least one maintainer
- Maintainers will review within 7 days
- Address feedback promptly
- Keep PRs focused and reasonably sized
- Squash commits before merging

## Specification Changes

### OpenAPI Specifications

When modifying OpenAPI specs:

1. **Validate** your changes using OpenAPI tools
2. **Update examples** to match new schemas
3. **Test** with the mock server
4. **Document** breaking changes

### JSON Schemas

When modifying JSON schemas:

1. **Maintain backward compatibility** when possible
2. **Update version numbers** for breaking changes
3. **Validate** schemas with test data
4. **Update** OpenAPI specs that reference schemas

### RFC Process

For significant changes:

1. **Create RFC** in `rfcs/` directory
2. **Number sequentially** (e.g., `0002-feature-name.md`)
3. **Include**:
   - Problem statement
   - Proposed solution
   - Implementation details
   - Migration path
   - Examples

## Testing Requirements

### Mock Server Testing

- All changes must work with the mock server
- Add tests for new endpoints
- Update existing tests for modified endpoints
- Ensure examples work correctly

### OpenAPI Validation

- Use tools like `swagger-codegen` or `openapi-generator`
- Validate schemas with JSON Schema validators
- Test with real API clients

### Example Testing

- All examples in `examples/` must work
- Test with curl or similar tools
- Verify response formats match specifications

## Documentation Requirements

### README Updates

Update README.md for:
- New features
- Changed endpoints
- New examples
- Updated quick start instructions

### OpenAPI Documentation

- Use clear, descriptive summaries
- Provide comprehensive examples
- Document all parameters and responses
- Include error scenarios

### Code Comments

- Comment complex logic
- Document API decisions
- Explain non-obvious implementations
- Keep comments up to date

## Release Process

### Version Numbering

We follow [Semantic Versioning](https://semver.org/):

- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

### Changelog

All changes must be documented in `changelog/`:

- **Unreleased changes**: `changelog/unreleased.md`
- **Version releases**: `changelog/vX.Y.Z.md`
- **Format**: Follow [Keep a Changelog](https://keepachangelog.com/) format

### Release Checklist

Before releasing:

- [ ] All tests pass
- [ ] Documentation is complete
- [ ] Changelog is updated
- [ ] Version numbers are updated
- [ ] Breaking changes are documented
- [ ] Migration guides are provided

## Getting Help

### Resources

- **GitHub Issues**: For bug reports and feature requests
- **GitHub Discussions**: For questions and general discussion
- **Documentation**: Check the `spec/` directory for detailed specifications
- **Examples**: See `examples/` directory for usage examples

### Community

- Be respectful and constructive
- Help others when you can
- Ask questions when you need help
- Share your use cases and feedback

## Recognition

Contributors will be recognized in:

- **CONTRIBUTORS.md**: List of all contributors
- **Release notes**: Major contributors for each release
- **GitHub**: Contributor graphs and activity

Thank you for contributing to ARP! 🎉

---

*This document is maintained by the ARP maintainers. Please suggest improvements via pull requests.*
