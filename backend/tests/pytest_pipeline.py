# IN WSL RUN:
# docker compose exec backend python -m pytest -v tests/pytest_pipeline.py

import sys
import firebase_config
import pipelines
sys.modules["firebase_config"] = firebase_config


TEST_Order = [
    {
    "voided": False,
    "businessDate": "20261130",
    "checks": [{
        "amount": 25.00,
        "appliedDiscounts": [],
        "createdDate": "2026-11-30T12:00:00",
        "customer": None,
        "payments": [{
            "guid": "payment123",
            "amount": 27.00,
            "surchargeAmount": 0,
            "tipAmount": 5.00,
            "checkGuid": "check123",
            "orderGuid": "order123",
            "originalProcessingFee": 0,
            "paymentStatus": "CAPTURED",
            "refund": None,
            "refundStatus": None,
            "type": "CREDIT"
        }],
        "selections": [{
            "appliedDiscounts": [],
            "appliedTaxes": [],
            "displayName": "Cheeseburger",
            "item": {
                "guid": "item123",
                "multiLocationId": "item456"
            },
            "itemGroup": {
                "guid": "group123",
                "multiLocationId": "group456"
            },
            "modifiers": [],
            "preDiscountPrice": 20.00,
            "price": 20.00,
            "quantity": 1,
            "receiptLinePrice": 20.00,
            "tax": 2.00
        }],
        "tabName": "Table 1",
        "taxAmount": 2.00,
        "taxExempt": False,
        "totalAmount": 27.00,
        "closedDate": "2026-11-30T13:00:00"
    }],
    "guid": "order123",
    "modifiedDate": "2026-11-30T13:00:00",
    "openedDate": "2026-11-30T12:00:00",
    "server": {"guid": "server123"},
    "source": "POS"
}   
]
 


def test_pipeline_orders_sales():
    pipelines.socal_date = lambda: "2026-11-28"
    result = pipelines.pipeline_orders(TEST_Order)
    assert "2026-11-28" in result
    assert "order123" in result["2026-11-28"]["orders"]
    processed_order = result["2026-11-28"]["orders"]["order123"]
    check = processed_order["checks"][0]

    # Expected Results for sales
    assert check["amount"] == 25.00
    assert check["totalAmount"] == 27.00

def test_pipeline_orders_tips():
    pipelines.socal_date = lambda: "2026-11-28"
    result = pipelines.pipeline_orders(TEST_Order)
    assert "2026-11-28" in result
    assert "order123" in result["2026-11-28"]["orders"]
    processed_order = result["2026-11-28"]["orders"]["order123"]
    check = processed_order["checks"][0]
    
    # Expected Results for tips
    payment = check["payments"][0]
    assert payment["tipAmount"] == 5.00

def test_pipeline_orders_taxs():
    pipelines.socal_date = lambda: "2026-11-28"
    result = pipelines.pipeline_orders(TEST_Order)
    assert "2026-11-28" in result
    assert "order123" in result["2026-11-28"]["orders"]
    processed_order = result["2026-11-28"]["orders"]["order123"]
    check = processed_order["checks"][0]
    # Expected Results for taxes
    assert check["taxAmount"] == 2.00
