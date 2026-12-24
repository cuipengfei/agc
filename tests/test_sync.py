import io
import os
import unittest
import tempfile
from contextlib import redirect_stdout
from pathlib import Path

from src.agc_sync import cli, pull
from src.agc_sync.manifest import Entry
from src.agc_sync.policy import redact
from src.agc_sync.transfer import write_atomic


class SyncTests(unittest.TestCase):
    def test_pull_redacts_credentials_but_keeps_env_names(self):
        source = (
            'url = "https://mcp.example.test/mcp?apiKey=ctx7sk-real-secret"\n'
            'env_key = "OPENAI_API_KEY"\n'
            'Authorization = "Bearer real-secret"\n'
        )
        output, count = redact(source)
        self.assertEqual(count, 2)
        self.assertIn("apiKey=<REDACTED>", output)
        self.assertIn('env_key = "OPENAI_API_KEY"', output)
        self.assertIn('Authorization = "Bearer <REDACTED>"', output)
        self.assertNotIn("real-secret", output)

    def test_pull_preserves_env_references_and_redacts_secrets(self):
        source = (
            '"apiKey": "${AISTUDIO2API_KEY}"\n'
            '"apiKey": "{env:OPENCODE_API_KEY}"\n'
            'apiKey=${AISTUDIO2API_KEY}\n'
            '"apiKey": "sk-real-secret-value-123"\n'
        )

        output, count = redact(source)

        self.assertEqual(
            output,
            '"apiKey": "${AISTUDIO2API_KEY}"\n'
            '"apiKey": "{env:OPENCODE_API_KEY}"\n'
            'apiKey=${AISTUDIO2API_KEY}\n'
            '"apiKey": "<REDACTED>"\n',
        )
        self.assertEqual(count, 1)

    def test_pull_redacts_mixed_env_references(self):
        for value in (
            "${ENV_VAR}private-value",
            "prefix-${ENV_VAR}",
            "prefix-${ENV_VAR}-suffix",
            "${ENV_A}${ENV_B}",
        ):
            for source, expected in (
                (f'"apiKey": "{value}"', '"apiKey": "<REDACTED>"'),
                (f"apiKey={value}", "apiKey=<REDACTED>"),
            ):
                with self.subTest(value=value, source=source):
                    output, count = redact(source)
                    self.assertEqual(output, expected)
                    self.assertEqual(count, 1)

    def test_pull_preserves_bearer_and_basic_env_references(self):
        source = (
            '"Authorization": "Bearer ${CONTEXT7_API_KEY}"\n'
            '"Authorization": "Basic ${API_CRED}"\n'
        )
        output, count = redact(source)
        self.assertEqual(output, source)
        self.assertEqual(count, 0)

        source = (
            '"Authorization": "Bearer ${CONTEXT7_API_KEY}leaked-tail"\n'
            '"Authorization": "Bearer real-secret"\n'
        )
        output, count = redact(source)
        self.assertEqual(
            output,
            '"Authorization": "Bearer <REDACTED>"\n'
            '"Authorization": "Bearer <REDACTED>"\n',
        )
        self.assertEqual(count, 2)

    def test_pull_redacts_excluded_umans_extension_path(self):
        source = "  - /home/tester/.omp/agent/extensions/umans-status.ts\n"

        output, count = redact(source)

        self.assertEqual(count, 1)
        self.assertEqual(output, "  - <REDACTED>\n")

    def test_pull_does_not_preserve_existing_repo_secret(self):
        source = 'apiKey = "source-secret"\n'
        output, count = redact(source)
        self.assertEqual(count, 1)
        self.assertIn('<REDACTED>', output)
        self.assertNotIn('source-secret', output)

    def test_pull_redacts_standalone_token_literal(self):
        source = '"--api-key",\n"ctx7sk-real-secret-value"\n'
        output, count = redact(source)
        self.assertEqual(count, 1)
        self.assertIn('"--api-key"', output)
        self.assertIn('"<REDACTED>"', output)
        self.assertNotIn("real-secret", output)

    def test_pull_keeps_json_object_value_under_sensitive_key(self):
        source = (
            '"env": {\n'
            '  "CONTEXT7_API_KEY": {\n'
            '    "env": "CONTEXT7_API_KEY"\n'
            '  }\n'
            '}\n'
        )
        output, count = redact(source)
        self.assertEqual(count, 0)
        self.assertEqual(output, source)

    def test_pull_redacts_firecrawl_path_token(self):
        source = '"url": "https://mcp.firecrawl.dev/fc-0123456789abcdef0123456789abcdef/v2/mcp"\n'
        output, count = redact(source)
        self.assertEqual(count, 1)
        self.assertEqual(
            output,
            '"url": "https://mcp.firecrawl.dev/<REDACTED>/v2/mcp"\n',
        )
        self.assertNotIn("0123456789abcdef0123456789abcdef", output)

    def test_atomic_write_updates_file(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "config.txt"
            write_atomic(path, b"new")
            self.assertEqual(path.read_bytes(), b"new")

    def test_pull_run_updates_repository_from_entry(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.txt"
            repository = root / "repo.txt"
            source.write_text("value = 1\n", encoding="utf-8")
            entry = Entry("test", source, repository, False, False, frozenset())

            self.assertEqual(pull.run([entry]), 0)
            self.assertEqual(repository.read_text(encoding="utf-8"), "value = 1\n")

    def test_status_reports_pull_direction(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.txt"
            repository = root / "repo.txt"
            source.write_text("source\n", encoding="utf-8")
            entry = Entry("test", source, repository, False, False, frozenset())
            output = io.StringIO()

            with redirect_stdout(output):
                self.assertEqual(cli.status([entry]), 0)

            self.assertIn("pull: would-update", output.getvalue())
            self.assertNotIn("push", output.getvalue())

    def test_diff_reports_repository_and_source_difference(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.txt"
            repository = root / "repo.txt"
            source.write_text("source\n", encoding="utf-8")
            repository.write_text("repo\n", encoding="utf-8")
            entry = Entry("test", source, repository, False, False, frozenset())
            output = io.StringIO()

            with redirect_stdout(output):
                self.assertEqual(cli.diff([entry]), 0)

            self.assertIn("---", output.getvalue())
            self.assertIn("+++", output.getvalue())
            self.assertIn("source", output.getvalue())
            self.assertIn("repo", output.getvalue())

    def test_sync_plan_prepares_pull_bytes(self):
        from src.agc_sync.sync_plan import prepare_pull

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.txt"
            repository = root / "repo.txt"
            source.write_text("value = 1\n", encoding="utf-8")
            repository.write_text("value = 2\n", encoding="utf-8")
            entry = Entry("test", source, repository, False, False, frozenset())

            self.assertEqual(prepare_pull(entry, source), (b"value = 1\n", 0))

    def test_manifest_pull_helper_returns_named_file_pair(self):
        from src.agc_sync.manifest import iter_pull_files

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.txt"
            repository = root / "repo.txt"
            source.write_text("source\n", encoding="utf-8")
            repository.write_text("repo\n", encoding="utf-8")
            entry = Entry("test", source, repository, False, False, frozenset())

            pull_pair = next(iter(iter_pull_files(entry)))
            self.assertEqual((pull_pair.source, pull_pair.destination), (source, repository))

    def test_directory_entry_reports_missing_when_source_absent(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            entry = Entry(
                "dir-entry", root / "absent", root / "repo", False, True, frozenset()
            )
            output = io.StringIO()

            with redirect_stdout(output):
                self.assertEqual(pull.run([entry]), 0)

            self.assertIn("missing=1", output.getvalue())

    def test_directory_entry_reports_no_missing_when_source_empty(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "present"
            source.mkdir()
            entry = Entry(
                "dir-entry", source, root / "repo", False, True, frozenset()
            )
            output = io.StringIO()

            with redirect_stdout(output):
                self.assertEqual(pull.run([entry]), 0)

            self.assertIn("missing=0", output.getvalue())

    def test_diff_reports_missing_directory_instead_of_reading_it(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            repository = root / "repo"
            repository.mkdir()
            (repository / "a.json").write_text("{}", encoding="utf-8")
            entry = Entry(
                "dir-entry", root / "absent", repository, False, True, frozenset()
            )
            output = io.StringIO()

            with redirect_stdout(output):
                self.assertEqual(cli.diff([entry]), 0)

            self.assertIn("missing", output.getvalue())

    def test_pull_redacts_url_embedded_credential(self):
        source = 'index-url = "https://user:real-secret@example.com/simple"\n'

        output, count = redact(source)

        self.assertNotIn("real-secret", output)
        self.assertIn("https://<REDACTED>@example.com/simple", output)
        self.assertGreaterEqual(count, 1)

    def test_manifest_include_collects_matching_files_only(self):
        from src.agc_sync.manifest import iter_pull_files

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "tools"
            receipt = source / "semgrep" / "uv-receipt.toml"
            receipt.parent.mkdir(parents=True)
            receipt.write_text("[tool]\n", encoding="utf-8")
            (source / "semgrep" / "pyvenv.cfg").write_text("", encoding="utf-8")
            entry = Entry("test", source, root / "repo", False, True, frozenset(), ("*/uv-receipt.toml",))

            pairs = list(iter_pull_files(entry))

            self.assertEqual([pair.source for pair in pairs], [receipt])
            self.assertEqual(pairs[0].destination, root / "repo" / "semgrep" / "uv-receipt.toml")

    def test_manifest_include_does_not_descend_into_tool_venvs(self):
        from src.agc_sync.manifest import iter_pull_files

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "tools"
            deep = source / "semgrep" / "lib" / "python3" / "uv-receipt.toml"
            deep.parent.mkdir(parents=True)
            deep.write_text("[tool]\n", encoding="utf-8")
            entry = Entry("test", source, root / "repo", False, True, frozenset(), ("*/uv-receipt.toml",))

            pairs = list(iter_pull_files(entry))

            self.assertEqual(pairs, [])

    def test_manifest_include_respects_exclude(self):
        from src.agc_sync.manifest import iter_pull_files

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "tools"
            kept = source / "semgrep" / "uv-receipt.toml"
            dropped = source / "ddgs" / "uv-receipt.toml"
            kept.parent.mkdir(parents=True)
            dropped.parent.mkdir(parents=True)
            kept.write_text("[tool]\n", encoding="utf-8")
            dropped.write_text("[tool]\n", encoding="utf-8")
            entry = Entry("test", source, root / "repo", False, True, frozenset({"ddgs/uv-receipt.toml"}), ("*/uv-receipt.toml",))

            pairs = list(iter_pull_files(entry))

            self.assertEqual([pair.source for pair in pairs], [kept])


    def test_pull_run_leaves_unchanged_destination_untouched(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.txt"
            repository = root / "repo.txt"
            source.write_text("value = 1\n", encoding="utf-8")
            repository.write_text("value = 1\n", encoding="utf-8")
            fixed_ns = 1_000_000_000_000_000_000
            os.utime(repository, ns=(fixed_ns, fixed_ns))
            entry = Entry("test", source, repository, False, False, frozenset())
            output = io.StringIO()

            with redirect_stdout(output):
                self.assertEqual(pull.run([entry]), 0)

            self.assertIn("unchanged=1", output.getvalue())
            self.assertIn("updated=0", output.getvalue())
            self.assertEqual(repository.stat().st_mtime_ns, fixed_ns)
            self.assertEqual(repository.read_bytes(), b"value = 1\n")

    def test_pull_run_rewrites_differing_destination(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.txt"
            repository = root / "repo.txt"
            source.write_text("source\n", encoding="utf-8")
            repository.write_text("repo\n", encoding="utf-8")
            entry = Entry("test", source, repository, False, False, frozenset())
            output = io.StringIO()

            with redirect_stdout(output):
                self.assertEqual(pull.run([entry]), 0)

            self.assertIn("updated=1", output.getvalue())
            self.assertEqual(repository.read_text(encoding="utf-8"), "source\n")

    def test_status_reports_unchanged_when_content_matches(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.txt"
            repository = root / "repo.txt"
            source.write_text("value = 1\n", encoding="utf-8")
            repository.write_text("value = 1\n", encoding="utf-8")
            entry = Entry("test", source, repository, False, False, frozenset())
            output = io.StringIO()

            with redirect_stdout(output):
                self.assertEqual(cli.status([entry]), 0)

            self.assertEqual(
                output.getvalue(), f"pull: unchanged: test: {repository}\n"
            )

    def test_status_reports_would_update_without_writing(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.txt"
            repository = root / "repo.txt"
            source.write_text("source\n", encoding="utf-8")
            repository.write_text("repo\n", encoding="utf-8")
            entry = Entry("test", source, repository, False, False, frozenset())
            output = io.StringIO()

            with redirect_stdout(output):
                self.assertEqual(cli.status([entry]), 0)

            self.assertEqual(
                output.getvalue(), f"pull: would-update: test: {repository}\n"
            )
            self.assertEqual(repository.read_bytes(), b"repo\n")

    def test_manifest_skips_ignored_names_and_suffixes(self):
        from src.agc_sync.manifest import iter_pull_files

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "tree"
            kept = source / "data" / "ok.txt"
            ignored_dir = source / "logs" / "app.txt"
            ignored_nested = source / "data" / "node_modules" / "pkg.js"
            ignored_suffix = source / "data" / "state.db"
            for path in (kept, ignored_dir, ignored_nested, ignored_suffix):
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text("x\n", encoding="utf-8")
            (source / "data" / "link.txt").symlink_to(kept)
            entry = Entry("test", source, root / "repo", False, True, frozenset())

            pairs = list(iter_pull_files(entry))

            self.assertEqual([pair.source for pair in pairs], [kept])
            self.assertEqual(pairs[0].destination, root / "repo" / "data" / "ok.txt")

    def test_manifest_include_skips_ignored_names_and_suffixes(self):
        from src.agc_sync.manifest import iter_pull_files

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "tools"
            kept = source / "semgrep" / "ok.txt"
            ignored_dir = source / "logs" / "ok.txt"
            ignored_suffix = source / "semgrep" / "state.db"
            for path in (kept, ignored_dir, ignored_suffix):
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text("x\n", encoding="utf-8")
            entry = Entry(
                "test", source, root / "repo", False, True, frozenset(), ("*/*",)
            )

            pairs = list(iter_pull_files(entry))

            self.assertEqual([pair.source for pair in pairs], [kept])


if __name__ == "__main__":
    unittest.main()
