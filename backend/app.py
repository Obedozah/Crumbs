"""
Module Name: app.py
Date: 11/13/2026
Programmers: Jerry Ochoa, Eric Davoodi, Victor Perez

This module contains the functions api calls for the firebase database and POS data.
main functions include: Retrieving raw data from POS endpoints, Running extraction
pipelines to filter and format relevant records, and Managing database connections
to push and fetch records in Firebase.

"""
from datetime import datetime, timedelta
from flask import Flask, jsonify, request
from flask_cors import CORS
import json
from pathlib import Path

# Module Imports
from pipelines import *
from toastAPI import toastAPI_menu, toastAPI_orders

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])

@app.route('/test')
def test():
    return "sup"


@app.route('/synicdata')
def API_SYNC_Button():
    # Get the last date that was added to the DB
    # Add all days till the current Day
    # If Date exist update date by adding the new orders to it(last date added == today) - if we missed some data before store close

    # test = toastAPI_orders("2026-09-01", "2026-10-01")

    # order_dictionary = pipeline_orders( toastAPI_orders("2026-11-12", "2026-11-12") ) #gunicorn is not keeping up with long date ranges
    order_dictionary = pipeline_orders( toastAPI_orders() )
    upload_orders(order_dictionary, "business_abc123")
    print("data added to firebase DB !")

    return order_dictionary

@app.route('/getmenu')
def get_menu():
    data = pipeline_menu(toastAPI_menu())
    return data["menuItems"]


# @app.route('/pushsales')
# def push_sales():
#     data = pipeline_orders( toastAPI_orders() )
#     return data["sales"]

@app.route('/getGraphData')
def graph_data_totals(firebase_data, group_by=None):
    """Return sales, tips, and tax for every check in the order data.

    Toast order records can contain multiple checks, so each check is returned
    as its own result. Sales comes from the check amount, tips are summed from
    its payments, and tax is summed from its selections.

    group_by: "month", "week", "weekday"
    """
    order_totals = []
    grouped_totals = {}

    for order in firebase_data:
        for check in order.get("checks", []):
            sales = check.get("amount") or 0
            tips = sum(p.get("tipAmount") or 0 for p in check.get("payments", []))
            taxes = sum(s.get("tax") or 0 for s in check.get("selections", []))

            check_totals = {
                "sales": round(sales, 2),
                "tips": round(tips, 2),
                "taxes": round(taxes, 2)
            }

            if group_by is None:
                order_totals.append(check_totals)
                continue

            if group_by not in {"month", "week", "weekday"}:
                raise ValueError("group_by must be 'month', 'week', or 'weekday'")

            opened_date = order.get("openedDate") or order.get("businessDate")
            if not opened_date:
                raise ValueError("Orders need openedDate or businessDate to group by date")

            order_date = datetime.fromisoformat(opened_date.replace("Z", "+00:00")).date()

            if group_by == "month":
                key = order_date.strftime("%Y-%m")
            elif group_by == "week":
                key = (order_date - timedelta(days=order_date.weekday())).isoformat()
            else:
                key = order_date.strftime("%A")

            group = grouped_totals.setdefault(key, {
                "orders": 0, "sales": 0.0, "tips": 0.0, "taxes": 0.0
            })

            group["orders"] += 1
            for field in check_totals:
                group[field] = round(group[field] + check_totals[field], 2)

    # Convert grouped totals into an array for Recharts
    if group_by is not None:
        results = [
            {"period": period, **totals}
            for period, totals in grouped_totals.items()
        ]
        return jsonify(results)

    return jsonify(order_totals)


def load_firebase_data():
    """Load the checked-in Firebase export used by the sales endpoint."""
    data_path = Path(__file__).resolve().with_name("firebase_data_jerry.json")
    with data_path.open("r", encoding="utf-8") as file:
        return json.load(file)


@app.route('/getSales')
def get_sales(group_by=None):
    """ 
    this function will take in a range of dates from the DB(Y) and how to group the information(X).

    (Y) - sales, taxes, tips ...
    (X) - Month, day or date, week, weekday

        
    """
    # start = date(2026,11,9).isoformat()
    # end = date(2026,11,10).isoformat()

    # query = firestore.client().collection("businesses/business_abc123/orders")
    # query = query.where(
    #     filter=FieldFilter("createdDate", ">=", start)
    # )
    # query = query.where(
    #     filter=FieldFilter("createdDate", "<", end)
    # )
    # firebaseData = query.stream()

    # Flask supplies query parameters through request.args. The optional
    # argument keeps the function convenient to call directly as well.
    group_by = group_by or request.args.get("group_by")
    firebase_data = load_firebase_data()
    return graph_data_totals(firebase_data, group_by)


@app.route('/toastAPI_JSONfile')
def toastAPI_JSONfile_maker():
    """
        Saves a JSON file locally of the JSON from Toast.
        Saves file as "toastData.json"
        *USE 2026-11-15 FORMAT*
        *Dont ask for more then 15 days*
    """
    data = toastAPI_orders('2026-09-01', '2026-09-15' )
    
    with open("toastData.json", "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4)

    return 'done'

@app.route('/order-pipeline-test')
def order_pipeline_test():
    start = '2026-09-01'
    end = '2026-09-15'
    return pipeline_orders(toastAPI_orders(start, end))

@app.route('/rangeToFirebase')
def range_to_firebase():
    '''
    Adds a toast date range to the firebase DB
    '''
    # change this date to add
    start = '2026-09-15'
    end = '2026-09-30'

    data = toastAPI_orders(start, end) 
    order_dictionary = pipeline_orders(data)
    # return order_dictionary
    upload_orders(order_dictionary, "business_abc123") 
    return f'Date Rannge: [{start}] - [{end}] added to the firebase DB !'
# 9/1 through 9/15
#



if __name__ == '__main__':
    print(app.url_map)
    app.run(port=5000, debug=True)
