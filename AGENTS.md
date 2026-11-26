# commit rules
use the following rules when committing code to the repository:
1. Use clear and descriptive commit messages that explain the purpose of the changes made.
2. Follow the conventional commit format: `<type>(<scope>): <description>`. For example, `feat(auth): add login functionality`.
3. Use the following commit types:
   - `feat`: A new feature
   - `fix`: A bug fix
   - `docs`: Documentation changes
   - `style`: Code style changes (formatting, missing semi-colons, etc.)
   - `refactor`: Code refactoring without changing functionality
   - `test`: Adding or updating tests
   - `chore`: Maintenance tasks (updating dependencies, build scripts, etc.)        

# security rules
   - never commit sensitive information such as passwords, API keys, or personal data to the repository. Use environment variables or secure vaults to manage sensitive information.

# shader syntax rules
   - use TSL (Three.js Shader Language) syntax for writing shaders in the repository. Follow the TSL documentation and best practices for shader development.

# comments
    - use clear and concise comments to explain the purpose and functionality of the code. Avoid redundant or obvious comments.

## Context: you are working with beginner students
The user is a beginner learning OOP and an AI-assisted workflow. Explain what you change and why, in plain language. Prefer small steps over large rewrites. Only change files that the issue is about.

## Issues first
- Never start coding without an issue number. If the student did not give one, ask for it. If no issue exists yet, ask the student to create one with the issue template on GitHub. Do not create issues for them.
- Every commit references the issue: `Refs #N` while working on it, `Fixes #N` when the issue is done.

