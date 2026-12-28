"""queries.sql is the source. This copies it into queries.json for the web page."""
import json
from run import HERE, questions

out = {"schema": (HERE / "schema.sql").read_text(), "questions": [{"title": t, "sql": s} for t, s in questions()]}
(HERE / "queries.json").write_text(json.dumps(out, indent=1))
