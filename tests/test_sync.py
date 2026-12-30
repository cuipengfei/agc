import io
import os
import unittest
import tempfile
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch

from src.agc_sync import cli, pull
from src.agc_sync.manifest import Entry, iter_pull_files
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

    def test_invalid_source_directory_reports_missing_without_in_scope_repo_files(self):
        for source_kind in ("symlink", "file"):
            with self.subTest(source_kind=source_kind), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                source, repository = root / "source", root / "repo"
                if source_kind == "symlink":
                    target = root / "target"
                    target.mkdir()
                    (target / "kept.txt").write_text("keep\n", encoding="utf-8")
                    source.symlink_to(target, target_is_directory=True)
                else:
                    source.write_text("keep\n", encoding="utf-8")
                repository.mkdir()
                (repository / "kept.db").write_text("keep\n", encoding="utf-8")
                entry = Entry("test", source, repository, False, True, frozenset())
                pairs = list(iter_pull_files(entry))
                self.assertEqual(len(pairs), 1)
                self.assertFalse(pairs[0].source_present)
                self.assertEqual(pairs[0].source, source)
                for command in (
                    pull.run, lambda entries: pull.run(entries, dry_run=True),
                    cli.status, cli.diff,
                ):
                    output = io.StringIO()
                    with redirect_stdout(output):
                        self.assertEqual(command([entry]), 0)
                    self.assertIn(f"pull: missing: test: {source}\n", output.getvalue())
                    self.assertNotIn("would-delete:", output.getvalue())
                self.assertEqual((repository / "kept.db").read_bytes(), b"keep\n")

    def test_invalid_source_directory_preserves_in_scope_repo_deletion(self):
        for source_kind in ("symlink", "file"):
            with self.subTest(source_kind=source_kind), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                source, repository = root / "source", root / "repo"
                target = root / "target"
                target.mkdir()
                kept = target / "kept.txt"
                kept.write_text("keep\n", encoding="utf-8")
                if source_kind == "symlink":
                    source.symlink_to(target, target_is_directory=True)
                else:
                    source.write_text("keep\n", encoding="utf-8")
                repository.mkdir()
                stale = repository / "stale.txt"
                stale.write_text("stale\n", encoding="utf-8")
                entry = Entry("test", source, repository, False, True, frozenset())
                for command in (lambda entries: pull.run(entries, dry_run=True), cli.status):
                    output = io.StringIO()
                    with redirect_stdout(output):
                        self.assertEqual(command([entry]), 0)
                    self.assertIn(f"pull: would-delete: test: {stale}\n", output.getvalue())
                    self.assertNotIn("pull: missing:", output.getvalue())
                    self.assertTrue(stale.is_file())
                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(cli.diff([entry]), 0)
                    self.assertEqual(pull.run([entry]), 0)
                self.assertIn("-stale\n", output.getvalue())
                self.assertIn(f"pull: deleted: test: {stale}\n", output.getvalue())
                self.assertNotIn("pull: missing:", output.getvalue())
                self.assertFalse(stale.exists())
                self.assertEqual(kept.read_bytes(), b"keep\n")

    def test_diff_removes_files_when_entire_source_directory_is_absent(self):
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

            self.assertIn("-{}", output.getvalue())
            self.assertNotIn("missing", output.getvalue())
            self.assertEqual((repository / "a.json").read_text(encoding="utf-8"), "{}")

    def test_pull_redacts_url_embedded_credential(self):
        source = 'index-url = "https://user:real-secret@example.com/simple"\n'

        output, count = redact(source)

        self.assertNotIn("real-secret", output)
        self.assertIn("https://<REDACTED>@example.com/simple", output)
        self.assertGreaterEqual(count, 1)

    def test_manifest_include_collects_matching_files_only(self):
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

    def test_manifest_walk_prunes_ignored_and_symlinked_directories(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source"
            for name in ("node_modules/deep/ignored.txt", "data/kept.txt"):
                path = source / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text("content\n", encoding="utf-8")
            (source / "linked").symlink_to(source / "data", target_is_directory=True)
            entry = Entry("test", source, root / "repo", False, True, frozenset())
            visited = []
            scandir = os.scandir

            def record_scan(path):
                visited.append(Path(path))
                return scandir(path)

            with patch("src.agc_sync.manifest.os.scandir", side_effect=record_scan):
                pairs = list(iter_pull_files(entry))

            self.assertEqual(set(visited), {source, source / "data"})
            self.assertEqual([pair.source for pair in pairs], [source / "data/kept.txt"])

    def test_manifest_include_skips_ignored_names_and_suffixes(self):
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

    def test_source_deletions_follow_same_state_machine_for_all_entry_types(self):
        for kind in ("file", "directory", "absent-directory"):
            with self.subTest(kind=kind), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                is_directory = kind != "file"
                source = root / "source"
                repository = root / "repo"
                if kind == "directory":
                    source.mkdir()
                destination = repository / "nested" / "stale.txt" if is_directory else repository
                destination.parent.mkdir(parents=True, exist_ok=True)
                destination.write_text("stale\n", encoding="utf-8")
                entry = Entry("test", source, repository, False, is_directory, frozenset())

                for command in (lambda entries: pull.run(entries, dry_run=True), cli.status):
                    output = io.StringIO()
                    with redirect_stdout(output):
                        self.assertEqual(command([entry]), 0)
                    self.assertIn(
                        f"pull: would-delete: test: {destination}\n", output.getvalue()
                    )
                    self.assertNotIn("pull: missing:", output.getvalue())
                    self.assertEqual(destination.read_bytes(), b"stale\n")
                    if "would_delete=" in output.getvalue():
                        self.assertIn("deleted=0 would_delete=1", output.getvalue())

                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(cli.diff([entry]), 0)
                self.assertIn("@@ -1 +0,0 @@\n-stale\n", output.getvalue())
                self.assertNotIn("missing", output.getvalue())
                self.assertTrue(destination.exists())

                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(pull.run([entry]), 0)
                self.assertIn(f"pull: deleted: test: {destination}\n", output.getvalue())
                self.assertIn(
                    "updated=0 would_update=0 deleted=1 would_delete=0 "
                    "unchanged=0 missing=0 protected_slots=0",
                    output.getvalue(),
                )
                self.assertFalse(destination.exists())
                self.assertTrue(root.is_dir())
                if is_directory:
                    self.assertTrue(repository.is_dir())
                    self.assertFalse((repository / "nested").exists())

                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(pull.run([entry]), 0)
                self.assertIn("deleted=0 would_delete=0", output.getvalue())
                self.assertIn(f"missing={0 if kind == 'directory' else 1}", output.getvalue())

    def test_missing_without_in_scope_repo_files_is_reported_by_every_command(self):
        for kind in ("file", "directory", "empty-repo", "filtered-repo"):
            with self.subTest(kind=kind), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                repository = root / "repo"
                if kind in {"empty-repo", "filtered-repo"}:
                    repository.mkdir()
                if kind == "filtered-repo":
                    (repository / "kept.db").write_text("keep\n", encoding="utf-8")
                entry = Entry("test", root / "absent", repository, False, kind != "file", frozenset())
                for command in (
                    pull.run, lambda entries: pull.run(entries, dry_run=True),
                    cli.status, cli.diff,
                ):
                    output = io.StringIO()
                    with redirect_stdout(output):
                        self.assertEqual(command([entry]), 0)
                    self.assertIn(
                        f"pull: missing: test: {entry.source}\n", output.getvalue()
                    )
                    self.assertNotIn("would-delete:", output.getvalue())
                    if "missing=" in output.getvalue():
                        self.assertIn("deleted=0 would_delete=0 unchanged=0 missing=1", output.getvalue())

    def test_empty_source_and_no_in_scope_repo_files_yields_no_pairs(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source"
            source.mkdir()
            entry = Entry("test", source, root / "repo", False, True, frozenset())
            self.assertEqual(list(iter_pull_files(entry)), [])
            for command in (cli.status, cli.diff):
                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(command([entry]), 0)
                self.assertEqual(output.getvalue(), "")
            for dry_run in (False, True):
                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(pull.run([entry], dry_run=dry_run), 0)
                self.assertIn("deleted=0 would_delete=0 unchanged=0 missing=0", output.getvalue())

    def test_deletion_scan_uses_identical_scope_filters_on_both_sides(self):
        for included in ((), ("**/*.txt", "**/*")):
            with self.subTest(included=included), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                source = root / "cache" / "source"
                repository = root / "logs" / "repo"
                source.mkdir(parents=True)
                kept = ("umans-status.ts", "logs/app.txt", "nested/state.db", "other.bin")
                for name in (*kept, "nested/stale.txt"):
                    path = repository / name
                    path.parent.mkdir(parents=True, exist_ok=True)
                    path.write_text("keep\n", encoding="utf-8")
                (repository / "linked.txt").symlink_to(repository / "other.bin")
                entry = Entry(
                    "test", source, repository, False, True,
                    frozenset({"umans-status.ts", "other.bin"}), included,
                )
                pairs = list(iter_pull_files(entry))
                self.assertEqual([pair.destination for pair in pairs], [repository / "nested/stale.txt"])
                for command in (lambda entries: pull.run(entries, dry_run=True), cli.status, cli.diff):
                    output = io.StringIO()
                    with redirect_stdout(output):
                        self.assertEqual(command([entry]), 0)
                    for name in kept:
                        self.assertNotIn(str(repository / name), output.getvalue())
                    self.assertNotIn(str(repository / "linked.txt"), output.getvalue())
                with redirect_stdout(io.StringIO()):
                    self.assertEqual(pull.run([entry]), 0)
                self.assertFalse((repository / "nested/stale.txt").exists())
                for name in kept:
                    self.assertTrue((repository / name).is_file())
                self.assertTrue((repository / "linked.txt").is_symlink())

    def test_repo_deletion_scan_respects_include_and_preserves_unmatched_files(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            repository = root / "repo"
            receipt = repository / "tool" / "uv-receipt.toml"
            receipt.parent.mkdir(parents=True)
            receipt.write_text("stale\n", encoding="utf-8")
            unmatched = receipt.parent / "pyvenv.cfg"
            unmatched.write_text("keep\n", encoding="utf-8")
            entry = Entry(
                "test", root / "absent", repository, False, True, frozenset(),
                ("*/uv-receipt.toml", "*/uv-receipt.toml"),
            )
            self.assertEqual([pair.destination for pair in iter_pull_files(entry)], [receipt])
            with redirect_stdout(io.StringIO()):
                self.assertEqual(pull.run([entry]), 0)
            self.assertFalse(receipt.exists())
            self.assertEqual(unmatched.read_bytes(), b"keep\n")

    def test_manifest_merges_relative_paths_once_in_sorted_order(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source, repository = root / "source", root / "repo"
            source.mkdir()
            repository.mkdir()
            for name in ("z.txt", "shared.txt"):
                (source / name).write_text("source\n", encoding="utf-8")
            for name in ("a.txt", "shared.txt"):
                (repository / name).write_text("repo\n", encoding="utf-8")
            entry = Entry("test", source, repository, False, True, frozenset(), ("*.txt", "*"))
            pairs = list(iter_pull_files(entry))
            self.assertEqual([pair.source.name for pair in pairs], ["a.txt", "shared.txt", "z.txt"])
            self.assertEqual([pair.source_present for pair in pairs], [False, True, True])

    def test_source_symlink_replaces_regular_file_as_deletion(self):
        for is_directory in (False, True):
            with self.subTest(is_directory=is_directory), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                target = root / "target.txt"
                target.write_text("untouched\n", encoding="utf-8")
                source = root / "source"
                repository = root / "repo"
                if is_directory:
                    source.mkdir()
                    repository.mkdir()
                link = source / "file.txt" if is_directory else source
                destination = repository / "file.txt" if is_directory else repository
                link.symlink_to(target)
                destination.write_text("stale\n", encoding="utf-8")
                entry = Entry("test", source, repository, False, is_directory, frozenset())
                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(cli.diff([entry]), 0)
                    self.assertEqual(pull.run([entry]), 0)
                self.assertIn("-stale\n", output.getvalue())
                self.assertNotIn("+untouched", output.getvalue())
                self.assertFalse(destination.exists())
                self.assertEqual(target.read_bytes(), b"untouched\n")
                self.assertTrue(link.is_symlink())

    def test_include_does_not_follow_symlinked_subdirectories_on_either_side(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            outside = root / "outside"
            outside.mkdir()
            (outside / "file.txt").write_text("outside\n", encoding="utf-8")
            source, repository = root / "source", root / "repo"
            source.mkdir()
            repository.mkdir()
            (source / "linked").symlink_to(outside, target_is_directory=True)
            (repository / "linked").symlink_to(outside, target_is_directory=True)
            entry = Entry("test", source, repository, False, True, frozenset(), ("*/*.txt",))
            self.assertEqual(list(iter_pull_files(entry)), [])
            with redirect_stdout(io.StringIO()):
                self.assertEqual(pull.run([entry]), 0)
            self.assertEqual((outside / "file.txt").read_bytes(), b"outside\n")

    def test_single_file_deletion_prunes_only_empty_parents_below_root(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            repository_root = root / "repository"
            destination = repository_root / "one" / "two" / "file.txt"
            destination.parent.mkdir(parents=True)
            destination.write_text("stale\n", encoding="utf-8")
            entry = Entry("test", root / "absent", destination, False, False, frozenset())
            with patch.object(pull, "ROOT", repository_root), redirect_stdout(io.StringIO()):
                self.assertEqual(pull.run([entry]), 0)
            self.assertFalse((repository_root / "one").exists())
            self.assertTrue(repository_root.is_dir())
            self.assertTrue(root.is_dir())

    def test_single_file_deletion_outside_root_does_not_prune_parents(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            destination = root / "one" / "two" / "file.txt"
            destination.parent.mkdir(parents=True)
            destination.write_text("stale\n", encoding="utf-8")
            entry = Entry("test", root / "absent", destination, False, False, frozenset())
            with redirect_stdout(io.StringIO()):
                self.assertEqual(pull.run([entry]), 0)
            self.assertFalse(destination.exists())
            self.assertTrue(destination.parent.is_dir())
            self.assertTrue(root.is_dir())

    def test_existing_sources_update_and_remain_unchanged_for_both_entry_types(self):
        for is_directory in (False, True):
            with self.subTest(is_directory=is_directory), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                source, repository = root / "source", root / "repo"
                if is_directory:
                    source.mkdir()
                source_file = source / "config.txt" if is_directory else source
                destination = repository / "config.txt" if is_directory else repository
                source_file.write_text('apiKey="test-secret"\n', encoding="utf-8")
                entry = Entry("test", source, repository, True, is_directory, frozenset())
                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(pull.run([entry], dry_run=True), 0)
                    self.assertEqual(cli.status([entry]), 0)
                    self.assertEqual(cli.diff([entry]), 0)
                self.assertIn(f"pull: would-update: test: {destination}", output.getvalue())
                self.assertIn('+apiKey="<REDACTED>"', output.getvalue())
                self.assertNotIn("test-secret", output.getvalue())
                self.assertFalse(destination.exists())
                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(pull.run([entry]), 0)
                self.assertIn(f"pull: updated: test: {destination}", output.getvalue())
                self.assertEqual(destination.read_bytes(), b'apiKey="<REDACTED>"\n')
                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(pull.run([entry]), 0)
                    self.assertEqual(cli.status([entry]), 0)
                self.assertIn("unchanged=1", output.getvalue())
                self.assertIn(f"pull: unchanged: test: {destination}", output.getvalue())
                output = io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(cli.diff([entry]), 0)
                self.assertEqual(output.getvalue(), "")


if __name__ == "__main__":
    unittest.main()
