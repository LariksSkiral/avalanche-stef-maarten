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
4. Only commit when i give permission to do so. Do not commit on your own without my approval.      

# security rules
   - never commit sensitive information such as passwords, API keys, or personal data to the repository. Use environment variables or secure vaults to manage sensitive information.

# shader syntax rules
   - use TSL (Three.js Shader Language) syntax for writing shaders in the repository. Follow the TSL documentation and best practices for shader development.

# comments / documentation rules
- use clear and concise comments to explain the purpose and functionality of the code. Avoid redundant or obvious comments.
- Do not add comments that simply repeat what the code already says.
- Explain non-obvious Three.js concepts and calculations.


## Context: you are working with students
The user is a student learning threejs and an AI-assisted workflow. Explain what you change and why, in plain language. Prefer small steps over large rewrites. Only change files that the issue is about.

## Issues first
- Never start coding without an issue number. If the student did not give one, ask for it. If no issue exists yet, ask the student to create one with the issue template on GitHub. Do not create issues for them.
- Every commit references the issue: `Refs #N` while working on it, `Fixes #N` when the issue is done.

## Github workflow
- Use branches for each issue. Name the branch after the issue number and a short description of the changes.
- Never modify the main branch directly.
- Never start working without an assigned GitHub issue.
- Always work in a separate feature or bugfix branch.
- Before making changes, inspect the relevant files and understand the existing implementation.
- Never merge a pull request yourself.
- Never approve your own pull request.
- Never push changes without explicit permission.
- Never create commits without explicit permission.
- Never close issues automatically.

## pull requests
- When creating a pull request, provide a clear description of the changes made and reference the related issue number. Use the following format: `Refs #N - <short description of changes>`.
- Include a list of modified files.
- Explain how the implementation works.
- merging pull requests should be done by a reviewer, not an ai agent.

## GSAP
- Use GSAP for complex animations and scroll-driven storytelling.
- Use ScrollTrigger where appropriate.
- Clean up GSAP animations and ScrollTriggers when components unmount.
- Avoid multiple competing animation systems controlling the same property.

## structure
- do not put everything in the main file. Use a modular structure with separate files for different components, utilities, and shaders.
- for example: 
    - core/
    - environment/
    - objects/
    - animations/
    - config/
- use a clear and consistent naming convention for files and folders that explains their purpose.