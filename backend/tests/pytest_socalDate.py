import pipelines
from datetime import datetime
from zoneinfo import ZoneInfo


# testing the date without timestamp
def test_socal_date_default():
    result = pipelines.socal_date()

    expected = datetime.now(
        ZoneInfo("America/Los_Angeles")
    ).strftime("%Y-%m-%d")

    assert result == expected


# testing the "Start" Date
def test_socal_date_start():
    result = pipelines.socal_date("start")

    assert result.endswith("Z")
    assert "T08:00:00.000Z" in result or "T07:00:00.000Z" in result


# testing "end" Date
def test_socal_date_end():
    result = pipelines.socal_date("end")

    assert result.endswith("Z")
    assert "T06:59:59.999Z" in result or "T07:59:59.999Z" in result