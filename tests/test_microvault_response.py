"""Offline regression tests. Only the response validator is loaded from the workflow."""
import ast
import json
import textwrap
import unittest
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path

WORKFLOW = Path(__file__).resolve().parents[1] / ".github/workflows/microvault-global-smoke.yml"


def load_validator():
    text = WORKFLOW.read_text(encoding="utf-8")
    script = textwrap.dedent(text.split("<<'PY'\n", 1)[1].rsplit("\n          PY", 1)[0])
    tree = ast.parse(script)
    validator, = [node for node in tree.body
                  if isinstance(node, ast.FunctionDef) and node.name == "validate_denial"]
    namespace = {"json": json}
    exec(compile(ast.Module(body=[validator], type_ignores=[]), str(WORKFLOW), "exec"), namespace)
    return namespace["validate_denial"]


validate = load_validator()


class PaymentResponseTests(unittest.TestCase):
    def test_explicit_denial(self):
        for status in (400, 401, 403, 404, 422):
            with self.subTest(status=status), redirect_stdout(StringIO()):
                validate(status, {"Content-Type": "application/json; charset=utf-8"},
                         b'{"paid":false,"verified":false}')

    def test_unverified_responses(self):
        for reason, status, body in [
            ("redirect", 302, b""),
            ("empty-body", 503, b" "),
            ("markup-instead-of-json", 502, b" <html>private-marker</html>"),
            ("invalid-json", 400, b"private-marker"),
            ("invalid-json", 400, b'{"paid":false,"field":NaN}'),
            ("invalid-json", 403, b"\xff"),
            ("response-too-large", 403, b" " * 8193),
            ("non-object-json", 401, b"[]"),
            ("unexpected-status", 200, b'{"paid":false}'),
            ("unexpected-status", 500, b'{"paid":false}'),
            ("missing-explicit-denial", 403, b'{}'),
            ("missing-explicit-denial", 403, b'{"paid":"private-marker"}'),
            ("missing-explicit-denial", 403, b'{"paid":0}'),
            ("duplicate-json-key", 403, b'{"paid":true,"paid":false}'),
        ]:
            with self.subTest(status=status, reason=reason), self.assertRaises(SystemExit) as error:
                validate(status, {"Content-Type": "private-marker"}, body)
            message = str(error.exception)
            self.assertIn(f"http={status} type=other", message)
            self.assertIn("reason=" + reason, message)
            self.assertNotIn("private-marker", message)

    def test_safe_content_type(self):
        headers = {"Content-Type": "Text/HTML; private-marker", "Location": "private-marker"}
        with self.assertRaises(SystemExit) as error:
            validate(503, headers, b"<html>private-marker</html>")
        self.assertIn("http=503 type=text/html", str(error.exception))
        self.assertNotIn("private-marker", str(error.exception))

    def test_conflicting_flags(self):
        for key in ("eligible", "download_allowed", "entitled", "access_granted", "verified", "success"):
            for value in (True, "true", 1, None):
                body = json.dumps({"paid": False, key: value}).encode()
                with self.subTest(key=key, value=value), self.assertRaisesRegex(SystemExit, "invalid-flags"):
                    validate(403, {}, body)


if __name__ == "__main__":
    unittest.main()
