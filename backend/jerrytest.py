# import os
# from firebase_admin import credentials, firestore, initialize_app
# from firebase_admin import credentials, initialize_app, firestore
# import firebase_admin
from datetime import datetime, date, timezone, timedelta
from datetime import date, datetime
from zoneinfo import ZoneInfo
from toastAPI import socal_date
# from flask import Flask, jsonify, request
# from flask_cors import CORS
# import requests
# import bcrypt
# import json

# from firebase_config import db
# from dotenv import load_dotenv
# from google.cloud.firestore_v1.base_query import FieldFilter


def jerryTest():
    print(socal_date(None, "2026-11-10T01:48:03.089+0000"))


jerryTest()
    