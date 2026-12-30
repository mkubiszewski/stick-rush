"""Offline checks for dispatch, handoff and validation. No real API calls."""
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

script = Path(__file__).with_name("pair.py")
target = "game/src/ui/menu.ts"


class Studio(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.addCleanup(os.chdir, Path.cwd())
        os.chdir(tmp.name)
        Path(target).parent.mkdir(parents=True)
        Path(target).write_text("v1")
        for folder in ("baseline", "candidate"):
            Path(folder).mkdir()
            for shot in ("menu", "setup", "stride", "fight"):
                Path(folder, shot + ".png").write_bytes(b"fixture")
        Path("candidate/checks.log").write_text("test results")
        env = patch.dict(os.environ, TASK="menu", ROUND="0", STATUS="success",
                         OPENAI_API_KEY="fake", ANTHROPIC_API_KEY="fake",
                         GITHUB_OUTPUT="out", GITHUB_STEP_SUMMARY="summary")
        env.start()
        self.addCleanup(env.stop)
        spec = importlib.util.spec_from_file_location("pair", script)
        self.p = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.p)
        self.p.ask = self.answer
        self.verdict = "revise"

    def answer(self, url, headers, payload):
        if "anthropic" in url:
            self.assertNotIn("Authorization", headers)
            src = json.loads(payload["messages"][0]["content"])["sources"][target]
            return {"stop_reason": "tool_use", "content": [{"name": "edit", "type": "tool_use",
                    "input": {"edits": [{"path": target, "before": src, "after": src + "+"}]}}]}
        self.assertNotIn("x-api-key", headers)
        review = {"verdict": self.verdict, "notes": "feedback", "files": [target]}
        return {"status": "completed", "output": [{"content": [
            {"type": "output_text", "text": json.dumps(review)}]}]}

    @patch("subprocess.check_output", return_value="diff")
    def test_rounds(self, _):
        p = self.p
        p.codex()
        p.claude()
        p.ROUND = 1
        p.codex()
        p.claude()
        p.ROUND = 2
        self.verdict = "approve"
        p.codex()
        self.assertEqual(Path(target).read_text(), "v1++")
        self.assertEqual(Path("out").read_text().splitlines(),
                         ["decision=revise", "decision=revise", "decision=approve"])

    @patch("subprocess.check_output", return_value="diff")
    def test_no_false_approval(self, _):
        p = self.p
        p.codex()
        p.claude()
        p.ROUND = 1
        self.verdict = "approve"
        p.ENV["STATUS"] = "failure"
        with self.assertRaises(ValueError):
            p.codex()
        p.ENV["STATUS"] = "success"
        Path("candidate/menu.png").unlink()
        with self.assertRaises(ValueError):
            p.codex()

    def test_scope(self):
        for path in ("game/../token.ts", ".github/workflows/studio.yml", "game/package.json",
                     "game/src/new.ts", "/tmp/file.ts", "game/tests/sim.test.ts"):
            with self.assertRaises(ValueError):
                self.p.validate({path: "change"})


if __name__ == "__main__":
    unittest.main()
