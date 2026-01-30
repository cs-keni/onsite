# Onsite — Interview Design

## Goal

Onsite simulates **real onsite technical interviews**: timed, structured, and focused on reasoning and communication—not memorization. The product choices reflect how interviews are run at many companies today.

## What We Simulate

1. **Timed sessions**  
   Once you start an interview, the prompt is fixed and the clock runs. You work under a time limit (e.g. problem’s `expected_minutes` or a default). This mirrors “you have 45 minutes for this problem.”

2. **Structured thinking**  
   We ask for:
   - **Approach**: Clarifying questions, high-level plan, then concrete steps. Encourages “think out loud” and a clear strategy before coding.
   - **Solution**: Code or pseudocode, key data structures. The main deliverable.
   - **Complexity**: Time and space, Big-O. Standard follow-up in real interviews.
   - **Edge cases**: Empty input, duplicates, overflow, etc. Shows you’ve considered failure modes.

   This structure pushes candidates to demonstrate the same habits interviewers look for: clarify, plan, implement, analyze, consider edge cases.

3. **Problem types**  
   - **Algorithm**: LeetCode-style (medium+), with difficulty, pattern (e.g. sliding window, DFS, DP), and expected time. We emphasize patterns and complexity, not one-off tricks.
   - **System design**: Junior/new-grad scope. Requirements and scope constraints (e.g. “focus on one service,” “no distributed consensus”) keep it realistic for the level.

## Design Decisions

- **Prompt locked after start**  
   You cannot change the problem mid-session. That matches “here’s the problem; you have N minutes.”

- **No auto-grading in MVP**  
   We don’t run code or score correctness. The value is in practicing the *process*: time pressure, structure, and written reasoning. Grading can be added later (e.g. run against test cases, or manual review).

- **Saving attempts**  
   Attempts are persisted (approach, solution, complexity, edge cases) so you can review and improve. Progress/history UI is scaffolded for when we add auth and “my attempts” views.

- **Difficulty and patterns**  
   Problems are tagged with difficulty and pattern so you can target weak areas (e.g. “more DP”) and so the platform can reflect real interview distributions (e.g. mostly medium).

## Future Enhancements

- **Auth and progress**: User accounts, “my sessions,” progress over time.
- **Follow-up questions**: Attach follow-ups to problems (e.g. “How would you handle duplicates?”) and expose them after the main solution.
- **Code execution**: Optional run-and-test for algorithm problems (sandboxed).
- **System design templates**: Starter templates (e.g. “Design a URL shortener”) with requirements and hints.

These are left as TODOs in the codebase where relevant.
