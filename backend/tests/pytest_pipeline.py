# IN WSL RUN:
# python3 -m pytest -v backend/tests/pytest_pipeline.py

import sys
from backend import firebase_config

sys.modules["firebase_config"] = firebase_config

from backend import pipelines

def test_pipeline_orders():
    pipelines.socal_date = lambda: "2026-11-28"

    # made up test order
    orders = [
        {
            "voided": False,
            "businessDate": "2026-11-28",
            "checks": [
                {
                    "amount": 25.00,
                    "appliedDiscounts": [],
                    "createdDate": "2026-11-28",
                    "customer": None,
                    "payments": [],
                    "selections": [],
                    "tabName": "Table 1",
                    "taxAmount": 2.50,
                    "taxExempt": False,
                    "totalAmount": 27.50,
                    "closedDate": "2026-11-28"
                }
            ],
            "guid": "ORDER123",
            "modifiedDate": "2026-11-28",
            "openedDate": "2026-11-28",
            "server": {
                "guid": "SERVER123"
            },
            "source": "POS"
        }
    ]

    result = pipelines.pipeline_orders(orders)

    # Expected Results
    assert "2026-11-28" in result
    assert "ORDER123" in result["2026-11-28"]["orders"]
    assert result["2026-11-28"]["orders"]["ORDER123"]["checks"][0]["amount"] == 25.00
