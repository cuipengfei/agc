# NVIDIA/auto-ontology: Repository Metadata & README Excerpts

> Source: https://github.com/NVIDIA/auto-ontology (GitHub API metadata & README.md)
> Collected: 2026-12-06
> Published: Unknown

## Repository Metadata (2026-12-06 Snapshot)

- Repository: `NVIDIA/auto-ontology`
- Description: Auto Ontology is a Python framework for building semantic, graph-based reasoning layers over data. It enables deterministic query generation, better context retrieval, and more explainable AI for LLM and agent workflows.
- License: Apache License 2.0 (`Apache-2.0`)
- Language: Python
- Stars: 19,310; Forks: 1,757
- Created: 2026-04-27; Pushed: 2026-12-04

## Overview & Benchmarks (from README.md)

Badges: `#1 on the BEAVER leaderboard`, `#1 on the BIRD-Interact leaderboard`.

Agents can retrieve documents and query databases, but reliability gates agentic analytics: a revenue metric answered faster is worth nothing if the number is wrong. Agents need context to answer accurately: what each business concept means, where it lives, how it connects, how to calculate it, where it comes from, and whether to trust it. An ontology holds that context: a shared, governed map from the concepts people ask about to the data behind them.

NVIDIA Auto Ontology is an open library that drafts an ontology from existing context (schemas, metadata, query history), reconciles definitions across systems, and serves it to any agent harness through MCP, CLI, and API. It complements the semantic models you already own, and Apache Ossie keeps it portable. Structured data analytics (text-to-SQL) is the first use case; the library will expand to unstructured data and more kinds of grounded agentic analysis.

The *Auto* in the name covers the first draft. Expert edits and certification remain essential, especially for business logic that schemas and metadata don't capture, such as how finance recognizes revenue or which customers count as active. Auto Ontology reduces the effort so experts spend their time on the judgment calls.

On public benchmarks, Auto Ontology leads BIRD-Interact and BEAVER, which test text-to-SQL accuracy in interactive flows with ambiguous user inputs and on large, messy databases.

## When an Ontology Matters Most

An ontology matters most when:
- questions are varied, open-ended, and ambiguous
- data spans many disparate sources with overlapping or conflicting definitions
- meanings must be reused and governed across runs, teams, and agents
- the model or its context budget can't hold the full documentation
- users ask in business terms and need routing to the right source and grain

With one well-modeled source and a fixed set of questions, direct SQL may be enough.

## Six Ontology Elements

| Question | Element | In Auto Ontology |
| --- | --- | --- |
| What does it mean? | Concept | A term, such as Customer or Invoice Line, with a description and synonyms |
| Where is it? | Mapping | Column attributes tie each term to the tables and columns that hold it |
| What's connected? | Relationship | Joins between tables, including bridge tables: declared keys, plus inferred links confirmed against the data |
| How do I calculate it? | Metric | SQL attributes: reviewed SQL under a term, such as a margin, reused so answers compute each measure the same way |
| Where does it come from? | Lineage | Each term and attribute links to its source tables and columns, and each answer returns its SQL |
| Should I use it? | Certification | Experts certify names, descriptions, and attributes, and certified elements are marked as reviewed |

## Two Stages: Generate & Answer

**Generate:** Catalog ingest reads tables, columns, keys, views, and query history (optional PII tagging), profiles values with SQL, infers foreign keys and junction tables confirmed against real data, suggests SQL attributes from query history, and stores the ontology in Postgres with pgvector (import/export as Apache Ossie YAML). Experts test with real questions in Chat or via MCP, refine, and certify.

**Answer:** The reasoning model loops over `retrieve`, `run_sql` (validated against catalog and retrieved tables), and `submit`, returning the answer, SQL, steps, and in Chat also rows, CSV download, and charts. For questions outside data coverage (e.g., asking for return on ad spend when Wide World Importers has no advertising data), MCP `check_answerable` detects incomplete coverage (e.g., coverage 0.5, no term covers "ad spend") and asks the user to clarify instead of fabricating an answer.

## Integrations, Connectors, Models & Predictions

- **Clients & Access:** Web UI, REST API (API tokens), CLI, and read-only MCP server (Cursor, Claude Desktop, agents; runs with signed-in user's permissions). MCP tools cover readiness (`check_readiness`), terms (`search_terms`, `get_term`, `get_term_columns`, `get_term_sql_attributes`, `get_sql_attribute`, `describe_table`), answerability (`check_answerable`), and Q&A (`ask_question`). Also ships three agent skills (`nvidia-ontology-setup`, `nvidia-ontology-management`, `nvidia-ontology-query`).
- **11 Source Connectors:** PostgreSQL, MySQL, Databricks, Snowflake, ClickHouse, Trino, Google BigQuery, Apache Kyuubi, HeavyDB, DuckDB, SQLite.
- **Four Default Model Roles (NVIDIA NIM defaults, OpenAI-compatible overrideable):**
  - `REASONING`: `nvidia/nemotron-3.5-lightning-30b-a3b`
  - `NON_REASONING`: `nvidia/nemotron-3.5-lightning-30b-a3b`
  - `EMBED`: `nvidia/nemotron-3.5-embed-1b`
  - `RERANK`: `nvidia/nemotron-3.5-rerank-8b`
- **Optional Predictions:** Connects to external KumoRFM when explicitly enabled (off by default, up to `KUMO_MAX_TABLES` = 20 tables).
- **Evaluation:** Companion repo `NVIDIA/auto-ontology-eval` runs A/B lift measurements on NeMo Gym.
