# Google OR-Tools Official Overview and Repository Metadata

> Source: https://github.com/google/or-tools ; https://developers.google.com/optimization/ (alternate markdown: https://developers.google.com/optimization.md) ; https://developers.google.com/optimization/introduction.md.txt
> Collected: 2026-12-27
> Published: Unknown

## Retrieval Notes

- `https://github.com/google/or-tools`: queried via `github repo_view` and `github file_read --path README.md` on 2026-12-27.
- `https://developers.google.com/optimization/`: fetched via `read`, resolved via alternate markdown to `https://developers.google.com/optimization.md`.
- `https://developers.google.com/optimization/introduction/overview`: returned HTTP 404 on 2026-12-27.
- `https://developers.google.com/optimization/introduction.md.txt`: fetched verbatim markdown on 2026-12-27.

---

## 1. GitHub Repository Metadata (`google/or-tools`)

- Description: Google's Operations Research tools:
- URL: https://github.com/google/or-tools
- Default branch: main
- Visibility: PUBLIC
- Viewer permission: READ
- Primary language: C++
- Stars: 15392
- Forks: 2690
- Archived: false
- Fork: false
- Updated: 2026-12-27T03:33:23Z
- Homepage: https://developers.google.com/optimization/
- Topics: combinatorial-optimization, linear-programming, operations-research, optimization, or-tools

---

## 2. Repository `README.md` Excerpts (`google/or-tools`)

Package registries linked in README badges:
- PyPI: `ortools` (`https://pypi.org/project/ortools/`)
- NuGet: `Google.OrTools` (`https://www.nuget.org/packages/Google.OrTools`)
- Maven Central: `com.google.ortools/ortools-java` (`https://mvnrepository.com/artifact/com.google.ortools/ortools-java`)

### About OR-Tools

Google Optimization Tools (a.k.a., OR-Tools) is an open-source, fast and portable software suite for solving combinatorial optimization problems.

The suite contains:

- Two constraint programming solver (CP* and CP-SAT).
- Two linear programming solvers (Glop and PDLP).
- Wrappers around commercial and other open source solvers, including mixed integer solvers (MPSolver and MathOpt).
- Bin packing, set covering, and knapsack algorithms.
- Algorithms for the Traveling Salesman Problem and Vehicle Routing Problem;
- Graph algorithms (shortest paths, min cost flow, max flow, linear sum assignment).

We wrote OR-Tools in C++, but provide wrappers in Python, C#, and Java.

### Codemap (`ortools/` Core Directories)

- `CMakeLists.txt` / `cmake`: Top-level and subsidiary CMake files.
- `WORKSPACE` / `bazel`: Top-level and subsidiary Bazel files.
- `ortools/base`: Basic utilities.
- `ortools/algorithms`: Basic algorithms.
- `ortools/graph`: Graph algorithms.
- `ortools/linear_solver`: Linear solver wrapper.
- `ortools/glop`: Simplex-based linear programming solver.
- `ortools/pdlp`: First-order linear programming solver.
- `ortools/lp_data`: Data structures for linear models.
- `ortools/constraint_solver`: Constraint and Routing solver.
- `ortools/sat`: SAT solver.
- `ortools/bop`: Boolean solver based on SAT.
- `ortools/util`: Utilities needed by the constraint solver.
- `examples/`: `contrib`, `cpp`, `dotnet`, `java`, `python`, `notebook`, `flatzinc`.

### Installation & License

This software suite has been tested under:

- Ubuntu 18.04 LTS and up (64-bit);
- Apple macOS Mojave with Xcode 9.x (64-bit);
- Microsoft Windows with Visual Studio 2022 (64-bit).

OR-Tools currently provides Bazel and CMake support. (Makefiles are no longer available.)

The OR-Tools software suite is licensed under the terms of the Apache License 2.0.

---

## 3. Official Landing Page (`https://developers.google.com/optimization.md`)

> Route. Schedule. Plan. Assign. Pack. **Solve.**
>
> OR-Tools is fast and portable software for combinatorial optimization.

- Learn how to solve optimization problems from C++, Python, C#, or Java.
- OR-Tools won gold in the international constraint programming competition (`https://www.minizinc.org/challenge/2024/results/`) every year since 2013.

### About OR-Tools

OR-Tools is an open source software suite for optimization, tuned for tackling the world's toughest problems in vehicle routing, flows, integer and linear programming, and constraint programming.

After modeling your problem in the programming language of your choice, you can use any of a half dozen solvers to solve it: commercial solvers such as CPLEX, Gurobi or Fico Xpress, or open-source solvers such as SCIP, GLPK or Google's GLOP and award-winning CP-SAT.

---

## 4. Official Introduction (`https://developers.google.com/optimization/introduction.md.txt`)

OR-Tools is open source software for *combinatorial optimization*, which seeks to find the best solution to a problem out of a very large set of possible solutions. Here are some examples of problems that OR-Tools solves:

- Vehicle routing: Find optimal routes for vehicle fleets that pick up and deliver packages given constraints (e.g., "this truck can't hold more than 20,000 pounds" or "all deliveries must be made within a two-hour window").
- Scheduling: Find the optimal schedule for a complex set of tasks, some of which need to be performed before others, on a fixed set of machines, or other resources.
- Bin packing: Pack as many objects of various sizes as possible into a fixed number of bins with maximum capacities.

In most cases, problems like these have a vast number of possible solutions---too many for a computer to search them all. To overcome this, OR-Tools uses state-of-the-art algorithms to narrow down the search set, in order to find an optimal (or close to optimal) solution.

OR-Tools includes solvers for:

- **Constraint Programming**: A set of techniques for finding feasible solutions to a problem expressed as *constraints* (e.g., a room can't be used for two events simultaneously, or the distance to the crops must be less than the length of the hose, or no more than five TV shows can be recorded at once).
- **Linear and Mixed-Integer Programming**: The Glop linear optimizer finds the optimal value of a linear objective function, given a set of linear inequalities as constraints (e.g., assigning people to jobs, or finding the best allocation of a set of resources while minimizing cost). Glop and the mixed-integer programming software SCIP are also available via the Google Apps Script Optimization Service.
- **Vehicle Routing**: A specialized library for identifying best vehicle routes given constraints.
- **Graph Algorithms**: Code for finding shortest paths in graphs, min-cost flows, max flows, and linear sum assignments.
